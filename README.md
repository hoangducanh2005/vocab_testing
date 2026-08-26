# 📚 Destination B1 - Testing & Review Platform

Hệ thống Kiểm tra & Tổng ôn 1-kèm-1 cho học sinh và gia sư theo chuẩn giáo trình **Destination B1 Grammar & Vocabulary**.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAtreidesAnh2005%2FDestination_TestingPlatform)

---

## 🚀 Tính năng nổi bật

- **Phân quyền người dùng độc lập:**
  - **Học sinh (KIT):** Học lý thuyết, luyện từ vựng qua Flashcard / Trắc nghiệm phản hồi tức thì, làm bài Test tuần có tính năng tự động lưu (Autosave), xem giải thích chi tiết câu sai và làm lại (Retest).
  - **Gia sư (Thầy Đức):** Dashboard giám sát tiến độ của KIT, theo dõi Top từ vựng yếu & ngữ pháp yếu, quản lý ngân hàng câu hỏi, bật/tắt tuần học, kéo thả Import từ vựng CSV.
- **Nội dung chuẩn Destination B1:**
  - **Unit 5:** Travel & Transport (Từ vựng) • Present Perfect Simple & Continuous (Ngữ pháp).
  - **Unit 25:** so, such, too and enough (Ngữ pháp lý thuyết, bẫy lỗi sai & trắc nghiệm).
  - **Unit 26:** Comparatives and Superlatives (Ngữ pháp lý thuyết, tính từ bất quy tắc & trắc nghiệm).
  - **Unit 27:** Working and Earning (Trọn bộ 30 từ vựng chủ đề, phrasal verbs & cụm giới từ).
- **Thiết kế hiện đại:** Responsive 100%, hiệu ứng chuyển cảnh mượt mà, micro-animations.

---

## 🔑 Tài khoản Đăng nhập Demo

| Vai trò | Tên đăng nhập | Mật khẩu | Chức năng chính |
| :--- | :--- | :--- | :--- |
| **Học sinh** | `kit` | `123` | Luyện từ vựng, làm bài test, xem điểm yếu, retest câu sai |
| **Gia sư** | `tutor` | `123` | Dashboard, quản trị từ vựng CSV, xuất bản tuần, ngân hàng đề |

---

## 📦 Cách triển khai (Deploy)

### Cách 1: Triển khai nhanh 1-Click lên Vercel (Khuyên dùng)

1. Nhấp vào nút: [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAtreidesAnh2005%2FDestination_TestingPlatform)
2. Đăng nhập bằng tài khoản GitHub `AtreidesAnh2005`.
3. Bấm **Deploy**. Vercel sẽ tự động build và cung cấp cho bạn một domain HTTPS miễn phí vĩnh viễn (ví dụ: `https://destination-testing-platform.vercel.app`).
4. Mỗi khi bạn `git push` lên GitHub, Vercel sẽ tự động cập nhật bản mới nhất.

### Cách 2: Chạy Production cục bộ

```bash
# Cài đặt dependencies
npm install

# Build bản tối ưu
npm run build

# Khởi chạy server production
npm start
```

Mở trình duyệt tại [http://localhost:3000](http://localhost:3000).

### Cách 3: Triển khai bằng Docker

```bash
# Build Docker image
docker build -t destination-b1-platform .

# Chạy container
docker run -p 3000:3000 destination-b1-platform
```

---

## 🛠️ Công nghệ sử dụng

- **Framework:** Next.js 16 (App Router, Turbopack)
- **UI & Styling:** Tailwind CSS, Lucide Icons, Canvas Confetti
- **Language:** TypeScript 5
- **Storage:** Synchronous LocalStorage Service với Auto Data Seeding & Versioning
