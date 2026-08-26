# 06. API Contract & TypeScript DTO Specifications

> **Mục tiêu:** Định nghĩa chuẩn hóa toàn bộ Request/Response Payload dưới dạng **TypeScript Interfaces** & **JSON Mock Data**.  
> **Lợi ích:** Cho phép lập trình viên Frontend dựng Mock State chạy Demo ngay lập tức, sau đó chuyển sang gọi Database thật chỉ bằng 1 thao tác mà không vỡ giao diện.  
> **Phiên bản:** 1.0 (MVP)  
> **Ngày cập nhật:** 2026-08-25  

---

## 1. Chuẩn Phản hồi Toàn cục (Standard API Response Wrapper)

Tất cả Server Actions hoặc Route Handlers đều trả về định dạng chung:

```typescript
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}
```

---

## 2. Danh sách Endpoints / Server Actions chi tiết

### 2.1. Module Xác thực (Auth Module)

#### `loginAction(credentials)`
* **Input:**
```typescript
export interface LoginRequest {
  username: string;
  password?: string;
  role: 'student' | 'admin';
}
```
* **Output Success (`ApiResponse<AuthSession>`):**
```typescript
export interface AuthSession {
  userId: string;
  username: string;
  role: 'student' | 'admin';
  fullName: string;
}
```

---

### 2.2. Module Từ vựng (Vocabulary Module)

#### `getVocabularyPractice(unitId: string)`
* **Mô tả:** Lấy danh sách câu hỏi luyện tập nhanh (Practice) kèm đáp án nhiễu tự động sinh.
* **Output Success (`ApiResponse<VocabPracticeResponse>`):**
```typescript
export interface VocabPracticeItem {
  id: string;
  word: string;
  correctMeaning: string;
  partOfSpeech: string;
  example: string;
  options: {
    key: 'A' | 'B' | 'C' | 'D';
    text: string;
    isCorrect: boolean;
  }[];
}

export interface VocabPracticeResponse {
  unitNumber: number;
  unitTitle: string;
  items: VocabPracticeItem[];
}
```

#### `importVocabularyCSV(unitNumber, unitTitle, csvContent)`
* **Mô tả:** Import danh sách từ vựng từ CSV vào database.
* **Input:**
```typescript
export interface ImportVocabRequest {
  unitNumber: number;
  unitTitle: string;
  items: {
    word: string;
    meaning: string;
    partOfSpeech?: string;
    example?: string;
  }[];
}
```

---

### 2.3. Module Test Engine (Làm bài, Autosave & Nộp bài)

#### `startTestSession(testConfigId, retryFromAttemptId?)`
* **Mô tả:** Khởi tạo phiên làm bài thi mới, bốc câu hỏi, xáo trộn đáp án và tạo bản ghi `test_attempts` trong CSDL.
* **Output Success (`ApiResponse<StartTestResponse>`):**
```typescript
export interface QuestionDTO {
  id: string;
  index: number; // 1 to total
  category: 'VOCAB' | 'GRAMMAR';
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  // correctOption KHÔNG trả về Client khi đang làm bài để tránh gian lận
}

export interface StartTestResponse {
  attemptId: string;
  testTitle: string;
  testType: string;
  totalQuestions: number;
  timeLimitMinutes: number;
  questions: QuestionDTO[];
  savedAnswers: Record<string, 'A' | 'B' | 'C' | 'D'>; // Dữ liệu câu đã chọn nếu resume
}
```

#### `autosaveAnswer(attemptId, questionId, selectedOption)`
* **Mô tả:** Lưu câu trả lời ngay khi học sinh bấm chọn A/B/C/D.
* **Input:**
```typescript
export interface AutosaveRequest {
  attemptId: string;
  questionId: string;
  selectedOption: 'A' | 'B' | 'C' | 'D';
}
```
* **Output Success (`ApiResponse<AutosaveResponse>`):**
```typescript
export interface AutosaveResponse {
  saved: boolean;
  answeredCount: number;
  totalQuestions: number;
  timestamp: string;
}
```

#### `submitTest(attemptId)`
* **Mô tả:** Chấm điểm toàn bài thi, tính % chính xác, cập nhật bảng Mastery và trả về danh sách lỗi sai kèm giải thích chi tiết.
* **Output Success (`ApiResponse<SubmitTestResponse>`):**
```typescript
export interface MistakeDetail {
  questionId: string;
  category: 'VOCAB' | 'GRAMMAR';
  topicOrWord: string;
  questionText: string;
  selectedOption: 'A' | 'B' | 'C' | 'D';
  selectedText: string;
  correctOption: 'A' | 'B' | 'C' | 'D';
  correctText: string;
  explanation: string;
}

export interface SubmitTestResponse {
  attemptId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  breakdown: {
    vocabScore: number;
    vocabTotal: number;
    grammarScore: number;
    grammarTotal: number;
  };
  mistakes: MistakeDetail[];
  improvementPercentage?: number; // Nếu là bài Retest
}
```

---

### 2.4. Module Tutor Dashboard & Analytics

#### `getTutorDashboardStats()`
* **Mô tả:** Lấy toàn bộ số liệu tổng quan về học sinh Minh để gia sư chuẩn bị bài dạy.
* **Output Success (`ApiResponse<TutorDashboardData>`):**
```typescript
export interface WeakVocabItem {
  id: string;
  word: string;
  meaning: string;
  accuracy: number;
  attemptsCount: number;
  status: 'WEAK' | 'LEARNING';
}

export interface WeakGrammarTopic {
  id: string;
  topicName: string;
  accuracy: number;
  attemptsCount: number;
}

export interface RecentAttemptSummary {
  attemptId: string;
  testTitle: string;
  testType: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  date: string;
  improvement?: number;
}

export interface TutorDashboardData {
  studentName: string;
  currentWeek: number;
  overallMasteryPercentage: number;
  totalVocabCount: number;
  masteredVocabCount: number;
  weakVocabList: WeakVocabItem[];
  weakGrammarList: WeakGrammarTopic[];
  recentAttempts: RecentAttemptSummary[];
}
```

---

## 3. Mock Data Mẫu để dựng UI chạy thử (Mock JSON)

Lập trình viên có thể copy trực tiếp mock object này để hiển thị UI mà không cần bật database:

```typescript
export const MOCK_TUTOR_DASHBOARD: TutorDashboardData = {
  studentName: "Minh",
  currentWeek: 5,
  overallMasteryPercentage: 82,
  totalVocabCount: 120,
  masteredVocabCount: 88,
  weakVocabList: [
    { id: "v1", word: "luggage", meaning: "hành lý", accuracy: 33, attemptsCount: 6, status: "WEAK" },
    { id: "v2", word: "fare", meaning: "tiền vé tàu xe", accuracy: 40, attemptsCount: 5, status: "WEAK" },
    { id: "v3", word: "platform", meaning: "sân ga", accuracy: 50, attemptsCount: 4, status: "WEAK" }
  ],
  weakGrammarList: [
    { id: "g1", topicName: "Present Perfect Continuous", accuracy: 58, attemptsCount: 12 }
  ],
  recentAttempts: [
    { attemptId: "att_1", testTitle: "Week 5 Review", testType: "WEEKLY_REVIEW", score: 19, totalQuestions: 24, percentage: 79, date: "2026-08-24T14:30:00Z", improvement: 21 },
    { attemptId: "att_2", testTitle: "Grammar 5B Test", testType: "GRAMMAR_TEST", score: 6, totalQuestions: 10, percentage: 60, date: "2026-08-23T10:00:00Z" }
  ]
};
```
