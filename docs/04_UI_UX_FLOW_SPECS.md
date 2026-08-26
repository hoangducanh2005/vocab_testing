# 04. UI/UX Specifications & Mobile-First Wireflows

> **Đối tượng:** Học sinh cấp 2 (Điện thoại / Tablet) & Gia sư (Laptop)  
> **Nguyên tắc thiết kế:** Đơn giản, Nút bấm lớn (Touch-friendly), Không gây phân tâm trong lúc làm bài, Trực quan hóa lỗi sai.  
> **Phiên bản:** 1.0 (MVP)  
> **Ngày cập nhật:** 2026-08-25  

---

## 1. Hệ thống Thiết kế (Design Tokens)

### 1.1. Bảng màu (Color Palette):
* **Primary (Chủ đạo):** Indigo / Blue (`#4F46E5` / `indigo-600`) — Tạo cảm giác học tập tập trung, chuyên nghiệp.
* **Success (Đúng / Nhuần nhuyễn):** Emerald (`#10B981` / `emerald-500`) — Dùng cho câu đúng, trạng thái `MASTERED`.
* **Danger / Warning (Sai / Yếu):** Rose / Amber (`#F43F5E` / `rose-500` và `#F59E0B` / `amber-500`) — Dùng cho lỗi sai, trạng thái `WEAK`.
* **Surface & Background:**
  * Background: Slate 50 (`#F8FAFC`)
  * Card / Box: White (`#FFFFFF`) có viền nhẹ Slate 200 (`#E2E8F0`) và shadow nhẹ `shadow-sm`.

### 1.2. Typography & Kích thước tương tác:
* **Font chữ:** `Inter` hoặc `Plus Jakarta Sans` — Cực kỳ rõ nét trên màn hình điện thoại.
* **Kích thước nút đáp án A/B/C/D:** Chiều cao tối thiểu `56px`, khoảng cách (gap) `12px`, chữ to rõ (`text-base` hoặc `text-lg`), dễ bấm bằng ngón tay cái mà không sợ bấm nhầm.

---

## 2. Luồng Trải nghiệm Học sinh (Student Wireflows)

### 2.1. Màn hình Trang chủ Tuần học (`/home`)
Hiển thị gói gọn trong 1 màn hình cuộn nhẹ:

```text
┌──────────────────────────────────────────────┐
│  👋 Chào Minh!                     [Đăng xuất]│
│                                              │
│  TUẦN HIỆN TẠI: TUẦN 5                       │
│  Travel & Transport                          │
│                                              │
│  ┌────────────────────────────────────────┐  │
│  │ 📘 Từ vựng: Unit 5 (25 từ)             │  │
│  │ [ Luyện tập nhanh ]    [ Làm bài Test ] │  │
│  └────────────────────────────────────────┘  │
│                                              │
│  ┌────────────────────────────────────────┐  │
│  │ 📗 Ngữ pháp A: Present Perfect Simple  │  │
│  │ [ Xem lý thuyết ]      [ Làm bài Test ] │  │
│  └────────────────────────────────────────┘  │
│                                              │
│  ┌────────────────────────────────────────┐  │
│  │ 📗 Ngữ pháp B: Present Perfect Cont.   │  │
│  │ [ Xem lý thuyết ]      [ Làm bài Test ] │  │
│  └────────────────────────────────────────┘  │
│                                              │
│  ┌────────────────────────────────────────┐  │
│  │ ⭐ TỔNG ÔN TUẦN 5 (Weekly Review)       │  │
│  │ 24 câu hỏi • Ưu tiên điểm yếu             │  │
│  │ [ BẮT ĐẦU TỔNG ÔN (15 phút) ]           │  │
│  └────────────────────────────────────────┘  │
│                                              │
│  ⚠️ ĐIỂM CẦN CHÚ Ý:                          │
│  12 từ vựng yếu • 1 chủ đề ngữ pháp cần ôn   │
│  [ Ôn tập từ yếu ngay ]                      │
└──────────────────────────────────────────────┘
```

---

### 2.2. Giao diện Làm bài Test (`/test/[id]`)
**Tuyệt đối không có Sidebar, Navbar phức tạp** để học sinh tập trung 100%.

```text
┌──────────────────────────────────────────────┐
│ [ X ] Thoát           Câu 6 / 20    ● Đã lưu │
│ ▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░ (30%)    │
├──────────────────────────────────────────────┤
│                                              │
│  London was our final ______.                │
│                                              │
│  ┌────────────────────────────────────────┐  │
│  │ A. journey                             │  │
│  └────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────┐  │
│  │ B. destination                 [Đã chọn]│ │
│  └────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────┐  │
│  │ C. passenger                           │  │
│  └────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────┐  │
│  │ D. luggage                             │  │
│  └────────────────────────────────────────┘  │
│                                              │
├──────────────────────────────────────────────┤
│  [ < Câu trước ]               [ Câu sau > ] │
│                         (Câu 20: [ Nộp bài ])│
└──────────────────────────────────────────────┘
```

---

### 2.3. Màn hình Xem lại Câu sai (`/attempt/[id]/mistakes`)

```text
┌──────────────────────────────────────────────┐
│  Kết quả Review Tuần 5: 19/24 (79%)           │
│  Số câu sai: 5 câu                           │
│                                              │
│  [ LÀM LẠI 5 CÂU SAI NGAY (RETEST) ]          │
│                                              │
│  ── DANH SÁCH CÂU SAI CẦN LƯU Ý ──            │
│                                              │
│  ❌ Câu 6: Grammar - Present Perfect         │
│  "She ______ her homework yet."              │
│  • Em chọn:   B. didn't finish               │
│  • Đáp án:    A. hasn't finished             │
│  💡 Giải thích:                              │
│  "Yet" đi với thì Hiện tại hoàn thành trong  │
│  câu phủ định hoặc nghi vấn.                 │
│                                              │
│  ❌ Câu 14: Vocabulary Unit 5                 │
│  "fare" nghĩa là gì?                         │
│  • Em chọn:   C. hành lý                     │
│  • Đáp án:    A. tiền vé (xe buýt, tàu)      │
│  💡 Ví dụ: "Bus fares have increased."       │
└──────────────────────────────────────────────┘
```

---

## 3. Luồng Trải nghiệm Gia sư / Tutor (`/admin`)

### 3.1. Dashboard Quản trị & Theo dõi Học sinh (`/admin`)
Tập trung vào câu hỏi: **"Hôm nay cần dạy gì và học sinh đang hổng chỗ nào?"**

```text
┌─────────────────────────────────────────────────────────────┐
│  B1 TUTOR ADMIN                Minh (Học sinh)  [Đăng xuất] │
├─────────────────────────────────────────────────────────────┤
│  [📊 Tổng quan]  [📚 Từ vựng]  [❓ Câu hỏi]  [📅 Quản lý Tuần]│
├─────────────────────────────────────────────────────────────┤
│  🎯 TIẾN ĐỘ HIỆN TẠI: TUẦN 5                                │
│  • Điểm Review gần nhất: 79% (Lần 1: 62% ➔ Retest: 85%)     │
│  • Tổng từ vựng đã học: 120 từ | Đã thuộc (Mastered): 88 từ  │
│                                                             │
│  🚨 CÁC ĐIỂM YẾU CẦN ÔN Ở BUỔI HỌC TỚI:                     │
│  1. Từ vựng yếu (<60%):                                     │
│     - luggage (33%)    - fare (40%)      - platform (50%)   │
│  2. Ngữ pháp yếu:                                           │
│     - Present Perfect Continuous (58% chính xác)            │
│                                                             │
│  📋 LỊCH SỬ BÀI LÀM GẦN ĐÂY:                                │
│  • 24/08: Review Week 5 - 19/24 (79%)     [Xem chi tiết]    │
│  • 23/08: Grammar Test 5B - 6/10 (60%)    [Xem chi tiết]    │
│  • 22/08: Vocab Test Unit 5 - 17/20 (85%) [Xem chi tiết]    │
└─────────────────────────────────────────────────────────────┘
```

---

### 3.2. Modal Import Từ vựng Nhanh qua CSV (`/admin/vocabulary`)
* Hỗ trợ kéo thả file `.csv`.
* Có nút **Tải file mẫu (sample.csv)**.
* Xem trước 5 dòng dữ liệu đầu tiên trước khi bấm **Xác nhận Import**.
