#!/usr/bin/env python3
"""Generate Pierogi & Plotki's pictures with Nano Banana (Gemini image models).

    export GEMINI_API_KEY=your-key          key from https://aistudio.google.com/apikey
    python3 generate_images.py --only card/s4     one picture, to check the style
    python3 generate_images.py                    everything still missing
    python3 generate_images.py --only place/      one group
    python3 generate_images.py --redo card/s6     make one again
    python3 generate_images.py --scan             only re-read the art folder
    python3 generate_images.py --dry-run          show what would be made

Needs Python 3.8+ and nothing else. With Pillow installed (pip install pillow)
pictures are shrunk to small .webp files, which matters for the web.
The first picture is sent along with every later one so the style stays the same.
"""
import argparse, base64, io, json, os, re, sys, threading, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ART = os.path.join(HERE, "art")
API = "https://generativelanguage.googleapis.com/v1beta"
# Tried in order; the first one your key can use wins. Override with --model.
MODELS = ["gemini-nano-banana-3", "gemini-nano-banana-2.1", "gemini-3.1-flash-image", "gemini-2.5-flash-image"]
EXT = (".webp", ".png", ".jpg", ".jpeg")
SIZE = {"card": 640, "keeper": 640, "curio": 384, "cover": 640, "dog": 512, "hero": 1100, "place": 960}


class Stop(Exception):
    """A problem that will hit every picture, so there is no point going on."""


def call(url, key, body=None, timeout=180):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body else None,
                                 headers={"x-goog-api-key": key, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.load(r)


def why(err):
    try:
        return json.loads(err.read().decode())["error"]["message"]
    except Exception:
        return str(err)


def pick_model(key):
    try:
        have, page = set(), ""
        while True:
            d = call(f"{API}/models?pageSize=1000{page}", key, timeout=30)
            have |= {m["name"].split("/")[-1] for m in d.get("models", [])}
            if not d.get("nextPageToken"):
                break
            page = "&pageToken=" + d["nextPageToken"]
    except urllib.error.HTTPError as e:
        sys.exit(f"Google refused the key ({e.code}): {why(e)}")
    except urllib.error.URLError as e:
        sys.exit(f"Could not reach Google: {e.reason}")
    for m in MODELS:
        if m in have:
            return m
    near = sorted(m for m in have if "image" in m or "banana" in m)
    sys.exit("None of the known models are open to this key. Pick one with --model: " + (", ".join(near) or "no image models found"))


def find(item):
    for e in EXT:
        p = os.path.join(ART, item["file"] + e)
        if os.path.exists(p):
            return p


def scan(items):
    """Tell the game which pictures exist."""
    m = {i["id"]: os.path.basename(p) for i in items for p in [find(i)] if p}
    with open(os.path.join(ART, "manifest.js"), "w") as f:
        f.write("// Written by generate_images.py. Lists the pictures the game may use instead of its own drawings.\n"
                "window.ART_MANIFEST = " + json.dumps(m, indent=1) + ";\n")
    return len(m)


def part(path):
    kind = {"webp": "webp", "png": "png"}.get(path.rsplit(".", 1)[-1], "jpeg")
    with open(path, "rb") as f:
        return {"inlineData": {"mimeType": "image/" + kind, "data": base64.b64encode(f.read()).decode()}}


def save(item, raw, mime):
    base = os.path.join(ART, item["file"])
    try:
        from PIL import Image
        im = Image.open(io.BytesIO(raw)).convert("RGB")
        s = SIZE[item["id"].split("/")[0]]
        im.thumbnail((s, s), Image.LANCZOS)
        buf, ext = io.BytesIO(), ".webp"
        im.save(buf, "WEBP", quality=84)
        raw = buf.getvalue()
    except ImportError:
        ext = {"image/jpeg": ".jpg", "image/webp": ".webp"}.get(mime, ".png")
    with open(base + ".part", "wb") as f:  # never leave half a picture behind
        f.write(raw)
    for e in EXT:
        if os.path.exists(base + e):
            os.remove(base + e)
    os.replace(base + ".part", base + ext)
    return base + ext


def make(item, model, key, ref):
    parts = [{"text": item["prompt"]}]
    if ref:
        parts = [part(ref), {"text": "Use the attached picture only as a reference for style: same inks, line weight, grain and misregistration. "
                             "Draw a completely different subject.\n\n" + item["prompt"]}]
    body = {"contents": [{"role": "user", "parts": parts}],
            "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": item["aspect"]}}}
    for attempt in range(5):
        try:
            d = call(f"{API}/models/{model}:generateContent", key, body)
            c = (d.get("candidates") or [{}])[0]
            for p in c.get("content", {}).get("parts", []):
                blob = p.get("inlineData")
                if blob and not p.get("thought"):
                    return save(item, base64.b64decode(blob["data"]), blob.get("mimeType", ""))
            reason = c.get("finishReason") or d.get("promptFeedback", {}).get("blockReason") or "no picture in the answer"
            if attempt >= 1:
                raise RuntimeError(f"model returned no picture ({reason})")
        except urllib.error.HTTPError as e:
            msg = why(e)
            if e.code in (401, 403, 404) or (e.code == 400 and "key" in msg.lower()):
                raise Stop(f"{e.code}: {msg}")
            if e.code == 429 and re.search(r"limit: 0\b|per day|billing", msg, re.I):
                raise Stop(f"Quota used up: {msg}")
            if e.code not in (429, 500, 502, 503, 504) or attempt == 4:
                raise RuntimeError(f"{e.code}: {msg}")
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            if attempt == 4:
                raise RuntimeError(f"network: {e}")
        time.sleep(4 * 2 ** attempt)
    raise RuntimeError("gave up after 5 tries")


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("--only", metavar="ID", help="only ids starting with this, e.g. card/ or keeper/pia")
    a.add_argument("--redo", metavar="ID", help="make these again even if they exist (exact id, or a group ending in /)")
    a.add_argument("--model", help="use this model id")
    a.add_argument("--workers", type=int, default=3, help="pictures at the same time (default 3)")
    a.add_argument("--no-reference", action="store_true", help="do not send the style reference")
    a.add_argument("--scan", action="store_true", help="only update the list of pictures")
    a.add_argument("--dry-run", action="store_true")
    o = a.parse_args()
    with open(os.path.join(HERE, "images-to-generate.json"), encoding="utf-8") as f:
        data = json.load(f)
    items, first = data["images"], data["styleReference"]
    os.makedirs(ART, exist_ok=True)
    if o.scan:
        print(f"{scan(items)} of {len(items)} pictures found. Reload the game to see them.")
        return
    if o.redo:
        todo = [i for i in items if i["id"] == o.redo or (o.redo.endswith("/") and i["id"].startswith(o.redo))]
    else:
        todo = [i for i in items if not find(i) and (not o.only or i["id"] == o.only or (i["id"].startswith(o.only) and not any(x["id"] == o.only for x in items)))]
    if not todo:
        scan(items)
        print("Nothing to make. Check the id, or use --redo to make a picture again.")
        return
    if o.dry_run:
        print("\n".join(f"{i['id']:18} {i['aspect']:5} {i['name']}" for i in todo) + f"\n{len(todo)} pictures. Google charges per picture: see ai.google.dev/gemini-api/docs/pricing")
        return
    key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not key:
        sys.exit("Set your key first:  export GEMINI_API_KEY=your-key")
    model = o.model or pick_model(key)
    total = len(todo)
    print(f"Making {total} picture{'s' * (total != 1)} with {model}. Press Ctrl+C to stop; running again carries on.")
    ref_item = next(i for i in items if i["id"] == first)
    failed, done, lock, halt = [], [0], threading.Lock(), threading.Event()

    def work(item):
        if halt.is_set():
            return
        ref = None if o.no_reference or item["id"] == first else find(ref_item)
        t = time.time()
        try:
            path = make(item, model, key, ref)
            with lock:
                done[0] += 1
                scan(items)
                print(f"[{done[0] + len(failed)}/{total}] {item['name']}: {os.path.basename(path)}, {os.path.getsize(path) // 1024} KB, {time.time() - t:.0f}s", flush=True)
        except Stop as e:
            with lock:
                if not halt.is_set():
                    print(f"\nStopping. {e}", file=sys.stderr)
                halt.set()
                failed.append(item["id"])
        except Exception as e:
            with lock:
                failed.append(item["id"])
                print(f"[{done[0] + len(failed)}/{total}] {item['name']} failed: {e}", file=sys.stderr, flush=True)

    # The style reference has to exist before anything can follow it
    if todo[0]["id"] == first:
        work(todo.pop(0))
    pool = ThreadPoolExecutor(max_workers=max(1, o.workers))
    try:
        list(pool.map(work, todo))
    except KeyboardInterrupt:
        halt.set()
        print("\nStopping after the pictures already on their way.")
    pool.shutdown(wait=True)
    print(f"\n{done[0]} made, {len(failed)} failed. The game now has {scan(items)} of {len(items)} pictures.")
    if failed:
        print("Run the same command again to retry: " + ", ".join(failed[:12]) + (" ..." if len(failed) > 12 else ""))
        sys.exit(1)


if __name__ == "__main__":
    main()
