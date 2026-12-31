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
| 6 | Làm tập đầu tiên từ một recipe | `npm run new:episode -- <slug> --recipe ...` |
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

Loại cảnh không bị gắn cố định với phần: `context` có thể là `route` (bản đồ đường đi), `events` có thể là thẻ `grid` hoặc bộ ảnh `gallery`, `rootcause` có thể là cảnh `photo` toàn khung. Thay đổi bố cục giúp video sinh động hơn; xem mục "Thêm bố cục" trong README.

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
| `decor` | Icon trôi mờ quanh mép khung ở mọi cảnh, ví dụ `["plane", "compass"]`. Bỏ trống nếu muốn giao diện gọn |

Mẹo chọn màu:

- Nên giữ nền tối. Reels phủ chữ và nút màu trắng lên video, khung tối giúp phụ đề và b-roll dễ đọc.
- Một màu nhấn mạnh tốt hơn nhiều màu. `accent2` chỉ tô nền.
- `npm test` kiểm tra mọi phong cách: độ tương phản (chữ trên nền và trên hộp, màu nhấn trên nền, dòng phụ) và màu nhấn có lẫn với màu lỗi không.

Lưu sheet thành ảnh (để so sánh phương án hoặc gửi người khác xem): `npm run style:sheet -- <tên>` ghi ra `out/style-<tên>.png`.

## 5. Tuỳ chọn: font, nền, nhạc, icon

**Font.** Be Vietnam Pro và JetBrains Mono đã đóng gói sẵn và có đủ dấu tiếng Việt. Thêm font: đặt file `.ttf` vào `public/fonts/` (kiểm tra giấy phép), nạp trong `src/theme.ts` bằng `loadFont` như các font khác, thêm font stack vào `src/styles/fonts.ts`, rồi dùng trong phong cách. Nhãn hộp được tính cỡ theo số đo của Be Vietnam Pro, nên với font rộng hơn, hãy kiểm tra nhãn dài trong StyleSheet hoặc bản xem trước của tập.

**Nền.** Vẽ bằng code: `network`, `grid`, `logs` (kỹ thuật), `aurora`, `bokeh`, `waves` (mềm mại), `plain`. Hoặc video của bạn, tự lặp: `{ "video": "backgrounds/file.mp4", "dim": 0.55, "blur": 3 }`. Từng cảnh có thể dùng `broll` để chạy clip phía sau nội dung. Xem mục "Nền chuyển động" và "B-roll" trong README.

**Ảnh.** Với chủ đề giàu hình ảnh (du lịch, ẩm thực, địa điểm), cho cảnh nền `photo` hoặc dùng cảnh `photo` toàn khung. `npm run photos -- <slug> --add "File:..."` lấy ảnh miễn phí từ Wikimedia Commons, tự điền giấy phép và tác giả, và template tự ghi nguồn trên màn hình. Xem mục "Ảnh" trong README.

**Nhạc.** Đặt nhạc của kênh ở `public/music/default.mp3` (đã gitignore). Xem mục "Nhạc nền" trong README.

**Icon.** Chọn tên trong `docs/icons.svg`. Muốn thêm icon: import từ `lucide-react` trong `src/icons.ts`, rồi chạy `npm run icons` để vẽ lại bảng.

## 6. Làm tập đầu tiên

```bash
npm run new:episode -- 01-street-food-saigon --recipe places      # phong cách mặc định của kênh
npm run new:episode -- 02-save-20-percent --recipe explainer --style finance
```

Lệnh này ghi `public/episodes/<slug>/script.json` với đủ các phần và chỗ trống ghi `TODO`. `--recipe` chọn bộ bố cục cho khung tập (xem [Recipe](#recipe-tập-mẫu-cho-từng-lĩnh-vực) bên dưới): `story` (mặc định), `places`, `explainer` hoặc `stick`. Sau đó:

1. Thay các TODO: lời thoại trong `text`, nhãn hộp, icon, con số hook. `highlight` phải trùng đúng nhãn một hộp.
2. `npm run check -- <slug>`: báo TODO còn sót, tên phong cách, icon, nền không tồn tại, câu và nhãn quá dài. Không tốn gì.
3. Xem trước khi chưa có giọng: `npm run dev`, mở **Episode**, đặt `episode` là slug của bạn. Ảnh chưa tải về sẽ hiện ô tạm trong Studio (render thì dừng lại cho tới khi có đủ ảnh).
4. `npm run tts -- <slug>`, rồi `npm run render -- <slug>`.

## 7. Ảnh nhận diện và dọn dẹp

- `src/brand/` (avatar, ảnh bìa, banner YouTube, xuất bằng `npm run brand`) là hình vẽ riêng cho Black Box IT: đường nhịp tim, terminal, "postmortem log". Vẽ lại cho kênh của bạn, hoặc xoá đi cùng các dòng `<Still>` tương ứng trong `src/Root.tsx`.
- Các tập mẫu trong `public/episodes/` xoá được khi bạn đã có tập riêng. Khi đó sửa prop `episode` mặc định của composition **Episode** trong `src/Root.tsx`, để Studio không mở một tập không còn tồn tại.
- Sửa `package.json` (`description`) và README cho kênh của bạn.

## Recipe: tập mẫu cho từng lĩnh vực

Video trông một màu khi cảnh nào cũng là một chồng hộp giống nhau. Template có hơn chục bố cục; mỗi recipe là một cách phối chúng đã thử cho một kiểu chủ đề. Khi làm tập mẫu cho lĩnh vực mới, bắt đầu từ recipe gần nhất rồi đổi cảnh tuỳ ý: loại cảnh nào cũng dùng được ở phần nào.

### Bốn recipe

| Phần | `story` | `places` | `explainer` | `stick` |
|---|---|---|---|---|
| `hook` | Con số đếm chạy | Con số đếm chạy trên ảnh lớn | Con số đếm chạy | Con số đếm chạy |
| `context` | Hộp nối mũi tên | `route`: phương tiện chạy qua 2–5 điểm | Danh sách ý kèm icon | `stick`: nhân vật đang làm việc |
| `events` | Hộp + timeline, bước 1 | Thẻ ảnh `grid` + timeline | Thẻ icon `grid` (tối đa 4) + timeline | `stick`: có chuyện xảy ra |
| `events` | Cùng các hộp, bước 2 | `gallery`: 2–4 ảnh in nghiêng | Hộp nối mũi tên, bước 2 | `stick`: kết thúc ra sao (sau `rootcause`) |
| `rootcause` | Khoanh một hộp (hoặc chuyển đỏ) | Ảnh toàn khung `photo` có tiêu đề | Hai thẻ, khoanh một thẻ | Khoanh một hộp |
| `lesson` | Checklist + câu hỏi | Checklist + câu hỏi | Checklist + câu hỏi | Checklist + câu hỏi |
| Cần ảnh | Không | Có, khoảng 10 ảnh | Không | Không |
| Hợp với | Sự cố, case study, lịch sử, chuyện có thật | Du lịch, ẩm thực, địa điểm, sự kiện, bất động sản | Tài chính, ngôn ngữ, thể hình, sức khoẻ, hướng dẫn, so sánh sản phẩm | Chuyện ngắn về con người: sai lầm, lừa đảo, tình huống thường ngày |

### Khung gợi ý theo lĩnh vực

Điểm xuất phát cho tập mẫu của từng lĩnh vực: recipe, gợi ý phong cách để tạo bằng `npm run new:style`, và nội dung từng phần.

| Lĩnh vực | Recipe | Gợi ý phong cách | Hook | Context | Events | Rootcause | Lesson |
|---|---|---|---|---|---|---|---|
| Sự cố công nghệ | `story` | `tech` (có sẵn) | mất "$440 million" | Các hệ thống liên quan | Từng phút, hộp chuyển đỏ | ROOT CAUSE: hộp hỏng | LESSON |
| Du lịch | `places` | `travel` (có sẵn) | "3 days" | Lộ trình từ sân bay | Thẻ ngày 1, bộ ảnh ngày 3 | MUST DO: ảnh toàn khung | TIPS |
| Ẩm thực | `places` | màu nhấn đỏ cam ấm, `--labels "FOOD,WHERE,THE DISHES,MUST TRY,TIPS"`, decor `utensils, soup, coffee` | "5 dishes" | Lộ trình qua các quán | Thẻ ảnh món ăn, rồi bộ ảnh | MUST TRY: một món toàn khung | Mẹo gọi món |
| Tài chính cá nhân | `explainer` | màu nhấn xanh lá hoặc xanh ngọc, decor `coins, piggy-bank, wallet` | "20%" | Tình huống của bạn | 4 lựa chọn dạng thẻ, rồi kế hoạch | THE KEY MOVE được khoanh | CHECKLIST |
| Mẹo ngôn ngữ | `explainer`, hoặc các cảnh bài học (xem tập mẫu `02-en-fewer-vs-less`) | `language` (có sẵn) | headline "fewer or less?" | `list` quy tắc, thẻ `vocab` | `quiz`, rồi đáp án | `compare`: sai và đúng | `recap` |
| Thể hình / sức khoẻ | `explainer` | cam hoặc xanh chanh tươi | "15 minutes" | Dành cho ai | Thẻ bài tập, rồi lịch tập | Lỗi hay gặp nhất | Checklist hằng tuần |
| Lịch sử | `story` kèm ảnh | màu nhấn nâu vàng, `terminal: false` | một năm hoặc một con số | Bản đồ: `route` qua các địa danh | Sự kiện trên timeline | THE TURNING POINT | Điều gì đã thay đổi |
| Review sản phẩm | `explainer` + ảnh trong hộp | màu nhấn trung tính | giá hoặc điểm | Dùng để làm gì | Thẻ ưu/nhược kèm ảnh sản phẩm | DEAL BREAKER | Ai nên mua |

Dùng `highlight` (vòng khoanh) cho "điều cần nhớ nhất". Chỉ dùng `error` (đỏ) cho lĩnh vực có thứ thật sự bị hỏng.

### Giữ video sinh động

- **Đổi bố cục giữa các cảnh.** Tránh ba cảnh liền nhau trông giống nhau; `places` và `explainer` xen kẽ danh sách, thẻ, bản đồ và ảnh. Ngoại lệ là `story`: một sơ đồ cố ý ở lại trên màn hình và thay đổi dần (timeline chạy, hộp chuyển đỏ, một hộp được khoanh).
- **Đặt ảnh vào trong khung, không chỉ ở nền.** Ảnh nhỏ trong hộp (`"photo"` trên một box), thẻ ảnh và bộ ảnh cho cảm giác "thật"; chỉ có ảnh nền thì giống hình nền.
- **Mỗi cảnh một ý, 1–3 câu ngắn.** Cảnh bộ ảnh hay thẻ nên có số câu xấp xỉ số mục, để mỗi mục xuất hiện cùng lời đọc của nó.
- **Giữ timeline xuyên suốt các cảnh `events`** (`DAY 1–3`, `STEP 1–2`) để người xem biết mình đang ở đâu.
- **Chỉ dùng `route` khi có di chuyển thật**: một chuyến đi, một quy trình đi qua các trạm, đường đi của tiền hay dữ liệu.
- **Một ảnh xuất hiện tối đa hai lần** (một lần trong thẻ, một lần toàn khung ở cảnh nhấn); nhiều hơn sẽ thấy độn.
- **Thêm `decor` vào phong cách** cho chủ đề nhiều hình ảnh: vài icon của lĩnh vực trôi ở mép khung làm khoảng trống trông có chủ ý.

### Làm video mẫu cho lĩnh vực mới

Đây là cách đã làm demo Hội An, và cách thêm demo cho lĩnh vực của bạn vào README.

1. `npm run new:style -- food --accent "#FF7A45" --labels "FOOD,WHERE,THE DISHES,MUST TRY,TIPS"`, rồi thêm `decor` và chỉnh trong StyleSheet.
2. `npm run new:episode -- 04-food-saigon --style food --recipe places`.
3. Viết lời thoại. Với ảnh, tìm trên [Wikimedia Commons](https://commons.wikimedia.org) rồi thêm từng ảnh: `npm run photos -- 04-food-saigon --add "File:..." --as banh-mi.jpg`, sau đó thay tên file vào chỗ `TODO-*.jpg`.
4. `npm run check -- 04-food-saigon` cho tới khi sạch, và xem trước trong Studio.
5. `npm run tts -- 04-food-saigon`, `npm run render -- 04-food-saigon`.
6. Cho README: tạo bản MP4 nhẹ hơn và ảnh GIF xem trước chạy nhanh gấp 2 (cần ffmpeg):

   ```bash
   ffmpeg -i out/04-food-saigon.mp4 -c:v libx264 -crf 28 -preset slow -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 96k public/demo/04-food-saigon.mp4
   ffmpeg -i out/04-food-saigon.mp4 -vf "setpts=0.5*PTS,fps=6,scale=300:-1:flags=lanczos,palettegen=max_colors=64" /tmp/palette.png
   ffmpeg -i out/04-food-saigon.mp4 -i /tmp/palette.png -lavfi "setpts=0.5*PTS,fps=6,scale=300:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=none:diff_mode=rectangle" public/demo/04-food-saigon.gif
   ```

   Rồi thêm một ô vào bảng Demo ở đầu README. Video nhiều ảnh cho GIF nặng hơn; nên giữ dưới 5 MB (giảm `fps` hoặc `max_colors` nếu cần). Nếu ảnh là CC BY, giữ dòng ghi nguồn trên màn hình và ghi rõ nguồn ảnh dưới bảng.

## Checklist

- [ ] Năm phần có ý nghĩa với chủ đề của bạn, và bạn biết cảnh nào dùng `error`, cảnh nào dùng `highlight`
- [ ] `src/series.ts`: tên, tagline, lời chào, `defaultStyle`
- [ ] Đã tạo `src/styles/<tên>.ts` và chỉnh trong StyleSheet; `npm test` chạy qua
- [ ] Nhạc, video nền, font của bạn (tuỳ chọn)
- [ ] Tập đầu tiên từ recipe gần nhất, mỗi cảnh một bố cục: `npm run check` sạch, đã xem trước, tạo giọng, render
- [ ] Ảnh nhận diện đã làm lại hoặc xoá; tập mẫu và giá trị mặc định trong Root đã cập nhật

## Dùng trợ lý AI viết code

Repo này dễ để trợ lý AI chỉnh vì các bước trên chỉ là sửa file và chạy lệnh. Một prompt hiệu quả:

> Đọc docs/CUSTOMIZE.md. Thiết lập template này cho kênh tên "<tên>" về <chủ đề>, bằng <ngôn ngữ>. Đề xuất nhãn các phần và bảng màu trước, rồi tạo phong cách bằng npm run new:style, sửa src/series.ts, xuất StyleSheet để tôi duyệt, và tạo tập đầu tiên về <đề tài> bằng npm run new:episode, dùng recipe phù hợp nhất trong mục "Recipe".
