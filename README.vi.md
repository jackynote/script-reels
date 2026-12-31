# script-reels

[English](README.md) | Tiếng Việt

Dựng video dọc có lời dẫn hoàn toàn bằng code với [Remotion](https://www.remotion.dev): bạn viết kịch bản, tạo giọng đọc, còn sơ đồ, timeline, phụ đề và chuyển động được vẽ tự động. Dùng cho mọi chủ đề trên Facebook Reels, TikTok và YouTube Shorts.

> **Bạn đã có ảnh và cảnh quay thực tế?** Hãy dùng dự án anh em [depth-reels](https://github.com/jackynote/depth-reels), chuyên biến ảnh và clip có sẵn thành video điện ảnh.

Code animation nằm cố định ở đây. Mỗi tập mới chỉ cần **viết `script.json`**, **tạo giọng đọc** rồi **render**.

- Khung dọc 1080 × 1920, 30 fps, thời lượng tự tính theo giọng đọc.
- Khuôn 5 phần: hook (con số đếm chạy) → bối cảnh (sơ đồ hộp + dữ liệu chạy) → diễn biến (timeline trên khung, hộp chuyển đỏ khi lỗi) → nguyên nhân gốc (khoanh điểm lỗi) → bài học (checklist + câu hỏi cuối).
- Phụ đề cứng bám theo timestamp từng ký tự của ElevenLabs, từ đang đọc đổi màu.
- **Phong cách hình ảnh theo từng lĩnh vực** (`"style"` trong `script.json`): `tech` (giao diện terminal tối, màu nhấn xanh lá) hoặc `travel` (bảng màu hoàng hôn ấm, vàng đèn lồng, khối bo tròn). Tự thêm phong cách mới bằng `npm run new:style`.
- Nền chuyển động (mạng node, lưới phối cảnh, log cuộn, mảng màu, đốm sáng trôi, sóng, hoặc video của bạn), mỗi phong cách một màu nhấn, **màu đỏ chỉ dùng cho lỗi** (cảnh có lỗi thì viền khung nhấp nháy đỏ). Font Be Vietnam Pro (chữ) và JetBrains Mono (số), đóng gói sẵn trong `public/fonts` (giấy phép OFL), render không cần mạng.
- Chừa vùng an toàn phía trên, phía dưới và mép phải cho giao diện Reels.
- Người que diễn lại câu chuyện khớp theo lời đọc (cảnh `stick`): 28 dáng, 12 nét mặt, 17 đồ vật, vẽ hoàn toàn bằng code.
- Ảnh có hiệu ứng zoom chậm Ken Burns, làm nền cảnh hoặc cảnh `photo` toàn khung; `npm run photos` lấy ảnh miễn phí từ Wikimedia Commons, tải về và tự ghi nguồn trên màn hình.
- Không dùng logo, ảnh chụp màn hình hay clip của bên thứ ba: mọi hình hoạ đều vẽ bằng code, ảnh chụp lấy từ nguồn có giấy phép miễn phí và ghi nguồn. Icon minh hoạ là icon nét của Lucide (ISC), không có icon thương hiệu.

## Demo

Hai video làm từ template này, mỗi video một phong cách theo lĩnh vực. Ảnh xem trước chạy nhanh gấp 2 và không có tiếng; bấm vào để xem video đầy đủ.

<table align="center">
  <tr>
    <td align="center"><a href="public/demo/02-en-fewer-vs-less.mp4"><img src="public/demo/02-en-fewer-vs-less.gif" width="280" alt="Demo: fewer hay less? Video mẹo tiếng Anh 45 giây render bằng template này"></a></td>
    <td align="center"><a href="public/demo/03-travel-hoi-an.mp4"><img src="public/demo/03-travel-hoi-an.gif" width="280" alt="Demo: 3 ngày ở Hội An, video du lịch một phút có ảnh, bản đồ lộ trình và bộ ảnh"></a></td>
  </tr>
  <tr>
    <td align="center"><b>Mẹo ngôn ngữ</b> · 45 giây · phong cách <code>language</code><br>headline, danh sách, thẻ từ vựng, câu đố, sai và đúng (<a href="public/episodes/02-en-fewer-vs-less/script.json">script</a>)</td>
    <td align="center"><b>Du lịch</b> · 63 giây · phong cách <code>travel</code><br>ảnh, lộ trình, thẻ, bộ ảnh (<a href="public/episodes/03-travel-hoi-an/script.json">script</a>)</td>
  </tr>
</table>
<p align="center"><sub>Ảnh trong demo du lịch: Wikimedia Commons (CC0 / CC BY), ghi nguồn trên màn hình và trong <code>script.json</code> của tập.</sub></p>

## Cài đặt

Cần Node.js 18 trở lên.

```bash
npm install
cp .env.example .env      # rồi điền ELEVENLABS_API_KEY
npm run dev               # mở Remotion Studio để xem trước
```

`.env` đã nằm trong `.gitignore`. Không bao giờ commit API key.

Thử ngay: hai tập demo có sẵn giọng đọc, nên render được mà không cần API key.

```bash
npm run render -- 02-en-fewer-vs-less     # → out/02-en-fewer-vs-less.mp4
npm run render -- 03-travel-hoi-an        # tự tải ảnh từ Wikimedia Commons trước
```

## Biến template thành kênh của bạn

**Dùng Claude?** Mở repo này trong Claude Code và nhắn: *"Thiết lập repo này thành kênh về [chủ đề], bằng tiếng Việt, rồi gợi ý các tập đầu tiên."* Claude làm theo [CLAUDE.md](CLAUDE.md): tạo phong cách hợp chủ đề, đặt tên kênh và đề xuất năm video để bắt đầu.

Template được dựng sẵn cho một kênh về sự cố công nghệ. Muốn chuyển sang chủ đề của bạn (tên kênh, phong cách hình ảnh theo lĩnh vực, nhãn phần, tập khởi đầu), làm theo **[docs/CUSTOMIZE.vi.md](docs/CUSTOMIZE.vi.md)**. Tóm tắt:

```bash
npm run new:style -- food --accent "#FFB000" --labels "FOOD,WHERE,THE DISHES,MUST TRY,TIPS" --default
npm run dev                                   # mở "StyleSheet", đặt style = food, chỉnh src/styles/food.ts và xem ngay
npm run new:episode -- 01-street-food-saigon  # script.json khởi đầu với các TODO
```

## Quy trình làm một tập mới

### 1. Tạo thư mục tập

```bash
npm run new:episode -- 04-tap-cua-ban [--style travel] [--recipe story|places|explainer|stick]
```

Lệnh này tạo `public/episodes/04-tap-cua-ban/script.json` với đủ năm phần và chỗ trống ghi `TODO`. Recipe chọn bố cục: `story` (hộp, mũi tên, timeline, khoanh một hộp; mặc định), `places` (ảnh, lộ trình, thẻ ảnh, bộ ảnh), `explainer` (thẻ icon và danh sách, không cần ảnh) hoặc `stick` (người que diễn một câu chuyện ngắn, không cần ảnh). Xem mục "Recipe" trong [docs/CUSTOMIZE.vi.md](docs/CUSTOMIZE.vi.md#recipe-tập-mẫu-cho-từng-lĩnh-vực). Cũng có thể chép thư mục một tập có sẵn (rồi xoá `voice.mp3`, `captions.json`, `tts-response.json` của nó).

Tên thư mục (slug) là tên dùng cho mọi lệnh bên dưới.

### 2. Viết `script.json`

Mỗi cảnh có `type`, `section`, `text` (lời thoại) và `visual` (hình). Không cần ghi mốc thời gian: sau khi tạo giọng, mốc từng cảnh được lấy từ giọng đọc thật.

```jsonc
{
  "id": "04-tap-cua-ban",
  "title": "Tiêu đề tập",
  "style": "tech",               // phong cách hình ảnh theo lĩnh vực của tập, xem mục "Phong cách hình ảnh"
  "unverified": true,            // true = bản nháp, video có dải "DRAFT · UNVERIFIED FIGURES"
  "background": "network",       // tuỳ chọn; nền mặc định cả tập, xem mục "Nền chuyển động"
  "scenes": [
    { "type": "hook", "section": "hook",
      "text": "Câu hook khoảng 3 giây.",
      "visual": { "counter": { "to": 81000000, "prefix": "$", "tone": "error" }, "subline": "dòng phụ" } },

    { "type": "diagram", "section": "context",
      "text": "Lời thoại bối cảnh.",
      "visual": { "boxes": ["Hộp A", { "label": "Hộp B", "sub": "dòng nhỏ" }, "Hộp C"] } },

    { "type": "diagram", "section": "events",
      "text": "Lời thoại diễn biến.",
      "visual": { "boxes": ["Hộp A", { "label": "Hộp B", "sub": "dòng nhỏ" }, "Hộp C"],
                  "error": "Hộp B",
                  "timeline": { "marks": ["T-1", "08:00", "09:15"], "active": 1 } } },

    { "type": "diagram", "section": "rootcause",
      "text": "Nguyên nhân gốc trong một câu.",
      "visual": { "boxes": ["Hộp A", { "label": "Hộp B", "sub": "dòng nhỏ" }, "Hộp C"],
                  "error": "Hộp B", "highlight": "Hộp B", "flow": false, "note": "một dòng nhấn" } },

    { "type": "lesson", "section": "lesson",
      "text": "Bài học... Câu hỏi cho khán giả?",
      "visual": { "checklist": ["Việc 1", "Việc 2", "Việc 3"], "question": "Câu hỏi kéo bình luận?" } }
  ],
  "sources": [{ "title": "Tên nguồn", "url": "https://...", "opened": true }],
  "estimates": ["Số liệu nào còn là ước tính"]
}
```

Các trường của `visual`:

| Cảnh | Trường | Ý nghĩa |
|---|---|---|
| `hook` | `counter.to`, `from`, `prefix`, `suffix` | Con số đếm chạy trong 1,6 giây |
| | `counter.format` | `compact` (mặc định, "460 million") hoặc `full` ("460,000,000") |
| | `counter.tone` | `error` để tô đỏ khi con số là thiệt hại |
| | `headline`, `highlight` | Thay cho `counter`: một dòng chữ ngắn hiện từng từ, cụm `highlight` tô màu nhấn |
| | `subline` | Dòng chữ nhỏ dưới con số |
| `diagram` | `boxes` | Tối đa 5 hộp, xếp dọc, nối bằng mũi tên |
| | `flow` | Chấm dữ liệu chạy giữa các hộp (mặc định `true`) |
| | `error` | Nhãn hộp bị lỗi: hộp chuyển đỏ, mũi tên phía sau chuyển đỏ |
| | `highlight` | Nhãn hộp cần khoanh tròn (nguyên nhân gốc) |
| | `timeline` | `marks` (các mốc) và `active` (mốc đang diễn ra, đếm từ 0) |
| | `note` | Một dòng chữ nhấn dưới sơ đồ |
| `lesson` | `checklist` | Tối đa 4 dòng, hiện lần lượt. Mỗi dòng là chuỗi, hoặc `{ "text", "icon" }` |
| | `question` | Câu hỏi cuối video |

### Thêm bố cục: thẻ, lộ trình, bộ ảnh

Xen kẽ các bố cục này để các cảnh không giống hệt nhau. Như các loại cảnh khác, dùng được với mọi `section`.

| Gì | Cách viết | Hình |
|---|---|---|
| Ảnh trong hộp | `{ "label": "Beach time", "sub": "An Bang", "photo": "beach.jpg" }` | Ảnh thu nhỏ thay chỗ icon trong hộp của cảnh `diagram` |
| Thẻ | `"visual": { "layout": "grid", "boxes": [ ... ] }` trong cảnh `diagram` | Thẻ xếp 2 cột (tối đa 4), mỗi thẻ có ảnh hoặc icon lớn phía trên và nhãn phía dưới, không có mũi tên. `error`, `highlight`, `timeline`, `note` vẫn dùng được |
| Lộ trình | `{ "type": "route", "visual": { "vehicle": "car", "stops": [ { "label", "sub", "icon" hoặc "photo" } ] } }` | Đường đi uốn lượn qua 2–5 điểm, icon phương tiện chạy dọc theo, ghim từng điểm bật lên khi đi qua. Dùng cho chuyến đi hoặc bất kỳ quy trình từng bước nào |
| Bộ ảnh | `{ "type": "gallery", "visual": { "items": [ { "photo": "a.jpg", "caption": "My Son" } ], "timeline": {...} } }` | 2–4 ảnh dạng ảnh in nghiêng, lần lượt rơi xuống trong cảnh, có chú thích |
| Ảnh | `{ "type": "photo", "photo": "a.jpg", "visual": { "title", "subline", "icon" } }` | Ảnh toàn khung kèm tiêu đề (xem mục "Ảnh") |
| Trang trí | `decor` trong phong cách (`src/styles/<tên>.ts`) | Icon nhỏ trôi mờ quanh mép khung ở mọi cảnh. `travel` có máy bay, la bàn, thuyền; `tech` không có |

```jsonc
{ "type": "route", "section": "context", "text": "...",
  "visual": { "vehicle": "car", "stops": [
    { "label": "Da Nang", "sub": "Fly in here", "icon": "plane" },
    { "label": "Hoi An", "sub": "UNESCO old town", "photo": "riverside.jpg" },
    { "label": "An Bang", "sub": "Nearby beach", "photo": "an-bang-beach.jpg" } ] } }
```

Tập mẫu Hội An dùng tất cả các bố cục này. Muốn xem mọi loại cảnh trong phong cách của bạn cùng lúc, mở composition **StyleSheet** trong Studio.

### Cảnh cho bài học và mẹo: danh sách, thẻ từ vựng, câu đố

Dành cho bài học và mẹo (ngôn ngữ, hướng dẫn, kiến thức nhanh). Phong cách `language` có sẵn nhãn cho chúng (`section` là `tip`, `vocab`, `quiz`, `answer`, `mistake`, `recap`); tên phần khác sẽ hiện bằng chữ in hoa. Demo fewer/less dùng tất cả.

| Gì | Cách viết | Hình ảnh |
|---|---|---|
| Hook dạng headline | `{ "type": "hook", "visual": { "headline": "fewer or less?", "highlight": "fewer", "subline": "..." } }` | Từng từ bật lên, cụm highlight tô màu nhấn |
| Danh sách | `{ "type": "list", "visual": { "items": [ { "label", "sub", "icon" } ], "reveal": 1, "active": 0 } }` | Tối đa 4 thẻ đánh số. `reveal` hiện n thẻ đầu, `active` làm sáng một thẻ. Lặp lại cùng items ở cảnh sau với `reveal: 2` thì danh sách dài thêm, không chớp |
| Thẻ từ vựng | `{ "type": "vocab", "visual": { "word", "ipa", "pos", "meaning", "example", "note" } }` | Thẻ kiểu từ điển; câu ví dụ tô màu từ đang học |
| Câu đố | `{ "type": "quiz", "visual": { "question": "There are ___ cars...", "options": ["less", "fewer"], "answer": 1, "reveal": false } }` | Các lựa chọn bật lên, vòng đếm ngược chạy. Lặp lại với `"reveal": true` và `"explain"` cho cảnh đáp án: chỗ trống được điền, lựa chọn đúng có dấu tick |
| Sai và đúng | `{ "type": "compare", "visual": { "wrong": "less people", "right": "fewer people", "why": "..." } }` | Bản sai bị gạch, bản đúng trượt vào bên dưới |
| Tổng kết | `{ "type": "recap", ... }` | Giống `lesson` (checklist + câu hỏi) |
| Từ khoá | `"keywords": ["fewer"]` trên cảnh bất kỳ | Các từ đó được gạch chân trong phụ đề khi cảnh đang chạy |

### Người que

Cảnh `stick` cho người que diễn lại câu chuyện. Cảnh nào hợp thì chọn và trộn với các bố cục khác, hoặc kể cả tập bằng người que. Nhân vật, dáng, nét mặt và đồ vật đã vẽ sẵn, lấy màu theo phong cách của tập, nên bạn chỉ cần viết `script.json`.

<p align="center"><img src="public/demo/04-stick-backup.gif" width="280" alt="Xem trước: người que diễn cảnh laptop hỏng, đồng nghiệp hỏi bản sao lưu, và robot lưu một bản"></p>

| Nên dùng khi | Nên chọn kiểu khác khi |
|---|---|
| Có người làm gì đó: gõ phím, nhận tin nhắn lừa đảo, hoảng hốt, chạy tới, kéo cửa | Giải thích cấu trúc hay luồng dữ liệu: `diagram` hoặc `route` rõ hơn |
| Phần mềm để lọt lỗi: cho `robot` đóng vai công cụ, không đổ lỗi cho người | Con số là điều gây sốc: `hook` với `counter` |
| Khán giả không rành chủ đề, cần nhìn là hiểu | Kết tập: `lesson` hoặc `recap` |

- Mỗi cảnh một việc, tối đa 2 đến 3 nhân vật, đổi dáng khoảng 1 giây một lần để hình không đứng yên.
- Chữ trong hình càng ít càng tốt, để dáng và nét mặt kể chuyện.
- Chi tiết chỉ để minh hoạ (số người, giờ trên đồng hồ) thì ghi vào `estimates`.

**Mọi tên dưới đây đều có hình trong [`docs/sticks.svg`](docs/sticks.svg).** Gõ sai tên thì `npm run check` báo và liệt kê tên đúng.

| Trường | Giá trị |
|---|---|
| `look` | `engineer` (tai nghe), `colleague` (kính, búi tóc), `person`, `villain` (bịt mặt, đỏ), `robot` (phần mềm, công cụ) |
| `pose` | Đứng yên: `stand`, `guard`, `inspect`, `listen`, `doze`, `check-watch`, `catch-breath` · Làm việc: `type`, `press-enter`, `tap-phone`, `shake-phone`, `hold-up`, `thumbs-up`, `point`, `show-card`, `reach`, `pull` · Di chuyển (kèm `x`): `run`, `sneak`, `carry`, `skid` · Cảm xúc: `startle`, `panic`, `duck`, `fall`, `shrug`, `relief`, `cheer` |
| `face` | `neutral`, `focused`, `happy`, `confident`, `shocked`, `worried`, `annoyed`, `straining`, `curious`, `asleep`, `sly`, `dazed` |
| `hold` | `laptop` (mất sóng), `phone`, `toolbox`, `card`, `cup`, `sack`, `tape`. `null` = bỏ xuống |
| `effect` | `sweat`, `exclaim`, `question`, `stars`, `burst` |
| Khác | `facing` 1 = nhìn phải, -1 = nhìn trái · `move` = số giây đi tới `x` · `grab` = điểm tay bám vào · `glitch` = robot bị lỗi · `hide` = mờ dần · `size` mặc định 440 |

| `kind` của đồ vật | `state` (trạng thái đầu là mặc định) | `size` hay dùng |
|---|---|---|
| `network` các data center nối nhau | `running`, `cut` | 800 (bề ngang) |
| `desk` bàn đứng có laptop; `flip: true` khi người đứng bên phải | `running`, `error` | 440, bằng nhân vật |
| `gate` cửa kiểm soát | `closed`, `open` | 330 |
| `token` một lệnh đang đi | `hidden`, `shown`, `error` | 112 |
| `bug` con bọ; `on` = bám đầu nhân vật thứ mấy (đếm từ 0) | `shown`, `hidden` | 74 |
| `link` đường từ xa bị đứt | `cut` | 440 |
| `datacenter` toà nhà; `locks` = số khoá đã mở | `locked`, `open`, `dark` | 800, hoặc 300 khi ở xa |
| `clock` đồng hồ treo tường (`lines`: `["8:05"]`) | `still`, `running`, `midnight` | 210 |
| `toolbox` hộp đồ nghề trên sàn | `hidden`, `shown` | 440, bằng nhân vật |
| `phone` điện thoại lớn | `video`, `alert`, `infected`, `lock-screen` | 620 |
| `board` bảng tối đa 4 dòng (`lines`) | `shown`, `hidden`, `pick-1` tới `pick-4`, `error-1` tới `error-4` | 460 |
| `bubble` bong bóng lời nói (`lines`) | `hidden`, `shown`, `error` | 380 |
| `calendar` tờ lịch lật (`lines`) | `before`, `after` | 330 |
| `siren` đèn báo động | `off`, `on` | 120 |
| `item` món nhỏ, `icon`: `key`, `photo`, `note`, `coin`, `message` | `shown`, `hidden` | 110 |
| `picture` ảnh giấu dữ liệu bên trong | `plain`, `revealed` | 420 |
| `window` thành phố về đêm | `night`, `fireworks` | 460 |

Toạ độ tính trên khung 1080 × 1920. Nhân vật đứng sẵn trên sàn, chỉ cần `x`; giữ trong khoảng 150 tới 850. Đồ vật treo cao thì ghi thêm `y`, trong khoảng 350 tới 700.

```jsonc
{ "type": "stick", "section": "events", "background": "plain",
  "text": "Một tin nhắn lạ tới. Chị ấy bấm vào link, và điện thoại bị khoá.",
  "visual": {
    "actors": [
      { "look": "colleague", "x": 330, "steps": [
        { "at": 0, "pose": "tap-phone", "face": "focused", "hold": "phone" },
        { "at": "bấm vào link", "face": "confident" },
        { "at": "bị khoá", "pose": "startle", "face": "shocked", "effect": "burst", "hold": null },
        { "at": "bị khoá +0.6", "pose": "panic", "effect": "sweat" } ] } ],
    "props": [
      { "kind": "phone", "x": 700, "y": 700, "size": 620, "steps": [ { "at": "bị khoá", "state": "alert" } ] } ] } }
```

`at` nên là một cụm từ trong lời thoại, có thể cộng trừ giây, để hành động khớp theo giọng đọc thật. Ghi số thì hiểu là số giây tính từ đầu cảnh.

Bắt đầu nhanh: `npm run new:episode -- <slug> --recipe stick`. Tập mẫu đầy đủ là `public/episodes/04-stick-backup`. Muốn có dáng hay đồ vật mới thì thêm vào `src/scenes/stick/`, rồi chạy `npm run sticks` để vẽ lại bảng hình.

### Icon minh hoạ

Gắn icon để hình bớt chữ. Không bắt buộc: chỗ nào không khai báo `icon` thì hiển thị như cũ, nên các tập cũ render ra không đổi.

| Chỗ gắn | Cách khai báo | Hiển thị |
|---|---|---|
| Hộp sơ đồ | `{ "label": "...", "sub": "...", "icon": "database" }` | Icon trong ô vuông bên trái chữ, hiện cùng hộp. Hộp bị `error` thì icon chuyển đỏ theo |
| Hook | `"visual": { "counter": {...}, "icon": "skull" }` | Icon lớn phía trên con số, cùng màu con số |
| Checklist | `"checklist": [{ "text": "...", "icon": "key-round" }, "dòng không icon"]` | Icon nhỏ giữa ô tick và chữ |

```jsonc
{ "type": "diagram", "section": "context",
  "text": "Lời thoại.",
  "visual": { "boxes": [
    { "label": "Coding agent", "sub": "Việc thường ngày", "icon": "bot" },
    { "label": "API token", "sub": "Quyền cả tài khoản", "icon": "key-round" },
    "Hộp không icon"
  ] } }
```

Icon bật lên rồi vẽ dần từng nét. Cảnh nối tiếp cùng `boxes` thì icon giữ nguyên, không vẽ lại.

Tên icon dùng được: xem bảng [`docs/icons.svg`](docs/icons.svg) (126 icon: hạ tầng, dữ liệu, bảo mật, AI, cảnh báo, tiền, người, thời gian, du lịch). Gõ sai tên thì `npm run check` báo lỗi và gợi ý tên gần giống; khi render, icon sai tên chỉ bị bỏ qua.

Thêm icon: tìm trên [lucide.dev](https://lucide.dev/icons), thêm một dòng vào `ICONS` trong `src/icons.ts` (tên kebab-case → component PascalCase của `lucide-react`), rồi chạy `npm run icons` để vẽ lại bảng tra. Không thêm icon thương hiệu hay logo của bên thứ ba.

Icon lấy từ [Lucide](https://lucide.dev) (gói `lucide-react`, giấy phép ISC: dùng thương mại và phân phối lại được, chỉ cần giữ thông báo bản quyền đi kèm gói).

### Signature của kênh

Ngay sau hook, mọi tập tự có một cảnh chào khán giả: tên kênh **BLACK BOX IT**, tagline gõ chữ và vệt dấu chân. Lời thoại đọc trong giọng và hiện trong phụ đề, không cần viết vào `script.json`.

- Đổi tên kênh, tagline hoặc lời chào: sửa `src/series.ts`, rồi chạy lại `npm run tts` cho các tập cần render lại.
- Tắt cho một tập: thêm `"signature": false` vào đầu `script.json`.
- Lời chào riêng cho một tập: tự viết cảnh `{ "type": "signature", "text": "..." }` ở vị trí muốn đặt, khi đó cảnh tự chèn bị bỏ qua.

### Phong cách hình ảnh

Giao diện video nên hợp với lĩnh vực: lịch trình du lịch không nên trông như bài phân tích sự cố IT. Đặt `"style"` ở đầu `script.json`:

| Phong cách | Hình | Nền mặc định | Nhãn phần |
|---|---|---|---|
| `"tech"` (mặc định) | Terminal tối, màu nhấn xanh lá, nhãn chữ mono (`> ROOT CAUSE_`), signature hộp đen, vòng khoanh màu đỏ | `network` | INCIDENT · CONTEXT · WHAT HAPPENED · ROOT CAUSE · LESSON |
| `"travel"` | Bảng màu hoàng hôn ấm, màu nhấn vàng đèn lồng, không dùng chữ mono, nhãn dạng viên thuốc và hộp bo tròn, vòng khoanh màu vàng | `bokeh` | TRAVEL · WHERE · ITINERARY · MUST DO · TIPS |

Phong cách quyết định màu, font, kiểu nhãn, độ bo góc hộp, nền mặc định, nhãn phần và kiểu cảnh signature. `background` và `sectionLabels` trong `script.json` vẫn ghi đè được. Tập không ghi `"style"` thì dùng `defaultStyle` trong `src/series.ts`.

Thêm lĩnh vực mới (ẩm thực, tài chính, thể hình...): `npm run new:style -- <tên>`, rồi chỉnh `src/styles/<tên>.ts` trong khi xem composition **StyleSheet** trong Studio. Hướng dẫn từng bước: [docs/CUSTOMIZE.vi.md](docs/CUSTOMIZE.vi.md). `npm test` kiểm tra độ tương phản của mọi phong cách, `npm run check` báo tên phong cách không tồn tại.

### Nhãn phần

Mỗi cảnh có nhãn nhỏ phía trên theo `section`, lấy từ phong cách của tập. Muốn đổi vài nhãn cho một tập, thêm `sectionLabels` vào đầu `script.json`. Phần nào không khai báo thì giữ nhãn của phong cách.

```jsonc
"sectionLabels": { "rootcause": "DON'T MISS" }
```

### Nền chuyển động

Đặt `background` ở đầu file (cho cả tập) hoặc trong từng cảnh (ghi đè). Các cảnh liền nhau cùng nền thì nền chạy liên tục, không giật.

| Giá trị | Hình |
|---|---|
| `"network"` (mặc định của `tech`) | Các node trôi chậm, nối dây, gói dữ liệu chạy trên dây |
| `"grid"` | Lưới phối cảnh trôi về phía người xem, hợp với hook |
| `"logs"` | Các dòng log mờ cuộn lên như terminal, hợp với nguyên nhân gốc |
| `"aurora"` | Mảng màu mờ chuyển động chậm, hợp với bài học |
| `"bokeh"` | Đốm sáng mờ trôi lên (đèn lồng, đèn phố), mặc định của `travel` |
| `"waves"` | Các lớp sóng lăn chậm dưới mặt trời thấp, hợp với hook du lịch |
| `"plain"` | Nền tĩnh theo màu của phong cách |
| `{ "video": "backgrounds/ten-file.mp4", "dim": 0.55, "blur": 3 }` | Video của bạn, tự lặp, tắt tiếng, phủ tối (`dim` 0–1) và làm mờ (`blur` px) |

Video nền đặt trong `public/backgrounds/`. Chỉ dùng video bạn tự quay, tự dựng, hoặc có giấy phép rõ ràng. Không dùng clip, logo hay ảnh chụp màn hình của bên thứ ba.

### Ảnh

Một cảnh có thể dùng ảnh tĩnh làm nền, có hiệu ứng zoom chậm kiểu Ken Burns. Cảnh `photo` hiện ảnh toàn khung kèm tiêu đề: bức ảnh chính là nội dung. Hợp với du lịch, ẩm thực, địa điểm, sản phẩm.

```jsonc
{ "type": "diagram", "text": "...", "photo": "old-town.jpg", "visual": { "boxes": ["..."] } },
{ "type": "photo", "section": "rootcause", "text": "...", "photo": "lantern-boats.jpg",
  "visual": { "title": "Lantern boat", "subline": "Book it for sunset", "icon": "sailboat" } }
```

| Trường | Ý nghĩa |
|---|---|
| `src` | Tên file trong `public/episodes/<tập>/photos/` (`.jpg`, `.jpeg`, `.png`, `.webp`) |
| `dim` | Lớp phủ tối 0–1. Mặc định 0.5 khi có chữ phía trên, 0.15 trong cảnh `photo` |
| `blur` | Độ mờ (px), mặc định 0 |
| `zoom` | `"in"` (mặc định), `"out"` hoặc `"none"` |
| `focus` | Phần nào của ảnh ngang được hiện trong khung dọc: 0 = mép trái, 0.5 = giữa (mặc định), 1 = mép phải |

Dạng ngắn `"photo": "file.jpg"`, hoặc dạng object: `"photo": { "src": "file.jpg", "focus": 0.3, "zoom": "out" }`.

**Tìm ảnh miễn phí và ghi nguồn.** Mỗi tập liệt kê ảnh của mình ở đầu `script.json`, kèm chỗ tải và cách ghi nguồn:

```jsonc
"photos": {
  "old-town.jpg": { "url": "https://upload.wikimedia.org/...", "author": "xiquinhosilva", "license": "CC BY 2.0",
                    "source": "https://commons.wikimedia.org/wiki/File:..." }
}
```

```bash
npm run photos -- <slug> --add "File:Tên trên Commons.jpg" --as old-town.jpg   # tự điền url, tác giả, giấy phép
npm run photos -- <slug>                                                       # tải ảnh còn thiếu, in danh sách ghi nguồn
```

- **Wikimedia Commons** (commons.wikimedia.org) là nguồn dễ nhất: hàng triệu ảnh địa điểm, món ăn, văn hoá, và `--add` tự đọc giấy phép. Lệnh nhận CC0, public domain, CC BY và CC BY-SA. Duyệt category của địa điểm (ví dụ "Category:Quality images of Hoi An") để tìm ảnh đẹp.
- **Unsplash, Pexels, Pixabay**: dùng miễn phí, không bắt buộc ghi nguồn. Tự tải ảnh, đặt vào thư mục `photos/`, và vẫn thêm một mục (`"license": "Unsplash License"`, trang ảnh làm `source`) để người sau biết ảnh lấy từ đâu.
- CC BY và CC BY-SA bắt buộc ghi nguồn. Template tự hiện dòng nhỏ `Photo: tác giả · giấy phép` trên màn hình cho mọi ảnh có trong `photos`, và `npm run photos` in sẵn danh sách để dán vào mô tả video. Nên ưu tiên CC0 và CC BY: CC BY-SA yêu cầu bản chỉnh sửa phải chia sẻ cùng giấy phép.
- Không dùng ảnh từ Google Images, Instagram hay trang du lịch trừ khi giấy phép cho phép.
- Thư mục `photos/` đã gitignore: ảnh không lên repo, chỉ có URL và thông tin ghi nguồn. Sau khi clone, chạy `npm run photos -- <slug>` một lần. `npm run check` cảnh báo ảnh chưa tải hoặc thiếu thông tin ghi nguồn.
- Dùng ảnh có cạnh dài ít nhất 1920 px; `--add` lấy bản 3840 px khi ảnh gốc đủ lớn.

### B-roll

Mỗi cảnh có thể gắn một clip video ngắn (phòng server, bàn phím, màn hình code...) chạy làm nền phía sau khung chữ. Clip được làm tối và mờ để chữ vẫn dễ đọc. Cảnh không khai báo thì hiện nền như cũ.

```jsonc
{
  "type": "diagram",
  "text": "...",
  "broll": "server-room.mp4",          // ngắn gọn: tên file trong thư mục broll/ của tập
  "visual": { "boxes": ["..."] }
}
```

Muốn chỉnh thì dùng object:

```jsonc
"broll": { "src": "keyboard.mp4", "from": 3, "dim": 0.6, "blur": 4 }
```

| Trường | Ý nghĩa |
|---|---|
| `src` | Tên file trong `public/episodes/<tập>/broll/` (được để trong thư mục con, ví dụ `"city/night.mp4"`) |
| `from` | Bắt đầu từ giây thứ mấy của clip, mặc định 0 |
| `dim` | Độ tối phủ lên, 0–1, mặc định 0.55 (cao hơn = tối hơn, chữ nổi hơn) |
| `blur` | Độ mờ (px), mặc định 3 |

- Đặt clip vào `public/episodes/<tập>/broll/`. Thư mục này đã gitignore, clip không lên repo (giống `music.mp3`).
- Định dạng: `.mp4` (H.264, nên dùng), `.mov`, `.webm`, `.m4v`. Tiếng của clip luôn bị tắt.
- Clip ngắn hơn cảnh thì tự lặp lại (mỗi vòng bắt đầu lại từ `from`), dài hơn thì bị cắt khi hết cảnh.
- Hai cảnh liền nhau cùng một b-roll (cùng `src`, `from`, `dim`, `blur`) thì clip chạy liền mạch qua hai cảnh. Đổi clip thì nền mới hiện dần trong khoảng 0,25 giây.
- `broll` ưu tiên hơn `background` của cảnh. Cảnh sau không có `broll` thì quay về `background` của cảnh hoặc của cả tập.
- `--speed` tăng tốc cả file đã render, nên b-roll cũng nhanh theo, không cần chỉnh gì thêm.
- Nguồn clip: chỉ dùng clip tự quay hoặc có giấy phép cho phép dùng thương mại (ví dụ Pexels, Pixabay), và tránh clip lộ logo hay giao diện của công ty khác.

Mẹo:
- Các cảnh `diagram` liền nhau có **cùng `boxes`** sẽ được nối mượt (không chạy lại hiệu ứng xuất hiện, hộp đã đỏ thì giữ đỏ). Muốn sơ đồ đổi thì đổi `boxes`.
- `error` và `highlight` phải trùng đúng nhãn hộp.
- Nhãn hộp sơ đồ nên ngắn (khoảng 15 ký tự nếu có icon). Nhãn dài được tự thu nhỏ, quá dài thì xuống hai dòng; `npm run check` báo trước những hộp như vậy.
- Lời thoại viết số đúng như muốn đọc. Phụ đề hiển thị đúng chữ trong `text`.
- Với Eleven v3 có thể chèn audio tag như `[pause]` vào `text`. Tag không hiện trong phụ đề.

### 3. Kiểm tra kịch bản (không tốn credit)

```bash
npm run check -- 01-knight-capital
```

Báo câu dài từ 20 từ trở lên, hook dài hơn khoảng 3 giây, thời lượng ngoài 60–90 giây, `error`/`highlight` không khớp hộp, tên `icon` không có trong bộ icon, nguồn chưa mở mà tập không đánh dấu `unverified`, `broll` sai định dạng hoặc chưa có file clip (chỉ cảnh báo, vì clip không nằm trên repo; render sẽ báo lỗi nếu thiếu).

Xem trước ngay bằng `npm run dev` (chưa có giọng thì phụ đề và mốc thời gian dùng ước tính khoảng 2,5 từ/giây).

### 4. Tạo giọng đọc

```bash
npm run tts -- 01-knight-capital --dry-run   # in lời thoại sẽ gửi đi
npm run tts -- 01-knight-capital             # gọi ElevenLabs
```

- Giọng mặc định: `JBFqnCBsd6RMkjVDRZzb` ("George", một giọng tiếng Anh có sẵn của ElevenLabs). Đổi được qua `ELEVENLABS_VOICE_ID`.
- Model mặc định `eleven_v3`. Đổi bằng `--model eleven_flash_v2_5` hoặc `ELEVENLABS_MODEL_ID`.
- Ngôn ngữ mặc định là tiếng Anh. Muốn đọc tiếng Việt thì dùng `--language vi` hoặc `ELEVENLABS_LANGUAGE` (gửi kèm `language_code` cho các model v2.5). Multilingual v2 không hỗ trợ tiếng Việt.
- Script gọi endpoint `POST /v1/text-to-speech/{voice_id}/with-timestamps`, nối lời thoại các cảnh thành một bài đọc, rồi ghi ra thư mục tập:
  - `voice.mp3`: giọng đọc.
  - `captions.json`: từng từ kèm thời gian + mốc bắt đầu/kết thúc từng cảnh.
  - `tts-response.json`: response thô (đã gitignore).

Nếu tạo giọng bằng cách khác (ví dụ trên web ElevenLabs) mà có response `/with-timestamps`, hoặc chỉ sửa hình trong `script.json` mà không đổi lời thoại, chạy lại phần phụ đề mà không tốn credit:

```bash
npm run captions -- 01-knight-capital                    # đọc tts-response.json
npm run captions -- 01-knight-capital path/to/response.json
```

Lưu ý: nếu sửa `text` thì phải tạo giọng lại, vì phụ đề lấy chữ từ alignment của bản đã đọc.

### 5. Render

```bash
npm run render -- 01-knight-capital
```

Video ra `out/01-knight-capital.mp4`. Có thể thêm cờ của `remotion render` sau slug, ví dụ `--crf=18`.

Muốn video chạy nhanh hơn, thêm `--speed`:

```bash
npm run render -- 01-knight-capital --speed 1.25
```

Lệnh render như bình thường, rồi tạo thêm `out/01-knight-capital-1.25x.mp4` (hình và tiếng cùng nhanh, giọng giữ nguyên cao độ). File gốc vẫn giữ. Nhận từ 0.5 đến 2.0. Dùng `ffmpeg` trên máy nếu có, không thì dùng ffmpeg đi kèm Remotion (`npx remotion ffmpeg`). Không đụng tới `voice.mp3` hay `captions.json`.

### Nhạc nền

Nhạc nền chạy nhỏ dưới giọng đọc suốt video: fade vào 1 giây đầu, fade ra 2 giây cuối, tự lặp lại nếu nhạc ngắn hơn video, tự cắt khi hết video. Không có file nhạc thì render như cũ.

Đặt file nhạc:
- `public/episodes/<tập>/music.mp3`: nhạc riêng cho một tập (ưu tiên).
- `public/music/default.mp3`: nhạc chung của kênh, dùng cho mọi tập không có nhạc riêng.

Cả hai chỗ đã nằm trong `.gitignore`, nhạc không bị đẩy lên repo. Chỉ dùng nhạc bạn có quyền dùng.

```bash
npm run render -- 01-knight-capital                                # tự tìm nhạc như trên
npm run render -- 01-knight-capital --music music/lofi.mp3         # file khác trong public/
npm run render -- 01-knight-capital --music ~/Downloads/track.mp3  # file bất kỳ trên máy
npm run render -- 01-knight-capital --music none                   # tắt nhạc
npm run render -- 01-knight-capital --music-volume 0.08            # nhỏ hơn (mặc định 0.12)
```

- `--music-volume` nhận từ 0 đến 1. Mặc định `0.12` (khoảng −18 dB). Nhạc lấn giọng thì giảm xuống 0.06–0.08, nghe không rõ thì tăng lên 0.15–0.2.
- File nằm ngoài `public/` được chép tạm vào `public/.music-cache/` (đã gitignore) để Remotion đọc được.
- Dùng cùng `--speed` được. Bản tăng tốc lấy từ file đã render, nên nhạc cũng nhanh theo giọng (giữ cao độ, nhịp nhạc nhanh hơn).
- Trong `npm run dev` (Remotion Studio), nhạc được tự tìm như trên. Có thể sửa props `music` (đường dẫn trong `public/` hoặc `"none"`) và `musicVolume` ngay trong Studio.

Lần render đầu Remotion tải Chrome Headless Shell. Nếu máy chặn mạng, thêm `--browser-executable=/đường/dẫn/chrome`.
Dòng log 404 cho `captions.json` hoặc `voice.mp3` khi tập chưa có giọng là bình thường.

## Cấu trúc

```
src/
  Root.tsx              composition "Episode", nạp script/captions/voice, tính thời lượng
  Episode.tsx           xếp các cảnh theo mốc thời gian, phụ đề, audio
  styles/               preset phong cách theo lĩnh vực (tech.ts, travel.ts, của bạn), danh sách đăng ký, kiểm tra độ dễ đọc
  StyleSheet.tsx        composition "StyleSheet": mọi loại cảnh trong một phong cách, dùng khi thiết kế phong cách
  series.ts             tên kênh, tagline, lời chào, phong cách mặc định
  theme.ts              nạp font, kích thước khung, vùng an toàn
  icons.ts              bộ icon dùng trong script.json (Lucide)
  types.ts              định dạng script.json và captions.json
  lib/captions.ts       alignment ElevenLabs → từ → dòng phụ đề, mốc cảnh
  scenes/Hook.tsx       con số đếm chạy
  scenes/Diagram.tsx    hộp + mũi tên + dữ liệu chạy, hộp lỗi, vòng khoanh
  scenes/Timeline.tsx   thanh mốc thời gian phía trên
  scenes/Lesson.tsx     checklist + câu hỏi
  scenes/Photo.tsx      ảnh toàn khung kèm tiêu đề
  scenes/Gallery.tsx    ảnh in rơi xuống lần lượt
  scenes/Route.tsx      đường đi uốn lượn qua các điểm, có icon phương tiện chạy
  scenes/Stick.tsx      người que diễn lại câu chuyện (scenes/stick/: dáng, nét mặt, đồ vật, sân khấu)
  lib/cues.ts           tìm lúc một cụm từ được đọc, để hành động khớp lời thoại
  lib/photos.ts         ảnh của cảnh → nền ảnh Ken Burns, dòng ghi nguồn
  components/           nền chuyển động, nhãn phần, phụ đề, dải "bản nháp", nhạc nền, icon
scripts/
  tts.ts                gọi ElevenLabs, lưu voice.mp3 + captions.json
  alignment-to-captions.ts  response with-timestamps → captions.json
  check-episode.ts      kiểm tra kịch bản
  render.mjs            render một tập
  icon-sheet.ts         vẽ docs/icons.svg (npm run icons)
  stick-sheet.ts        vẽ docs/sticks.svg (npm run sticks)
docs/
  icons.svg             bảng tra tên icon
  sticks.svg            bảng hình người que: nhân vật, dáng, nét mặt, đồ vật
public/
  fonts/                Be Vietnam Pro, JetBrains Mono (OFL)
  backgrounds/          video nền của bạn (không bắt buộc)
  music/                default.mp3: nhạc nền chung của kênh (không bắt buộc, gitignore)
  episodes/<slug>/      script.json, voice.mp3, captions.json, music.mp3 và broll/ (không bắt buộc, gitignore)
```

## Vùng an toàn

Khai báo trong `src/theme.ts` (`SAFE`): trên 220 px, dưới 420 px, trái 72 px, phải 150 px. Phụ đề nằm ngay trên vùng dưới. Nếu đăng tập dưới dạng quảng cáo, Meta khuyên chừa khoảng 35% phía dưới: tăng `bottom` lên khoảng 670.

## Tập mẫu

- `public/episodes/01-knight-capital` là tập về sự cố (phong cách `tech`), nguồn ghi trong `script.json`. Hãy đối chiếu số liệu với các nguồn đó trước khi đăng nội dung dựa trên chúng. Tập này chưa có giọng đọc: `npm run render` cho ra video không tiếng, thời gian ước lượng, cho tới khi bạn chạy `npm run tts -- 01-knight-capital`.
- `public/episodes/02-en-fewer-vs-less` là mẹo tiếng Anh (khoảng 45 giây, phong cách `language`): hook dạng headline, danh sách dài dần, thẻ từ vựng, câu đố và đáp án, sai và đúng, tổng kết. Tập có cảnh chào riêng ("Helik") thay cho cảnh chào của kênh.
- `public/episodes/03-travel-hoi-an` là lịch trình du lịch Hội An 3 ngày (khoảng 60 giây, phong cách `travel`) với mười ảnh CC0 / CC BY từ Wikimedia Commons và mọi bố cục ảnh: lộ trình, thẻ, ảnh trong hộp, bộ ảnh, ảnh toàn khung. Tập này tắt cảnh chào của kênh (`"signature": false`).
- `public/episodes/04-stick-backup` là một chuyện ngắn hư cấu về chiếc laptop không có bản sao lưu (khoảng 60 giây, phong cách `tech`), kể chủ yếu bằng người que. Tập này chưa có giọng đọc: render ra video im lặng với thời gian ước tính, cho tới khi bạn chạy `npm run tts -- 04-stick-backup`.
- Tập 02 và 03 có sẵn giọng đọc (`voice.mp3`, `captions.json`), nên `npm run render -- <slug>` chạy được ngay sau khi clone. Ảnh không nằm trong git: `npm run render` tự tải về trước (hoặc chạy `npm run photos -- 03-travel-hoi-an`).

## Lệnh khác

```bash
npm run new:episode -- <slug> [--style <tên>] [--recipe <kiểu>]   # tạo script.json khởi đầu
npm run photos -- <slug> [--add "File:..." --as ten.jpg]   # tải ảnh / thêm ảnh từ Wikimedia Commons
npm run new:style -- <tên> [--from travel] [--accent "#RRGGBB"] [--labels "A,B,C,D,E"] [--default]
npm run style:sheet -- <tên>   # out/style-<tên>.png: mọi loại cảnh trong phong cách đó
npm test          # test phần chuyển alignment → phụ đề, bộ icon, độ dễ đọc của phong cách
npm run typecheck
npm run icons     # vẽ lại docs/icons.svg sau khi thêm icon
npm run sticks    # vẽ lại docs/sticks.svg sau khi thêm dáng hoặc đồ vật
```

## Ảnh nhận diện fanpage (avatar, ảnh bìa)

Dựng bằng Remotion Still trong `src/brand/`, dùng màu và font của phong cách `tech` (`src/styles/tech.ts`). Hình vẽ này riêng cho Black Box IT: hãy làm lại cho kênh của bạn (xem [docs/CUSTOMIZE.vi.md](docs/CUSTOMIZE.vi.md)).

```bash
npm run brand            # xuất out/brand/*.png
# trong container cloud: npm run brand -- --browser-executable=/opt/pw-browsers/chromium_headless_shell
```

- `Avatar` 1080×1080, 3 phương án (`variant`: `pulse`, `led`, `prompt`). Facebook cắt tròn, nên giữ hình trong vòng tròn giữa.
- `YoutubeBanner` 2560×1440 cho kênh YouTube; nội dung nằm trong vùng an toàn 1546×423 ở giữa (`YT_SAFE`). Avatar dùng chung.
- `Cover` 1640×856. Desktop chỉ thấy dải y 116–740, mobile chỉ thấy x 59–1581; nội dung nằm trong `COVER_SAFE`. File `cover-safe-area.png` vẽ các vùng này để kiểm tra.
