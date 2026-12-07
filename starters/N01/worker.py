"""JSON line protocol. The maintainer measures the assembly request after ready."""
import json
import sys
from solution import assemble

if __name__ == "__main__":
    print("ready", flush=True)
    fixture = json.loads(sys.stdin.readline())
    print(json.dumps(assemble(fixture), allow_nan=False), flush=True)
