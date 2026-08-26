# 05. Seed Data & 5-Minute Interactive Demo Plan

> **Mục tiêu:** Cung cấp sẵn toàn bộ dữ liệu mẫu chuẩn của sách **Destination B1** (Unit 5: Travel & Transport + Ngữ pháp Present Perfect) và kịch bản Demo hoàn chỉnh trong 5 phút.  
> **Phiên bản:** 1.0 (MVP)  
> **Ngày cập nhật:** 2026-08-25  

---

## 1. Dữ liệu Mẫu Destination B1 Unit 5 (Travel & Transport)

### 1.1. Danh sách 25 Từ vựng Cốt lõi (Core Topic Vocabulary & Phrasal Verbs)

| STT | Word / Phrase | Part of Speech | Meaning (Tiếng Việt) | Example Sentence in Destination B1 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **destination** | noun | điểm đến | London was our final destination. |
| 2 | **journey** | noun | chuyến đi, hành trình | Did you have a good journey? |
| 3 | **passenger** | noun | hành khách | One in seven passengers is a commuter. |
| 4 | **luggage** | noun (uncountable) | hành lý | Can you help me with my luggage? |
| 5 | **fare** | noun | tiền vé (tàu, xe, máy bay) | The bus fare has gone up again. |
| 6 | **platform** | noun | sân ga, ke ga | The train leaves from platform 3. |
| 7 | **delay** | verb / noun | hoãn, trễ | Our flight was delayed by two hours. |
| 8 | **cancel** | verb | hủy bỏ | All trains have been cancelled due to snow. |
| 9 | **vehicle** | noun | phương tiện giao thông | Motor vehicles are prohibited in this area. |
| 10 | **abroad** | adverb | ở nước ngoài | Have you ever lived abroad? |
| 11 | **cruise** | noun / verb | chuyến du thuyền | They've just set off on a round-the-world cruise. |
| 12 | **commute** | verb / noun | đi lại làm việc hàng ngày | He commutes to London by train every day. |
| 13 | **border** | noun | biên giới | We crossed the border between France and Spain. |
| 14 | **guidebook** | noun | sách hướng dẫn du lịch | The guidebook recommended several local cafes. |
| 15 | **set off** | phrasal verb | khởi hành | What time are we setting off tomorrow? |
| 16 | **get in** | phrasal verb | đến nơi (tàu, máy bay) | What time does your train get in? |
| 17 | **take off** | phrasal verb | cất cánh (máy bay) | The plane took off an hour late. |
| 18 | **check in** | phrasal verb | làm thủ tục nhận phòng/bay | You must check in two hours before departure. |
| 19 | **see off** | phrasal verb | tiễn ai đó | My parents came to the airport to see me off. |
| 20 | **catch up with** | phrasal verb | đuổi kịp | Run and catch up with the others. |
| 21 | **by air / sea / bus** | prep phrase | bằng đường hàng không / biển | Are you traveling by air or by train? |
| 22 | **on board** | prep phrase | trên tàu / máy bay | Welcome on board flight BA 204. |
| 23 | **on foot** | prep phrase | đi bộ | It takes ten minutes on foot. |
| 24 | **on holiday** | prep phrase | đang trong kỳ nghỉ | Is Mr Davis away on holiday this week? |
| 25 | **attraction** | noun | điểm thu hút du lịch | The town's main attraction is its medieval castle. |

---

### 1.2. Mẫu File CSV Import (`sample_vocab_unit5.csv`)

Có thể lưu nội dung này thành file `.csv` để test tính năng **Bulk Import** ở màn hình Admin:

```csv
word,meaning,part_of_speech,example
destination,điểm đến,noun,London was our final destination.
journey,chuyến đi hành trình,noun,Did you have a good journey?
passenger,hành khách,noun,One in seven passengers is a commuter.
luggage,hành lý,noun,Can you help me with my luggage?
fare,tiền vé tàu xe,noun,The bus fare has gone up again.
platform,sân ga,noun,The train leaves from platform 3.
delay,hoãn trễ,verb,Our flight was delayed by two hours.
cancel,hủy bỏ,verb,All trains have been cancelled due to snow.
vehicle,phương tiện giao thông,noun,Motor vehicles are prohibited in this area.
abroad,ở nước ngoài,adverb,Have you ever lived abroad?
cruise,chuyến du thuyền,noun,They have just set off on a cruise.
commute,đi lại làm việc,verb,He commutes to London by train every day.
border,biên giới,noun,We crossed the border between France and Spain.
guidebook,sách hướng dẫn,noun,The guidebook recommended several cafes.
set off,khởi hành,phrasal verb,What time are we setting off tomorrow?
get in,đến nơi,phrasal verb,What time does your train get in?
take off,cất cánh,phrasal verb,The plane took off an hour late.
check in,làm thủ tục,phrasal verb,You must check in two hours before departure.
see off,tiễn ai đó,phrasal verb,My parents came to the airport to see me off.
on board,trên tàu máy bay,prep phrase,Welcome on board flight BA 204.
```

---

## 2. Ngân hàng Câu hỏi Ngữ pháp Mẫu (Sample Grammar Bank)

### 2.1. Topic: Present Perfect Simple (10 câu)
1. **Câu 1 (Fill in blank):** "She ______ her homework yet."  
   * Options: `A. hasn't finished` (Correct) | `B. didn't finish` | `C. doesn't finish` | `D. isn't finishing`  
   * *Explanation:* "Yet" thường đi với Present Perfect ở câu phủ định hoặc nghi vấn.
2. **Câu 2 (Correct Sentence):** "Which sentence is grammatically correct?"  
   * Options: `A. I have went to Paris twice.` | `B. I have gone to Paris yesterday.` | `C. I have been to Paris twice.` (Correct) | `D. I have be to Paris.`  
   * *Explanation:* Dùng "have been to" để nói về trải nghiệm đã đến và đã trở về.
3. **Câu 3 (Signal Word):** "We haven't seen each other ______ we left high school."  
   * Options: `A. for` | `B. since` (Correct) | `C. already` | `D. just`  
   * *Explanation:* "Since" dùng trước một mốc thời gian / mệnh đề quá khứ.
4. **Câu 4 (Context):** "Don't touch the wall! Dad has ______ painted it."  
   * Options: `A. just` (Correct) | `B. yet` | `C. ever` | `D. never`  
   * *Explanation:* "Just" diễn tả hành động vừa mới xảy ra tức thì.
5. **Câu 5 (Error Identification):** "Identify the mistake: 'They / have lived / in Hanoi / since five years.'"  
   * Options: `A. They` | `B. have lived` | `C. in Hanoi` | `D. since five years` (Correct - sửa thành 'for five years')  
   * *Explanation:* "Five years" là khoảng thời gian nên phải dùng "for", không dùng "since".

---

### 2.2. Topic: Present Perfect Continuous (10 câu)
1. **Câu 1 (Fill in blank):** "Why are your clothes wet? — I ______ in the garden under the rain."  
   * Options: `A. was worked` | `B. have been working` (Correct) | `C. am worked` | `D. work`  
   * *Explanation:* Diễn tả hành động kéo dài từ quá khứ đến hiện tại và để lại kết quả/dấu vết ở hiện tại (quần áo ướt).
2. **Câu 2 (How long):** "______ English for long?"  
   * Options: `A. Have you been learning` (Correct) | `B. Did you learn` | `C. Are you learned` | `D. Do you learning`  
   * *Explanation:* Câu hỏi về quá trình liên tục dùng Present Perfect Continuous.
3. **Câu 3 (Error Identification):** "Identify the mistake: 'She / has been knowing / him / for ten years.'"  
   * Options: `A. She` | `B. has been knowing` (Correct - sửa thành 'has known') | `C. him` | `D. for ten years`  
   * *Explanation:* Động từ chỉ trạng thái (stative verbs) như "know" không chia ở thì tiếp diễn.

---

## 3. Kịch bản Demo 5 Phút (5-Minute Interactive Demo Script)

| Thời gian | Người thao tác | Thao tác thực hiện | Kết quả hiển thị (WOW effect) |
| :--- | :--- | :--- | :--- |
| **00:00 - 01:00** | **Gia sư (Admin)** | 1. Đăng nhập tài khoản `tutor`<br/>2. Mở mục Từ vựng ➔ Tải file CSV Unit 5 lên.<br/>3. Bấm **Publish Week 5**. | Hệ thống nạp ngay 20 từ vựng và kích hoạt đề thi Tuần 5 mà không cần chạm vào code. |
| **01:00 - 02:30** | **Học sinh (Minh)** | 1. Đăng nhập tài khoản `minh`<br/>2. Thấy ngay Tuần 5 ➔ Bấm **Luyện tập từ vựng** (trả lời tức thì 3 từ).<br/>3. Bấm **Làm bài Weekly Review (24 câu)**. | Giao diện mobile mượt mà, thanh tiến độ chạy, trạng thái *"Đã lưu"* xanh lục mỗi khi chọn đáp án. |
| **02:30 - 03:30** | **Học sinh (Minh)** | 1. Chọn đúng một số câu và **cố ý chọn sai 4 câu** (về từ `luggage`, `fare` và cấu trúc `since/for`).<br/>2. Bấm **Nộp bài**. | Màn hình kết quả hiện điểm (19/24 - 79%) + Biểu đồ phân tích + **Section lỗi sai chi tiết (Mistake Review)** kèm giải thích. |
| **03:30 - 04:15** | **Học sinh (Minh)** | Bấm nút **"Làm lại 4 câu sai (Retest)"**. Làm lại đúng cả 4 câu. | Hệ thống cập nhật điểm Retest lên 100%, ghi nhận tiến bộ **+21%** và đưa các từ này ra khỏi nhóm `WEAK`. |
| **04:15 - 05:00** | **Gia sư (Admin)** | Mở lại **Tutor Dashboard**. | Dashboard cập nhật ngay lập tức: Xem được lịch sử bài làm của Minh, thấy rõ mức độ cải thiện (+21%) và danh sách điểm yếu còn tồn đọng để chuẩn bị cho buổi học tới. |
