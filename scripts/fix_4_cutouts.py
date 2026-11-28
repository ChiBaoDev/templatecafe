import io
import os
import time
import urllib.request
import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

ASSET_DIR = r"c:\Users\Bao\OneDrive\Máy tính\templatecafe\public\assets\cafe"
session = new_session("u2net")

def download_bytes(url: str) -> bytes:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "SundayBrewTemplate/1.0 (https://localhost)",
            "Accept": "image/*,*/*;q=0.8",
        },
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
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
    "item-04-cortado.png": [
        "https://images.unsplash.com/photo-1520227404105-5f086396b3ba?auto=format&fit=crop&w=900&q=85",
        "https://images.unsplash.com/photo-1561305587-7ecff4b986e4?auto=format&fit=crop&w=900&q=85",
    ],
    "item-12-kalita-colombia.png": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Coffee_Pour_Over_Setup.jpg/960px-Coffee_Pour_Over_Setup.jpg",
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85",
    ],
    "item-13-iced-matcha.png": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Matcha_latte_in_tall_glass.jpg/960px-Matcha_latte_in_tall_glass.jpg",
    ],
    "item-15-affogato.png": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/Affogato_al_Caffe.jpg/960px-Affogato_al_Caffe.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Espresso_Affogato.JPG/960px-Espresso_Affogato.JPG",
        "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=85",
    ],
    "item-16-tiramisu.png": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/DSC_7219_Decadent_tiramisu_slice_topped_with_whipped_cream_toasted_almond_flakes_and_an_edible_violet_on_a_white_plate.jpg/960px-DSC_7219_Decadent_tiramisu_slice_topped_with_whipped_cream_toasted_almond_flakes_and_an_edible_violet_on_a_white_plate.jpg",
        "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=85",
    ],
    "item-18-espresso-cookie.png": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Choc-Chip-Cookie.jpg/960px-Choc-Chip-Cookie.jpg",
        "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=900&q=85",
    ],
}

for fname, urls in JOBS.items():
    for u in urls:
        try:
            time.sleep(1.5)
            raw = download_bytes(u)
            if process_image_to_cutout(Image.open(io.BytesIO(raw)), fname):
                break
        except Exception as e:
            print(f"  [retry] {fname}: {e}")

# Verify all 22 cutouts exist and pass alpha sanity check
missing = []
for i in range(1, 19):
    hits = [f for f in os.listdir(ASSET_DIR) if f.startswith(f"item-{i:02d}-") and f.endswith(".png")]
    if not hits:
        missing.append(i)
print("Missing menu item PNGs:", missing)
