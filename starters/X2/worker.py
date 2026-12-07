"""One JSON object from the judge produces one JSON array of cache operations."""
import json
import sys
from solution import Planner


def main():
    init = json.loads(sys.stdin.readline())
    if init["kind"] != "init":
        raise ValueError("expected init")
    planner = Planner(init["hbm_pages"], init["dram_pages"])
    print("[]", flush=True)
    for line in sys.stdin:
        print(json.dumps(planner.event(json.loads(line)), allow_nan=False), flush=True)


if __name__ == "__main__":
    main()
