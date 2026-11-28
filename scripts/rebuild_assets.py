import io
import json
import os
import time
import urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
from rembg import new_session, remove

ROOT = r"c:\Users\Bao\OneDrive\Máy tính\templatecafe"
ASSET_DIR = os.path.join(ROOT, "public", "assets", "cafe")
DATA_DIR = os.path.join(ROOT, "src", "data")
os.makedirs(ASSET_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

# 1. Procedurally Render 3D Studio Blue Cyclorama Backdrops
def make_studio_cyclorama(filename: str, w: int, h: int, horizon_ratio: float, seed: int):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = (xx / w) * 2.0 - 1.0  # -1..1
    ny = (yy / h) * 2.0 - 1.0  # -1..1

    # Base deep cobalt -> vibrant royal blue studio key-light spotlight
    wall_r = np.full((h, w), 8.0, dtype=np.float32)
    wall_g = np.full((h, w), 54.0, dtype=np.float32)
    wall_b = np.full((h, w), 162.0, dtype=np.float32)

    # Radial spotlight centered slightly above tabletop
    spot_y = (horizon_ratio - 0.22) * 2.0 - 1.0
    dist2 = (nx / 0.85) ** 2 + ((ny - spot_y) / 0.72) ** 2
    spot = np.exp(-dist2 * 1.45)

    # Tabletop plane below horizon_ratio
    hy = int(h * horizon_ratio)
    table_mask = np.clip((yy - hy) / (h * 0.045), 0.0, 1.0)
    # Table receives stronger frontal sheen near center-front
    table_dist2 = (nx / 0.78) ** 2 + ((ny - (horizon_ratio * 2.0 - 0.82)) / 0.52) ** 2
    table_sheen = np.exp(-table_dist2 * 1.6)

    r = wall_r + spot * 24.0 + table_mask * (6.0 + table_sheen * 18.0)
    g = wall_g + spot * 44.0 + table_mask * (18.0 + table_sheen * 32.0)
    b = wall_b + spot * 62.0 + table_mask * (22.0 + table_sheen * 36.0)

    # Subtle horizon crease shadow
    crease = np.exp(-((yy - hy) / (h * 0.014)) ** 2) * 18.0
    r -= crease * 0.4
    g -= crease * 0.6
    b -= crease * 0.9

    # Edge vignette
    vig = np.clip((nx ** 2 * 0.45 + ny ** 2 * 0.35), 0.0, 1.0)
    r *= (1.0 - vig * 0.38)
    g *= (1.0 - vig * 0.34)
    b *= (1.0 - vig * 0.22)

    # Fine studio plaster / film grain
    grain = rng.normal(0.0, 2.8, size=(h // 2, w // 2, 1)).astype(np.float32)
    grain_img = Image.fromarray(np.clip(grain[:, :, 0] + 128, 0, 255).astype(np.uint8)).resize((w, h), Image.Resampling.BILINEAR)
    grain_arr = (np.asarray(grain_img, dtype=np.float32) - 128.0)

    rgb = np.stack([r + grain_arr, g + grain_arr, b + grain_arr], axis=-1)
    rgb = np.clip(rgb, 0, 255).astype(np.uint8)
    Image.fromarray(rgb, mode="RGB").save(os.path.join(ASSET_DIR, filename), "PNG", optimize=True)
    print(f"Studio cyclorama saved: {filename} ({w}x{h})")

make_studio_cyclorama("hero-texture.png", 1672, 941, 0.72, 42)
make_studio_cyclorama("card-texture.png", 1448, 1086, 0.76, 99)

# 2. Fetch Real Coffee Photos & Create Clean RGBA Cutouts via rembg
session = new_session("u2net")

def download_bytes(url: str) -> bytes:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) SundayBrew/1.0",
            "Accept": "image/*,*/*;q=0.8",
        },
    )
    with urllib.request.urlopen(req, timeout=18) as resp:
        return resp.read()

def make_clean_cutout(urls: list[str], out_filename: str, max_dim: int = 860) -> bool:
    dest = os.path.join(ASSET_DIR, out_filename)
    for url in urls:
        try:
            raw = download_bytes(url)
            if len(raw) < 8000:
                continue
            src = Image.open(io.BytesIO(raw))
            src.thumbnail((1200, 1200), Image.Resampling.LANCZOS)

            # If source already has real transparency (like Wikimedia transparent PNG), keep & trim it
            if src.mode in ("RGBA", "LA") or ("transparency" in src.info):
                rgba = src.convert("RGBA")
                alpha = np.asarray(rgba.getchannel("A"))
                ratio = float((alpha > 24).mean())
                if 0.08 <= ratio <= 0.85:
                    out = rgba
                else:
                    out = remove(src.convert("RGB"), session=session)
            else:
                out = remove(src.convert("RGB"), session=session)

            # Validate alpha coverage & trim tight bounding box
            alpha = np.asarray(out.getchannel("A"))
            mask = alpha > 28
            ratio = float(mask.mean())
            if ratio < 0.06 or ratio > 0.86:
                print(f"  [skip] {out_filename} alpha ratio={ratio:.2f} from {url[:60]}")
                continue

            ys, xs = np.where(mask)
            y0, y1 = int(ys.min()), int(ys.max()) + 1
            x0, x1 = int(xs.min()), int(xs.max()) + 1
            bw, bh = x1 - x0, y1 - y0
            pad = int(max(bw, bh) * 0.06)
            x0 = max(0, x0 - pad)
            y0 = max(0, y0 - pad)
            x1 = min(out.width, x1 + pad)
            y1 = min(out.height, y1 + pad)
            cropped = out.crop((x0, y0, x1, y1))

            # Gentle feather on hard edges + resize cleanly
            cropped.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
            cropped.save(dest, "PNG", optimize=True)
            print(f"  [OK] {out_filename}: {cropped.width}x{cropped.height} (fg={ratio:.2f})")
            return True
        except Exception as e:
            print(f"  [retry] {out_filename} err={e}")
            time.sleep(0.5)
    return False

# Curated verified Wikimedia + Unsplash URLs with fallback options per slot
CUTOUT_JOBS = {
    "hero-home-cutout.png": [
        "https://upload.wikimedia.org/wikipedia/commons/3/3a/Cup_of_Coffee_with_foam.png",
        "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=85",
    ],
    "hero-menu-cutout.png": [
        "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1000&q=85",
        "https://upload.wikimedia.org/wikipedia/commons/1/1e/Iced_Coffee_in_Glass_-_Sunshine_Coffee_-_Laramie_Cafe_%2853838344552%29.jpg",
    ],
    "hero-cafe-cutout.png": [
        "https://upload.wikimedia.org/wikipedia/commons/a/a2/Coffee_pour_over_using_Hario_cone.jpg",
        "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=1000&q=85",
    ],
    "hero-catering-cutout.png": [
        "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=85",
    ],
    "item-01-espresso.png": [
        "https://upload.wikimedia.org/wikipedia/commons/9/9d/Espresso_-_Evan_Swigart.jpg",
        "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=900&q=85",
    ],
    "item-02-flatwhite.png": [
        "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=900&q=85",
        "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=85",
    ],
    "item-03-cappuccino.png": [
        "https://upload.wikimedia.org/wikipedia/commons/d/d6/Cappuccino_with_latte_art_on_Coffee_Right_in_Brno%2C_Brno-City_District.jpg",
        "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=85",
    ],
    "item-04-cortado.png": [
        "https://upload.wikimedia.org/wikipedia/commons/1/14/Caffe_macchiato.jpg",
        "https://images.unsplash.com/photo-1485808778931-481bff461fa9?auto=format&fit=crop&w=900&q=85",
    ],
    "item-05-iced-latte.png": [
        "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=85",
        "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85",
    ],
    "item-06-cold-brew.png": [
        "https://upload.wikimedia.org/wikipedia/commons/d/df/Cold_Brew_Coffee.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/c/c6/Chameleon_Cold_Brew_Organic_Vanilla_Coffee_-_Glass_Bottle_%2852953262064%29.jpg",
    ],
    "item-07-espresso-tonic.png": [
        "https://upload.wikimedia.org/wikipedia/commons/1/1e/Iced_Coffee_in_Glass_-_Sunshine_Coffee_-_Laramie_Cafe_%2853838344552%29.jpg",
        "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85",
    ],
    "item-08-iced-mocha.png": [
        "https://upload.wikimedia.org/wikipedia/commons/f/f1/A_glass_of_Ipoh_iced_white_coffee.jpg",
        "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=85",
    ],
    "item-09-salted-cream.png": [
        "https://upload.wikimedia.org/wikipedia/commons/3/3e/Caff%C3%A8_macchiato_in_glass%2C_Natick%2C_Massachusetts%2C_USA.jpg",
        "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85",
    ],
    "item-10-oat-shaken.png": [
        "https://upload.wikimedia.org/wikipedia/commons/0/0e/Latte_macchiato_biscuits.jpg",
        "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=85",
    ],
    "item-11-ethiopia-v60.png": [
        "https://upload.wikimedia.org/wikipedia/commons/a/a2/Coffee_pour_over_using_Hario_cone.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/c/c2/Coffee_Pour_Over_Setup.jpg",
    ],
    "item-12-kalita-colombia.png": [
        "https://upload.wikimedia.org/wikipedia/commons/1/18/Coffee_pour_over_using_Hario_cone_2.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/c/c2/Coffee_Pour_Over_Setup.jpg",
    ],
    "item-13-iced-matcha.png": [
        "https://upload.wikimedia.org/wikipedia/commons/c/ce/Matcha_latte_in_tall_glass.jpg",
        "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=85",
    ],
    "item-14-hojicha-latte.png": [
        "https://images.unsplash.com/photo-1587532761135-7d503a67aa00?auto=format&fit=crop&w=900&q=85",
        "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=85",
    ],
    "item-15-affogato.png": [
        "https://upload.wikimedia.org/wikipedia/commons/a/ac/Affogato_al_Caffe.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/7/7a/Espresso_Affogato.JPG",
    ],
    "item-16-tiramisu.png": [
        "https://upload.wikimedia.org/wikipedia/commons/7/73/DSC_7219_Decadent_tiramisu_slice_topped_with_whipped_cream_toasted_almond_flakes_and_an_edible_violet_on_a_white_plate.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/8/84/DSC_7217_Decadent_tiramisu_square_topped_with_whipped_cream_a_ladyfinger_toasted_almond_slices_and_a_mint_sprig_-_a_perfect_bite_of_Italian_indulgence.jpg",
    ],
    "item-17-butter-croissant.png": [
        "https://upload.wikimedia.org/wikipedia/commons/2/2a/Croissant-Petr_Kratochvil.jpg",
        "https://images.unsplash.com/photo-1664642444083-afe4ccd1bab9?auto=format&fit=crop&w=900&q=85",
    ],
    "item-18-espresso-cookie.png": [
        "https://upload.wikimedia.org/wikipedia/commons/1/16/Choc-Chip-Cookie.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/4/41/6cookies.JPG",
    ],
}

failed = []
for fname, urls in CUTOUT_JOBS.items():
    ok = make_clean_cutout(urls, fname)
    if not ok:
        failed.append(fname)
    time.sleep(0.35)

print("Cutout failures:", failed)

# 3. Refresh Bright Warm Sunlit Editorial Photos
EDITORIAL_JOBS = {
    "about-barista.jpg": "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1200&q=85",
    "storefront.jpg": "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1400&q=85",
    "our-cafe-team.jpg": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=85",
}
for fname, url in EDITORIAL_JOBS.items():
    try:
        raw = download_bytes(url)
        img = Image.open(io.BytesIO(raw)).convert("RGB")
        # Gentle warm morning lift
        img = ImageEnhance.Brightness(img).enhance(1.06)
        img = ImageEnhance.Color(img).enhance(1.05)
        img.save(os.path.join(ASSET_DIR, fname), "JPEG", quality=88)
        print(f"  [OK] editorial {fname}")
    except Exception as e:
        print(f"  [warn] editorial {fname}: {e}")

# 4. Craft Organic Die-Cut Hand-Drawn Café Stickers (ZERO dashed circles!)
def save_svg(filename: str, content: str):
    with open(os.path.join(ASSET_DIR, filename), "w", encoding="utf-8") as f:
        f.write(content.strip() + "\n")

def make_diecut_sticker(filename: str, body_svg: str, sparkle_pos=(112, 24)):
    sx, sy = sparkle_pos
    save_svg(filename, f"""
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 144" fill="none">
  <defs>
    <filter id="diecut" x="-20%" y="-20%" width="140%" height="140%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="8" result="dilated"/>
      <feFlood flood-color="#fff9ec" result="cream"/>
      <feComposite in="cream" in2="dilated" operator="in" result="outline"/>
      <feMerge>
        <feMergeNode in="outline"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <g filter="url(#diecut)">
    {body_svg}
    <path d="M{sx} {sy-10} L{sx+3} {sy-3} L{sx+10} {sy} L{sx+3} {sy+3} L{sx} {sy+10} L{sx-3} {sy+3} L{sx-10} {sy} L{sx-3} {sy-3} Z" fill="#e5f36d" stroke="#0944ba" stroke-width="2.5" stroke-linejoin="round"/>
  </g>
</svg>
""")

# BREW CLUB Puff Cloud Badge (matching CRUMB CLUB style)
save_svg("sticker-brew-club.svg", """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150" fill="none">
  <defs>
    <filter id="club-cut" x="-15%" y="-15%" width="130%" height="130%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/>
      <feFlood flood-color="#fff9ec" result="c"/>
      <feComposite in="c" in2="d" operator="in" result="o"/>
      <feMerge>
        <feMergeNode in="o"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <g filter="url(#club-cut)">
    <path d="M36 48 C24 30 48 16 68 24 C84 10 110 14 118 28 C140 20 162 40 150 62 C164 82 146 112 122 108 C108 128 74 128 60 112 C34 118 18 96 28 74 C16 64 22 50 36 48 Z" fill="#e5f36d"/>
    <text x="89" y="64" text-anchor="middle" fill="#0944ba" font-family="'Lilita One', 'Arial Black', sans-serif" font-size="34" letter-spacing="-1">BREW</text>
    <text x="89" y="96" text-anchor="middle" fill="#0944ba" font-family="'Lilita One', 'Arial Black', sans-serif" font-size="34" letter-spacing="-1">CLUB</text>
    <circle cx="72" cy="110" r="3.8" fill="#0944ba"/>
    <circle cx="88" cy="113" r="3.8" fill="#0944ba"/>
    <circle cx="104" cy="109" r="3.8" fill="#0944ba"/>
  </g>
</svg>
""")

make_diecut_sticker("sticker-latte.svg", """
  <path d="M36 58 H96 V86 C96 105 82 116 66 116 C50 116 36 105 36 86 Z" fill="#fff9ec" stroke="#0944ba" stroke-width="5" stroke-linejoin="round"/>
  <path d="M96 66 H107 C114 66 118 72 118 79 C118 86 114 92 107 92 H96" stroke="#0944ba" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="66" cy="58" rx="30" ry="8" fill="#0944ba"/>
  <path d="M66 62 C66 62 56 56 56 51 C56 48 60 46 63 49 C65 50 66 52 66 52 C66 52 67 50 69 49 C72 46 76 48 76 51 C76 56 66 62 66 62 Z" fill="#fff9ec"/>
  <path d="M26 118 H106" stroke="#0944ba" stroke-width="5" stroke-linecap="round"/>
  <path d="M54 38 C52 29 60 24 58 16 M76 38 C74 29 82 24 80 16" stroke="#0944ba" stroke-width="4.5" stroke-linecap="round"/>
""", sparkle_pos=(112, 32))

make_diecut_sticker("sticker-iced.svg", """
  <path d="M46 44 H98 L90 118 H54 Z" fill="#fff9ec" stroke="#0944ba" stroke-width="5" stroke-linejoin="round"/>
  <path d="M51 74 H93 L89 114 H55 Z" fill="#0944ba" opacity="0.9"/>
  <path d="M40 44 H104" stroke="#0944ba" stroke-width="6" stroke-linecap="round"/>
  <path d="M84 18 L74 44" stroke="#0944ba" stroke-width="6" stroke-linecap="round"/>
  <rect x="57" y="54" width="13" height="13" rx="3" fill="#e5f36d" stroke="#0944ba" stroke-width="3" transform="rotate(12 63 60)"/>
  <rect x="74" y="62" width="13" height="13" rx="3" fill="#fff9ec" stroke="#0944ba" stroke-width="3" transform="rotate(-14 80 68)"/>
""", sparkle_pos=(30, 34))

make_diecut_sticker("sticker-pourover.svg", """
  <path d="M44 36 H100 L82 68 H62 Z" fill="#e5f36d" stroke="#0944ba" stroke-width="5" stroke-linejoin="round"/>
  <path d="M50 70 H94 L104 114 H40 Z" fill="#fff9ec" stroke="#0944ba" stroke-width="5" stroke-linejoin="round"/>
  <path d="M46 90 H98 L102 111 H42 Z" fill="#0944ba"/>
  <path d="M96 76 H109 C115 76 118 82 118 90 C118 98 114 104 107 104 H102" stroke="#0944ba" stroke-width="5" stroke-linecap="round"/>
""", sparkle_pos=(28, 42))

make_diecut_sticker("sticker-beans.svg", """
  <g transform="translate(36,36) rotate(-18 22 28)">
    <ellipse cx="22" cy="28" rx="19" ry="26" fill="#0944ba" stroke="#0944ba" stroke-width="4"/>
    <path d="M22 6 C14 22 30 34 22 50" stroke="#fff9ec" stroke-width="4.5" stroke-linecap="round"/>
  </g>
  <g transform="translate(68,50) rotate(20 22 28)">
    <ellipse cx="22" cy="28" rx="19" ry="26" fill="#fff9ec" stroke="#0944ba" stroke-width="5"/>
    <path d="M22 6 C15 22 29 34 22 50" stroke="#0944ba" stroke-width="4.5" stroke-linecap="round"/>
  </g>
""", sparkle_pos=(108, 30))

make_diecut_sticker("sticker-moka.svg", """
  <path d="M52 34 H92 L85 64 H59 Z" fill="#fff9ec" stroke="#0944ba" stroke-width="5" stroke-linejoin="round"/>
  <path d="M58 66 H86 L97 114 H47 Z" fill="#e5f36d" stroke="#0944ba" stroke-width="5" stroke-linejoin="round"/>
  <path d="M90 42 H106 C112 42 114 54 108 64" stroke="#0944ba" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M44 42 L52 48" stroke="#0944ba" stroke-width="5" stroke-linecap="round"/>
  <circle cx="72" cy="26" r="6" fill="#0944ba"/>
""", sparkle_pos=(32, 82))

make_diecut_sticker("sticker-portafilter.svg", """
  <g transform="rotate(-14 72 72)">
    <rect x="24" y="54" width="42" height="28" rx="6" fill="#fff9ec" stroke="#0944ba" stroke-width="5"/>
    <path d="M66 68 H118" stroke="#0944ba" stroke-width="14" stroke-linecap="round"/>
    <path d="M38 82 V96 M52 82 V96" stroke="#0944ba" stroke-width="5" stroke-linecap="round"/>
  </g>
""", sparkle_pos=(112, 34))

make_diecut_sticker("sticker-heart-cup.svg", """
  <path d="M72 34 C46 34 32 54 32 74 C32 96 50 112 72 112 C94 112 112 96 112 74 C112 54 98 34 72 34 Z" fill="#fff9ec" stroke="#0944ba" stroke-width="5"/>
  <path d="M72 90 C72 90 50 76 50 62 C50 54 57 50 64 55 C68 58 72 62 72 62 C72 62 76 58 80 55 C87 50 94 54 94 62 C94 76 72 90 72 90 Z" fill="#0944ba"/>
  <circle cx="90" cy="46" r="4" fill="#0944ba"/>
""", sparkle_pos=(28, 36))

make_diecut_sticker("sticker-takeaway.svg", """
  <path d="M44 46 H100 L93 116 H51 Z" fill="#fff9ec" stroke="#0944ba" stroke-width="5" stroke-linejoin="round"/>
  <path d="M40 38 H104 L100 46 H44 Z" fill="#0944ba"/>
  <path d="M48 68 H96 L93 92 H51 Z" fill="#e5f36d" stroke="#0944ba" stroke-width="4"/>
  <circle cx="72" cy="80" r="6" fill="#0944ba"/>
""", sparkle_pos=(114, 32))

make_diecut_sticker("sticker-croissant.svg", """
  <path d="M24 84 C32 46 58 38 72 38 C86 38 112 46 120 84 C106 100 38 100 24 84 Z" fill="#fff9ec" stroke="#0944ba" stroke-width="5" stroke-linejoin="round"/>
  <path d="M50 44 V94 M72 38 V96 M94 44 V94" stroke="#0944ba" stroke-width="4.5" stroke-linecap="round"/>
""", sparkle_pos=(112, 30))

make_diecut_sticker("sticker-matcha.svg", """
  <path d="M42 52 H102 V88 C102 106 88 116 72 116 C56 116 42 106 42 88 Z" fill="#e5f36d" stroke="#0944ba" stroke-width="5"/>
  <path d="M52 28 L66 56 M72 24 L72 56 M92 28 L78 56" stroke="#0944ba" stroke-width="4.5" stroke-linecap="round"/>
""", sparkle_pos=(30, 34))

# 5. Category Icons (Bold hand-drawn royal-blue illustrations)
save_svg("cat-all.svg", """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none">
  <path d="M12 22 H40 V40 C40 49 34 55 26 55 C18 55 12 49 12 40 Z" fill="#fff9ec" stroke="#0944ba" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M40 27 H46 C49 27 51 30 51 34 C51 38 49 41 46 41 H40" stroke="#0944ba" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M38 14 H58 L54 56 H42 Z" fill="#fff9ec" stroke="#0944ba" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M52 6 L49 14" stroke="#0944ba" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M10 59 H60" stroke="#0944ba" stroke-width="3.5" stroke-linecap="round"/>
</svg>
""")
save_svg("cat-espresso.svg", """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none">
  <path d="M16 26 H48 V41 C48 51 40 57 32 57 C24 57 16 51 16 41 Z" fill="#fff9ec" stroke="#0944ba" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M48 31 H55 C59 31 61 34 61 38 C61 42 59 45 55 45 H48" stroke="#0944ba" stroke-width="3.5" stroke-linecap="round"/>
  <ellipse cx="32" cy="26" rx="16" ry="5" fill="#0944ba"/>
  <path d="M10 60 H54" stroke="#0944ba" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M26 16 C25 11 29 9 28 5 M37 16 C36 11 40 9 39 5" stroke="#0944ba" stroke-width="3" stroke-linecap="round"/>
</svg>
""")
save_svg("cat-cold.svg", """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none">
  <path d="M21 20 H51 L46 60 H26 Z" fill="#fff9ec" stroke="#0944ba" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M24 38 H48 L46 58 H26 Z" fill="#0944ba" opacity="0.22"/>
  <path d="M17 20 H55" stroke="#0944ba" stroke-width="4" stroke-linecap="round"/>
  <path d="M43 7 L38 20" stroke="#0944ba" stroke-width="4" stroke-linecap="round"/>
  <rect x="27" y="28" width="9" height="9" rx="2" stroke="#0944ba" stroke-width="2.5" transform="rotate(10 31 32)"/>
  <rect x="37" y="34" width="9" height="9" rx="2" stroke="#0944ba" stroke-width="2.5" transform="rotate(-12 41 38)"/>
</svg>
""")
save_svg("cat-pourover.svg", """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none">
  <path d="M18 14 H54 L42 34 H30 Z" fill="#fff9ec" stroke="#0944ba" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M25 36 H47 L53 58 H19 Z" fill="#fff9ec" stroke="#0944ba" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M22 46 H50 L52 56 H20 Z" fill="#0944ba" opacity="0.22"/>
  <path d="M49 40 H57 C60 40 61 46 59 52" stroke="#0944ba" stroke-width="3.5" stroke-linecap="round"/>
</svg>
""")
save_svg("cat-bites.svg", """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none">
  <path d="M12 44 C18 22 30 18 36 18 C42 18 54 22 60 44 C52 54 20 54 12 44 Z" fill="#fff9ec" stroke="#0944ba" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M26 22 V48 M36 18 V50 M46 22 V48" stroke="#0944ba" stroke-width="3" stroke-linecap="round"/>
</svg>
""")

# 6. Update CMS JSON Defaults & Live Store
with open(os.path.join(DATA_DIR, "cms-default.json"), "r", encoding="utf-8") as f:
    cms = json.load(f)

cms["brand"]["footerWordmark"] = "CREMA"
cms["assets"]["heroHomeCutout"] = "/assets/cafe/hero-home-cutout.png"
cms["assets"]["heroMenuCutout"] = "/assets/cafe/hero-menu-cutout.png"
cms["assets"]["heroCafeCutout"] = "/assets/cafe/hero-cafe-cutout.png"
cms["assets"]["heroCateringCutout"] = "/assets/cafe/hero-catering-cutout.png"
cms["stickers"]["aboutSticker"] = {
    "id": "about-sticker",
    "label": "Latte Art Sticker",
    "image": "/assets/cafe/sticker-latte.svg",
    "rotation": 6,
}

png_map = [
    "/assets/cafe/item-01-espresso.png",
    "/assets/cafe/item-02-flatwhite.png",
    "/assets/cafe/item-03-cappuccino.png",
    "/assets/cafe/item-04-cortado.png",
    "/assets/cafe/item-05-iced-latte.png",
    "/assets/cafe/item-06-cold-brew.png",
    "/assets/cafe/item-07-espresso-tonic.png",
    "/assets/cafe/item-08-iced-mocha.png",
    "/assets/cafe/item-09-salted-cream.png",
    "/assets/cafe/item-10-oat-shaken.png",
    "/assets/cafe/item-11-ethiopia-v60.png",
    "/assets/cafe/item-12-kalita-colombia.png",
    "/assets/cafe/item-13-iced-matcha.png",
    "/assets/cafe/item-14-hojicha-latte.png",
    "/assets/cafe/item-15-affogato.png",
    "/assets/cafe/item-16-tiramisu.png",
    "/assets/cafe/item-17-butter-croissant.png",
    "/assets/cafe/item-18-espresso-cookie.png",
]
for idx, item in enumerate(cms["menuItems"]):
    if idx < len(png_map):
        item["image"] = png_map[idx]

for target_name in ("cms-default.json", "cms-store.json"):
    with open(os.path.join(DATA_DIR, target_name), "w", encoding="utf-8") as f:
        json.dump(cms, f, indent=2, ensure_ascii=False)

print("CMS JSON updated to photographic PNG cutouts + CREMA wordmark!")
