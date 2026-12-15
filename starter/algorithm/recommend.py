"""Recommend the most frequent item in each user's history."""
from collections import Counter
import json
from pathlib import Path
import sys

histories = [[0, 1, 0], [2, 1, 2], [1, 1, 2]]
predictions = [Counter(h).most_common(1)[0][0] for h in histories]
Path(sys.argv[1]).write_text(json.dumps(predictions), encoding="utf-8")
