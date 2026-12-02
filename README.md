# clay-pet

Một mod cho Claude Code: chú Claude tí hon hoạt hình sống ngay trong giao diện, phản ứng theo việc Claude đang làm, kèm theme màu đất nung và nền động.

## Cài đặt

Gõ dòng này ở ô nhập của Claude Code:

```
/plugin install clay-pet --marketplace son645259-bit/clay-pet
```

Trả lời `y` để thêm marketplace, rồi chọn phạm vi cài. Mở phiên mới để mod chạy.

## Có gì

- **Bảng Mini Claude** bên cạnh khung chat (mở lại bằng `/clay-pet`). Con pet đổi hoạt ảnh theo trạng thái:
  - chào khi mở phiên, nhún và chớp mắt khi chờ
  - nghiêng đầu suy nghĩ khi bạn gửi tin nhắn
  - chạy lon ton, gõ phím khi Claude chạy công cụ (hiện tên công cụ)
  - nhảy mừng khi trả lời xong, run lên khi có lỗi
  - ngủ gật sau 90 giây không có gì xảy ra
  - mắt trái tim khi bạn bấm **Vuốt ve**
- **Con pet nhỏ** phía trên ô nhập tin, có nút mở bảng.
- **Theme đất nung** sáng và tối, nền có hạt bụi ấm trôi và một chú Claude nhỏ thỉnh thoảng ló ra ở góc.
- Trong terminal, con pet được vẽ bằng ký tự khối và cũng động.

## Kiểm tra

`/clay-pet` trả về bốn dòng chẩn đoán. Dòng "Thiết bị đang xem" cho biết app nào đang vẽ giao diện của mod; nếu là "không có" thì app đang xem phiên không hiển thị giao diện mod (ví dụ một số phiên đám mây).
