# Three.js AI Engineer Portfolio — Pristine White & 24K Gold Single-Page Edition (`portfolio-web`)

## Overview
Thiết kế lại toàn diện trang landing page giới thiệu cá nhân một trang duy nhất (**Single-Page**) cho **Cáp Kim Khánh (`capkimkhanh2k5`)** — Software & AI Engineer từ **Trường Đại học Bách khoa - Đại học Đà Nẵng (DUT)**, mang phong cách sang trọng **Trắng Sứ & Vàng 24K Gold** kết hợp khối điêu khắc 3D Pha lê khúc xạ ánh sáng, ảnh minh họa studio riêng cho từng dự án và trải nghiệm tương tác 3D trực tiếp.

## Project Type
`WEB` (Vite + React 19 + TypeScript + Tailwind CSS v4 + Three.js / React Three Fiber + Drei + Lenis + GSAP)

## Design Commitment: ALABASTER STUDIO × 24K GOLD KINETIC SCULPTURE
- **Single-Page Editorial Flow:** Bỏ toàn bộ hộp đen kỹ thuật rối mắt, bỏ CLI/telemetry giả; chỉ giữ 1 trang duy nhất thoáng đãng với nhịp đọc sang trọng.
- **Color Palette (60-30-10, Strict Purple Ban ✅):**
  - Dominant 60%: Porcelain White / Gallery Alabaster (`#FCFBF7` / `hsl(44 33% 98%)`) & Warm Pearl (`#F4F1EA` / `hsl(42 26% 94%)`)
  - Secondary 30%: Warm Charcoal Ink (`#1C1A17` / `hsl(38 10% 10%)`), Warm Stone (`#666057` / `hsl(36 8% 37%)`), Champagne Hairline (`#E6DFCE` / `hsl(43 28% 85%)`)
  - Accent 10%: 24K Brushed Gold (`#C79738` / `hsl(40 56% 50%)`), Deep Burnished Gold (`#976B1B` / `hsl(39 69% 35%)`), Luminous Champagne (`#ECCB69` / `hsl(44 76% 67%)`)
- **Interactive 3D Core & Project Monolith:**
  - `NeuralGyroscopeCore`: Khối pha lê quang học (`MeshTransmissionMaterial`) khúc xạ nhân vàng 24K bên trong, bao quanh bởi 3 vòng gimbal kim loại vàng đánh xước (`meshPhysicalMaterial`) và các hạt vệ tinh sứ trắng/vàng, hỗ trợ kéo chuột xoay 360° có quán tính và nút **"Bóc tách Lõi 3D"** mở rộng từng tầng vật lý.
  - `SpatialProjectMonolith`: Khung trưng bày 3D viền vàng 24K nổi trong không gian WebGL hiển thị texture ảnh thật của 5 dự án khi cuộn hoặc chuyển dự án.
  - `StudioSceneCanvas`: Môi trường ánh sáng studio `<Lightformer>`, bóng đổ mềm `<ContactShadows>`, hạt bụi vàng `<Sparkles>`.
- **6 Bespoke Studio Visuals (`public/images/`):**
  - `hero-ai-architect.png`, `project-trade-rag.png`, `project-rag-drafting.png`, `project-danasea.png`, `project-jobio.png`, `project-lap3t.png`.

## File Structure
```text
portfolio-web/
├── public/
│   └── images/
│       ├── hero-ai-architect.png
│       ├── project-trade-rag.png
│       ├── project-rag-drafting.png
│       ├── project-danasea.png
│       ├── project-jobio.png
│       └── project-lap3t.png
├── index.html
├── threejs-ai-portfolio.md
└── src/
    ├── index.css
    ├── main.tsx
    ├── App.tsx
    ├── data/
    │   └── profileData.ts
    ├── lib/
    │   ├── spatialStore.ts
    │   └── clientRagEngine.ts
    ├── three/
    │   ├── StudioSceneCanvas.tsx
    │   ├── NeuralGyroscopeCore.tsx
    │   └── SpatialProjectMonolith.tsx
    └── components/
        ├── StudioNavbar.tsx
        ├── HeroStudioSection.tsx
        ├── AboutExpertiseSection.tsx
        ├── ShowcaseProjectsSection.tsx
        └── AiSpotlightAndContactSection.tsx
```

## Task Breakdown
- [x] Step 1: Cập nhật hồ sơ kế hoạch `portfolio-web/threejs-ai-portfolio.md` theo định hướng Trắng & Vàng Gold → Verify: File tài liệu đầy đủ.
- [x] Step 2: Tạo bộ 6 ảnh studio Trắng & Vàng Gold bằng `image-generator` lưu tại `public/images/` → Verify: Đủ 6 file PNG hợp lệ.
- [x] Step 3: Cập nhật `index.html`, `src/index.css`, `src/data/profileData.ts`, `src/lib/spatialStore.ts` → Verify: Font & palette HSL chuẩn, không còn dấu vết giao diện cũ.
- [x] Step 4: Dựng cảnh 3D (`StudioSceneCanvas`, `NeuralGyroscopeCore`, `SpatialProjectMonolith`) → Verify: Khối 3D Pha lê & Vàng 24K xoay 360°, bóc tách được và gắn ảnh dự án lên Monolith 3D.
- [x] Step 5: Xây dựng 4 module giao diện thoáng đãng (`StudioNavbar`, `HeroStudioSection`, `AboutExpertiseSection`, `ShowcaseProjectsSection`, `AiSpotlightAndContactSection`, `App.tsx`) → Verify: Bố cục 1 trang duy nhất, song ngữ VI/EN.
- [x] Step 6: Kiểm thử `npm run build`, grep Purple Ban, `accessibility_checker.py`, `ux_audit.py` và xác minh trực quan trên trình duyệt → Verify: Toàn bộ đạt chuẩn, ảnh + 3D hiển thị rực rỡ.

## Phase X: Verification Checklist
- [x] Đủ 6 ảnh trong `portfolio-web/public/images/`
- [x] `npm run build` (`tsc -b && vite build`) thành công exit code 0
- [x] `0` vi phạm Purple Ban
- [x] `accessibility_checker.py` & `ux_audit.py` đạt chuẩn (`PASS`)
- [x] Kiểm thử trình duyệt trực tiếp xác nhận khối 3D vàng/pha lê, nút Bóc tách Lõi 3D, kéo xoay 360°, 6 ảnh hiển thị sắc nét và `VI / EN` mượt mà
- [x] `git status -sb` ở thư mục gốc chỉ chứa `?? portfolio-web/`

## ✅ PHASE X COMPLETE
- Assets: ✅ 6 bespoke White & 24K Gold studio PNGs verified in `public/images/`
- TypeScript + Vite Build: ✅ Pass (`tsc -b && vite build`, 188ms)
- Purple Ban Check: ✅ 0 violations
- Accessibility Checker: ✅ Pass (`0` issues across 11 files)
- UX Audit: ✅ Pass (`STATUS: PASS` across 12 files)
- Browser Runtime Verification: ✅ Pass (`http://localhost:5173`, 0 console/network errors, 3D crystal & gold sculpture, 360° drag spin, Deconstruct 3D Core toggle, 3D Gold-Framed Project Monolith texture, AI Spotlight, VI/EN sync)
- Date: 2027-01-02
