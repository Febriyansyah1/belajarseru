import sys
import os
from collections import deque
import numpy as np
from PIL import Image

src = sys.argv[1]
dst = sys.argv[2]
size = int(sys.argv[3]) if len(sys.argv) > 3 else 200
transparent = (sys.argv[4] != "solid") if len(sys.argv) > 4 else True

os.makedirs(os.path.dirname(dst), exist_ok=True)
im = Image.open(src).convert("RGBA")
if transparent:
    arr = np.array(im)
    h, w = arr.shape[:2]
    vis = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if arr[y, x, 0] > 235 and arr[y, x, 1] > 235 and arr[y, x, 2] > 235:
                vis[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if not vis[y, x] and arr[y, x, 0] > 235 and arr[y, x, 1] > 235 and arr[y, x, 2] > 235:
                vis[y, x] = True
                q.append((y, x))
    while q:
        cy, cx = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < h and 0 <= nx < w and not vis[ny, nx]:
                if arr[ny, nx, 0] > 230 and arr[ny, nx, 1] > 230 and arr[ny, nx, 2] > 230:
                    vis[ny, nx] = True
                    q.append((ny, nx))
    arr[vis, 3] = 0
    out = Image.fromarray(arr)
    bb = out.getbbox()
    if bb:
        out = out.crop(bb)
    pad = 8
    target = size - pad * 2
    ow, oh = out.size
    sc = min(target / ow, target / oh)
    nw, nh = int(round(ow * sc)), int(round(oh * sc))
    resized = out.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.paste(resized, ((size - nw) // 2, (size - nh) // 2), resized)
    canvas.save(dst, "WEBP", quality=90, method=6)
else:
    im.convert("RGB").resize((size, size), Image.Resampling.LANCZOS).save(dst, "WEBP", quality=95, method=6)

print("Saved", dst, os.path.getsize(dst))
