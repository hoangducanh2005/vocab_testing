# 03. Test Engine Architecture & Business Logic

> **Mô tả:** Tài liệu đặc tả "trái tim" của hệ thống - Cơ chế sinh đề, thuật toán sinh đáp án nhiễu, chấm điểm, theo dõi điểm yếu và tạo bài thi Retest thích ứng.  
> **Phiên bản:** 1.0 (MVP)  
> **Ngày cập nhật:** 2026-08-25  

---

## 1. Vòng đời Phiên làm bài (Test Engine Lifecycle)

Test Engine là một **State Machine** đồng nhất, phục vụ cho cả 4 loại bài:
1. **Vocabulary Test**
2. **Grammar Test** (Topic A / Topic B)
3. **Weekly Review Test**
4. **Retest Mistakes / Practice Weak Items**

```mermaid
stateDiagram-v2
    [*] --> Idle : User selects test
    Idle --> Generating : Fetch config & questions
    Generating --> InProgress : Shuffle & Initialize attempt in DB
    
    state InProgress {
        [*] --> DisplayQuestion
        DisplayQuestion --> OptionSelected : Student taps A/B/C/D
        OptionSelected --> Autosaving : Update local state & trigger Server Action
        Autosaving --> DisplayQuestion : Next / Prev question
    }
    
    InProgress --> Submitting : Tap "Submit Test"
    Submitting --> PromptUnanswered : If unanswered > 0
    PromptUnanswered --> InProgress : Return to finish
    PromptUnanswered --> Grading : Confirm submit anyway
    Submitting --> Grading : All answered
    
    Grading --> UpdatingMastery : Calculate score, is_correct per answer
    UpdatingMastery --> Completed : Update mastery status (WEAK/MASTERED)
    Completed --> [*] : Redirect to Result & Mistake Review
```

---

## 2. Thuật toán Sinh Đáp án Nhiễu Từ vựng (Distractor Generator)

### Mục tiêu:
Giúp gia sư **chỉ cần nhập 1 từ và 1 nghĩa đúng** (qua file CSV). Hệ thống tự động tạo ra bài kiểm tra trắc nghiệm 4 lựa chọn (A, B, C, D) mà không cần gia sư phải nghĩ ra 3 đáp án sai.

### Nguyên lý hoạt động:
1. Cho một từ vựng mục tiêu $W_{target}$ thuộc Unit $U$ có nghĩa đúng là $M_{correct}$.
2. Lấy toàn bộ danh sách nghĩa của các từ khác cùng nằm trong Unit $U$ (hoặc các Unit trước đó):  
   $$\text{Pool} = \{ M_i \mid W_i \in U \text{ và } W_i \neq W_{target} \}$$
3. Lấy ngẫu nhiên 3 phần tử từ $\text{Pool}$ làm 3 đáp án sai ($D_1, D_2, D_3$).
4. Gộp $M_{correct}$ và $\{D_1, D_2, D_3\}$ thành danh sách 4 lựa chọn, sau đó **xáo trộn (Fisher-Yates Shuffle)**.
5. Gán nhãn tương ứng `'A'`, `'B'`, `'C'`, `'D'` và ghi nhận `correct_option`.

### Định dạng câu hỏi tự động sinh:
* **Dạng 1 (EN → VI):** "What does *[Word]* mean?"
* **Dạng 2 (VI → EN):** "*[Nghĩa tiếng Việt]* means:"
* **Dạng 3 (Context Sentence):** Thay thế từ trong câu ví dụ thành dấu `______` (ví dụ: `"London was our final ______."`).

---

## 3. Thuật toán Chọn câu hỏi Thích ứng (Adaptive Question Selector)

Áp dụng cho bài **Weekly Review** và **Retest Weak Items**.

### 3.1. Weekly Review (Đề xuất 24 câu / 15-20 phút):
* **Tỷ lệ:** 8 câu Từ vựng + 8 câu Grammar Topic A + 8 câu Grammar Topic B.
* **Cơ chế chọn lọc:**
  * **60–70% (14–16 câu):** Lấy ngẫu nhiên từ ngân hàng câu hỏi của tuần hiện tại.
  * **30–40% (8–10 câu):** **Ưu tiên lấy các từ vựng hoặc câu hỏi Grammar đang có trạng thái `WEAK`** trong bảng Mastery của học sinh.
  * *Nếu số câu yếu chưa đủ 30%, hệ thống tự động bù bằng câu ngẫu nhiên.*

### 3.2. Retest Mistakes (Làm lại các câu sai):
* Ngay sau khi học sinh nộp bài và xem **Mistake Review**, có nút: **"Làm lại các câu sai"**.
* Hệ thống tạo một `test_attempt` mới với:
  * `retry_from_attempt_id` = ID bài thi trước đó.
  * Danh sách câu hỏi: Chỉ gồm chính xác các `question_id` mà học sinh đã trả lời sai (`is_correct = false`) ở bài thi gốc.

---

## 4. Công thức Phân loại Độ Nhuần Nhuyễn (Mastery Engine)

Sau mỗi lần nộp bài, hệ thống quét qua từng câu trả lời trong `student_answers` và cập nhật bảng `vocabulary_mastery` / `grammar_mastery`.

### 4.1. Công thức tính Độ chính xác (Accuracy):
$$\text{Accuracy (\%)} = \left( \frac{\text{correct\_count}}{\text{attempts\_count}} \right) \times 100$$

### 4.2. Bảng Phân loại Trạng thái:
| Trạng thái | Điều kiện | Ý nghĩa đối với Gia sư & Học sinh |
| :--- | :--- | :--- |
| **`NEW`** | `attempts_count == 0` | Từ vựng / Chủ đề chưa từng được kiểm tra |
| **`WEAK`** | `attempts_count >= 1` VÀ `Accuracy < 60%` | **Báo động đỏ:** Cần đưa vào danh sách ôn tập khẩn cấp |
| **`LEARNING`** | `Accuracy` từ `60%` đến `79%` | Đã nắm một phần, cần củng cố thêm |
| **`MASTERED`** | `attempts_count >= 2` VÀ `Accuracy >= 80%` | Đã thành thạo, đạt chuẩn Destination B1 |

---

## 5. Chỉ số Cải thiện: First Attempt vs Latest Retest

Hệ thống ghi nhận sự tiến bộ thực sự của học sinh qua từng bài review:

$$\Delta_{\text{Improvement}} = \text{Score}_{\text{Latest Retest}} - \text{Score}_{\text{First Attempt}}$$

**Ví dụ hiển thị trên Tutor Dashboard:**
> **Week 5 Review:**  
> * Lần 1: 15/24 (62.5% - Cần xem lại)  
> * Sau khi sửa lỗi & Retest: 21/24 (87.5% - Đạt)  
> * **Tiến bộ: +25%** 🚀
