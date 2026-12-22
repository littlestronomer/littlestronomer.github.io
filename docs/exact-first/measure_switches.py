"""Measure what each trick in Flash-ABIDES brings, by switching it off.

The engine reads an environment variable for most of its tricks (T3_NO_WHEEL and so on). This runs the submitted
binary with each one set, on every public market, one process at a time, and writes switches.json: the table in the
section for engineers on /exact-first/.

The time is that of a whole process, from start to exit, writing both output files to memory (/dev/shm). Settings are
run in a new random order each round. Every setting's output is compared with the normal one: the same bytes, or, where
only the way the file is cut into groups differs, the same rows.

Usage, on a computer that is doing nothing else:
  uv run --no-project --with pyarrow python measure_switches.py [seconds for the largest market] [rounds for the others]
"""

import hashlib
import json
import os
import random
import shutil
import statistics as st
import subprocess
import sys
import time
from pathlib import Path

import pyarrow.parquet as pq

PROJECTS = Path(__file__).resolve().parents[3]
ENGINE = PROJECTS / "flash-abides/experiments/poster/bin/simulate"
UNITS = PROJECTS / "track3-simulation-work/units"
LARGEST = "t3-gb-mega-throughput"
WORK = Path("/dev/shm/flash-abides-switches")
FILES = ("trace.parquet", "message_trace.parquet")

SWITCHES = {
    "stream": "T3_NO_STREAM",
    "delays": "T3_NO_LATENCY_THREAD",
    "wheel": "T3_NO_WHEEL",
    "draws": "T3_NO_DRAW_THREAD",
    "lanes": "T3_NO_LANES",
    "arena": "T3_NO_ARENA",
    "vector": "T3_NO_FASTLOG",
    "parking": "T3_NO_DEFERRAL",
}
SETTINGS = {"on": []} | {k: [v] for k, v in SWITCHES.items()} | {"off": list(SWITCHES.values())}


def run(unit, off):
    """One run; returns its time in ms and its peak memory in MiB."""
    shutil.rmtree(WORK, ignore_errors=True)
    WORK.mkdir()
    env = os.environ | {"T3_LEDGER_POLICY": "keep"} | {name: "1" for name in off}
    command = [ENGINE, "simulate", "--config", UNITS / unit / "scenario.json", "--out", WORK / FILES[0]]
    start = time.perf_counter()
    subprocess.run(command, env=env, check=True, capture_output=True)
    return (time.perf_counter() - start) * 1e3


def memory(unit, off):
    """Peak memory in MiB, through GNU time: a child of Python would be charged with Python's own."""
    env = os.environ | {"T3_LEDGER_POLICY": "keep"} | {name: "1" for name in off}
    command = ["/usr/bin/time", "-f", "%M", ENGINE, "simulate", "--config", UNITS / unit / "scenario.json",
               "--out", WORK / FILES[0]]
    done = subprocess.run(command, env=env, check=True, capture_output=True, text=True)
    return int(done.stderr.split()[-1]) / 1024


def loop(unit, off):
    """The time of the simulation loop alone in ms, by the engine's own timer."""
    env = os.environ | {"T3_LEDGER_POLICY": "keep"} | {name: "1" for name in off}
    command = [ENGINE, "simulate", "--config", UNITS / unit / "scenario.json", "--out", WORK / FILES[0]]
    return json.loads(subprocess.run(command, env=env, check=True, capture_output=True).stdout)["wall_clock_sec"] * 1e3


def output():
    return [hashlib.sha256((WORK / f).read_bytes()).hexdigest() for f in FILES], [pq.read_table(WORK / f) for f in FILES]


def same_rows(a, b):
    return a.num_rows == b.num_rows and all(
        x.cast("string").combine_chunks().equals(y.cast("string").combine_chunks()) for x, y in zip(a.columns, b.columns))


def measure(unit, rounds=None, seconds=None):
    times = {k: [] for k in SETTINGS}
    alike, bytes_differ = True, []
    for off in SETTINGS.values():  # not counted: fills the caches
        run(unit, off)
    normal = None
    for name, off in SETTINGS.items():
        run(unit, off)
        hashes, tables = output()
        normal = normal or (hashes, tables)
        if hashes != normal[0]:
            bytes_differ.append(name)
            alike &= all(same_rows(a, b) for a, b in zip(tables, normal[1]))
    start, done = time.time(), 0
    while done < rounds if rounds else time.time() - start < seconds:
        for name in random.sample(list(SETTINGS), len(SETTINGS)):
            times[name].append(run(unit, SETTINGS[name]))
        done += 1
    median = {k: st.median(v) for k, v in times.items()}
    return {
        "rows": normal[1][0].num_rows,
        "rounds": done,
        "ms": {k: round(v, 2) for k, v in median.items()},
        "slower": {k: round(v / median["on"], 3) for k, v in median.items()},
        "same_rows": alike,
        "bytes_differ": bytes_differ,
    }


def main():
    seconds, rounds = (float(sys.argv[1]) if len(sys.argv) > 1 else 40), (int(sys.argv[2]) if len(sys.argv) > 2 else 5)
    result = {"date": time.strftime("%Y-%m-%d"), "binary_sha256": hashlib.sha256(ENGINE.read_bytes()).hexdigest()}
    result["largest"] = {"unit": LARGEST} | measure(LARGEST, seconds=seconds)
    result["largest"]["peak_mib"] = {
        k: round(st.median(memory(LARGEST, SETTINGS[k]) for _ in range(5)), 1) for k in ("on", "stream", "off")}
    result["largest"]["loop_ms"] = {
        k: round(st.median(loop(LARGEST, SETTINGS[k]) for _ in range(60)), 2) for k in ("on", "stream")}
    units = sorted(p.parent.name for p in UNITS.glob("*/scenario.json"))
    others = {u: measure(u, rounds=rounds) for u in units if u != LARGEST}
    everything = others | {LARGEST: result["largest"]}
    result["all_units"] = {
        "units": len(everything),
        "slower_geomean": {k: round(st.geometric_mean([r["slower"][k] for r in everything.values()]), 3) for k in SETTINGS},
        "slower_most": {k: max((r["slower"][k], u) for u, r in everything.items()) for k in SETTINGS},
        "same_rows": all(r["same_rows"] for r in everything.values()),
    }
    result["units"] = others
    shutil.rmtree(WORK, ignore_errors=True)
    Path(__file__).with_name("switches.json").write_text(json.dumps(result, indent=1) + "\n")
    print(json.dumps({k: v for k, v in result.items() if k != "units"}, indent=1))


if __name__ == "__main__":
    main()
