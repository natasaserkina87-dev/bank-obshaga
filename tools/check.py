"""Run offline validation on the built trainer without requiring the source CSV."""
from pathlib import Path
import json
import re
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
    if "pairs" in t:
        assert t["task_type"] == "соответствия"
        assert all(t["pairs"][field] for field in ("intro", "headings", "left", "right"))
    if "minutes" in t:
        assert isinstance(t["minutes"], int) and 30 <= t["minutes"] <= 360
    images.update(t["images"] + k["images"])
# Regression cases from the original layouts.
by_id = {t["task_id"]:t for t in tasks}
for tid in ("8829c5a18a5a581f", "fcee4c80890c5555", "e1881d72a804a6a8"):
    if tid in by_id:
        t = by_id[tid]
        assert not t["images"] and not keys[tid]["images"]
        assert not re.search(r"Лист \d+|Время окончания|МУНИЦИПАЛЬНЫЙ ЭТАП|Ответ:_+", t["text"])
for tid, size in (("b217f25e6f863ab9", 7), ("b564947456cefab4", 5)):
    if tid in by_id:
        assert len(by_id[tid]["pairs"]["left"]) == size
        assert len(by_id[tid]["pairs"]["right"]) == 5
        assert keys[tid]["answer_text"].count("—") == size
if "e1881d72a804a6a8" in by_id:
    assert len(re.findall(r"_{4,}", by_id["e1881d72a804a6a8"]["text"])) == 4
for tid in json.loads(Path(__file__).with_name("grids.json").read_text()):
    if tid in by_id:
        assert len(by_id[tid]["images"]) == len(keys[tid]["images"]) == 1
        assert by_id[tid]["images"] != keys[tid]["images"]
for name in images:
    path = root / "img" / name[:2] / (name + ".webp")
    with Image.open(path) as im:
        im.load()
        assert im.width and im.height
assert len(list((root / "img").glob("*/*.webp"))) == len(images)
print(f"OK: {len(tasks)} tasks, {len(keys)} keys, {len(images)} images, "
      f"{len({t['tasks_url'] for t in tasks})} variants")
