# 01. Architecture & Technical Specification

> **Dự án:** B1 Weekly Test & Review (Destination B1 Testing Platform)  
> **Phiên bản:** 1.0 (MVP Fast-to-Demo)  
> **Ngày cập nhật:** 2026-08-25  

---

## 1. Mục tiêu Kiến trúc (Architectural Goals)

1. **Fast-to-Demo & Fast-to-Market:** Tối giản hạ tầng, sử dụng kiến trúc Fullstack Monolithic với **Next.js (App Router)** và **Supabase (PostgreSQL)** để có thể chạy local hoặc deploy Vercel chỉ trong vài phút.
2. **Testing-First & Mobile-First:** Tối ưu hóa trải nghiệm làm bài trắc nghiệm trên thiết bị di động cho học sinh cấp 2 với độ trễ tối thiểu (<100ms khi tương tác câu hỏi).
3. **Resilient Test Session:** Bảo vệ phiên làm bài của học sinh bằng cơ chế Autosave kép (Local Cache + Remote Database).
4. **No-Overengineering:** Không dùng microservices, message queue, Redis hay hệ thống WebSocket phức tạp.

---

## 2. Tech Stack Chi tiết

| Tầng (Layer) | Công nghệ | Lý do lựa chọn |
| :--- | :--- | :--- |
| **Framework** | **Next.js 14+ (App Router)** | Fullstack trong 1 repo duy nhất (Frontend UI + Backend API + Server Actions). Hỗ trợ React Server Components (RSC) render nhanh. |
| **Language** | **TypeScript** | Đồng bộ kiểu dữ liệu (End-to-End Type Safety) giữa Database, API và Giao diện. |
| **Styling** | **Tailwind CSS + Lucide Icons** | Dựng giao diện mobile-first cực nhanh, dễ tùy biến theme, icon nhẹ và hiện đại. |
| **Database** | **Supabase (PostgreSQL)** | RDBMS mạnh mẽ, hỗ trợ JSONB cho mảng câu hỏi, cung cấp REST client và SQL Editor trực quan. |
| **ORM / Query** | **Supabase JS Client (`@supabase/supabase-js`)** | Tương tác trực tiếp không cần migration phức tạp của Prisma trong giai đoạn MVP, query nhanh và linh hoạt. |
| **Validation** | **Zod** | Validate dữ liệu đầu vào cho Server Actions, API routes và file CSV Import. |
| **Deployment** | **Vercel + Supabase Cloud** | Zero-config CI/CD, tự động deploy từ GitHub repository. |

---

## 3. Sơ đồ Kiến trúc Hệ thống (System Architecture)

```mermaid
graph TD
    subgraph Client["Client (Mobile / Tablet / Desktop)"]
        UI_Student["Student UI (/app/...)<br/>- Practice<br/>- Test Engine<br/>- Mistake Review"]
        UI_Tutor["Tutor Admin UI (/app/admin/...)<br/>- CSV Import<br/>- Week Config<br/>- Dashboard Analytics"]
    end

    subgraph NextServer["Next.js App Server (Vercel)"]
        RSC["React Server Components<br/>(Static Grammar & Dashboard Views)"]
        SA["Server Actions & API Handlers<br/>- submitTest()<br/>- autosaveAnswer()<br/>- importVocabCSV()"]
        Engine["Core Test Engine<br/>- Distractor Generator<br/>- Adaptive Question Selector<br/>- Mastery Calculator"]
    end

    subgraph Database["Supabase (PostgreSQL)"]
        DB_Core[(Core Tables<br/>- users, weeks, modules)]
        DB_Bank[(Question Bank<br/>- vocab_items, questions)]
        DB_Test[(Test Results<br/>- attempts, answers, mastery)]
    end

    UI_Student -->|Client Action / Fetch| SA
    UI_Tutor -->|Client Action / Fetch| SA
    RSC -->|Direct Query| DB_Core
    SA --> Engine
    Engine -->|Read/Write| DB_Bank
    Engine -->|Store Results| DB_Test
```

---

## 4. Cấu trúc Thư mục Dự án (Project Folder Structure)

```text
Destination_TestingPlatform/
├── docs/                             # Toàn bộ tài liệu kỹ thuật & PRD
│   ├── PRD.md
│   ├── 01_ARCHITECTURE_TECH_SPEC.md
│   ├── 02_DATABASE_SCHEMA.md
│   ├── 03_TEST_ENGINE_AND_LOGIC.md
│   ├── 04_UI_UX_FLOW_SPECS.md
│   ├── 05_SEED_DATA_AND_DEMO_PLAN.md
│   └── 06_API_CONTRACT.md
├── public/                           # Static assets (icons, illustrations)
│   ├── favicon.ico
│   └── sample_vocab_unit5.csv        # File CSV mẫu cho gia sư test upload
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (auth)/                   # Route group xác thực
│   │   │   └── login/page.tsx
│   │   ├── (student)/                # Route group dành cho học sinh
│   │   │   ├── layout.tsx
│   │   │   ├── home/page.tsx
│   │   │   ├── week/[weekId]/page.tsx
│   │   │   ├── vocabulary/[unitId]/
│   │   │   │   ├── practice/page.tsx
│   │   │   │   └── test/page.tsx
│   │   │   ├── grammar/[topicSlug]/
│   │   │   │   ├── page.tsx          # Hardcoded/MDX lý thuyết
│   │   │   │   └── test/page.tsx
│   │   │   ├── review/[weekId]/page.tsx
│   │   │   ├── attempt/[attemptId]/
│   │   │   │   ├── result/page.tsx
│   │   │   │   └── mistakes/page.tsx
│   │   │   ├── weak-points/page.tsx
│   │   │   └── progress/page.tsx
│   │   ├── admin/                    # Route group dành cho Gia sư / Tutor
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx              # Tutor Dashboard (Analytics & Weak Items)
│   │   │   ├── vocabulary/
│   │   │   │   ├── page.tsx          # Danh sách Unit & Nút Import CSV
│   │   │   │   └── [unitId]/page.tsx
│   │   │   ├── questions/page.tsx    # Ngân hàng câu hỏi Grammar
│   │   │   ├── weeks/
│   │   │   │   ├── page.tsx          # Quản lý & Publish Tuần học
│   │   │   │   └── [weekId]/page.tsx
│   │   │   └── results/
│   │   │       ├── page.tsx          # Lịch sử các bài thi
│   │   │       └── [attemptId]/page.tsx # Chi tiết bài làm học sinh
│   │   ├── api/                      # Route Handlers (nếu cần REST endpoints)
│   │   │   └── seed/route.ts         # Endpoint kích hoạt tạo dữ liệu mẫu
│   │   ├── layout.tsx
│   │   └── page.tsx                  # Root redirect (vào /login hoặc /home)
│   ├── components/                   # UI Components
│   │   ├── ui/                       # Base components (Button, Card, Badge, Modal, Progress)
│   │   ├── student/                  # Components dành cho học sinh (Flashcard, QuestionCard)
│   │   ├── admin/                    # Components quản trị (CSVUploader, WeakPointTable)
│   │   └── shared/                   # Navbar, Footer, Header
│   ├── lib/                          # Tiện ích và cấu hình
│   │   ├── supabase/
│   │   │   ├── client.ts             # Supabase Client cho Client Components
│   │   │   ├── server.ts             # Supabase Client cho Server Components / Actions
│   │   │   └── admin.ts              # Supabase Service Role (nếu cần quyền bypass)
│   │   ├── engine/                   # Lõi Test Engine
│   │   │   ├── test-generator.ts     # Sinh đề ngẫu nhiên + câu yếu
│   │   │   ├── distractor.ts         # Sinh đáp án nhiễu từ vựng
│   │   │   ├── scorer.ts             # Chấm điểm & cập nhật bảng Mastery
│   │   │   └── adaptive.ts           # Logic chọn câu hỏi thông minh
│   │   ├── utils.ts                  # Helper functions (shuffle, format date, etc.)
│   │   └── constants.ts              # Hằng số (Role, Status, Question Types)
│   ├── types/                        # TypeScript Type Definitions
│   │   ├── database.ts               # Database table types
│   │   ├── test-engine.ts            # Type phục vụ bài thi & câu hỏi
│   │   └── api.ts                    # Request/Response DTO types
│   └── actions/                      # Next.js Server Actions
│       ├── auth.actions.ts
│       ├── test.actions.ts
│       ├── vocab.actions.ts
│       └── tutor.actions.ts
├── .env.example
├── next.config.mjs
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

## 5. Chiến lược Xác thực Đơn giản (Simplified Auth Strategy)

Do sản phẩm chỉ có **1 Học sinh** (`student`) và **1 Gia sư** (`tutor`), cơ chế xác thực được tối giản hóa tối đa để không gây rào cản khi sử dụng:

1. **Tài khoản mặc định (Pre-seeded Users):**
   * Học sinh: `username: minh` | `role: student`
   * Gia sư: `username: tutor` | `role: admin`
2. **Cơ chế Phiên (Session):**
   * Sử dụng HTTP-only Cookie lưu trữ `session_token` đơn giản hoặc Supabase Auth với Email/Password tĩnh.
   * Middleware Next.js (`middleware.ts`) kiểm tra cookie để phân hướng:
     * Truy cập `/admin/*` mà không phải role `admin` → chuyển hướng về `/login`.
     * Truy cập `/home`, `/vocabulary/*`, `/review/*` → yêu cầu đăng nhập.

---

## 6. Chiến lược Quản lý State & Autosave khi làm bài

Để đảm bảo học sinh không bao giờ bị mất bài làm (khi lỡ bấm F5, rớt mạng 3G/Wifi):

1. **State máy khách (`useTestSession` Hook):**
   * Lưu trữ danh sách câu hỏi, vị trí câu đang làm (`currentIndex`), và mảng câu trả lời `answers: Record<string, string>`.
   * **Local Persistence:** Đồng bộ tức thời vào `localStorage` theo key `test_attempt_[attemptId]`.
2. **Remote Autosave (Debounced / On-select):**
   * Mỗi khi học sinh chọn 1 đáp án A/B/C/D, hook tự động gọi Server Action `saveStudentAnswer()` lên CSDL.
   * Giao diện hiển thị trạng thái nhỏ ở góc: *"Đã lưu"* (xanh lục).

---

## 7. Môi trường & Biến Cấu hình (.env.example)

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```
