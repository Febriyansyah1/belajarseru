from collections import deque
from pathlib import Path
from PIL import Image

SRC = Path(__file__).resolve().parent.parent / "Maskot 1.jpeg"
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "assets" / "images" / "mascot"

# (row, col, filename)
CELLS = [
    (0, 0, "mascot-happy.webp"),
    (0, 1, "mascot-thinking.webp"),
    (0, 2, "mascot-celebrate.webp"),
    (1, 0, "mascot-oops.webp"),
    (1, 1, "mascot-reading.webp"),
    (1, 2, "mascot-wow.webp"),
    (2, 0, "mascot-proud.webp"),
    (2, 1, "mascot-sleepy.webp"),
    (2, 2, "mascot-cheer.webp"),
]


def remove_outer_white(cell_img: Image.Image) -> Image.Image:
    rgba = cell_img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    def is_bg(r, g, b):
        return r >= 235 and g >= 235 and b >= 235 and max(r, g, b) - min(r, g, b) <= 18

    visited = [[False] * w for _ in range(h)]
    q = deque()

    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_bg(r, g, b):
                visited[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not visited[y][x]:
                r, g, b, _ = px[x, y]
                if is_bg(r, g, b):
                    visited[y][x] = True
                    q.append((x, y))

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (255, 255, 255, 0)
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if is_bg(r, g, b):
                    visited[ny][nx] = True
                    q.append((nx, ny))

    bbox = rgba.getbbox()
    if bbox:
        pad = 8
        left = max(0, bbox[0] - pad)
        top = max(0, bbox[1] - pad)
        right = min(w, bbox[2] + pad)
        bottom = min(h, bbox[3] + pad)
        rgba = rgba.crop((left, top, right, bottom))

    rgba.thumbnail((280, 280), Image.Resampling.LANCZOS)
    return rgba


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    sheet = Image.open(SRC)
    sw, sh = sheet.size
    cw, ch = sw // 3, sh // 4

    for row, col, name in CELLS:
        box = (col * cw, row * ch, (col + 1) * cw, (row + 1) * ch)
        cell = sheet.crop(box)
        cleaned = remove_outer_white(cell)
        out_path = OUT_DIR / name
        cleaned.save(out_path, "WEBP", quality=88, method=6)
        print(f"Saved {name}: {cleaned.size} ({out_path.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
