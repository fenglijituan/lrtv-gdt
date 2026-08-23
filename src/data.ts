/** 广电通 · 常量与纯工具函数（无任何预置数据：所有用户/消息/群组均由真实注册与使用产生） */
export { uid } from "./net";

export const MAX_FILE_MB = 1024; /* 单文件上限 1GB */

export const DEPARTMENTS = [
  "新闻中心", "卫视中心", "都市频道", "影视中心", "广播中心",
  "技术部", "新媒体部", "广告部", "总编室", "行政部", "未分组",
];

export const dmId = (a: string, b: string) => "dm:" + [a, b].sort().join(":");
export const gId = (gid: string) => "g:" + gid;

/** 头像底色：由用户 ID 确定性生成 */
export const hueBg = (hue: number) =>
  `linear-gradient(135deg, hsl(${hue} 62% 52%), hsl(${(hue + 42) % 360} 58% 42%))`;

/** 触发浏览器下载一段文本（真实文件导出） */
export function downloadText(filename: string, content: string, mime = "text/plain") {
  const blob = new Blob(["\ufeff" + content], { type: mime + ";charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 800);
}

/* ---------- 格式化 ---------- */
export const fmtSize = (b: number) => {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  if (b < 1073741824) return `${(b / 1048576).toFixed(1)} MB`;
  return `${(b / 1073741824).toFixed(2)} GB`;
};

export const fmtTime = (t: number) => {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export const dayLabel = (t: number) => {
  const d = new Date(t), now = new Date();
  const day0 = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day0(now) - day0(d)) / 86400e3);
  if (diff === 0) return "";
  if (diff === 1) return "昨天";
  if (diff < 7) return ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][d.getDay()];
  return `${d.getMonth() + 1}/${d.getDate()}`;
};

export const timeLabel = (t: number) => {
  const dl = dayLabel(t);
  return dl ? `${dl} ${fmtTime(t)}` : fmtTime(t);
};

export const lastActiveLabel = (t: number) => {
  const diff = Date.now() - t;
  if (diff < 60e3) return "刚刚活跃";
  if (diff < 3600e3) return `${Math.floor(diff / 60e3)} 分钟前活跃`;
  if (diff < 86400e3) return `${Math.floor(diff / 3600e3)} 小时前活跃`;
  return `${Math.floor(diff / 86400e3)} 天前活跃`;
};

export const fileKind = (name: string, mime: string) => {
  const ext = (name.split(".").pop() || "").toLowerCase();
  if (mime.startsWith("image/")) return "img";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  if (ext === "pdf") return "pdf";
  if (["doc", "docx", "wps"].includes(ext)) return "doc";
  if (["xls", "xlsx", "csv"].includes(ext)) return "sheet";
  if (["zip", "rar", "7z", "gz"].includes(ext)) return "zip";
  return "other";
};

/* ---------- 表情包（真实图片资源，发送即真实图片消息） ---------- */
export const STICKERS: { k: string; url: string }[] = [
  { k: "主播点赞", url: "https://image.qwenlm.ai/generated-images/64d2e44a-8a3b-443b-a31a-637027b2e6cb/_result.png" },
  { k: "演播室灯光", url: "https://image.qwenlm.ai/generated-images/d335b2f0-3226-4a3c-a029-458346a733ec/_result.png" },
  { k: "外景转播车", url: "https://image.qwenlm.ai/generated-images/55261a59-bfd2-4de1-9e19-b763982eefcf/_result.png" },
  { k: "山海辽宁海报", url: "https://image.qwenlm.ai/generated-images/f6c2f34e-c89c-4667-9f65-2a1d4557b9ab/_result.png" },
];

/* ---------- 主题色 ---------- */
export const THEME_COLORS: Record<string, { label: string; a: string; b: string }> = {
  "#667eea": { label: "蓝紫", a: "#667eea", b: "#764ba2" },
  "#0ea5e9": { label: "天青", a: "#0ea5e9", b: "#2563eb" },
  "#10b981": { label: "青绿", a: "#10b981", b: "#0d9488" },
  "#f59e0b": { label: "暖橙", a: "#f59e0b", b: "#ea580c" },
  "#e11d48": { label: "绛红", a: "#e11d48", b: "#9f1239" },
};

/* ---------- 群二维码（由群 ID 真实生成的确定性矩阵） ---------- */
export function qrCells(seedStr: string, n = 21): boolean[][] {
  let h = 2166136261;
  const s = seedStr || "gdt";
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
  const grid: boolean[][] = [];
  for (let y = 0; y < n; y++) {
    const row: boolean[] = [];
    for (let x = 0; x < n; x++) {
      const inFinder = (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
      if (inFinder) {
        const fx = x >= n - 7 ? x - (n - 7) : x, fy = y >= n - 7 ? y - (n - 7) : y;
        const ring = Math.max(Math.abs(fx - 3), Math.abs(fy - 3));
        row.push(ring !== 2); /* 经典定位图形：外框实心、中空一圈、中心 3×3 实心 */
      } else row.push(rnd() > 0.52);
    }
    grid.push(row);
  }
  return grid;
}
