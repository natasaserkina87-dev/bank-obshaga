"""Run offline validation on the built trainer without requiring the source CSV."""
from pathlib import Path
import json
from urllib.parse import urlsplit
from PIL import Image

root = Path(__file__).resolve().parents[1] / "static"
data = root / "data"
tasks = json.loads((data / "tasks.json").read_text(encoding="utf-8"))
keys = {}
for path in data.glob("key-*.json"):
    part = json.loads(path.read_text(encoding="utf-8"))
    assert not part.keys() & keys.keys()
    assert all(path.name == f"key-{tid[:2]}.json" for tid in part)
    keys.update(part)
assert len(tasks) == len(keys) and {r["task_id"] for r in tasks} == set(keys)
images = set()
for t in tasks:
    k = keys[t["task_id"]]
    assert all(t[x] for x in ["text", "classes", "task_type", "theme", "difficulty", "stage"])
    assert k["answer_text"] or k["images"]
    for url, pages in [(t["tasks_url"], t["pdf_task_pages"]), (k["answers_url"], k["pdf_answer_pages"])]:
        assert urlsplit(url).scheme in {"https", "http"}
        assert all(int(p) > 0 for p in pages.split(","))
    if t["task_type"] in ("визуал", "кроссворд") or t["scan"]:
        assert t["images"]
    images.update(t["images"] + k["images"])
for name in images:
    path = root / "img" / name[:2] / (name + ".webp")
    with Image.open(path) as im:
        im.load()
        assert im.width and im.height
assert len(list((root / "img").glob("*/*.webp"))) == len(images)
print(f"OK: {len(tasks)} tasks, {len(keys)} keys, {len(images)} images, "
      f"{len({t['tasks_url'] for t in tasks})} variants")
