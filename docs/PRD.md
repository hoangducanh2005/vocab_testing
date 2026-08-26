# 1. Tổng quan sản phẩm

## 1.1. Tên tạm thời

**B1 Weekly Test & Review**

## 1.2. Mục tiêu

Xây dựng một web nhỏ, nhẹ, dễ sử dụng để hỗ trợ việc gia sư tiếng Anh cho **một học sinh cấp 2**, dựa trên nội dung của sách **Destination B1**.

Sản phẩm không phải LMS hoàn chỉnh và không tập trung vào việc “dạy” trên web.

Mục tiêu chính là:

* kiểm tra khả năng nhớ từ vựng;
* kiểm tra khả năng sử dụng từ vựng;
* kiểm tra grammar;
* review kiến thức cũ;
* phát hiện phần học sinh còn yếu;
* theo dõi tiến bộ theo tuần;
* giúp giáo viên quyết định nội dung cần ôn lại ở buổi học tiếp theo.

Triết lý sản phẩm:

> **Learn with tutor → Test on web → Find weak points → Review → Retest**

---

# 2. Phạm vi người dùng

Sản phẩm chỉ phục vụ:

* **1 học sinh**
* **1 giáo viên/gia sư**

Do đó MVP không cần xây hệ thống multi-class, multi-teacher hay quản lý nhiều học sinh.

## 2.1. Student

Học sinh có thể:

* đăng nhập;
* xem bài kiểm tra theo từng tuần;
* làm Vocabulary Practice;
* làm Vocabulary Test;
* làm Grammar Test;
* làm Weekly Review;
* xem kết quả;
* xem câu sai;
* làm lại các câu/từ còn yếu;
* xem tiến độ tổng thể.

## 2.2. Admin / Tutor

Gia sư có thể:

* thêm Vocabulary Unit;
* thêm câu hỏi Vocabulary;
* thêm câu hỏi Grammar;
* tạo Weekly Test;
* tạo Review Test;
* publish/unpublish bài kiểm tra;
* xem kết quả học sinh;
* xem câu nào học sinh thường xuyên sai;
* xem từ nào chưa thuộc;
* xem grammar topic nào còn yếu.

---

# 3. Nguyên tắc thiết kế sản phẩm

Web cần đáp ứng 5 nguyên tắc.

### 3.1. Testing-first

Phần lớn thời gian học sinh sử dụng web để:

**Test → Review mistake → Retest**

Không xây nhiều tính năng học lý thuyết.

---

### 3.2. Grammar learning không cần CMS

Phần kiến thức Grammar được viết trực tiếp ở Frontend.

Ví dụ:

```text
/app/grammar/week-5/page.tsx
```

Tuần sau giáo viên/dev thêm:

```text
/app/grammar/week-6/page.tsx
```

Không cần tạo Grammar Editor trong Admin.

Không cần database lưu toàn bộ bài lý thuyết.

Grammar Learning Page chỉ là content page.

---

### 3.3. Test data phải dynamic

Ngược lại với phần Grammar Learning, các bài kiểm tra phải được lưu trong database.

Giáo viên có thể:

* thêm câu hỏi;
* sửa câu hỏi;
* thêm Unit;
* tạo bài test;
* tạo review;

mà không cần thay đổi code.

---

### 3.4. Mobile-first

Học sinh chủ yếu có thể làm bài bằng:

* điện thoại;
* tablet;
* laptop.

UI cần rất đơn giản.

---

### 3.5. Không over-engineer

Không cần:

* microservices;
* AI tutor;
* chatbot;
* gamification phức tạp;
* parent dashboard;
* classroom management;
* social features;
* realtime system.

---

# 4. Learning Structure

Mỗi tuần học gồm:

```text
WEEK N

Vocabulary Unit
+
Grammar Topic A
+
Grammar Topic B
```

Ví dụ:

```text
Week 5

Vocabulary:
Unit 5 — Travel & Transport

Grammar:
Present Perfect Simple

Grammar:
Present Perfect Continuous
```

Sau khi học xong sẽ có:

```text
Vocabulary Test
Grammar Test A
Grammar Test B

↓

Weekly Review Test
```

---

# 5. Student Homepage

Trang Home cần cực kỳ đơn giản.

Ví dụ:

```text
Hello Minh 👋

WEEK 5

Vocabulary
Travel & Transport

[Practice]
[Test]


Grammar 1
Present Perfect Simple

[Review Grammar]
[Test]


Grammar 2
Present Perfect Continuous

[Review Grammar]
[Test]


WEEKLY REVIEW

Vocabulary
+
Grammar 1
+
Grammar 2

[Start Review]
```

Phía dưới:

```text
Your Progress

Vocabulary     82%
Grammar        74%
Review         79%

Weak items     12

[Review Weak Points]
```

---

# 6. Vocabulary Module

Vocabulary là phần có cả:

* Practice;
* Test;
* Tracking.

Không cần xây một hệ thống học từ phức tạp.

---

# 7. Vocabulary Practice

Mục tiêu:

> kiểm tra nhanh xem học sinh nhớ nghĩa của từ hay chưa.

Dạng chính:

## English → Vietnamese

Ví dụ:

**destination**

Nghĩa là gì?

```text
A. hành trình
B. hành khách
C. điểm đến
D. hành lý
```

Sau khi chọn:

```text
✓ Correct

destination = điểm đến
```

hoặc:

```text
✗ Incorrect

Correct answer:
destination = điểm đến
```

Practice:

* feedback ngay;
* không giới hạn số lần;
* không cần tính điểm chính thức;
* có thể ưu tiên từ học sinh đang yếu.

---

# 8. Vocabulary Test

Vocabulary Test dùng để đánh giá sau khi học.

MVP sử dụng 3 dạng.

## Type 1 — Meaning EN → VI

```text
What does "destination" mean?

A ...
B ...
C ...
D ...
```

---

## Type 2 — Meaning VI → EN

```text
"điểm đến" means:

A. destination
B. luggage
C. passenger
D. journey
```

---

## Type 3 — Context

```text
London was our final ______.

A. journey
B. destination
C. passenger
D. luggage
```

Tất cả đều là multiple choice.

MVP không cần nhập text.

---

# 9. Vocabulary Test Configuration

Ví dụ một bài test:

```text
Vocabulary Unit 5

20 questions

EN → VI        8
VI → EN        4
Context        8
```

Hệ thống:

* random question;
* random thứ tự đáp án;
* lưu từng câu trả lời;
* tính accuracy theo từng vocabulary item.

---

# 10. Vocabulary Mastery

Hệ thống không chỉ lưu:

> Test score = 16/20

mà phải biết:

> học sinh đang yếu từ nào.

Mỗi từ lưu:

```text
attempts
correct_count
incorrect_count
accuracy
last_answer
status
```

Ví dụ:

| Word        | Accuracy | Status   |
| ----------- | -------: | -------- |
| destination |     100% | Strong   |
| passenger   |      80% | Learning |
| luggage     |      40% | Weak     |
| fare        |      33% | Weak     |

Rule đơn giản:

```text
NEW
Chưa từng trả lời

WEAK
Accuracy < 60%

LEARNING
Accuracy 60–79%

MASTERED
Accuracy >= 80%
```

Không cần thuật toán spaced repetition phức tạp trong MVP.

---

# 11. Weak Vocabulary Practice

Đây là một trong những feature quan trọng nhất.

Có nút:

**Practice Weak Words**

Hệ thống tự lấy các từ:

```text
status = WEAK
```

và tạo mini quiz.

Ví dụ:

```text
12 weak words

[Practice Now]
```

Mục tiêu:

> những từ sai phải xuất hiện lại nhiều hơn.

---

# 12. Grammar Learning

Grammar Learning là phần duy nhất có thể **hard-code trực tiếp trên Frontend**.

Không cần CMS.

Không cần database editor.

Mỗi Grammar Topic là một page.

Ví dụ:

```text
/grammar/present-perfect-simple
```

Nội dung:

# Present Perfect Simple

## Structure

```text
S + have/has + V3
```

## Usage

* experience;
* recent actions;
* actions connected to the present.

## Signal words

```text
already
yet
just
ever
never
since
for
```

## Examples

```text
I have visited London twice.

She hasn't finished her homework yet.
```

## Common mistakes

```text
❌ I have went to London.

✓ I have gone to London.
```

---

# 13. Workflow thêm Grammar mỗi tuần

Ví dụ tuần này dạy:

```text
Present Perfect Simple
Present Perfect Continuous
```

Frontend có:

```text
/grammar/week-5/present-perfect-simple
/grammar/week-5/present-perfect-continuous
```

Tuần sau thêm page mới.

Không cần làm UI Admin để nhập bài học.

Điều này giúp scope nhỏ hơn rất nhiều.

---

# 14. Grammar Test

Grammar Test mới là phần quan trọng.

Grammar questions lưu trong database.

MVP sử dụng các dạng sau.

---

## Type 1 — Fill in the blank

```text
She ______ her homework yet.

A. hasn't finished
B. didn't finish
C. doesn't finish
D. isn't finishing
```

---

## Type 2 — Choose the correct sentence

```text
Which sentence is correct?

A. I have saw him yesterday.
B. I saw him yesterday.
C. I have see him yesterday.
D. I seen him yesterday.
```

---

## Type 3 — Error identification

```text
Which part is incorrect?

She / has went / to London / twice.

A. She
B. has went
C. to London
D. twice
```

---

## Type 4 — Usage

```text
Which sentence correctly uses
Present Perfect?

A ...
B ...
C ...
D ...
```

---

# 15. Grammar Question Structure

Mỗi câu Grammar nên lưu:

```text
question
option_a
option_b
option_c
option_d
correct_answer
explanation
grammar_topic
difficulty
```

Field quan trọng:

```text
explanation
```

Ví dụ:

```text
Correct answer:
hasn't finished

Explanation:
"Yet" thường được dùng với Present Perfect
trong câu phủ định hoặc câu hỏi.
```

---

# 16. Grammar Mastery

Track theo Grammar Topic.

Ví dụ:

```text
Present Perfect Simple

Attempts       32
Correct        24
Accuracy       75%

Status:
LEARNING
```

Không cần tracking chi tiết mọi grammar rule trong MVP.

---

# 17. Weekly Review Test

Weekly Review là **tính năng trung tâm của sản phẩm**.

Review gồm:

```text
Vocabulary
+
Grammar Topic A
+
Grammar Topic B
```

Ví dụ:

# Review Week 5

```text
Vocabulary:
Travel & Transport

Grammar:
Present Perfect Simple

Grammar:
Present Perfect Continuous
```

---

# 18. Review Test Structure

Đề xuất:

```text
24 questions

Vocabulary      8
Grammar A       8
Grammar B       8
```

Khoảng 15–20 phút.

Có thể cấu hình số câu trong Admin.

---

# 19. Review Question Selection

Review không nên luôn lấy random hoàn toàn.

Nên ưu tiên:

```text
60–70%
Random questions

30–40%
Weak questions / weak vocabulary
```

Ví dụ học sinh hay sai:

```text
luggage
fare
Present Perfect Continuous
```

Review tiếp theo có thể ưu tiên những nội dung đó.

Đây là adaptive testing ở mức rất đơn giản nhưng hữu ích.

---

# 20. Review Result

Sau khi hoàn thành:

```text
WEEK 5 REVIEW

Score
19 / 24

79%
```

Breakdown:

```text
Vocabulary
7 / 8
88%

Present Perfect Simple
7 / 8
88%

Present Perfect Continuous
5 / 8
63%
```

Sau đó:

```text
Needs Review

Present Perfect Continuous

Weak Vocabulary

luggage
fare
platform
```

CTA:

```text
[Review Mistakes]

[Practice Weak Points]

[Retake Review]
```

---

# 21. Review Mistakes

Sau mỗi bài Test hoặc Review, học sinh phải có thể xem lại các câu sai.

Ví dụ:

```text
Question

I ______ here since 2020.

Your answer:
lived

Correct answer:
have lived

Explanation:

Use Present Perfect with "since"
for an action that started in
the past and continues now.
```

Không cần hiển thị câu đúng.

Default chỉ show:

```text
Incorrect answers
```

---

# 22. Retest Logic

Một workflow quan trọng:

```text
TEST
 ↓
Mistakes
 ↓
Review
 ↓
Retest Weak Questions
```

Có nút:

```text
Retry Incorrect Questions
```

Ví dụ học sinh sai 6 câu:

```text
6 questions to retry

[Start]
```

Bài mini-test chỉ chứa 6 kiến thức đó hoặc biến thể cùng topic.

---

# 23. Progress Dashboard cho học sinh

Không cần dashboard phức tạp.

Chỉ cần:

```text
Overall Progress

Vocabulary mastery
82%

Grammar accuracy
74%

Reviews completed
5

Average review
78%

Weak words
12

Weak grammar topics
2
```

---

# 24. Tutor Dashboard

Do chỉ có một học sinh, dashboard cũng cực kỳ đơn giản.

Trang đầu:

```text
STUDENT PROGRESS

Vocabulary mastery
82%

Grammar accuracy
74%

Latest Review
79%

Weak vocabulary
12

Weak grammar
2
```

---

# 25. Tutor Dashboard — Weak Points

Section quan trọng nhất:

```text
WEAK VOCABULARY

luggage       33%
fare          40%
platform      50%
vehicle       50%
```

và:

```text
WEAK GRAMMAR

Present Perfect Continuous
58%

Present Perfect Simple
72%
```

Gia sư có thể dùng ngay dữ liệu này để chuẩn bị buổi học tiếp theo.

---

# 26. Tutor Dashboard — Test History

Ví dụ:

| Test          | Score | Date   |
| ------------- | ----: | ------ |
| Vocab Unit 5  | 17/20 | 20 Aug |
| Grammar 5A    |  8/10 | 21 Aug |
| Grammar 5B    |  6/10 | 22 Aug |
| Review Week 5 | 19/24 | 23 Aug |

Click vào một attempt:

```text
Questions: 24
Correct: 19
Wrong: 5
```

và xem từng câu sai.

---

# 27. Admin Content Management

Admin chỉ cần quản lý **test content**.

Không cần quản lý Grammar Learning content.

Menu:

```text
Dashboard

Vocabulary

Questions

Weeks

Tests

Results
```

---

# 28. Vocabulary Management

Admin tạo Unit:

```text
Unit 5

Travel & Transport
```

Sau đó nhập vocabulary.

Mỗi item:

```text
word
meaning
part_of_speech
example
```

Ví dụ:

```text
destination
điểm đến
noun
London was our final destination.
```

---

# 29. Vocabulary Bulk Import

Nên có CSV / Excel Import.

Format:

```text
word | meaning | part_of_speech | example
```

Ví dụ:

```text
destination | điểm đến | noun | London was our final destination.
journey | hành trình | noun | It was a long journey.
luggage | hành lý | noun | Where is your luggage?
```

Workflow:

```text
Upload
 ↓
Preview
 ↓
Confirm
 ↓
Import
```

Đây là feature P0 vì mỗi tuần cần thêm Unit mới.

---

# 30. Vocabulary Distractor Generation

Không bắt giáo viên nhập 3 đáp án sai cho từng từ.

Ví dụ:

```text
destination
```

Correct:

```text
điểm đến
```

Hệ thống tự lấy 3 nghĩa khác:

```text
hành trình
hành khách
hành lý
```

sau đó shuffle.

Nhờ vậy việc thêm 20–30 từ mỗi tuần rất nhanh.

---

# 31. Grammar Question Management

Grammar learning hard-code.

Grammar questions nhập ở Admin.

Ví dụ:

```text
Topic:
Present Perfect Simple

Question:
She ______ her homework yet.

A.
didn't finish

B.
hasn't finished

C.
doesn't finish

D.
isn't finishing

Correct:
B

Explanation:
Use Present Perfect with "yet".
```

---

# 32. Question Bank

MVP dùng một Question Bank chung.

Cấu trúc:

```text
questions

id

category
VOCAB
GRAMMAR

question_type

content_id

question_text

option_a
option_b
option_c
option_d

correct_option

explanation

difficulty

active
```

---

# 33. Question Types

Vocabulary:

```text
VOCAB_EN_VI
VOCAB_VI_EN
VOCAB_CONTEXT
```

Grammar:

```text
GRAMMAR_FILL_BLANK
GRAMMAR_CORRECT_SENTENCE
GRAMMAR_ERROR
GRAMMAR_USAGE
```

Sau này muốn thêm dạng mới chỉ cần thêm `question_type`.

---

# 34. Weekly Configuration

Admin tạo:

```text
Week 5
```

Chọn:

```text
Vocabulary Unit:
Unit 5

Grammar Topic A:
Present Perfect Simple

Grammar Topic B:
Present Perfect Continuous
```

Sau đó configure:

```text
Vocabulary Test
20 questions

Grammar A
10 questions

Grammar B
10 questions

Weekly Review
24 questions
```

---

# 35. Publish Workflow

Mỗi tuần workflow sẽ là:

```text
1. Add Vocabulary Unit

2. Import vocabulary

3. Add Grammar questions

4. Hard-code Grammar Learning page

5. Create Week

6. Configure Tests

7. Publish
```

Học sinh refresh web sẽ thấy Week mới.

Database content không cần deploy.

Chỉ phần **Grammar Learning UI/content** mới cần deploy lại frontend nếu có thay đổi.

---

# 36. Test Engine

Chỉ cần xây **một Test Engine**.

Test Engine nhận configuration:

```text
source
question_types
number_of_questions
difficulty
weak_question_ratio
```

Sau đó:

```text
Question Bank
      ↓
Filter
      ↓
Random Select
      ↓
Shuffle Options
      ↓
Test
      ↓
Submit
      ↓
Score
      ↓
Update Mastery
```

Vocabulary Test, Grammar Test và Weekly Review đều dùng cùng engine.

---

# 37. Test Attempt

Mỗi lần học sinh làm bài lưu:

```text
attempt_id

test_id

started_at
submitted_at

score
total_questions

percentage
```

---

# 38. Student Answer

Mỗi câu trả lời lưu:

```text
attempt_id
question_id
selected_answer
correct_answer
is_correct
answered_at
```

Thông tin này cần để:

* review mistakes;
* mastery;
* weak points;
* analytics.

---

# 39. Autosave

Trong lúc làm test:

> mỗi khi học sinh trả lời một câu, answer nên được lưu.

Nếu refresh:

```text
Continue Test
```

Không mất toàn bộ bài.

Đây là requirement P0.

---

# 40. Login

Vì chỉ một học sinh nên Authentication cần cực kỳ đơn giản.

Có thể có:

```text
Student

username
password
```

và:

```text
Admin

email
password
```

Hoặc thậm chí chỉ:

```text
/student/login
/admin/login
```

Không cần:

* Google login;
* Facebook;
* OTP;
* registration;
* forgot password flow phức tạp.

Account được tạo sẵn.

---

# 41. Sitemap — Student

```text
/login

/home

/week/[id]

/vocabulary/[unit]
/vocabulary/[unit]/practice
/vocabulary/[unit]/test

/grammar/[topic]
/grammar/[topic]/test

/review/[week]

/attempt/[id]/result
/attempt/[id]/mistakes

/weak-points

/progress
```

---

# 42. Sitemap — Admin

```text
/admin/login

/admin

/admin/vocabulary
/admin/vocabulary/[unit]

/admin/questions

/admin/weeks
/admin/weeks/[id]

/admin/results

/admin/attempts/[id]
```

---

# 43. Database Model

MVP có thể chỉ cần:

```text
users

vocabulary_units
vocabulary_items

grammar_topics

questions

weeks

week_modules

test_configs

test_attempts

student_answers

vocabulary_mastery

grammar_mastery
```

Do chỉ có một học sinh nên không cần:

```text
classes
class_students
teachers
teacher_students
organizations
schools
```

---

# 44. Database Relationship

Conceptually:

```text
Week
 │
 ├── Vocabulary Unit
 │
 ├── Grammar Topic A
 │
 └── Grammar Topic B
 │
 └── Review Configuration
```

Questions:

```text
Vocabulary Unit
      ↓
Vocabulary Questions

Grammar Topic
      ↓
Grammar Questions
```

Attempts:

```text
Test
 ↓
Attempt
 ↓
Student Answers
 ↓
Mastery
```

---

# 45. MVP Scope

## P0 — Student

* login;
* homepage;
* weekly page;
* Vocabulary Practice;
* Vocabulary Test;
* Grammar Learning Page;
* Grammar Test;
* Weekly Review;
* result;
* mistake review;
* retry incorrect questions;
* weak vocabulary practice;
* weak grammar display;
* basic progress.

---

## P0 — Admin

* admin login;
* Vocabulary Unit CRUD;
* vocabulary bulk import;
* Grammar Topic metadata;
* Grammar Question CRUD;
* Vocabulary Question CRUD;
* Week CRUD;
* Test configuration;
* Publish / Unpublish Week;
* result dashboard;
* attempt detail;
* weak vocabulary;
* weak grammar.

---

# 46. P1 — Sau khi sử dụng thực tế

Có thể thêm:

* countdown timer;
* test deadline;
* test lock;
* detailed accuracy charts;
* question difficulty;
* duplicate previous week;
* import questions Excel;
* export result Excel;
* streak;
* badges;
* vocabulary pronunciation;
* retest scheduling;
* comparison between first attempt and latest attempt.

---

# 47. Không làm trong MVP

Không xây:

* multi-student;
* multi-teacher;
* classroom;
* parent account;
* student registration;
* AI chatbot;
* AI grammar tutor;
* speaking;
* listening;
* essay writing;
* notifications;
* leaderboard;
* social;
* mobile native app;
* microservices;
* realtime websocket;
* complex spaced repetition.

---

# 48. UX Principles

Học sinh cấp 2 nên nhìn thấy rất ít thông tin trên một màn hình.

Question page:

```text
Question 6 / 20

────────────

She ______ her homework yet.

[ hasn't finished ]

[ didn't finish ]

[ doesn't finish ]

[ isn't finishing ]

────────────

Next
```

Button:

* lớn;
* dễ bấm;
* khoảng cách tốt;
* không dropdown;
* không sidebar khi đang làm test.

---

# 49. Test UX

Header:

```text
Question 6 / 20

████████░░░░░░
```

Body:

```text
Question
```

Answers:

```text
A

B

C

D
```

Footer:

```text
Previous

Next
```

Cuối bài:

```text
Submit Test
```

Có confirmation:

```text
You answered 19 / 20 questions.

1 unanswered question.

Submit anyway?
```

---

# 50. Tech Stack đề xuất

Giữ kiến trúc cực đơn giản:

```text
Next.js
+
TypeScript

↓

Supabase
PostgreSQL
Auth

↓

Vercel
```

Một repository duy nhất.

```text
Frontend
+
Admin
+
API
```

đều nằm trong Next.js project.

Không cần backend repository riêng.

---

# 51. Deployment

Architecture:

```text
GitHub
   ↓
Vercel
   ↓
Next.js App
   ↓
Supabase
```

Có 2 loại update khác nhau.

## Test Content Update

```text
Add Vocabulary
Add Questions
Create Week
Publish
```

→ không cần deploy.

## Grammar Learning Update

```text
Add / edit Grammar FE page
```

→ push GitHub → Vercel deploy.

Với mô hình gia sư 1 buổi/tuần, workflow này hoàn toàn chấp nhận được.

---

# 52. Core Product Loop

Core loop của toàn bộ hệ thống:

```text
        Tutor teaches
             ↓
           TEST
             ↓
          RESULT
             ↓
        MISTAKES
             ↓
       WEAK POINTS
             ↓
          REVIEW
             ↓
          RETEST
             ↓
           TEST
```

Sản phẩm nên được tối ưu cho loop này hơn bất kỳ feature nào khác.

---

# 53. Week Learning Loop

Mỗi tuần:

```text
Vocabulary
   ↓
Practice
   ↓
Test

Grammar A
   ↓
Learn
   ↓
Test

Grammar B
   ↓
Learn
   ↓
Test

        ↓

Weekly Review

        ↓

Weak Points

        ↓

Retest
```

---

# 54. Chỉ số quan trọng

Do chỉ một học sinh, không cần dashboard analytics phức tạp.

Chỉ cần theo dõi:

### Vocabulary

```text
Mastery %
Weak word count
Accuracy
```

### Grammar

```text
Accuracy theo topic
```

### Test

```text
Latest score
First attempt score
Best score
Number of attempts
```

### Review

```text
Weekly review score
```

---

# 55. Một metric rất hữu ích: First Attempt vs Retest

Ví dụ:

```text
Week 5 Review

First attempt
63%

After review
83%
```

Improvement:

```text
+20%
```

Với mô hình gia sư, metric này hữu ích hơn rất nhiều so với streak hay leaderboard.

Nó cho biết:

> sau khi sửa bài và ôn lại, học sinh có thực sự tiến bộ không?

---

# 56. Tutor Dashboard đề xuất cuối cùng

Trang Admin đầu tiên chỉ cần:

```text
MINH — PROGRESS

Current Week
Week 5

Latest Review
79%

Vocabulary Mastery
82%

Grammar Accuracy
74%

────────────

Needs Attention

12 weak vocabulary

Present Perfect Continuous
58%

────────────

Recent Tests

Review Week 5
79%

Grammar 5B
60%

Grammar 5A
80%

Vocab Unit 5
85%
```

Thế là đủ.

---

# 57. Feature quan trọng nhất của Version 1

Nếu phải xếp thứ tự phát triển, ưu tiên:

### 1.

**Test Engine**

### 2.

**Review Mistakes**

### 3.

**Weak Point Tracking**

### 4.

**Weekly Review**

### 5.

**Vocabulary Import**

### 6.

**Tutor Results Dashboard**

Grammar Learning Page chỉ cần được làm đẹp và hard-code.

---

# 58. Definition of Done cho MVP

MVP được coi là hoàn thành khi workflow sau chạy được end-to-end:

```text
Tutor imports Unit 1 vocabulary

↓

Tutor adds Grammar Test A

↓

Tutor adds Grammar Test B

↓

Tutor creates Week 1

↓

Student logs in

↓

Student practices vocabulary

↓

Student completes Vocab Test

↓

Student completes Grammar Tests

↓

Student completes Weekly Review

↓

System identifies wrong answers

↓

Student reviews mistakes

↓

Student retries weak points

↓

Tutor sees progress
```

Nếu toàn bộ flow này hoạt động tốt trên mobile thì sản phẩm đã đủ để bắt đầu sử dụng thực tế.

---

# 59. Product Summary

Sản phẩm không nên được coi là:

> “website học Destination B1”.

Định nghĩa chính xác hơn nên là:

> **Một hệ thống kiểm tra và review cá nhân cho quá trình gia sư Destination B1.**

Phần dạy vẫn diễn ra giữa gia sư và học sinh.

Web đảm nhiệm 4 nhiệm vụ:

```text
TEST

TRACK

REVIEW

RETEST
```

Đây nên là phạm vi cốt lõi xuyên suốt quá trình thiết kế và phát triển.

