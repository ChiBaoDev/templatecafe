# BẢN ĐẶC TẢ SỬA LỖI GIAO DIỆN (VISUAL AUDIT & REBUILD SPEC)
**Mục tiêu:** Đưa bản clone tại workspace `templatecafe` tiệm cận 1:1 về thị giác, bố cục, tỷ lệ, chất liệu ảnh và hiệu ứng với trang gốc `https://cloudy-estimate-763565.framer.app/` (chủ đề Quán Cà Phê + giữ nguyên hệ thống `/cms`).

Tài liệu này được trích xuất trực tiếp từ DOM, CSS presets, SVG paths và ảnh chụp đối chiếu từng section ở `1440×900` & `390×844` giữa trang gốc và bản clone hiện tại.

---

## TÓM TẮT 7 NGUYÊN NHÂN KHIẾN BẢN CLONE HIỆN TẠI TRÔNG XẤU & KHÁC HẲN BẢN GỐC

1. **Ảnh sản phẩm & Sticker đang là SVG hoạt hình 2D viền đen dày thay vì ảnh chụp Studio tách nền + Sticker die-cut vẽ tay.** Đây là lỗi thị giác nặng nhất (~60% độ đẹp của web gốc nằm ở ảnh chụp thật tách nền đặt trên phông studio xanh có chiều sâu ánh sáng).
2. **Phông nền xanh (`hero-texture.png`, `card-texture.png`) bị làm phẳng lì:** Bản gốc dùng ảnh chụp phông nền studio 3D (tường xanh + mặt bàn xanh có đường chân trời + quầng sáng spotlight ở tâm + lớp gradient tối viền), trong khi bản clone tô màu `#0944ba` phẳng rồi phủ noise mờ.
3. **Hero Trang chủ (`/`) bị xếp dọc căn giữa thay vì bố cục Poster bất đối xứng 4 góc (`100vh`)**, và dải ruy-băng SVG bị nhốt trong khung nhỏ thay vì vắt ngang toàn màn hình (`1425×900`) lồng **trước & sau** vật thể (3D interlock).
4. **Sai bố cục hàng loạt Section:**
   - **About:** Tiêu đề phải là cỡ `97px` trải ngang toàn bộ phía trên, cột phải có sticker minh họa phía trên chữ.
   - **Best Sellers:** Tiêu đề `97px` căn giữa, dải card phải tràn full-bleed ra ngoài mép màn hình (không dùng thanh scrollbar ngang thô), chữ & giá trong card căn giữa, tên món màu `#102a56`.
   - **Come on in (Visit):** Phải là tiêu đề `97px` căn giữa → Ảnh mặt tiền lớn full-width ở trên → Khung thẻ viền xanh mảnh chứa địa chỉ + bảng giờ `Lilita One` ở dưới (hiện đang chia 2 cột sai hẳn).
   - **FAQ Section:** Bản gốc có **nền màu kem `#fff9ec`** nối liền mạch từ Visit → Ticker → FAQ → Photo Stack. Bản clone tô nền xanh `#0944ba` làm trang bị tối và đứt khúc.
   - **Catering Boxes & Form:** Thẻ Box of 6/12 trong bản gốc là thẻ ngang (ảnh trái, chữ phải, viền mảnh, không đổ bóng đen dày); Form nằm trực tiếp trên nền kem thay vì đóng hộp trắng đổ bóng.
5. **Hình học SVG bị vẽ sai:**
   - **ScallopedButton:** Dùng `preserveAspectRatio="none"` kéo giãn 5 múi nhọn làm nút dài bị bẹt múi, lại thêm `drop-shadow` đen làm bẩn nền.
   - **ScallopedWave:** Vòm sóng thưa và bị hở khe tam giác trắng ở đáy section xanh.
6. **Footer lệch tỷ lệ nghiêm trọng:** Chữ wordmark ở đáy bản gốc cao tới **`422px`** (chiếm trọn chiều ngang `1289px / 1440px`), tiêu đề cột màu trắng kem `#fff9ec` (không phải vàng), không có đường `border-top` cắt ngang.
7. **Chi tiết thừa gây rối giao diện:** Nút `"CMS"` chèn thẳng vào thanh menu chính, nút `"Next card (1/2) →"` chèn vào trong CardStack, nút `"Pause stickers"` nằm chình ình giữa khoảng trắng của Sticker Marquee.

---

## HƯỚNG DẪN SỬA CHI TIẾT TỪNG HẠNG MỤC CHO AGENT TIẾP THEO

### PHẦN 1: THAY THẾ TOÀN BỘ ASSET (ẢNH STUDIO TÁCH NỀN, NỀN CYCLORAMA & STICKER DIE-CUT)
**File liên quan:** `public/assets/cafe/*`, `src/data/cms-default.json`, `src/data/cms-store.json`

1. **Phông nền Studio Xanh (`hero-texture.png` `1672×941` & `card-texture.png` `1448×1086`):**
   - Không dùng noise phẳng. Cần tạo/render ảnh phông studio thật:
     - `hero-texture.png`: Phông tường xanh cobalt (`#0944ba` → `#062c80` ở góc), có mặt bàn ngang ở khoảng `72%` chiều cao ảnh với ánh sáng spotlight chiếu sáng vùng trung tâm (`#1d63dc`) và đổ bóng mềm trên mặt bàn.
     - Trong CSS của Hero (`HomePage.tsx`, `MenuPage.tsx`, `OurCafePage.tsx`, `CateringPage.tsx`), áp đúng 2 lớp phủ như bản gốc (`.framer-r78mb5` & `.framer-1rq8gqg`):
       ```css
       .hero-bg-image-wrap {
         position: absolute;
         inset: 0;
         pointer-events: none;
         z-index: 0;
         -webkit-mask: linear-gradient(#000 79%, transparent 100%);
         mask: linear-gradient(#000 79%, transparent 100%);
       }
       .hero-bg-shade {
         position: absolute;
         inset: 0;
         pointer-events: none;
         z-index: 0;
         background: linear-gradient(
           #07132385 0%,
           #0713233d 23%,
           #07132300 42%,
           #0713231f 63%,
           #071323a3 100%
         );
       }
       ```
     - `card-texture.png`: Ảnh nền studio xanh dương cho khung `382×280px` có quầng sáng trung tâm rõ rệt và mặt bàn nhẹ phía dưới `78%`.
2. **4 Ảnh Hero Cutout & 18 Ảnh Món Menu (BẮT BUỘC LÀ ẢNH CHỤP STUDIO TÁCH NỀN TRONG SUỐT PNG/WEBP):**
   - Xóa toàn bộ `hero-*-cutout.svg` và `item-01..18-*.svg` kiểu hoạt hình viền đen.
   - Tạo bằng модель tạo ảnh (khi có quota) hoặc dùng bộ ảnh chụp thật sản phẩm cà phê trên nền trắng rồi tách nền alpha sạch (`rembg` / `birefnet`), độ phân giải tối thiểu `1024×1024` PNG RGBA:
     - `hero-home`: Tách sứ kem dày đựng Cappuccino/Latte art rosetta đặt trên khay gỗ nhỏ, góc máy 3/4 ngang tầm mắt (tương đương ảnh croissant trên thớt gỗ `PRiU7XwDFZreQHeaRPKKoWEMgQ.png`).
     - `hero-menu`: Ly thủy tinh đá Iced Latte / Espresso Tonic đặt trên thớt gỗ có vài hạt cà phê rang rơi cạnh.
     - `hero-cafe`: Bình thủy tinh Pour-over V60 sóng sánh cà phê hổ phách đặt cạnh túi giấy kraft hạt cà phê màu xanh-kem.
     - `hero-catering`: Hộp giấy cứng màu xanh royal (`#0944ba`) mở nắp đựng 6 ly cà phê/bánh kèm bình cold brew.
     - `item-01` → `item-18`: 18 ảnh chụp thật tách nền từng món (espresso, flat white, cappuccino, cortado, iced latte, cold brew, espresso tonic, mocha, matcha, v60, tiramisu, croissant, cookie...).
3. **Bộ Sticker Die-Cut Vẽ Tay (`sticker-*.svg` hoặc `.webp`):**
   - Bỏ hoàn toàn khung tròn viền nét đứt đồng phục!
   - Mỗi sticker phải có **đường bao trắng/kem (`#fff9ec`) dày `8–10px` bo sát theo hình dáng tự nhiên của vật thể** (dùng `<filter>` SVG `feMorphology operator="dilate" radius="6"` tô màu `#fff9ec` phía sau nét vẽ `#0944ba`, hoặc vẽ path bao ngoài tự nhiên):
     - Sticker `BREW CLUB` (tương đương `CRUMB CLUB`): Chữ bong bóng tròn mập 2 dòng màu `#0944ba`, bọc nền lượn sóng màu vàng `#e5f36d` + viền ngoài màu kem `#fff9ec` + 3 chấm tròn nhỏ bên dưới.
     - Các sticker khác (tách latte bốc khói, ấm moka, phễu V60, túi hạt cà phê, ly đá ống hút, bánh quy trái tim cắn dở, tay cầm portafilter): chỉ dùng nét cọ xanh `#0944ba` dày `4–5px` trên nền đặc `#fff9ec`, thêm 1 ngôi sao 4 cánh nhỏ màu vàng `#e5f36d` viền xanh ở góc giống sticker Pretzel của bản gốc.
4. **Ảnh Editorial (`about-barista.jpg`, `storefront.jpg`, `our-cafe-team.jpg`):**
   - Chọn/tạo ảnh có **ánh nắng ấm buổi sáng, tường kem `#fff9ec`, tạp dề hoặc cửa sơn màu xanh dương `#0944ba`** để ăn nhập tuyệt đối với bảng màu trang (tránh ảnh quán tối màu đen/xám lạnh).

---

### PHẦN 2: SỬA HERO TRANG CHỦ (`src/pages/HomePage.tsx` & `src/components/common/HeroRibbon.tsx`)

**Thông số đo chính xác từ trang gốc ở `1440×900`:**
- Section `#hero`: `min-height: 100vh` (`900px`), `width: 100%`, `position: relative`, `overflow: visible` (chỉ clip phần ngang ở wrapper ngoài để sóng đáy `bottom: -28px` không bị cắt).
- Container trong `.hero-inner`: `max-width: 1440px; min-height: 100vh; margin: 0 auto; padding: 120px 72px 56px; display: flex; flex-direction: column; justify-content: space-between; position: relative; z-index: 4; pointer-events: none;` (bật `pointer-events: auto` cho link/button).
- **Góc trên-trái:**
  - `H1`: `max-width: 514px` (`450px` ở tablet, `350px` ở mobile), `text-align: left`, `font-size: 97px`, `line-height: 0.85em`, `letter-spacing: -0.04em`, `color: #fff9ec`. Nội dung ngắt 2 dòng: `"A little roast,\nA lot of joy"`.
- **Hàng đáy Hero (`display: flex; justify-content: space-between; align-items: flex-end; width: 100%`):**
  - **Trái (`x: 72px`):** `<ScallopedButton to="/menu" variant="citron">Explore the menu</ScallopedButton>` (`height: 59px`).
  - **Phải (`width: 401px`):** `<p>` mô tả `font-family: Inter; font-size: 18px; line-height: 1.5em; letter-spacing: -0.02em; color: #fff9ec; text-align: left; margin: 0;`.
- ** Cụm Trung tâm + Ruy-băng 3D Lồng Nhau (3 Layers):**
  - **Layer 1 — Ribbon phía sau (`z-index: 1`, phủ toàn bộ Hero `position: absolute; inset: 0`):**
    ```tsx
    <svg
      aria-hidden="true"
      viewBox="0 0 1425 900"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none', zIndex: 1 }}
    >
      <motion.path
        d="M -171 428.37 C 165.54 537.82 384.32 334.56 689.71 334.56 C 1008.77 334.56 1068.02 432.28 926.73 518.28 C 780.87 612.09 484.6 619.91 484.6 514.37 C 484.6 424.46 794.54 428.37 922.17 549.55 C 1113.6 694.17 1325.25 658.99 1545 647.27"
        fill="none"
        stroke="#fff9ec"
        strokeWidth={30}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
    ```
  - **Layer 2 — Ảnh tách cà phê trung tâm (`z-index: 2`):**
    `position: absolute; left: 50%; top: 49%; width: 430px; height: 391px; transform: translate(-50%, -50%); object-fit: contain;`
  - **Layer 3 — Đoạn Ribbon đè lên mặt trước tách cà phê (`z-index: 3`, tạo hiệu ứng ruy-băng quấn vòng quanh vật thể):**
    ```tsx
    <svg
      aria-hidden="true"
      viewBox="0 0 1425 900"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none', zIndex: 3 }}
    >
      <motion.path
        d="M 926.73 518.28 C 780.87 612.09 484.6 619.91 484.6 514.37"
        fill="none"
        stroke="#fff9ec"
        strokeWidth={30}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.55, duration: 0.3 }}
      />
    </svg>
    ```
  - **Vị trí 2 Sticker trên Hero:**
    - `BREW CLUB` badge: `position: absolute; right: 11%; top: 34%; width: 175px; z-index: 4; transform: rotate(-6deg);`
    - Sticker phụ: `position: absolute; left: 26%; top: 36%; width: 135px; z-index: 4; transform: rotate(-10deg);`
- **Mobile (`<=809.98px`) cho Hero:** Chuyển sang xếp dọc: `H1` (`57px`) ở trên → Cụm ảnh + ruy-băng ở giữa → Nút `"Explore the menu"` ở dưới trái & mô tả ở dưới.

---

### PHẦN 3: SỬA CÁC SECTION TRÊN TRANG CHỦ & COMPONENT DÙNG CHUNG

#### 1. About Section (`src/pages/HomePage.tsx`)
- **Bố cục chuẩn:**
  - Container `max-width: 1440px; padding: 160px 72px 96px;`
  - **Hàng 1:** Tiêu đề `H2` nhưng dùng **class `.text-h1` (`97px` Desktop / `88px` Tablet / `57px` Mobile, màu `#0944ba`, căn trái, rộng `100%`, `margin-bottom: 56px`)**: `"A little steam.\nA lot of Sunday."`
  - **Hàng 2 (Grid 2 cột `1.1fr 0.9fr`, `gap: 80px`, `align-items: center`):**
    - Cột trái: Ảnh `615×461px` (`border-radius: 16px`, **bỏ `box-shadow` đậm**).
    - Cột phải: Trên cùng có **1 sticker café nét vẽ tay (`width: 130px`, nghiêng `6deg`)**, dưới là 2 đoạn văn (`Inter 20px`, màu `#0944ba` hoặc `#102a56`, `line-height: 1.5`), dưới cùng là `<ScallopedButton to="/our-cafe" variant="blue">Our café</ScallopedButton>`.

#### 2. Best Sellers Section (`src/pages/HomePage.tsx` & `src/components/menu/ProductCard.tsx`)
- **Section Layout:**
  - Tiêu đề `"Our Best Seller"` dùng cỡ **`97px` (`Lilita One`), màu `#0944ba`, căn GIỮA (`text-align: center`)**!
  - Dải 6 thẻ sản phẩm nằm trong container **full-bleed `width: 100vw`** (không giới hạn `1200px`), ẩn thanh cuộn (`scrollbar-width: none` + `::-webkit-scrollbar { display: none }`), hỗ trợ kéo chuột ngang (`drag="x"` hoặc scroll mượt) kèm mask mờ nhẹ ở 2 mép màn hình.
  - Nút `<ScallopedButton to="/menu" variant="blue">Explore the Menu</ScallopedButton>` đặt **căn GIỮA bên dưới** dải thẻ (`margin-top: 40px`)!
- **Sửa `ProductCard.tsx`:**
  - Kích thước khung ảnh trên: `382×280px` (`border-radius: 16px`), ảnh tách cà phê PNG ở giữa kích thước `250×167px`.
  - **Đường Ribbon khi hover card (`viewBox="0 0 382 280"`):** Thay bằng đúng path gốc trích từ Framer:
    ```tsx
    const CARD_RIBBON_PATH =
      "M -45.84 131.92 C -94 178.57 20 60.28 179.125 60.28 C 345.375 60.28 376.25 133.59 302.625 170.24 C 226.625 210.23 72.25 213.56 72.25 168.58 C 72.25 130.26 233.75 131.92 300.25 183.57 C 400 245.22 355.26 230.22 502 225.22";
    ```
    (`strokeWidth={18}`, 2 path chồng nhau lệch `delay` màu `#fff9ec` và `#e5f36d`).
  - **Phần chữ dưới ảnh:** Căn **GIỮA toàn bộ** (`alignItems: 'center'`, `textAlign: 'center'`):
    - Giá tiền: nền `#e5f36d`, chữ `#102a56`, **`border-radius: 999px` (hình pill tròn)**, `padding: 6px 14px`.
    - Tên món: `Lilita One 28px`, `letter-spacing: -0.04em`, màu **`#102a56` (Deep Navy)** — không dùng màu xanh tươi `#0944ba`.
    - Mô tả: `Inter 16px`, màu `#102a56`, tối đa 2 dòng căn giữa.

#### 3. Card Stack (`src/components/interactive/CardStack.tsx`)
- **Xóa bỏ nút `"Next card (1/2) →"`!**
- Cho phép người dùng click vào thẻ sau (bật `pointerEvents: 'auto'` trên cả các thẻ phía sau: click thẻ sau thì đẩy thẻ đó lên đầu, click/kéo thẻ đầu thì lật sang thẻ kế tiếp).

#### 4. Visit Section — `"Come on in."` (`src/components/sections/VisitSection.tsx`)
- **Làm lại đúng 100% cấu trúc 3 tầng dọc của bản gốc (`max-width: 1440px; padding: 160px 72px 96px`):**
  1. **Tầng 1:** Tiêu đề `"Come on in."` cỡ **`97px`**, màu `#0944ba`, **căn GIỮA**.
  2. **Tầng 2:** Tấm ảnh mặt tiền quán trải rộng (`width: 100%; max-width: 1120px; height: 540px; border-radius: 16px; object-fit: cover; margin: 0 auto`).
  3. **Tầng 3:** Ngay bên dưới tấm ảnh (`gap: 24px`) là **khung thông tin nền kem `#fff9ec` có viền mảnh `1px solid #81a8d1`, `border-radius: 16px`, `padding: 40px 48px`, `max-width: 1120px`**:
     - Hàng trên của khung: Địa chỉ cỡ lớn `Lilita One 42px` màu `#0944ba` (`18 Market Lane, Brookfield`) + dòng chữ giới thiệu ngắn bên dưới.
     - Hàng giữa (chia 2 bên trái/phải): Bên trái là nhãn ngày (`Tue–Fri`, `Sat–Sun`, `Mon`), bên phải là giờ mở cửa bằng font **`Lilita One 28px` màu `#0944ba`** (`7am–3pm`, `8am–2pm`, `Closed`).
     - Góc dưới trái khung: `<ScallopedButton href={cms.brand.mapsUrl} variant="blue">Get directions</ScallopedButton>`.

#### 5. Sticker Marquee & FAQ Section (`StickerMarquee.tsx` & `FaqSection.tsx`)
- **StickerMarquee:**
  - Tăng kích thước mỗi sticker lên `140px–160px` (`106px` trên mobile) đúng thông số `.framer-KitfM` (`padding: 96px 72px`, `gap: 64px`).
  - Thu nhỏ nút Pause/Play thành nút icon tròn nhỏ kín đáo ở góc phải dưới (opacity `0.45`, rõ lên khi `:hover`/`:focus-visible`) để không phá bố cục giữa trang.
- **FaqSection (`src/components/sections/FaqSection.tsx`):**
  - **ĐỔI MẶC ĐỊNH SANG NỀN KEM (`variant="cream"`, `#fff9ec`)** trên cả `/` và `/menu`! **Xóa bỏ 2 đường `ScallopedWave`** bao quanh FAQ!
  - Container `.framer-16nxlm7`: `max-width: 1440px; padding: 96px 72px; display: flex; gap: 80px;`
    - Cột trái (`flex: 0.8`): Tiêu đề `64px` (`Lilita One`, `line-height: 1.05em`, màu **`#0944ba`** hoặc `#102a56`) + nút `<ScallopedButton variant="blue">Get in touch</ScallopedButton>`.
    - Cột phải (`flex: 1.2`, `gap: 12px`): Các thẻ `<details>` có nền kem ấm/xanh cực nhạt hoặc nền `#fff9ec` viền `1px solid rgba(9, 68, 186, 0.22)` không đổ bóng đen.

#### 6. Photo Stack — `"Follow the crema."` (`PhotoStack.tsx` & `FollowCrumbsSection.tsx`)
- Tiêu đề dùng cỡ lớn (`64px–88px`, màu `#0944ba`).
- Hình **watermark tách/túi cà phê nét vẽ tay** (`photoWatermarkIcon`): Đặt kích thước lớn (`width: 420px; height: 420px`), dịch sang **bên phải chồng ảnh (`right: -190px; bottom: -40px; opacity: 0.08`)** giống hệt hình túi bánh mì mờ nằm lệch phải ở bản gốc (`step_229_shot_8`), thay vì giấu dưới gầm chồng ảnh!

---

### PHẦN 4: SỬA HEADER, SCALLOPED WAVE, SCALLOPED BUTTON & FOOTER

#### 1. `ScallopedWave.tsx` (Đường sóng phân cách)
- Sóng chuẩn của bản gốc cao `40px`, lồi ra `28px` khỏi mép section xanh (`top: -28px` hoặc `bottom: -28px`), gồm **15–16 vòm tròn liên tiếp** không bị khe hở tam giác ngược:
  - Khi đặt ở **đáy section xanh** (`position="bottom"`): phần đặc màu `#0944ba` nằm ở **nửa trên (`y = 0..12`)** và các bụng vòm tròn rủ **xuống dưới tới `y = 40`**:
    ```tsx
    // 16 vòm tròn hướng xuống dưới, phủ kín từ y=0 xuống y=40
    const arches = 16;
    const step = 1440 / arches; // 90px
    let d = `M 0 0 L 1440 0 L 1440 12 `;
    for (let i = arches - 1; i >= 0; i--) {
      const midX = i * step + step / 2;
      const nextX = i * step;
      d += `Q ${midX} 44 ${nextX} 12 `;
    }
    d += 'Z';
    ```
  - Khi đặt ở **đỉnh section xanh / Footer** (`position="top"`): giữ nguyên `transform: rotate(180deg)` và đặt `top: -28px` thì phần đặc `#0944ba` sẽ nằm ở dưới nối liền vào khối xanh, các bụng vòm hướng lên trên nền kem — **tuyệt đối không còn răng cưa trắng**!

#### 2. `ScallopedButton.tsx` (Nút đám mây không méo múi)
- **Xóa `filter: drop-shadow(...)`** trên `<svg>`.
- Thay vì cố định 5 múi với `preserveAspectRatio="none"` (làm nút ngắn bị nhọn, nút dài bị bẹt), dùng `ResizeObserver` (hoặc ước lượng số múi `bumps = Math.max(4, Math.round(width / 30))`) vẽ SVG theo đúng pixel thực của nút (`viewBox="0 0 ${w} ${h}"`):
  - Cạnh trên và cạnh dưới gồm `bumps` cung tròn đều nhau nhô cao `5px`, hai đầu trái-phải là 2 cung bán nguyệt tròn căng. Padding chuẩn từ Framer: `padding: 16px 28px; min-height: 52px`.

#### 3. `Header.tsx`
- Container `.header-bar`: `max-width: 1440px; padding: 16px 72px; height: 91px;`.
- Bỏ mục `"CMS"` khỏi 3 link giữa (chỉ giữ **`Menu`**, **`Our café`**, **`Catering`** giống bản gốc).
- Bỏ background pill tròn mờ trên `.header-nav-link.is-active`; giữ chữ trắng tinh `#ffffff` sạch sẽ, khi hover đổi nhẹ opacity hoặc nhích nhẹ `translateY(-1px)`.
- Chuyển nút mở `/cms` thành một **floating badge nhỏ gọn ở góc dưới bên phải màn hình** (`position: fixed; right: 20px; bottom: 20px; z-index: 60` — đúng vị trí huy hiệu `"Made in Framer"` của bản gốc!).

#### 4. `Footer.tsx`
- Theo đúng CSS `.framer-KsAgk` trích từ bản gốc:
  - Padding ngoài: `padding: 64px 40px 24px` (bên trong `.section-inner` `max-width: 1440px; padding: 0 32px`).
  - Tiêu đề 3 cột (`Navigation`, `Connect`, `Visit Us`): Đổi màu từ vàng sang **trắng kem `#fff9ec`**, cỡ `20px Lilita One`.
  - Cột phải (`width: 390px`): `"Sign up for a little joy."` + hàng input `height: 44px; border: 1px solid rgba(255,255,255,0.35); border-radius: 8px; background: rgba(255,255,255,0.08)` và nút `SIGN UP` `width: 120px; height: 44px; border-radius: 8px; background: #fff9ec; color: #0944ba`.
  - **Wordmark khổng lồ ở đáy:**
    - Đổi mặc định `footerWordmark` từ `"BREW"` (4 chữ quá ngắn) sang **`"CREMA"`** hoặc **`"ROAST"`** (5 chữ cân đối như `"CRUMB"`), hoặc set `font-size: clamp(96px, 29.3vw, 422px); line-height: 0.9; letter-spacing: -0.045em;` để chữ tràn sát 2 mép màn hình (`~1289px` trên viewport `1440px`).
    - Đặt 5 sticker die-cut lớn (`width: clamp(72px, 12vw, 172px)`) đè trực tiếp lên thân chữ ở toạ độ: `(21%, 78%)`, `(30%, 16%)`, `(47%, 54%)`, `(68%, 74%)`, `(83%, 22%)`.
  - **Dòng đáy Footer:** Xóa `border-top`! Trái là `© 2026 Sunday Brew Café`, phải là `Privacy Policy  ·  Terms & Conditions`.

---

### PHẦN 5: SỬA SUBPAGES (`/menu`, `/our-cafe`, `/catering`)

1. **Hero của `/menu`, `/our-cafe`, `/catering`:**
   - Chiều cao `820px` (Desktop), tiêu đề `H1` `97px` căn giữa ở phía trên (`padding-top: 132px`), ảnh tách nền lớn (`460–540px`) đặt thấp gần đáy Hero trên mặt bàn xanh studio, dải ruy-băng kép (`strokeWidth={30}`, `#fff9ec` + `#e5f36d`) trải rộng toàn bộ chiều ngang `1425×820` ôm vòng qua vật thể.
2. **Ô lọc danh mục trên `/menu` (`CategoryFilterBar.tsx`):**
   - Mỗi ô `112×112px` (`88×88px` mobile), `border-radius: 24px`, icon bên trong phải là **hình minh họa vẽ tay nét xanh lớn (`60×60px`)** thay vì các hình kỷ hà đơn giản hiện tại; ô đang chọn tô nền `#e5f36d` không có viền xanh dày `2px` thô.
3. **Trang `/catering` (`CateringPage.tsx`):**
   - Section `"Good things come by the box."`: Tiêu đề `97px` căn giữa + đoạn phụ đề ngắn căn giữa bên dưới. Hai thẻ `Box of 6` và `Box of 12` chuyển sang **bố cục thẻ ngang (ảnh vuông `260×260px` bên trái, tiêu đề + mô tả + nút `"Explore the menu"` màu vàng bên phải)**, nền `#fff9ec`, viền mảnh `1px solid #81a8d1`, bỏ `box-shadow` đậm, xếp dọc 2 thẻ cách nhau `24px` (`max-width: 860px; margin: 0 auto`).
   - Section Form `"Let’s caffeinate your people."`: Bỏ khung trắng `#fffdf7` đổ bóng; dùng input nền `#fff9ec` hoặc `#ffffff` với viền mảnh `1px solid #81a8d1`, cao `52px`, bo góc `10px`, khoảng cách thoáng đãng.

---

## CHECKLIST NGHIỆM THU CHO AGENT SỬA LỖI

- [ ] Toàn bộ 4 ảnh Hero + 18 ảnh Menu là **ảnh chụp thật đã tách nền trong suốt**, không còn bất kỳ hình vẽ tách cà phê hoạt hình viền đen nào.
- [ ] Phông nền Hero & Card có chiều sâu ánh sáng spotlight + mặt bàn xanh giống studio, không phải màu `#0944ba` phẳng.
- [ ] Toàn bộ Sticker có viền die-cut lượn theo hình vật thể (bỏ sạch khung tròn nét đứt).
- [ ] Hero `/` bố cục đúng 4 góc (`H1` trên-trái, CTA dưới-trái, mô tả dưới-phải, tách cà phê giữa) + ruy-băng `1425×900` lồng trước & sau tách cà phê.
- [ ] Section `About`, `Best Sellers`, `Come on in` dùng đúng cỡ chữ `97px` và đúng bố cục (Best Sellers tràn full-bleed căn giữa chữ; Come on in ảnh lớn ở trên + khung viền mảnh ở dưới).
- [ ] Section `FAQ` đổi về nền kem `#fff9ec` (bỏ nền xanh & sóng bao quanh FAQ).
- [ ] `ScallopedWave` không còn khe răng cưa trắng; `ScallopedButton` múi tròn đều không méo, không `drop-shadow`.
- [ ] `Footer` có chữ wordmark cao `~422px` tràn ngang màn hình, tiêu đề cột màu kem, bỏ vạch kẻ ngang.
- [ ] Trang `/cms` vẫn upload/thay thế được mọi ảnh, sticker, icon và lưu xuống `public/uploads/cms/` + `src/data/cms-store.json`.
- [ ] Mở trình duyệt chụp đối chiếu từng section `1440×900` & `390×844` với `https://cloudy-estimate-763565.framer.app/` trước khi kết luận hoàn thành.
