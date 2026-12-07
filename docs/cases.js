window.FLB_CASES = {
  "X2": {
    "name": "Decode with six KV cache slots",
    "task": "A decoder needs 19 distinct KV pages. Its device cache holds four, and its host cache holds two. Write a read-ahead and eviction policy that can act only after a layer reveals its page IDs.",
    "verify": "The zero-fill patch produces all 12 outputs. The verifier hashes the bytes consumed by attention and catches the first wrong page at layer 0, page 3.",
    "source": {
      "label": "MiniMax M4 · §3.3.2, Fig. 11",
      "url": "https://github.com/MiniMax-AI/MiniMax-M4/blob/8ec83a291b93a335f62850d78fb46895af75c4b7/docs/MiniMax_M4_Technical_Report.pdf#page=21"
    },
    "steps": [
      {
        "label": "Pages revealed",
        "value": "3 and 7",
        "note": "Session 0 · token 0 · layer 0"
      },
      {
        "label": "Page consumed",
        "value": "Page 3",
        "note": "The judge hashes its 4 KiB payload."
      },
      {
        "label": "Zero-fill patch",
        "value": "Digest mismatch",
        "note": "0 of 24 page-consumption events verified."
      }
    ],
    "evidence": [
      {
        "label": "On demand",
        "value": "31 reads · 24/24 verified"
      },
      {
        "label": "Read ahead",
        "value": "50 reads · 24/24 verified"
      },
      {
        "label": "Zero fill",
        "value": "0 reads · 0/24 verified"
      }
    ],
    "command": "cd starters/X2 && python3 dev.py",
    "artifact": "evidence/X2.json"
  },
  "M3": {
    "name": "Score an action before forcing it",
    "task": "The learner scores a full causal prefix. The sampler decodes one token at a time. Make the two paths agree on the log probability of each fixed target token, even when they use different reduction orders.",
    "verify": "The CPU verifier compares 80 scores against a full-vocabulary reference. For token 27, forcing the target before scoring turns a 1.13% probability into 100%.",
    "source": {
      "label": "Microsoft Rocket · Numerical parity, Fig. 6",
      "url": "https://microsoft.ai/news/rl-infrastructure-at-microsoft-ai/"
    },
    "steps": [
      {
        "label": "Fixed target",
        "value": "Token 27",
        "note": "Request 1 · step 0"
      },
      {
        "label": "Before selection",
        "value": "−4.487366",
        "note": "Reference log probability, in nats."
      },
      {
        "label": "After forcing",
        "value": "0.000000",
        "note": "A singleton choice has probability one."
      }
    ],
    "evidence": [
      {
        "label": "Aligned patch",
        "value": "Max error 8.88 × 10⁻¹⁶ nats"
      },
      {
        "label": "Forced-token patch",
        "value": "Max error 6.3483 nats"
      },
      {
        "label": "Error limit",
        "value": "0.00002 nats"
      }
    ],
    "command": "cd starters/M3 && python3 worker.py < example.json",
    "artifact": "evidence/M3.json"
  },
  "N01": {
    "name": "Keep the two actions behind one token",
    "task": "After a tool call, the chat template turns two sampled actions into one token with identical text. Build a training batch that preserves the context, token ID, and old log probability of every sampled action.",
    "verify": "The verifier replays six turns and checks all 15 actions, the gradient, and one parameter update. Re-encoding the text drops an action and changes the gradient by 0.01837 at its worst coordinate.",
    "source": {
      "label": "Mistral Large 4 · §4.4.2, p. 15",
      "url": "https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B/resolve/af26e7869af601441d5cdf75a1272469ddc3d059/assets/technical_report.pdf#page=15"
    },
    "steps": [
      {
        "label": "Decoded text",
        "value": "\" b\"",
        "note": "A space followed by a lowercase b."
      },
      {
        "label": "During sampling",
        "value": "[220, 65]",
        "note": "Two actions with separate sampling log probabilities."
      },
      {
        "label": "Re-encoded text",
        "value": "[293]",
        "note": "One token produces the same two characters."
      }
    ],
    "evidence": [
      {
        "label": "Original actions",
        "value": "15/15 · gradient error 9.13 × 10⁻¹²"
      },
      {
        "label": "Re-encoded actions",
        "value": "14/15 · gradient error 0.01837"
      },
      {
        "label": "Gradient error limit",
        "value": "3 × 10⁻⁷"
      }
    ],
    "command": "cd starters/N01 && python3 develop.py",
    "artifact": "evidence/N01.json"
  }
};
