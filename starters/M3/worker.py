import json
import sys
from solution import cuda_options, readout, score


if __name__ == "__main__":
    job = json.load(sys.stdin)
    if job.get("mode") == "cuda_options":
        answer = cuda_options()
    elif job.get("mode") == "readout":
        answer = readout(job["rows"], job["path"])
    else:
        answer = score(job["requests"], job["path"], job["lane"])
    print(json.dumps(answer, allow_nan=False))
