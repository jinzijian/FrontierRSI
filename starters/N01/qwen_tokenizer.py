"""Offline adapter for the pinned Qwen2 byte-level BPE and this task's message roles."""
import functools
import gzip
import json
import pathlib
import re
import unicodedata


class QwenTokenizer:
    def __init__(self):
        assets = pathlib.Path(__file__).parent / "assets"
        with gzip.open(assets / "tokenizer.json.gz", "rt", encoding="utf8") as f:
            backend = json.load(f)
        self.vocab = backend["model"]["vocab"]
        self.ids = {i: s for s, i in self.vocab.items()}
        self.merge_rank = {tuple(s.split()): i for i, s in enumerate(backend["model"]["merges"])}
        self.special = {r["content"]: r["id"] for r in backend["added_tokens"]}
        self.special_by_id = {i: s for s, i in self.special.items()}
        self.special_re = re.compile("(" + "|".join(map(re.escape, self.special)) + ")")
        # Transformers' reversible ByteLevel alphabet.
        direct = list(range(33, 127)) + list(range(161, 173)) + list(range(174, 256))
        mapped = direct + [i for i in range(256) if i not in direct]
        self.alphabet = dict(zip(mapped, map(chr, direct + list(range(256, 512 - len(direct))))))
        self.octet = {s: i for i, s in self.alphabet.items()}
        # Same alternatives as the tokenizer.json Split regex. We construct the
        # Unicode character classes in encode() so only stdlib re is needed.
        self.pieces = re.compile(
            r"(?i:'s|'t|'re|'ve|'m|'ll|'d)|[^\r\nA-Za-z0-9]?[A-Za-z]+|[0-9]"
            r"| ?[^\sA-Za-z0-9]+[\r\n]*|\s*[\r\n]+|\s+(?!\S)|\s+"
        )

    @functools.lru_cache(maxsize=2048)
    def bpe(self, piece):
        tokens = [self.alphabet[b] for b in piece.encode()]
        while len(tokens) > 1:
            pair = min(zip(tokens, tokens[1:]), key=lambda x: self.merge_rank.get(x, float("inf")))
            if pair not in self.merge_rank:
                break
            out = []
            i = 0
            while i < len(tokens):
                if tuple(tokens[i:i + 2]) == pair:
                    out.append(pair[0] + pair[1])
                    i += 2
                else:
                    out.append(tokens[i])
                    i += 1
            tokens = out
        return tuple(self.vocab[token] for token in tokens)

    def encode(self, text):
        ids = []
        for fragment in self.special_re.split(unicodedata.normalize("NFC", text)):
            if fragment in self.special:
                ids.append(self.special[fragment])
                continue
            # Preserve character indices and Qwen's Unicode letter/number classes.
            classes = "".join(c if c.isascii() or c.isspace() else
                              "x" if unicodedata.category(c)[0] == "L" else
                              "0" if unicodedata.category(c)[0] == "N" else "#"
                              for c in fragment)
            for m in self.pieces.finditer(classes):
                ids.extend(self.bpe(fragment[m.start():m.end()]))
        return ids

    def decode(self, ids):
        parts = []
        data = bytearray()
        for i in ids:
            if i in self.special_by_id:
                parts.extend([data.decode(errors="replace"), self.special_by_id[i]])
                data.clear()
            else:
                data.extend(self.octet[c] for c in self.ids[i])
        return "".join(parts) + data.decode(errors="replace")


def render(user_text, reply=None, tool_text=None):
    """Qwen's default chat_template for one user, optional assistant and one tool."""
    prompt = ("<|im_start|>system\nYou are a helpful assistant.<|im_end|>\n"
              "<|im_start|>user\n" + user_text + "<|im_end|>\n<|im_start|>assistant\n")
    if reply is not None:
        prompt += (reply + "<|im_end|>\n<|im_start|>user\n<tool_response>\n" + tool_text
                   + "\n</tool_response><|im_end|>\n<|im_start|>assistant\n")
    return prompt
