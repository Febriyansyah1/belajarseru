import sys
import os
from collections import deque
import numpy as np
from PIL import Image

src = sys.argv[1]
out_dir = sys.argv[2]
names = sys.argv[3:7]
size = 256

os.makedirs(out_dir, exist_ok=True)
im = Image.open(src).convert("RGBA")
w, h = im.size
mx, my = w // 2, h // 2
boxes = [(0, 0, mx, my), (mx, 0, w, my), (0, my, mx, h), (mx, my, w, h)]

for fname, box in zip(names, boxes):
    crop = im.crop(box)
    arr = np.array(crop)
    ch, cw = arr.shape[:2]
    vis = np.zeros((ch, cw), dtype=bool)
    q = deque()
    for x in range(cw):
        for y in (0, ch - 1):
            if arr[y, x, 0] > 235 and arr[y, x, 1] > 235 and arr[y, x, 2] > 235:
                vis[y, x] = True
                q.append((y, x))
    for y in range(ch):
        for x in (0, cw - 1):
            if not vis[y, x] and arr[y, x, 0] > 235 and arr[y, x, 1] > 235 and arr[y, x, 2] > 235:
                vis[y, x] = True
                q.append((y, x))
    while q:
        cy, cx = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < ch and 0 <= nx < cw and not vis[ny, nx]:
                if arr[ny, nx, 0] > 230 and arr[ny, nx, 1] > 230 and arr[ny, nx, 2] > 230:
                    vis[ny, nx] = True
                    q.append((ny, nx))
    arr[vis, 3] = 0
    out = Image.fromarray(arr)
    bb = out.getbbox()
    if bb:
        out = out.crop(bb)
    pad = 12
    target = size - pad * 2
    ow, oh = out.size
    sc = min(target / ow, target / oh)
    nw, nh = int(round(ow * sc)), int(round(oh * sc))
    resized = out.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.paste(resized, ((size - nw) // 2, (size - nh) // 2), resized)
    out_p = os.path.join(out_dir, fname)
    canvas.save(out_p, "WEBP", quality=92, method=6)
    print("Saved", fname, os.path.getsize(out_p))
