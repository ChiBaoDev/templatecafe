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

    # Clean 1px edge halo & smooth edge slightly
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

def run_job(out_filename: str, sources: list[str]):
    for src_ref in sources:
        try:
            if src_ref.startswith("http"):
                time.sleep(1.5)
                raw = download_bytes(src_ref)
                img = Image.open(io.BytesIO(raw))
            else:
                img = Image.open(os.path.join(ASSET_DIR, src_ref))
            if process_image_to_cutout(img, out_filename):
                return True
        except Exception as e:
            print(f"  [retry] {out_filename} ({src_ref[:50]}): {e}")
    return False

JOBS = {
    # 3/4 side-angle ceramic coffee cup on saucer for Home Hero
    "hero-home-cutout.png": [
        "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=85",
    ],
    # Unbranded clean cortado / macchiato cup
    "item-04-cortado.png": [
        "https://images.unsplash.com/photo-1485808778931-481bff461fa9?auto=format&fit=crop&w=900&q=85",
        "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=85",
    ],
    # Cold brew glass / bottle
    "item-06-cold-brew.png": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/Cold_Brew_Coffee.jpg/800px-Cold_Brew_Coffee.jpg",
        "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=85",
    ],
    # Clean unbranded ceramic latte cup for hojicha
    "item-14-hojicha-latte.png": [
        "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=85",
        "stack-1.jpg",
    ],
    # Affogato
    "item-15-affogato.png": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/Affogato_al_Caffe.jpg/800px-Affogato_al_Caffe.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Espresso_Affogato.JPG/800px-Espresso_Affogato.JPG",
    ],
    # Tiramisu
    "item-16-tiramisu.png": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/DSC_7219_Decadent_tiramisu_slice_topped_with_whipped_cream_toasted_almond_flakes_and_an_edible_violet_on_a_white_plate.jpg/800px-DSC_7219_Decadent_tiramisu_slice_topped_with_whipped_cream_toasted_almond_flakes_and_an_edible_violet_on_a_white_plate.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/DSC_7217_Decadent_tiramisu_square_topped_with_whipped_cream_a_ladyfinger_toasted_almond_slices_and_a_mint_sprig_-_a_perfect_bite_of_Italian_indulgence.jpg/800px-DSC_7217_Decadent_tiramisu_square_topped_with_whipped_cream_a_ladyfinger_toasted_almond_slices_and_a_mint_sprig_-_a_perfect_bite_of_Italian_indulgence.jpg",
    ],
    # Chocolate chip cookie
    "item-18-espresso-cookie.png": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Choc-Chip-Cookie.jpg/800px-Choc-Chip-Cookie.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/6cookies.JPG/800px-6cookies.JPG",
    ],
    # Distinct coffee bag / catering pack for Catering Hero
    "hero-catering-cutout.png": [
        "box-6.jpg",
        "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=1000&q=85",
    ],
    # Distinct matcha green tea glass
    "item-13-iced-matcha.png": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Matcha_latte_in_tall_glass.jpg/800px-Matcha_latte_in_tall_glass.jpg",
    ],
    # Distinct pour-over setup
    "item-12-kalita-colombia.png": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Coffee_Pour_Over_Setup.jpg/800px-Coffee_Pour_Over_Setup.jpg",
    ],
}

for fname, srcs in JOBS.items():
    run_job(fname, srcs)

# Clean edge halo on all remaining PNG cutouts too
for fname in os.listdir(ASSET_DIR):
    if not fname.endswith(".png") or "texture" in fname or fname in JOBS:
        continue
    p = os.path.join(ASSET_DIR, fname)
    im = Image.open(p).convert("RGBA")
    arr = np.array(im)
    a = arr[:, :, 3]
    kernel = np.ones((3, 3), np.uint8)
    eroded = cv2.erode(a, kernel, iterations=1)
    blurred = cv2.GaussianBlur(eroded, (3, 3), 0)
    arr[:, :, 3] = np.where(a < 24, 0, blurred)
    Image.fromarray(arr).save(p, "PNG", optimize=True)

print("All cutouts finalized & edge-cleaned!")
