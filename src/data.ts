import type { Group, Message, User } from "./types";

export const IMG = {
  studio: "https://image.qwenlm.ai/generated-images/d335b2f0-3226-4a3c-a029-458346a733ec/_result.png",
  obvan: "https://image.qwenlm.ai/generated-images/55261a59-bfd2-4de1-9e19-b763982eefcf/_result.png",
  poster: "https://image.qwenlm.ai/generated-images/f6c2f34e-c89c-4667-9f65-2a1d4557b9ab/_result.png",
  mascot: "https://image.qwenlm.ai/generated-images/64d2e44a-8a3b-443b-a31a-637027b2e6cb/_result.png",
};
export const STICKERS = [IMG.mascot];

export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
export const dmId = (a: string, b: string) => "dm:" + [a, b].sort().join(":");
export const gId = (g: string) => "g:" + g;

export const DEPARTMENTS = ["新闻中心", "编辑部", "技术部", "播控中心", "广告经营部", "综合办公室"];

const priv = { department: true, employeeId: false, phone: true, email: true, signature: true };

const U = (
  id: string, name: string, department: string, employeeId: string, phone: string,
  email: string, signature: string, hue: number, role: User["role"] = "user", online = true,
): User => ({
  id, name, password: "123456", department, employeeId, phone, email, signature,
  role, online, devices: online ? ["pc"] : [], hue, privacy: { ...priv }, createdAt: Date.now() - 86400e3 * 60, isSeed: true,
});

export const SEED_USERS: User[] = [
  U("u_wym", "王一明", "新闻中心", "LN20091", "13804021091", "wym@lnrtv.cn", "新闻中心主任 · 把关每一帧画面", 215, "admin"),
  U("u_lsy", "李书瑛", "编辑部", "LN20117", "13940117217", "lsy@lnrtv.cn", "字斟句酌，敬畏每一个标点", 340),
  U("u_zqh", "张启航", "技术部", "LN20143", "13704033143", "zqh@lnrtv.cn", "让信号永不中断", 152),
  U("u_lc", "刘畅", "播控中心", "LN20156", "15940256156", "lc@lnrtv.cn", "今晚 18:30《辽宁新闻》见", 24),
  U("u_zzx", "赵梓萱", "广告经营部", "LN20178", "18640178178", "zzx@lnrtv.cn", "客户的事，再小也是大事", 268),
  U("u_shr", "孙浩然", "技术部", "LN20189", "13340189189", "shr@lnrtv.cn", "正在排查 3 号机房交换机", 190),
  U("u_zyt", "周雨桐", "新闻中心", "LN20204", "15840204204", "zyt@lnrtv.cn", "记者在路上，新闻在现场", 48),
  U("u_wsy", "吴思远", "综合办公室", "LN20102", "13940102102", "wsy@lnrtv.cn", "后勤保障，随叫随到", 120),
  U("u_zq", "郑茜", "播控中心", "LN20167", "18840167167", "zq@lnrtv.cn", "导播间的灯永远亮着", 300),
  U("u_lf", "林菲", "广告经营部", "LN20215", "13040215215", "lf@lnrtv.cn", "把每一次投放都做出回响", 200),
  U("u_gx", "高翔", "技术部", "LN20134", "15540134134", "gx@lnrtv.cn", "内网带宽跑满是一种信仰", 80),
  U("u_hjw", "何静雯", "编辑部", "LN20228", "17640228228", "hjw@lnrtv.cn", "夜班编辑，与晨光赛跑", 16),
];

const G = (id: string, name: string, ownerId: string, memberIds: string[], hue: number, notice?: string, adminIds: string[] = []): Group => ({
  id, name, ownerId, adminIds, memberIds, hue, notice, noticeTime: notice ? Date.now() - 86400e3 : undefined,
  createdAt: Date.now() - 86400e3 * 90, maxMembers: 200, joinNeedConfirm: true, muteAll: false, mutedIds: [],
});

export const SEED_GROUPS: Group[] = [
  G("grp_all", "辽视大家庭·全员群", "u_wym", SEED_USERS.map((u) => u.id), 255, "欢迎新同事加入！本群用于全台通知发布，重要公告请查收并回复「收到」。", ["u_lsy"]),
  G("grp_news", "新闻中心·每日选题会", "u_wym", ["u_wym", "u_lsy", "u_zyt", "u_lc", "u_zq"], 205, "每日 9:00 前提交今日选题单，突发线索第一时间群里同步。", ["u_zyt"]),
  G("grp_tech", "技术保障突击队", "u_zqh", ["u_zqh", "u_shr", "u_gx"], 150),
];

/* ---------- 时间 ---------- */
const T = (minAgo: number) => Date.now() - minAgo * 60e3;

const M = (id: string, convId: string, senderId: string, type: Message["type"], text: string, minAgo: number, extra: Partial<Message> = {}): Message => ({
  id, convId, senderId, type, text, time: T(minAgo), status: "read", ...extra,
});

export function seedMessages(): Message[] {
  const msgs: Message[] = [
    /* 全员群 */
    M("s01", gId("grp_all"), "u_wym", "text", "各位同事，今天下午 3 点在 800 演播室进行新栏目《山海辽宁》的带机彩排，相关组别提前 20 分钟到位。", 300),
    M("s02", gId("grp_all"), "u_lc", "text", "收到！播控这边导播台已经预置好了。", 297),
    M("s03", gId("grp_all"), "u_zyt", "text", "新闻中心收到，出镜记者已排好班。[OK]", 295),
    M("s04", gId("grp_all"), "u_zqh", "image", "800 演播室今早完成的灯光改造，大家看看效果", 260, { fileMeta: { name: "演播室灯光改造.jpg", size: 482331, mime: "image/jpeg", url: IMG.studio, seed: true } }),
    M("s05", gId("grp_all"), "u_zzx", "text", "灯光效果真好！客户看了肯定满意。[强]", 256),
    M("s06", gId("grp_all"), "u_wsy", "notice", "【系统通知】本周六 09:00 全台消防演练，请各部门安全员提前检查疏散通道。", 130),

    /* 选题会群 */
    M("s10", gId("grp_news"), "u_wym", "text", "早会纪要：1. 乡村振兴系列报道继续推进；2. 冰雪经济选题本周五前出初稿；3. 航拍素材记得走内网传，别走外网。", 420),
    M("s11", gId("grp_news"), "u_zyt", "text", "昨天在抚顺拍的外景素材已经传上来了，4K 的，大概 8 个 G。", 400),
    M("s12", gId("grp_news"), "u_zyt", "video", "外景素材预览版（内网高速传输）", 399, { fileMeta: { name: "抚顺外景_预览版.mp4", size: 26214400, mime: "video/mp4", url: IMG.obvan, seed: true }, duration: 45 }),
    M("s13", gId("grp_news"), "u_lc", "text", "串联单初稿我放群文件了，各位审一下。", 200, { }),
    M("s14", gId("grp_news"), "u_lc", "file", "", 199, { fileMeta: { name: "今晚串联单_初稿.docx", size: 86422, mime: "application/docx", seed: true } }),
    M("s15", gId("grp_news"), "u_lsy", "text", "第三段导语再凝练一点，其余没问题。@周雨桐 你那个现场出镜词我改了一版，看一下。[微笑]", 190, { mentions: ["周雨桐"] }),
    M("s16", gId("grp_news"), "u_zyt", "text", "好的书瑛姐，马上看！[OK]", 188),

    /* 技术群 */
    M("s20", gId("grp_tech"), "u_zqh", "text", "今晚维护窗口：23:00-24:00 核心交换机固件升级，内网通讯（广电通）不受影响，P2P 直连。", 500),
    M("s21", gId("grp_tech"), "u_shr", "text", "收到。备机已经热备上了，回滚方案在共享目录里。", 497),
    M("s22", gId("grp_tech"), "u_gx", "file", "上个月内网带宽压测报告，峰值 940Mbps，基本跑满。", 320, { fileMeta: { name: "内网带宽压测报告.pdf", size: 1204433, mime: "application/pdf", seed: true } }),
    M("s23", gId("grp_tech"), "u_zqh", "text", "漂亮！这就是去中心化 Mesh 的价值。[强]", 315),

    /* 种子用户之间的单聊（管理审计可见） */
    M("s30", dmId("u_wym", "u_lc"), "u_wym", "text", "今晚《辽宁新闻》的头条定了没？", 150),
    M("s31", dmId("u_wym", "u_lc"), "u_lc", "text", "定了，冰雪经济那条，成片我再看一遍就送审。", 148),
    M("s32", dmId("u_zqh", "u_gx"), "u_gx", "text", "启航哥，3 号机房的 UPS 下周要年检，需要提前报备。", 90),
    M("s33", dmId("u_zqh", "u_gx"), "u_zqh", "text", "好，我去找思远走流程。", 88),
  ];
  return msgs;
}

/* 新用户注册后的引导数据：加入群组 + 欢迎消息 */
export function bootstrapForNewUser(meId: string, meName: string) {
  const groups = SEED_GROUPS.map((g) => ({ ...g, memberIds: [...g.memberIds, meId] }));
  const msgs: Message[] = [
    M(uid(), gId("grp_all"), "u_wym", "text", `欢迎 @${meName} 加入辽视大家庭！大家掌声鼓励一下。[玫瑰]`, 2.2, { mentions: [meName] }),
    M(uid(), gId("grp_all"), "u_lc", "text", "欢迎新同事！[开心]", 1.6),
    M(uid(), gId("grp_all"), "u_zyt", "text", "欢迎欢迎！[爱心]", 1.1),
    M(uid(), dmId(meId, "u_wym"), "u_wym", "text", `你好 ${meName}，我是新闻中心王一明。广电通是咱们台里的局域网通讯系统，每台电脑既是客户端也是服务器，断外网也不影响使用。有问题随时找我。`, 1.4),
    M(uid(), dmId(meId, "u_zqh"), "u_zqh", "text", "新同事你好，技术部张启航。你的客户端已自动加入局域网 Mesh 网络，文件传输走内网直连，速度管够。", 0.8),
  ];
  return { groups, msgs };
}

/* ---------- 模拟引擎素材 ---------- */
export const REPLY_POOL = [
  "收到，我马上处理。",
  "好的，稍后给您详细回复。",
  "没问题，这个事情我来跟进。",
  "明白了，我这就去协调一下。",
  "可以的，细节我们当面再碰。",
  "收到！晚点把结果同步到群里。",
  "了解了，我查一下资料回复您。",
  "好嘞，辛苦啦！",
  "嗯嗯，按这个方案推进就行。",
  "收到，我这边没有异议。",
];
export const GROUP_POOL = [
  { t: "刚接到通知，今晚的节目编排有微调，串联单我重新发一版。" },
  { t: "外景组回来了，素材正在通过内网传，速度跑满了。" },
  { t: "提醒一下，明天上午台里例会，别迟到哈。" },
  { t: "谁有去年晚会的主视觉源文件？发我一份。" },
  { t: "3 号演播室的空调修好了，感谢综合办！[强]" },
  { t: "今天的收视率出来了，比上周涨了 0.4 个百分点！" },
  { t: "食堂新出的麻辣香锅不错，推荐。[咖啡]" },
  { t: "下周的选题申报截止周五 17:00，抓紧。" },
];
export const GROUP_POOL_REACT = ["收到！", "收到 +1", "好的收到", "没问题", "[OK]", "[强]", "了解"];

export const LOG_POOL = [
  ["info", "节点 192.168.1.{n} 心跳正常（延迟 {ms}ms）"],
  ["info", "Mesh 路由表更新，当前 {k} 个在线节点"],
  ["info", "消息已同步至 Cloudflare KV（TTL 3600s）"],
  ["info", "P2P DataChannel 文件分片传输 #{n} 完成"],
  ["info", "SQLite WAL 检查点完成，释放 {ms} 页"],
  ["warn", "外网链路抖动，已切换为内网优先策略"],
  ["info", "UDP 广播发现新节点：DESKTOP-{n}"],
  ["info", "KV 缓存过期清理：删除 {k} 条超时消息"],
  ["info", "WebRTC ICE 候选收集完成（host 直连）"],
];

/* ---------- 工具函数 ---------- */
export function fmtSize(n: number) {
  if (n < 1024) return n + " B";
  if (n < 1048576) return (n / 1024).toFixed(1) + " KB";
  if (n < 1073741824) return (n / 1048576).toFixed(1) + " MB";
  return (n / 1073741824).toFixed(2) + " GB";
}
export function fmtTime(t: number) {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
export function dayLabel(t: number) {
  const d = new Date(t), now = new Date();
  const day0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (t >= day0) return "今天";
  if (t >= day0 - 86400e3) return "昨天";
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}
export function timeLabel(t: number) {
  return `${dayLabel(t)} ${fmtTime(t)}`;
}
export function lastActiveLabel(t: number) {
  const diff = Date.now() - t;
  if (diff < 60e3) return "刚刚";
  if (diff < 3600e3) return Math.floor(diff / 60e3) + " 分钟前";
  if (diff < 86400e3) return Math.floor(diff / 3600e3) + " 小时前";
  return dayLabel(t);
}
export function hueBg(h: number) {
  return `linear-gradient(135deg, hsl(${h} 72% 58%), hsl(${(h + 42) % 360} 66% 46%))`;
}
export function fileKind(name: string, mime: string): "img" | "video" | "audio" | "doc" | "sheet" | "pdf" | "zip" | "other" {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  if (mime.startsWith("image/") || ["png", "jpg", "jpeg", "gif", "webp", "bmp"].includes(ext)) return "img";
  if (mime.startsWith("video/") || ["mp4", "mov", "avi", "mkv", "webm"].includes(ext)) return "video";
  if (mime.startsWith("audio/") || ["mp3", "wav", "flac", "m4a", "aac"].includes(ext)) return "audio";
  if (["doc", "docx", "txt", "md", "ppt", "pptx"].includes(ext)) return "doc";
  if (["xls", "xlsx", "csv"].includes(ext)) return "sheet";
  if (ext === "pdf" || mime.includes("pdf")) return "pdf";
  if (["zip", "rar", "7z", "tar", "gz"].includes(ext)) return "zip";
  return "other";
}
export const FILE_THRESHOLD_DEFAULT = 10; // MB，外网阈值
export const MAX_FILE_MB = 1024;

export function downloadText(filename: string, content: string) {
  const blob = new Blob(["\ufeff" + content], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

/* 伪二维码（由字符串哈希生成的确定性子块图案） */
export function qrCells(seedStr: string, n = 21): boolean[][] {
  let h = 2166136261;
  for (const c of seedStr) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
  const g: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) g[y][x] = rnd() > 0.52;
  const box = (ox: number, oy: number) => {
    for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
      const edge = x === 0 || y === 0 || x === 6 || y === 6;
      const core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
      g[oy + y][ox + x] = edge || core;
    }
    for (let i = -1; i < 8; i++) {
      const yy = oy + i, xx1 = ox - 1, xx2 = ox + 7;
      if (g[yy]) { if (g[yy][xx1] !== undefined && i >= -1 && i <= 7) g[yy][xx1] = false; if (g[yy][xx2] !== undefined) g[yy][xx2] = false; }
      const xxx = ox + i;
      if (g[oy - 1] && g[oy - 1][xxx] !== undefined) g[oy - 1][xxx] = false;
      if (g[oy + 7] && g[oy + 7][xxx] !== undefined) g[oy + 7][xxx] = false;
    }
  };
  box(0, 0); box(n - 7, 0); box(0, n - 7);
  return g;
}
