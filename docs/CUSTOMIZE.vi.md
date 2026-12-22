# Biến template thành kênh của bạn

[English](CUSTOMIZE.md) | Tiếng Việt

Mặc định, template được dựng cho **Black Box IT**, kênh về sự cố công nghệ: giao diện terminal tối, màu nhấn xanh lá, nhãn `> ROOT CAUSE_`, signature hộp đen. Phong cách mẫu thứ hai, `travel`, cho thấy cùng các cảnh đó với giao diện ấm và bo tròn.

Để chuyển sang kênh về **chủ đề của bạn** (ẩm thực, du lịch, tài chính cá nhân, mẹo ngôn ngữ, thể hình...), làm lần lượt các bước dưới đây. Không bước nào cần viết code React: chỉ sửa vài file cấu hình nhỏ và chạy vài lệnh.

| Bước | Việc | Ở đâu |
|---|---|---|
| 1 | Ánh xạ chủ đề vào khuôn 5 phần | trên giấy |
| 2 | Tên kênh, tagline, lời chào, phong cách mặc định | `src/series.ts` |
| 3 | Tạo phong cách cho lĩnh vực của bạn | `npm run new:style` |
| 4 | Tinh chỉnh phong cách, xem trước trực tiếp | `src/styles/<tên>.ts` + "StyleSheet" trong Studio |
| 5 | Tuỳ chọn: font, nền, nhạc, icon | `public/`, `src/theme.ts`, `src/icons.ts` |
| 6 | Làm tập đầu tiên | `npm run new:episode` |
| 7 | Ảnh nhận diện và dọn dẹp | `src/brand/`, các tập mẫu |

## 1. Ánh xạ chủ đề vào khuôn 5 phần

Tập nào cũng đi theo năm phần giống nhau. Hiệu ứng là cố định; ý nghĩa của từng phần do bạn quyết định, và nhãn trên màn hình lấy từ phong cách của bạn.

| Phần | Cảnh | Sự cố công nghệ | Du lịch | Ẩm thực | Tài chính cá nhân | Mẹo ngôn ngữ |
|---|---|---|---|---|---|---|
| `hook` | Con số đếm chạy | INCIDENT: "$440 million" | TRAVEL: "3 days" | FOOD: "5 dishes" | MONEY: "20%" | TIP: "2 words" |
| `context` | Sơ đồ hộp | CONTEXT: các hệ thống liên quan | WHERE: cách đi tới | WHERE: con phố, quầy hàng | THE SITUATION | THE RULE |
| `events` | Sơ đồ + timeline | WHAT HAPPENED, từng phút | ITINERARY, từng ngày | THE DISHES, từng món | THE PLAN, từng tháng | EXAMPLES |
| `rootcause` | Khoanh một hộp | ROOT CAUSE | MUST DO | MUST TRY | THE KEY MOVE | THE TRAP |
| `lesson` | Checklist + câu hỏi | LESSON | TIPS | TIPS | CHECKLIST | REMEMBER |

Hai điều cần nhớ:

- `error` của sơ đồ (hộp chuyển đỏ, viền khung nhấp nháy đỏ) mang nghĩa "chỗ này hỏng". Với chủ đề không có lỗi, dùng `highlight` (vòng khoanh) và bỏ `error`.
- Con số ở hook đếm từ 0 lên. Chọn thứ đếm được: giá tiền, thời lượng, số món.

## 2. Nhận diện kênh: `src/series.ts`

```ts
export const SERIES = {
  defaultStyle: "tech",            // phong cách cho các tập không ghi "style" trong script.json
  name: "BLACK BOX IT",            // hiện lớn ở cảnh signature
  tagline: "Every incident leaves a trace",
  signature: "Welcome to Black Box IT, where ...",   // đọc ngay sau hook
};
```

- Đổi `name`, `tagline`, `signature` thành của kênh bạn. Lời chào nằm trong giọng đọc, nên với các tập đã tạo giọng thì chạy lại `npm run tts`.
- Không muốn lời chào: thêm `"signature": false` vào `script.json` của tập.
- `defaultStyle` sẽ được đặt sẵn ở bước sau nếu bạn dùng `--default`.

## 3. Tạo phong cách cho lĩnh vực của bạn

```bash
npm run new:style -- food --accent "#FFB000" --labels "FOOD,WHERE,THE DISHES,MUST TRY,TIPS" --default
```

Lệnh này tạo `src/styles/food.ts` và đăng ký nó, để các tập dùng được `"style": "food"`.

| Tham số | Ý nghĩa |
|---|---|
| `<tên>` | Chữ thường, số, gạch ngang: `food`, `personal-finance` |
| `--from` | Phong cách để chép. `travel` (mặc định) gọn, bo tròn, hợp với đa số chủ đề; `tech` cho giao diện terminal |
| `--accent` | Màu chính dạng `#RRGGBB`. Màu nhấn nhạt và màu vòng khoanh đi theo nó |
| `--labels` | Năm nhãn phần, cách nhau bằng dấu phẩy, theo thứ tự: hook, context, events, rootcause, lesson |
| `--default` | Đồng thời đặt làm phong cách mặc định của kênh trong `src/series.ts` |

Nếu phong cách mới khó đọc (ví dụ màu nhấn quá gần màu đỏ báo lỗi), lệnh sẽ in cảnh báo, và `npm test` báo lỗi cho tới khi bạn sửa.

## 4. Tinh chỉnh phong cách, xem trước trực tiếp

```bash
npm run dev
```

Trong Remotion Studio, mở composition **StyleSheet** và đặt prop `style` thành tên phong cách của bạn. Nó hiện mọi loại cảnh cùng lúc: hook, signature, sơ đồ có timeline, hộp lỗi, vòng khoanh, checklist, phụ đề. Sửa `src/styles/<tên>.ts`, lưu lại là sheet cập nhật ngay.

| Trường | Thay đổi gì |
|---|---|
| `colors.bg` | Nền khung hình |
| `colors.panel`, `colors.panelBorder` | Nền và viền hộp sơ đồ, mũi tên, thanh timeline |
| `colors.text`, `colors.muted` | Chữ chính; dòng phụ và mốc timeline chưa tới |
| `colors.accent`, `colors.accentSoft` | Nhãn, con số, icon, từ đang đọc; nền nhạt sau icon và câu hỏi cuối |
| `colors.accent2` | Màu thứ hai của nền `aurora`, `bokeh`, `waves` |
| `colors.error`, `colors.errorSoft` | Hộp lỗi và quầng sáng (giữ tông đỏ, và lệch màu nhấn ít nhất 30° trên vòng màu) |
| `colors.highlight` | Vòng khoanh quanh hộp `highlight` |
| `colors.shade` | `"r, g, b"` của lớp tối sau phụ đề và phủ lên video nền (thường bằng `bg`) |
| `fonts.sans`, `fonts.label` | Chữ thường; con số và nhãn nhỏ (`MONO` cho cảm giác kỹ thuật, `SANS` cho cảm giác thân thiện) |
| `terminal` | `true`: nhãn `> LABEL_`, `?>` trước câu hỏi, signature hộp đen. `false`: nhãn dạng viên thuốc và huy hiệu icon |
| `radius` | Độ bo góc hộp, px (20 sắc, 32 mềm) |
| `background` | Nền mặc định cho các tập dùng phong cách này |
| `sectionLabels` | Nhãn năm phần (từng tập vẫn ghi đè được bằng `sectionLabels`) |
| `signatureIcon` | Icon trên huy hiệu signature khi `terminal` là `false` (tên lấy từ `docs/icons.svg`) |

Mẹo chọn màu:

- Nên giữ nền tối. Reels phủ chữ và nút màu trắng lên video, khung tối giúp phụ đề và b-roll dễ đọc.
- Một màu nhấn mạnh tốt hơn nhiều màu. `accent2` chỉ tô nền.
- `npm test` kiểm tra mọi phong cách: độ tương phản (chữ trên nền và trên hộp, màu nhấn trên nền, dòng phụ) và màu nhấn có lẫn với màu lỗi không.

Lưu sheet thành ảnh (để so sánh phương án hoặc gửi người khác xem): `npm run style:sheet -- <tên>` ghi ra `out/style-<tên>.png`.

## 5. Tuỳ chọn: font, nền, nhạc, icon

**Font.** Be Vietnam Pro và JetBrains Mono đã đóng gói sẵn và có đủ dấu tiếng Việt. Thêm font: đặt file `.ttf` vào `public/fonts/` (kiểm tra giấy phép), nạp trong `src/theme.ts` bằng `loadFont` như các font khác, thêm font stack vào `src/styles/fonts.ts`, rồi dùng trong phong cách. Nhãn hộp được tính cỡ theo số đo của Be Vietnam Pro, nên với font rộng hơn, hãy kiểm tra nhãn dài trong StyleSheet hoặc bản xem trước của tập.

**Nền.** Vẽ bằng code: `network`, `grid`, `logs` (kỹ thuật), `aurora`, `bokeh`, `waves` (mềm mại), `plain`. Hoặc video của bạn, tự lặp: `{ "video": "backgrounds/file.mp4", "dim": 0.55, "blur": 3 }`. Từng cảnh có thể dùng `broll` để chạy clip phía sau nội dung. Xem mục "Nền chuyển động" và "B-roll" trong README.

**Nhạc.** Đặt nhạc của kênh ở `public/music/default.mp3` (đã gitignore). Xem mục "Nhạc nền" trong README.

**Icon.** Chọn tên trong `docs/icons.svg`. Muốn thêm icon: import từ `lucide-react` trong `src/icons.ts`, rồi chạy `npm run icons` để vẽ lại bảng.

## 6. Làm tập đầu tiên

```bash
npm run new:episode -- 01-street-food-saigon            # dùng phong cách mặc định của kênh
npm run new:episode -- 02-hoi-an --style travel         # hoặc chọn phong cách
```

Lệnh này ghi `public/episodes/<slug>/script.json` với đủ các phần và chỗ trống ghi `TODO`. Sau đó:

1. Thay các TODO: lời thoại trong `text`, nhãn hộp, icon, con số hook. `highlight` phải trùng đúng nhãn một hộp.
2. `npm run check -- <slug>`: báo TODO còn sót, tên phong cách, icon, nền không tồn tại, câu và nhãn quá dài. Không tốn gì.
3. Xem trước khi chưa có giọng: `npm run dev`, mở **Episode**, đặt `episode` là slug của bạn.
4. `npm run tts -- <slug>`, rồi `npm run render -- <slug>`.

## 7. Ảnh nhận diện và dọn dẹp

- `src/brand/` (avatar, ảnh bìa, banner YouTube, xuất bằng `npm run brand`) là hình vẽ riêng cho Black Box IT: đường nhịp tim, terminal, "postmortem log". Vẽ lại cho kênh của bạn, hoặc xoá đi cùng các dòng `<Still>` tương ứng trong `src/Root.tsx`.
- Các tập mẫu trong `public/episodes/` xoá được khi bạn đã có tập riêng. Khi đó sửa prop `episode` mặc định của composition **Episode** trong `src/Root.tsx`, để Studio không mở một tập không còn tồn tại.
- Sửa `package.json` (`description`) và README cho kênh của bạn.

## Checklist

- [ ] Năm phần có ý nghĩa với chủ đề của bạn, và bạn biết cảnh nào dùng `error`, cảnh nào dùng `highlight`
- [ ] `src/series.ts`: tên, tagline, lời chào, `defaultStyle`
- [ ] Đã tạo `src/styles/<tên>.ts` và chỉnh trong StyleSheet; `npm test` chạy qua
- [ ] Nhạc, video nền, font của bạn (tuỳ chọn)
- [ ] Tập đầu tiên: `npm run check` sạch, đã xem trước, tạo giọng, render
- [ ] Ảnh nhận diện đã làm lại hoặc xoá; tập mẫu và giá trị mặc định trong Root đã cập nhật

## Dùng trợ lý AI viết code

Repo này dễ để trợ lý AI chỉnh vì các bước trên chỉ là sửa file và chạy lệnh. Một prompt hiệu quả:

> Đọc docs/CUSTOMIZE.md. Thiết lập template này cho kênh tên "<tên>" về <chủ đề>, bằng <ngôn ngữ>. Đề xuất nhãn các phần và bảng màu trước, rồi tạo phong cách bằng npm run new:style, sửa src/series.ts, xuất StyleSheet để tôi duyệt, và tạo tập đầu tiên về <đề tài> bằng npm run new:episode.
