#!/usr/bin/env python3
"""Cut the sheets made on the Gemini website into the game's pictures.

    python3 crop_sheets.py                    every sheets/sheet-NN.* file
    python3 crop_sheets.py 3 path/to/file     one file, as sheet 3
    python3 crop_sheets.py --preview          also save sheets/preview-NN.png to check the cuts

Finds the magenta bands between the pictures. Needs Pillow (pip install pillow).
"""
import glob, json, os, re, sys
from PIL import Image
import generate_images as G


def spans(hits, size, n):
    """Turn a list of 'share of magenta per line' into n (start, end) picture spans."""
    on = [h < .6 for h in hits]
    runs, a = [], None
    for i, v in enumerate(on + [False]):
        if v and a is None:
            a = i
        if not v and a is not None:
            runs.append((a, i))
            a = None
    runs = [r for r in runs if r[1] - r[0] > size / n * .4]
    if len(runs) == n and max(b - a for a, b in runs) < 1.35 * min(b - a for a, b in runs):
        return runs, True
    return [(round(i * size / n), round((i + 1) * size / n)) for i in range(n)], False


def cut(im, cols, rows):
    if cols == rows == 1:
        return [(0, 0, *im.size)], True
    w, h = im.size
    r, g, b = im.split()
    mask = Image.new("L", im.size)
    mask.putdata([255 if x > 170 and z > 170 and y < 110 else 0 for x, y, z in zip(r.tobytes(), g.tobytes(), b.tobytes())])
    xs, okx = spans([v / 255 for v in mask.resize((w, 1), Image.BOX).tobytes()], w, cols)
    ys, oky = spans([v / 255 for v in mask.resize((1, h), Image.BOX).tobytes()], h, rows)
    p = max(2, round(min(w / cols, h / rows) * .012))  # shave the blurred edge
    return [(x0 + p, y0 + p, x1 - p, y1 - p) for y0, y1 in ys for x0, x1 in xs], okx and oky


def to_shape(im, aspect):
    a, b = map(int, aspect.split(":"))
    w, h = im.size
    W, H = (round(h * a / b), h) if w * b > h * a else (w, round(w * b / a))
    x, y = (w - W) // 2, (h - H) // 2
    return im.crop((x, y, x + W, y + H))


def cut_out(im):
    """Lift Pickle off his plain background, leaving the paper flowers behind."""
    from PIL import ImageChops, ImageDraw, ImageFilter
    im.thumbnail((1000, 1000), Image.LANCZOS)
    w, h = im.size
    r, g, b = im.split()
    # the background is the only thing much greener than it is blue or red, and light
    green = ImageChops.subtract(g, b).point(lambda v: 255 if v > 62 else 0)
    green = ImageChops.multiply(green, ImageChops.subtract(g, r).point(lambda v: 255 if v > 28 else 0))
    green = ImageChops.multiply(green, r.point(lambda v: 255 if 95 < v < 185 else 0))
    solid = ImageChops.invert(green).filter(ImageFilter.MedianFilter(5))
    ImageDraw.floodfill(solid, (w // 2, int(h * .6)), 128)  # everything joined to the middle
    dog = solid.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))
    box = dog.getbbox()
    out = im.convert("RGBA")
    out.putalpha(dog)
    out = out.crop(box)
    s = max(out.size)
    sq = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    sq.paste(out, ((s - out.width) // 2, s - out.height))
    return sq


def cut_round(im):
    """Lift the home page picture off its dark background."""
    from PIL import ImageChops, ImageDraw, ImageFilter
    w, h = im.size
    r, g, b = im.split()
    top = ImageChops.lighter(ImageChops.lighter(r, g), b)
    m = top.point(lambda v: 0 if v < 84 else 255).filter(ImageFilter.MedianFilter(5))
    for c in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        if m.getpixel(c) == 0:
            ImageDraw.floodfill(m, c, 128)  # only the dark that reaches the corners
    a = m.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))
    out = im.convert("RGBA")
    out.putalpha(a)
    return out.crop(tuple(round(v * w) for v in (.0673, .0652, .9327, .9306)))


def main():
    here, args = G.HERE, [a for a in sys.argv[1:] if a != "--preview"]
    sheets = {s["n"]: s for s in json.load(open(os.path.join(here, "image-sheets.json"), encoding="utf-8"))}
    items = json.load(open(os.path.join(here, "images-to-generate.json"), encoding="utf-8"))["images"]
    by = {i["id"]: i for i in items}
    if len(args) == 2:
        jobs = [(int(args[0]), args[1])]
    elif not args:
        jobs = sorted((int(m[1]), f) for f in glob.glob(os.path.join(here, "sheets", "*")) for m in [re.match(r"sheet-(\d+)\.(png|jpe?g|webp)$", os.path.basename(f), re.I)] if m)
    else:
        sys.exit(__doc__)
    if not jobs:
        sys.exit("No sheets found. Save them as sheets/sheet-01.png, sheets/sheet-02.png and so on.")
    os.makedirs(G.ART, exist_ok=True)
    for n, path in jobs:
        if n not in sheets:
            print(f"There is no sheet {n}, skipped {path}")
            continue
        s, im = sheets[n], Image.open(path).convert("RGB")
        boxes, sure = cut(im, s["cols"], s["rows"])
        for id_, box in zip(s["items"], boxes):
            pic = to_shape(im.crop(box), by[id_]["aspect"])
            if id_ == "dog/pickle":
                pic = cut_out(pic)
            if id_ == "hero/home":
                pic = cut_round(pic)
            size = G.SIZE[id_.split("/")[0]]
            pic.thumbnail((size, size), Image.LANCZOS)
            base = os.path.join(G.ART, by[id_]["file"])
            for e in G.EXT:
                if os.path.exists(base + e):
                    os.remove(base + e)
            pic.save(base + ".webp", "WEBP", quality=86)
        if "--preview" in sys.argv:
            from PIL import ImageDraw
            d = ImageDraw.Draw(im)
            for box in boxes:
                d.rectangle(box, outline=(0, 0, 0), width=4)
            im.save(os.path.join(here, "sheets", f"preview-{n:02}.png"))
        print(f"Sheet {n}: {len(boxes)} pictures" + ("" if sure else "  CHECK THIS ONE: no clear magenta bands, so I cut it into equal parts"))
    print(f"The game now has {G.scan(items)} of {len(items)} pictures. Reload it to see them.")


if __name__ == "__main__":
    main()
