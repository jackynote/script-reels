/**
 * Định dạng file `public/episodes/<slug>/script.json`.
 * Mỗi tập chỉ cần viết file này (và tạo giọng đọc), không phải sửa code.
 */

export type SectionName = "hook" | "context" | "events" | "rootcause" | "lesson";

/** Một hộp trong sơ đồ: chuỗi ngắn, hoặc object có dòng phụ. */
export type BoxSpec = string | { label: string; sub?: string };

/**
 * Nền chuyển động: một kiểu vẽ bằng code, hoặc video của bạn trong public/
 * (dim = độ tối phủ lên 0..1, blur = độ mờ px).
 */
export type BackgroundSpec =
  | "network"
  | "grid"
  | "logs"
  | "aurora"
  | "plain"
  | { video: string; dim?: number; blur?: number };

export interface BaseScene {
  /** Lời thoại tiếng Việt của cảnh, câu dưới 20 từ. Đây cũng là nguồn phụ đề. */
  text: string;
  /** Phần trong khuôn 5 phần, hiển thị thành nhãn nhỏ phía trên. */
  section?: SectionName;
  /**
   * Mốc thời gian (giây). Không bắt buộc: khi đã chạy `npm run tts`,
   * mốc thời gian lấy từ giọng đọc thật trong captions.json.
   */
  start?: number;
  end?: number;
  /** Đổi nền riêng cho cảnh này. Các cảnh liền nhau cùng nền thì nền chạy liên tục. */
  background?: BackgroundSpec;
}

export interface HookScene extends BaseScene {
  type: "hook";
  visual: {
    counter: {
      from?: number;
      to: number;
      prefix?: string;
      suffix?: string;
      /** "compact" = "440 triệu", "full" = "440.000.000". Mặc định compact. */
      format?: "compact" | "full";
      /** Tô đỏ con số khi nó là thiệt hại do lỗi. Mặc định dùng màu nhấn. */
      tone?: "accent" | "error";
    };
    /** Dòng chữ nhỏ dưới con số, ví dụ "trong 45 phút". */
    subline?: string;
  };
}

export interface DiagramScene extends BaseScene {
  type: "diagram";
  visual: {
    /** Các hộp xếp dọc từ trên xuống, nối bằng mũi tên. Tối đa 5 hộp. */
    boxes: BoxSpec[];
    /** Chấm dữ liệu chạy giữa các hộp. Mặc định true. */
    flow?: boolean;
    /** Nhãn của hộp bị lỗi: chuyển đỏ. */
    error?: string | null;
    /** Nhãn của hộp cần khoanh tròn (dùng cho phần nguyên nhân gốc). */
    highlight?: string | null;
    /** Thanh mốc thời gian phía trên khung (dùng cho phần diễn biến). */
    timeline?: { marks: string[]; active: number };
    /** Một dòng chữ nhấn dưới sơ đồ (không bắt buộc). */
    note?: string;
  };
}

export interface LessonScene extends BaseScene {
  type: "lesson";
  visual: {
    checklist: string[];
    /** Câu hỏi kéo bình luận ở cuối video. */
    question: string;
  };
}

/**
 * Đoạn chào khán giả của kênh (tên kênh + tagline). Thường không cần viết:
 * được tự chèn sau hook từ src/series.ts. Viết tay khi muốn đổi lời riêng cho một tập.
 */
export interface SignatureScene extends BaseScene {
  type: "signature";
  visual?: {
    /** Mặc định lấy SERIES.name / SERIES.tagline. */
    name?: string;
    tagline?: string;
  };
}

export type Scene = HookScene | DiagramScene | LessonScene | SignatureScene;

export interface Source {
  title: string;
  url: string;
  /** true khi đã mở và đọc trang nguồn. */
  opened?: boolean;
}

export interface EpisodeScript {
  id: string;
  title: string;
  /** true = bản nháp, số liệu chưa kiểm chứng. Video sẽ có dải cảnh báo. */
  unverified?: boolean;
  /** Nền mặc định cho cả tập. Mặc định "network". */
  background?: BackgroundSpec;
  /** false = không tự chèn cảnh signature của kênh sau hook. Mặc định có. */
  signature?: boolean;
  scenes: Scene[];
  sources?: Source[];
  /** Những số liệu còn là ước tính. */
  estimates?: string[];
}

/** Một từ của phụ đề, thời gian tính bằng giây. */
export interface CaptionWord {
  text: string;
  start: number;
  end: number;
}

/**
 * File `captions.json` do `npm run tts` (hoặc `npm run captions`) sinh ra
 * từ timestamp ký tự của ElevenLabs.
 */
export interface CaptionsFile {
  durationInSeconds: number;
  scenes: { start: number; end: number }[];
  words: CaptionWord[];
}

export interface TimedScene {
  scene: Scene;
  start: number;
  end: number;
}
