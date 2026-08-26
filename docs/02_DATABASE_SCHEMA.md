# 02. Database Schema & SQL Migration Guide

> **Hệ quản trị CSDL:** PostgreSQL (Supabase)  
> **Phiên bản:** 1.0 (MVP)  
> **Ngày cập nhật:** 2026-08-25  

---

## 1. Sơ đồ Quan hệ Thực thể (Entity Relationship Diagram - ERD)

```mermaid
erDiagram
    USERS ||--o{ TEST_ATTEMPTS : "takes"
    USERS ||--o{ VOCABULARY_MASTERY : "tracks"
    USERS ||--o{ GRAMMAR_MASTERY : "tracks"

    WEEKS ||--o{ TEST_CONFIGS : "contains"
    WEEKS }o--|| VOCABULARY_UNITS : "links_unit"
    
    VOCABULARY_UNITS ||--o{ VOCABULARY_ITEMS : "has"
    VOCABULARY_ITEMS ||--o{ VOCABULARY_MASTERY : "measured_in"
    
    GRAMMAR_TOPICS ||--o{ QUESTIONS : "categorizes"
    GRAMMAR_TOPICS ||--o{ GRAMMAR_MASTERY : "measured_in"
    
    QUESTIONS ||--o{ STUDENT_ANSWERS : "evaluated_in"
    TEST_CONFIGS ||--o{ TEST_ATTEMPTS : "instantiates"
    TEST_ATTEMPTS ||--o{ STUDENT_ANSWERS : "records"

    USERS {
        uuid id PK
        string username UK
        string role
        string full_name
        timestamp created_at
    }

    VOCABULARY_UNITS {
        uuid id PK
        int unit_number UK
        string title
        text description
        timestamp created_at
    }

    VOCABULARY_ITEMS {
        uuid id PK
        uuid unit_id FK
        string word
        string meaning
        string part_of_speech
        text example
        timestamp created_at
    }

    GRAMMAR_TOPICS {
        uuid id PK
        string topic_name UK
        string slug UK
        text description
        timestamp created_at
    }

    QUESTIONS {
        uuid id PK
        string category
        string question_type
        uuid vocab_item_id FK
        uuid grammar_topic_id FK
        text question_text
        text option_a
        text option_b
        text option_c
        text option_d
        string correct_option
        text explanation
        int difficulty
        boolean is_active
        timestamp created_at
    }

    WEEKS {
        uuid id PK
        int week_number UK
        string title
        uuid vocab_unit_id FK
        uuid grammar_topic_a_id FK
        uuid grammar_topic_b_id FK
        boolean is_published
        timestamp created_at
    }

    TEST_CONFIGS {
        uuid id PK
        uuid week_id FK
        string test_type
        string title
        int total_questions
        int weak_question_ratio
        int time_limit_minutes
    }

    TEST_ATTEMPTS {
        uuid id PK
        uuid user_id FK
        uuid test_config_id FK
        string test_type
        int score
        int total_questions
        float percentage
        string status
        uuid retry_from_attempt_id FK
        timestamp started_at
        timestamp submitted_at
    }

    STUDENT_ANSWERS {
        uuid id PK
        uuid attempt_id FK
        uuid question_id FK
        string selected_option
        string correct_option
        boolean is_correct
        timestamp answered_at
    }

    VOCABULARY_MASTERY {
        uuid id PK
        uuid user_id FK
        uuid vocab_item_id FK
        int attempts_count
        int correct_count
        int incorrect_count
        float accuracy_percentage
        string status
        timestamp last_practiced_at
    }

    GRAMMAR_MASTERY {
        uuid id PK
        uuid user_id FK
        uuid grammar_topic_id FK
        int attempts_count
        int correct_count
        int incorrect_count
        float accuracy_percentage
        string status
        timestamp last_practiced_at
    }
```

---

## 2. Chi tiết các Bảng trong CSDL (Table Specifications)

### 2.1. Bảng `users`
Lưu trữ thông tin 2 người dùng cố định (Học sinh & Gia sư).
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Định danh người dùng |
| `username` | `VARCHAR(50)` | `UNIQUE, NOT NULL` | Tên đăng nhập (`minh`, `tutor`) |
| `password_hash` | `TEXT` | `NOT NULL` | Mật khẩu băm hoặc plain text cho MVP |
| `role` | `VARCHAR(20)` | `NOT NULL` | `student` hoặc `admin` |
| `full_name` | `VARCHAR(100)` | `NOT NULL` | Tên hiển thị ("Minh", "Gia sư B1") |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Thời điểm tạo |

---

### 2.2. Bảng `vocabulary_units` & `vocabulary_items`
Quản lý từ vựng của từng Unit trong sách Destination B1.
* **`vocabulary_units`**:
  * `id` (`UUID`, PK)
  * `unit_number` (`INT`, UNIQUE) - Số Unit (ví dụ: `5`)
  * `title` (`VARCHAR(200)`) - Tên Unit (ví dụ: `"Travel & Transport"`)
  * `created_at` (`TIMESTAMPTZ`, DEFAULT NOW())
* **`vocabulary_items`**:
  * `id` (`UUID`, PK)
  * `unit_id` (`UUID`, FK `vocabulary_units.id` ON DELETE CASCADE)
  * `word` (`VARCHAR(100)`, NOT NULL) - Từ vựng (ví dụ: `"destination"`)
  * `meaning` (`TEXT`, NOT NULL) - Nghĩa tiếng Việt (ví dụ: `"điểm đến"`)
  * `part_of_speech` (`VARCHAR(50)`) - Từ loại (`noun`, `verb`, `adj`, `phrasal verb`, etc.)
  * `example` (`TEXT`) - Câu ví dụ trong sách

---

### 2.3. Bảng `grammar_topics` & `questions`
Ngân hàng câu hỏi trắc nghiệm chung (Question Bank).
* **`grammar_topics`**:
  * `id` (`UUID`, PK)
  * `topic_name` (`VARCHAR(150)`, UNIQUE) - Tên chủ đề (ví dụ: `"Present Perfect Simple"`)
  * `slug` (`VARCHAR(150)`, UNIQUE) - Slug URL (`present-perfect-simple`)
  * `description` (`TEXT`)
* **`questions`**:
  * `id` (`UUID`, PK)
  * `category` (`VARCHAR(20)`) - `VOCAB` hoặc `GRAMMAR`
  * `question_type` (`VARCHAR(50)`) - `VOCAB_EN_VI`, `VOCAB_VI_EN`, `VOCAB_CONTEXT`, `GRAMMAR_FILL_BLANK`, `GRAMMAR_CORRECT_SENTENCE`, `GRAMMAR_ERROR`, `GRAMMAR_USAGE`
  * `vocab_item_id` (`UUID`, FK `vocabulary_items.id` ON DELETE SET NULL, NULLABLE)
  * `grammar_topic_id` (`UUID`, FK `grammar_topics.id` ON DELETE SET NULL, NULLABLE)
  * `question_text` (`TEXT`, NOT NULL) - Nội dung câu hỏi
  * `option_a` (`TEXT`, NOT NULL)
  * `option_b` (`TEXT`, NOT NULL)
  * `option_c` (`TEXT`, NOT NULL)
  * `option_d` (`TEXT`, NOT NULL)
  * `correct_option` (`CHAR(1)`, NOT NULL) - `'A'`, `'B'`, `'C'`, hoặc `'D'`
  * `explanation` (`TEXT`) - Giải thích chi tiết đáp án đúng
  * `difficulty` (`INT`, DEFAULT 1) - Mức độ (1: Cơ bản, 2: Trung bình, 3: Nâng cao)
  * `is_active` (`BOOLEAN`, DEFAULT TRUE)

---

### 2.4. Bảng `weeks` & `test_configs`
Cấu hình nội dung học và kiểm tra theo từng tuần.
* **`weeks`**:
  * `id` (`UUID`, PK)
  * `week_number` (`INT`, UNIQUE, NOT NULL) - Ví dụ: `5`
  * `title` (`VARCHAR(200)`) - Ví dụ: `"Tuần 5 - Travel & Present Perfect"`
  * `vocab_unit_id` (`UUID`, FK `vocabulary_units.id`)
  * `grammar_topic_a_id` (`UUID`, FK `grammar_topics.id`)
  * `grammar_topic_b_id` (`UUID`, FK `grammar_topics.id`)
  * `is_published` (`BOOLEAN`, DEFAULT FALSE) - Học sinh chỉ nhìn thấy khi TRUE
* **`test_configs`**:
  * `id` (`UUID`, PK)
  * `week_id` (`UUID`, FK `weeks.id` ON DELETE CASCADE)
  * `test_type` (`VARCHAR(50)`) - `VOCAB_TEST`, `GRAMMAR_TEST_A`, `GRAMMAR_TEST_B`, `WEEKLY_REVIEW`
  * `title` (`VARCHAR(150)`)
  * `total_questions` (`INT`, DEFAULT 20)
  * `weak_question_ratio` (`INT`, DEFAULT 30) - % ưu tiên bốc câu/từ học sinh đang yếu
  * `time_limit_minutes` (`INT`, DEFAULT 0) - 0 là không giới hạn

---

### 2.5. Bảng `test_attempts` & `student_answers`
Lưu trữ kết quả làm bài và từng lựa chọn của học sinh (phục vụ Autosave & Review lỗi sai).
* **`test_attempts`**:
  * `id` (`UUID`, PK)
  * `user_id` (`UUID`, FK `users.id`)
  * `test_config_id` (`UUID`, FK `test_configs.id`, NULLABLE khi là bài tự luyện/retest)
  * `test_type` (`VARCHAR(50)`)
  * `score` (`INT`, DEFAULT 0)
  * `total_questions` (`INT`, NOT NULL)
  * `percentage` (`FLOAT`, DEFAULT 0.0)
  * `status` (`VARCHAR(20)`, DEFAULT `'IN_PROGRESS'`) - `'IN_PROGRESS'`, `'SUBMITTED'`, `'ABANDONED'`
  * `retry_from_attempt_id` (`UUID`, FK `test_attempts.id`, NULLABLE) - Đánh dấu đây là bài Retest lại từ bài nào
  * `started_at` (`TIMESTAMPTZ`, DEFAULT NOW())
  * `submitted_at` (`TIMESTAMPTZ`, NULLABLE)
* **`student_answers`**:
  * `id` (`UUID`, PK)
  * `attempt_id` (`UUID`, FK `test_attempts.id` ON DELETE CASCADE)
  * `question_id` (`UUID`, FK `questions.id` ON DELETE CASCADE)
  * `selected_option` (`CHAR(1)`, NULLABLE) - Null nếu chưa chọn (đang làm)
  * `correct_option` (`CHAR(1)`, NOT NULL)
  * `is_correct` (`BOOLEAN`, NULLABLE)
  * `answered_at` (`TIMESTAMPTZ`, DEFAULT NOW())

---

### 2.6. Bảng `vocabulary_mastery` & `grammar_mastery`
Lưu vết độ nhuần nhuyễn của học sinh theo từng từ vựng và từng chủ đề ngữ pháp.
* **`vocabulary_mastery`**:
  * `id` (`UUID`, PK)
  * `user_id` (`UUID`, FK `users.id`)
  * `vocab_item_id` (`UUID`, FK `vocabulary_items.id`)
  * `attempts_count` (`INT`, DEFAULT 0)
  * `correct_count` (`INT`, DEFAULT 0)
  * `incorrect_count` (`INT`, DEFAULT 0)
  * `accuracy_percentage` (`FLOAT`, DEFAULT 0.0)
  * `status` (`VARCHAR(20)`, DEFAULT `'NEW'`) - `'NEW'`, `'WEAK'`, `'LEARNING'`, `'MASTERED'`
  * `last_practiced_at` (`TIMESTAMPTZ`, DEFAULT NOW())
  * **Constraint:** UNIQUE (`user_id`, `vocab_item_id`)
* **`grammar_mastery`**:
  * `id` (`UUID`, PK)
  * `user_id` (`UUID`, FK `users.id`)
  * `grammar_topic_id` (`UUID`, FK `grammar_topics.id`)
  * `attempts_count` (`INT`, DEFAULT 0)
  * `correct_count` (`INT`, DEFAULT 0)
  * `incorrect_count` (`INT`, DEFAULT 0)
  * `accuracy_percentage` (`FLOAT`, DEFAULT 0.0)
  * `status` (`VARCHAR(20)`, DEFAULT `'NEW'`) - `'NEW'`, `'WEAK'`, `'LEARNING'`, `'MASTERED'`
  * `last_practiced_at` (`TIMESTAMPTZ`, DEFAULT NOW())
  * **Constraint:** UNIQUE (`user_id`, `grammar_topic_id`)

---

## 3. Mã SQL DDL Sẵn Sàng Chạy (Ready-to-run Supabase SQL Script)

Sao chép toàn bộ đoạn mã dưới đây dán vào **Supabase SQL Editor** và bấm **Run**:

```sql
-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. USERS
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'admin')),
    full_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. VOCABULARY UNITS & ITEMS
CREATE TABLE IF NOT EXISTS vocabulary_units (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    unit_number INT UNIQUE NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vocabulary_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    unit_id UUID NOT NULL REFERENCES vocabulary_units(id) ON DELETE CASCADE,
    word VARCHAR(100) NOT NULL,
    meaning TEXT NOT NULL,
    part_of_speech VARCHAR(50),
    example TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. GRAMMAR TOPICS & QUESTIONS
CREATE TABLE IF NOT EXISTS grammar_topics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    topic_name VARCHAR(150) UNIQUE NOT NULL,
    slug VARCHAR(150) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category VARCHAR(20) NOT NULL CHECK (category IN ('VOCAB', 'GRAMMAR')),
    question_type VARCHAR(50) NOT NULL,
    vocab_item_id UUID REFERENCES vocabulary_items(id) ON DELETE SET NULL,
    grammar_topic_id UUID REFERENCES grammar_topics(id) ON DELETE SET NULL,
    question_text TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    correct_option CHAR(1) NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
    explanation TEXT,
    difficulty INT DEFAULT 1,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. WEEKS & TEST CONFIGS
CREATE TABLE IF NOT EXISTS weeks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    week_number INT UNIQUE NOT NULL,
    title VARCHAR(200) NOT NULL,
    vocab_unit_id UUID REFERENCES vocabulary_units(id) ON DELETE SET NULL,
    grammar_topic_a_id UUID REFERENCES grammar_topics(id) ON DELETE SET NULL,
    grammar_topic_b_id UUID REFERENCES grammar_topics(id) ON DELETE SET NULL,
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS test_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    week_id UUID NOT NULL REFERENCES weeks(id) ON DELETE CASCADE,
    test_type VARCHAR(50) NOT NULL,
    title VARCHAR(150) NOT NULL,
    total_questions INT DEFAULT 20,
    weak_question_ratio INT DEFAULT 30,
    time_limit_minutes INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TEST ATTEMPTS & ANSWERS
CREATE TABLE IF NOT EXISTS test_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    test_config_id UUID REFERENCES test_configs(id) ON DELETE SET NULL,
    test_type VARCHAR(50) NOT NULL,
    score INT DEFAULT 0,
    total_questions INT NOT NULL,
    percentage FLOAT DEFAULT 0.0,
    status VARCHAR(20) DEFAULT 'IN_PROGRESS' CHECK (status IN ('IN_PROGRESS', 'SUBMITTED', 'ABANDONED')),
    retry_from_attempt_id UUID REFERENCES test_attempts(id) ON DELETE SET NULL,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    submitted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS student_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id UUID NOT NULL REFERENCES test_attempts(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    selected_option CHAR(1) CHECK (selected_option IN ('A', 'B', 'C', 'D')),
    correct_option CHAR(1) NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
    is_correct BOOLEAN,
    answered_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_attempt_question UNIQUE (attempt_id, question_id)
);

-- 7. MASTERY TRACKING
CREATE TABLE IF NOT EXISTS vocabulary_mastery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vocab_item_id UUID NOT NULL REFERENCES vocabulary_items(id) ON DELETE CASCADE,
    attempts_count INT DEFAULT 0,
    correct_count INT DEFAULT 0,
    incorrect_count INT DEFAULT 0,
    accuracy_percentage FLOAT DEFAULT 0.0,
    status VARCHAR(20) DEFAULT 'NEW' CHECK (status IN ('NEW', 'WEAK', 'LEARNING', 'MASTERED')),
    last_practiced_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_vocab UNIQUE (user_id, vocab_item_id)
);

CREATE TABLE IF NOT EXISTS grammar_mastery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    grammar_topic_id UUID NOT NULL REFERENCES grammar_topics(id) ON DELETE CASCADE,
    attempts_count INT DEFAULT 0,
    correct_count INT DEFAULT 0,
    incorrect_count INT DEFAULT 0,
    accuracy_percentage FLOAT DEFAULT 0.0,
    status VARCHAR(20) DEFAULT 'NEW' CHECK (status IN ('NEW', 'WEAK', 'LEARNING', 'MASTERED')),
    last_practiced_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_grammar UNIQUE (user_id, grammar_topic_id)
);

-- 8. INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_questions_category ON questions(category);
CREATE INDEX IF NOT EXISTS idx_questions_vocab_item ON questions(vocab_item_id);
CREATE INDEX IF NOT EXISTS idx_questions_grammar_topic ON questions(grammar_topic_id);
CREATE INDEX IF NOT EXISTS idx_student_answers_attempt ON student_answers(attempt_id);
CREATE INDEX IF NOT EXISTS idx_test_attempts_user ON test_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_vocab_mastery_user_status ON vocabulary_mastery(user_id, status);
CREATE INDEX IF NOT EXISTS idx_grammar_mastery_user_status ON grammar_mastery(user_id, status);
```
