# reels-template

Tiếng Việt | [English](README_en.md)

Template Remotion cho series Facebook Reels về các vụ sập hệ thống và tấn công ngân hàng.
Code animation nằm cố định ở đây. Mỗi tập mới chỉ cần **viết `script.json`**, **tạo giọng đọc** rồi **render**.

- Khung dọc 1080 × 1920, 30 fps, thời lượng tự tính theo giọng đọc.
- Khuôn 5 phần: hook (con số đếm chạy) → bối cảnh (sơ đồ hộp + dữ liệu chạy) → diễn biến (timeline trên khung, hộp chuyển đỏ khi lỗi) → nguyên nhân gốc (khoanh điểm lỗi) → bài học (checklist + câu hỏi cuối).
- Phụ đề cứng bám theo timestamp từng ký tự của ElevenLabs, từ đang đọc đổi màu.
- Nền chuyển động (mạng node, lưới phối cảnh, log cuộn, mảng màu, hoặc video của bạn), một màu nhấn xanh, **màu đỏ chỉ dùng cho lỗi** (cảnh có lỗi thì viền khung nhấp nháy đỏ). Font Be Vietnam Pro (chữ) và JetBrains Mono (số), đóng gói sẵn trong `public/fonts` (giấy phép OFL), render không cần mạng.
- Chừa vùng an toàn phía trên, phía dưới và mép phải cho giao diện Reels.
- Không dùng logo, ảnh chụp hay clip của bên thứ ba: mọi hình đều vẽ bằng code.

## Cài đặt

Cần Node.js 18 trở lên.

```bash
npm install
cp .env.example .env      # rồi điền ELEVENLABS_API_KEY
npm run dev               # mở Remotion Studio để xem trước
```

`.env` đã nằm trong `.gitignore`. Không bao giờ commit API key.

## Quy trình làm một tập mới

### 1. Tạo thư mục tập

```bash
cp -r public/episodes/01-knight-capital public/episodes/02-bangladesh-bank
rm -f public/episodes/02-bangladesh-bank/{voice.mp3,captions.json,tts-response.json}
```

Tên thư mục (slug) là tên dùng cho mọi lệnh bên dưới.

### 2. Viết `script.json`

Mỗi cảnh có `type`, `section`, `text` (lời thoại) và `visual` (hình). Không cần ghi mốc thời gian: sau khi tạo giọng, mốc từng cảnh được lấy từ giọng đọc thật.

```jsonc
{
  "id": "02-bangladesh-bank",
  "title": "Tiêu đề tập",
  "unverified": true,            // true = bản nháp, video có dải "SỐ LIỆU CHƯA KIỂM CHỨNG"
  "background": "network",       // nền mặc định cả tập, xem mục "Nền chuyển động"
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
| | `counter.format` | `compact` (mặc định, "460 triệu") hoặc `full` ("460.000.000") |
| | `counter.tone` | `error` để tô đỏ khi con số là thiệt hại |
| | `subline` | Dòng chữ nhỏ dưới con số |
| `diagram` | `boxes` | Tối đa 5 hộp, xếp dọc, nối bằng mũi tên |
| | `flow` | Chấm dữ liệu chạy giữa các hộp (mặc định `true`) |
| | `error` | Nhãn hộp bị lỗi: hộp chuyển đỏ, mũi tên phía sau chuyển đỏ |
| | `highlight` | Nhãn hộp cần khoanh tròn (nguyên nhân gốc) |
| | `timeline` | `marks` (các mốc) và `active` (mốc đang diễn ra, đếm từ 0) |
| | `note` | Một dòng chữ nhấn dưới sơ đồ |
| `lesson` | `checklist` | Tối đa 4 dòng, hiện lần lượt |
| | `question` | Câu hỏi cuối video |

### Signature của kênh

Ngay sau hook, mọi tập tự có một cảnh chào khán giả: tên kênh **HỘP ĐEN IT**, tagline gõ chữ và vệt dấu chân. Lời thoại đọc trong giọng và hiện trong phụ đề, không cần viết vào `script.json`.

- Đổi tên kênh, tagline hoặc lời chào: sửa `src/series.ts`, rồi chạy lại `npm run tts` cho các tập cần render lại.
- Tắt cho một tập: thêm `"signature": false` vào đầu `script.json`.
- Lời chào riêng cho một tập: tự viết cảnh `{ "type": "signature", "text": "..." }` ở vị trí muốn đặt, khi đó cảnh tự chèn bị bỏ qua.

### Nền chuyển động

Đặt `background` ở đầu file (cho cả tập) hoặc trong từng cảnh (ghi đè). Các cảnh liền nhau cùng nền thì nền chạy liên tục, không giật.

| Giá trị | Hình |
|---|---|
| `"network"` (mặc định) | Các node trôi chậm, nối dây, gói dữ liệu chạy trên dây |
| `"grid"` | Lưới phối cảnh trôi về phía người xem, hợp với hook |
| `"logs"` | Các dòng log mờ cuộn lên như terminal, hợp với nguyên nhân gốc |
| `"aurora"` | Mảng màu mờ chuyển động chậm, hợp với bài học |
| `"plain"` | Nền tối tĩnh |
| `{ "video": "backgrounds/ten-file.mp4", "dim": 0.55, "blur": 3 }` | Video của bạn, tự lặp, tắt tiếng, phủ tối (`dim` 0–1) và làm mờ (`blur` px) |

Video nền đặt trong `public/backgrounds/`. Chỉ dùng video bạn tự quay, tự dựng, hoặc có giấy phép rõ ràng. Không dùng clip, logo hay ảnh chụp màn hình của bên thứ ba.

Mẹo:
- Các cảnh `diagram` liền nhau có **cùng `boxes`** sẽ được nối mượt (không chạy lại hiệu ứng xuất hiện, hộp đã đỏ thì giữ đỏ). Muốn sơ đồ đổi thì đổi `boxes`.
- `error` và `highlight` phải trùng đúng nhãn hộp.
- Lời thoại viết số đúng như muốn đọc. Phụ đề hiển thị đúng chữ trong `text`.
- Với Eleven v3 có thể chèn audio tag như `[pause]` vào `text`. Tag không hiện trong phụ đề.

### 3. Kiểm tra kịch bản (không tốn credit)

```bash
npm run check -- 02-bangladesh-bank
```

Báo câu dài từ 20 từ trở lên, hook dài hơn khoảng 3 giây, thời lượng ngoài 60–90 giây, `error`/`highlight` không khớp hộp, nguồn chưa mở mà tập không đánh dấu `unverified`.

Xem trước ngay bằng `npm run dev` (chưa có giọng thì phụ đề và mốc thời gian dùng ước tính khoảng 3,5 âm tiết/giây).

### 4. Tạo giọng đọc

```bash
npm run tts -- 02-bangladesh-bank --dry-run   # in lời thoại sẽ gửi đi
npm run tts -- 02-bangladesh-bank             # gọi ElevenLabs
```

- Giọng cố định của series: `7S3KNdLDL7aRgBVRQb1z` (đổi được qua `ELEVENLABS_VOICE_ID`).
- Model mặc định `eleven_v3`. Đổi bằng `--model eleven_flash_v2_5` hoặc `ELEVENLABS_MODEL_ID`. Multilingual v2 không hỗ trợ tiếng Việt.
- Script gọi endpoint `POST /v1/text-to-speech/{voice_id}/with-timestamps`, nối lời thoại các cảnh thành một bài đọc, rồi ghi ra thư mục tập:
  - `voice.mp3`: giọng đọc.
  - `captions.json`: từng từ kèm thời gian + mốc bắt đầu/kết thúc từng cảnh.
  - `tts-response.json`: response thô (đã gitignore).

Nếu tạo giọng bằng cách khác (ví dụ trên web ElevenLabs) mà có response `/with-timestamps`, hoặc chỉ sửa hình trong `script.json` mà không đổi lời thoại, chạy lại phần phụ đề mà không tốn credit:

```bash
npm run captions -- 02-bangladesh-bank                    # đọc tts-response.json
npm run captions -- 02-bangladesh-bank path/to/response.json
```

Lưu ý: nếu sửa `text` thì phải tạo giọng lại, vì phụ đề lấy chữ từ alignment của bản đã đọc.

### 5. Render

```bash
npm run render -- 02-bangladesh-bank
```

Video ra `out/02-bangladesh-bank.mp4`. Có thể thêm cờ của `remotion render` sau slug, ví dụ `--crf=18`.

Muốn video chạy nhanh hơn, thêm `--speed`:

```bash
npm run render -- 02-bangladesh-bank --speed 1.25
```

Lệnh render như bình thường, rồi tạo thêm `out/02-bangladesh-bank-1.25x.mp4` (hình và tiếng cùng nhanh, giọng giữ nguyên cao độ). File gốc vẫn giữ. Nhận từ 0.5 đến 2.0. Dùng `ffmpeg` trên máy nếu có, không thì dùng ffmpeg đi kèm Remotion (`npx remotion ffmpeg`). Không đụng tới `voice.mp3` hay `captions.json`.

### Nhạc nền

Nhạc nền chạy nhỏ dưới giọng đọc suốt video: fade vào 1 giây đầu, fade ra 2 giây cuối, tự lặp lại nếu nhạc ngắn hơn video, tự cắt khi hết video. Không có file nhạc thì render như cũ.

Đặt file nhạc:
- `public/episodes/<tập>/music.mp3`: nhạc riêng cho một tập (ưu tiên).
- `public/music/default.mp3`: nhạc chung của kênh, dùng cho mọi tập không có nhạc riêng.

Cả hai chỗ đã nằm trong `.gitignore`, nhạc không bị đẩy lên repo. Chỉ dùng nhạc bạn có quyền dùng.

```bash
npm run render -- 02-bangladesh-bank                                # tự tìm nhạc như trên
npm run render -- 02-bangladesh-bank --music music/lofi.mp3         # file khác trong public/
npm run render -- 02-bangladesh-bank --music ~/Downloads/track.mp3  # file bất kỳ trên máy
npm run render -- 02-bangladesh-bank --music none                   # tắt nhạc
npm run render -- 02-bangladesh-bank --music-volume 0.08            # nhỏ hơn (mặc định 0.12)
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
  theme.ts              màu, font, kích thước khung, vùng an toàn
  types.ts              định dạng script.json và captions.json
  lib/captions.ts       alignment ElevenLabs → từ → dòng phụ đề, mốc cảnh
  scenes/Hook.tsx       con số đếm chạy
  scenes/Diagram.tsx    hộp + mũi tên + dữ liệu chạy, hộp lỗi, vòng khoanh
  scenes/Timeline.tsx   thanh mốc thời gian phía trên
  scenes/Lesson.tsx     checklist + câu hỏi
  components/           nền chuyển động, nhãn phần, phụ đề, dải "bản nháp", nhạc nền
scripts/
  tts.ts                gọi ElevenLabs, lưu voice.mp3 + captions.json
  alignment-to-captions.ts  response with-timestamps → captions.json
  check-episode.ts      kiểm tra kịch bản
  render.mjs            render một tập
public/
  fonts/                Be Vietnam Pro, JetBrains Mono (OFL)
  backgrounds/          video nền của bạn (không bắt buộc)
  music/                default.mp3: nhạc nền chung của kênh (không bắt buộc, gitignore)
  episodes/<slug>/      script.json, voice.mp3, captions.json, music.mp3 (không bắt buộc)
```

## Vùng an toàn

Khai báo trong `src/theme.ts` (`SAFE`): trên 220 px, dưới 420 px, trái 72 px, phải 150 px. Phụ đề nằm ngay trên vùng dưới. Nếu đăng tập dưới dạng quảng cáo, Meta khuyên chừa khoảng 35% phía dưới: tăng `bottom` lên khoảng 670.

## Tập mẫu

`public/episodes/01-knight-capital` là **bản nháp để render thử**. Số liệu trong đó (460 triệu đô, 45 phút, 8 server, các mốc giờ, "hàng triệu lệnh") là placeholder, **chưa kiểm chứng**. Phải đối chiếu với hồ sơ SEC trước khi đăng, rồi bỏ `"unverified": true`.

## Lệnh khác

```bash
npm test          # test phần chuyển alignment → phụ đề
npm run typecheck
```

## Ảnh nhận diện fanpage (avatar, ảnh bìa)

Dựng bằng Remotion Still trong `src/brand/`, dùng chung màu và font với video (`src/theme.ts`).

```bash
npm run brand            # xuất out/brand/*.png
# trong container cloud: npm run brand -- --browser-executable=/opt/pw-browsers/chromium_headless_shell
```

- `Avatar` 1080×1080, 3 phương án (`variant`: `pulse`, `led`, `prompt`). Facebook cắt tròn, nên giữ hình trong vòng tròn giữa.
- `YoutubeBanner` 2560×1440 cho kênh YouTube; nội dung nằm trong vùng an toàn 1546×423 ở giữa (`YT_SAFE`). Avatar dùng chung.
- `Cover` 1640×856. Desktop chỉ thấy dải y 116–740, mobile chỉ thấy x 59–1581; nội dung nằm trong `COVER_SAFE`. File `cover-safe-area.png` vẽ các vùng này để kiểm tra.
