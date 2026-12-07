"""Synchronous demand paging. The judge executes transfers and owns all KV bytes."""


class Planner:
    def __init__(self, hbm_pages, dram_pages):
        self.capacity = hbm_pages
        self.resident = []

    def event(self, event):
        if event["kind"] != "consume":
            return []
        requested = event["pages"]
        commands = []
        for page in requested:
            if page in self.resident:
                self.resident.remove(page)
            else:
                if len(self.resident) == self.capacity:
                    victim = next(p for p in self.resident if p not in requested)
                    commands.append(["drop", "hbm", victim])
                    self.resident.remove(victim)
                commands.append(["read", "hbm", page])
            self.resident.append(page)
        return commands
