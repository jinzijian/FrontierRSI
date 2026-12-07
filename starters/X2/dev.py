"""Replay a public example through the planner. Prints the returned commands."""
from solution import Planner

planner = Planner(3, 2)
for token, pages in enumerate(([1, 4], [4, 2], [9, 0], [1, 4])):
    for kind in ("reveal", "consume"):
        event = dict(kind=kind, session=0, token=token, layer=0, pages=pages)
        print(event, planner.event(event))
