import io
import os
import time
import urllib.request
import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

ASSET_DIR = r"c:\Users\Bao\OneDrive\Máy tính\templatecafe\public\assets\cafe"


def make_smooth_cyclorama(filename: str, w: int, h: int, horizon_ratio: float, seed: int):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = (xx / w) * 2.0 - 1.0
    ny = (yy / h) * 2.0 - 1.0

    # Deep cobalt -> luminous royal blue studio sweep (no harsh crease line)
    wall_r = np.full((h, w), 9.0, dtype=np.float32)
    wall_g = np.full((h, w), 58.0, dtype=np.float32)
    wall_b = np.full((h, w), 172.0, dtype=np.float32)

    spot_y = (horizon_ratio - 0.20) * 2.0 - 1.0
    dist2 = (nx / 0.90) ** 2 + ((ny - spot_y) / 0.78) ** 2
    spot = np.exp(-dist2 * 1.35)

    # Gentle cyclorama floor sweep over 14% height (seamless curve instead of sharp edge)
    hy = h * horizon_ratio
    table_mask = np.clip((yy - hy) / (h * 0.14) + 0.5, 0.0, 1.0)
    table_mask = table_mask * table_mask * (3.0 - 2.0 * table_mask)
    table_dist2 = (nx / 0.80) ** 2 + ((ny - (horizon_ratio * 2.0 - 0.80)) / 0.56) ** 2
    table_sheen = np.exp(-table_dist2 * 1.5)

    r = wall_r + spot * 20.0 + table_mask * (4.0 + table_sheen * 14.0)
    g = wall_g + spot * 40.0 + table_mask * (12.0 + table_sheen * 24.0)
    b = wall_b + spot * 56.0 + table_mask * (14.0 + table_sheen * 28.0)

    # Soft studio edge vignette
    vig = np.clip((nx ** 2 * 0.42 + ny ** 2 * 0.32), 0.0, 1.0)
    r *= 1.0 - vig * 0.34
    g *= 1.0 - vig * 0.30
    b *= 1.0 - vig * 0.20

    # Subtle plaster grain
    grain = rng.normal(0.0, 2.2, size=(h // 2, w // 2, 1)).astype(np.float32)
    grain_img = Image.fromarray(
        np.clip(grain[:, :, 0] + 128, 0, 255).astype(np.uint8)
    ).resize((w, h), Image.Resampling.BILINEAR)
    grain_arr = np.asarray(grain_img, dtype=np.float32) - 128.0

    rgb = np.stack([r + grain_arr, g + grain_arr, b + grain_arr], axis=-1)
    rgb = np.clip(rgb, 0, 255).astype(np.uint8)
    Image.fromarray(rgb, mode="RGB").save(os.path.join(ASSET_DIR, filename), "PNG", optimize=True)
    print(f"[OK] Smooth cyclorama saved: {filename} ({w}x{h})")


make_smooth_cyclorama("hero-texture.png", 1672, 941, 0.74, 42)
make_smooth_cyclorama("card-texture.png", 1448, 1086, 0.78, 99)

session = new_session("u2net")


def download_bytes(url: str) -> bytes:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "SundayBrewTemplate/1.0 (https://localhost)",
            "Accept": "image/*,*/*;q=0.8",
        },
    )
    with urllib.request.urlopen(req, timeout=22) as resp:
        return resp.read()


def process_image_to_cutout(src: Image.Image, out_filename: str, max_dim: int = 860) -> bool:
    src.thumbnail((1100, 1100), Image.Resampling.LANCZOS)
    out = remove(src.convert("RGB"), session=session)
    rgba = np.array(out)
    alpha = rgba[:, :, 3]
    kernel = np.ones((3, 3), np.uint8)
    eroded = cv2.erode(alpha, kernel, iterations=1)
    blurred = cv2.GaussianBlur(eroded, (3, 3), 0)
    rgba[:, :, 3] = np.where(alpha < 24, 0, blurred)

    mask = rgba[:, :, 3] > 32
    ratio = float(mask.mean())
    if ratio < 0.06 or ratio > 0.85:
        print(f"  [skip] {out_filename} alpha ratio={ratio:.2f}")
        return False

    ys, xs = np.where(mask)
    y0, y1 = int(ys.min()), int(ys.max()) + 1
    x0, x1 = int(xs.min()), int(xs.max()) + 1
    bw, bh = x1 - x0, y1 - y0
    pad = int(max(bw, bh) * 0.06)
    x0 = max(0, x0 - pad)
    y0 = max(0, y0 - pad)
    x1 = min(out.width, x1 + pad)
    y1 = min(out.height, y1 + pad)

    cropped = Image.fromarray(rgba).crop((x0, y0, x1, y1))
    cropped.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    cropped.save(os.path.join(ASSET_DIR, out_filename), "PNG", optimize=True)
    print(f"  [OK] {out_filename}: {cropped.width}x{cropped.height} (fg={ratio:.2f})")
    return True


JOBS = {
    # Dark iced black cold brew glass (distinct from creamy iced latte)
    "item-06-cold-brew.png": [
        "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=85",
        "https://images.unsplash.com/photo-1553909489-cd47e0907980?auto=format&fit=crop&w=900&q=85",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Cold_brew_coffee_in_a_glass.jpg/960px-Cold_brew_coffee_in_a_glass.jpg",
    ],
    # Citrus / espresso tonic glass
    "item-07-espresso-tonic.png": [
        "https://images.unsplash.com/photo-1587080413959-06b859fb107d?auto=format&fit=crop&w=900&q=85",
        "https://images.unsplash.com/photo-1621267860478-dbdd589372db?auto=format&fit=crop&w=900&q=85",
        "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=900&q=85",
    ],
    # Clean Chemex / Pour-over glass server for /our-cafe hero
    "hero-cafe-cutout.png": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Chemex_coffeemaker.jpg/960px-Chemex_coffeemaker.jpg",
        "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85",
        "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=85",
    ],
    # Clean takeaway coffee cup carrier / pastry box for /catering hero
    "hero-catering-cutout.png": [
        "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=85",
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85",
    ],
    # Clean pour-over cup / filter server (replacing broken scale cutout)
    "item-11-ethiopia-v60.png": [
        "https://images.unsplash.com/photo-1545665225-b23b99e4d45e?auto=format&fit=crop&w=900&q=85",
        "https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&w=900&q=85",
    ],
    "item-12-kalita-colombia.png": [
        "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=85",
        "https://images.unsplash.com/photo-1507133750040-4a8f57021571?auto=format&fit=crop&w=900&q=85",
    ],
}

for fname, urls in JOBS.items():
    ok = False
    for u in urls:
        try:
            time.sleep(1.2)
            raw = download_bytes(u)
            if process_image_to_cutout(Image.open(io.BytesIO(raw)), fname):
                ok = True
                break
        except Exception as e:
            print(f"  [retry] {fname} ({u[:55]}...): {e}")
    if not ok:
        print(f"  [WARN] Could not regenerate {fname}")
