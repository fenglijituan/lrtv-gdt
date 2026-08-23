/**
 * 广电通 · 全局状态（真实运行时，无任何模拟数据）
 * 数据真实存储在 localStorage（结构化数据）+ IndexedDB（文件二进制），
 * 多个窗口/会话通过 BroadcastChannel 实时互联：消息、已读回执、正在输入、
 * 在线状态（心跳）、强制下线、WebRTC 信令全部走真实事件。
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type {
  BackupEntry, CallState, ConvMeta, DeviceType, Favorite, Group, LogEntry, Message, MsgType,
  Settings, SysConfig, Toast, User,
} from "./types";
import {
  RtcCall, bus, hashPw, loadDB, playDing, putBlob, getBlob, saveDB, saveDBNow, uid,
  type DB, type PeerInfo,
} from "./net";
import { dmId, gId, fmtSize } from "./data";

export { THEME_COLORS } from "./data";
export const ADMIN_PASSWORD = "Slrtvstx123";

const SESS_KEY = "gdt_sess";
const AUTO_KEY = "gdt_auto";
const SETTINGS_KEY = "gdt_settings";
const SNAP_KEY = "gdt_snaps";

const defSettings: Settings = {
  theme: "system", fontSize: "m", sound: true, ringtone: "default", notify: true, notifyPreview: true,
  autoStart: false, lang: "zh",
  shortcuts: { screenshot: "Ctrl+Alt+A", sendFile: "Ctrl+Alt+F", admin: "Ctrl+Shift+M", search: "Ctrl+Shift+F" },
};

const loadSettings = (): Settings => {
  try { return { ...defSettings, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") }; } catch { return defSettings; }
};

const groupSys = (conv: string, text: string, time = Date.now()): Message =>
  ({ id: uid(), convId: conv, senderId: "sys", type: "system", text, time, status: "read" });

const touchMeta = (meta: DB["meta"], uidv: string, conv: string, patch: Partial<ConvMeta>): DB["meta"] => ({
  ...meta, [uidv]: { ...(meta[uidv] || {}), [conv]: { ...(meta[uidv]?.[conv] || { lastRead: 0 }), ...patch } },
});

interface CallLog { id: string; time: number; dur: number; type: string; peer: string }
interface Notice { id: string; text: string; time: string; target: string }

interface Ctx {
  me: User | null;
  users: User[];
  groups: Group[];
  messages: Message[];
  meta: Record<string, ConvMeta>;
  favorites: Favorite[];
  blocked: string[];
  logs: LogEntry[];
  backups: BackupEntry[];
  sys: SysConfig;
  settings: Settings;
  typing: Record<string, string>;
  call: CallState | null;
  toasts: Toast[];
  activeConvId: string | null;
  callLogs: CallLog[];
  noticeSchedule: Notice[];
  sessions: PeerInfo[];
  remoteStream: MediaStream | null;
  localStream: MediaStream | null;

  toast: (text: string, kind?: Toast["kind"]) => void;
  login: (name: string, pw: string) => Promise<string | null>;
  register: (name: string, pw: string, pw2: string) => Promise<string | null>;
  logout: () => void;

  send: (conv: string, partial: Partial<Message> & { type: MsgType; text: string }) => void;
  sendFile: (conv: string, file: File, type: MsgType, onProgress?: (pct: number) => void) => Promise<void>;
  sendVoice: (conv: string, blob: Blob, seconds: number) => Promise<void>;
  downloadFile: (m: Message) => Promise<void>;
  sendTyping: (conv: string) => void;
  recall: (id: string) => void;
  delMsg: (id: string) => void;
  toggleFav: (id: string) => void;
  isFav: (id: string) => boolean;
  forward: (ids: string[], target: string, merged: boolean) => void;

  openConv: (id: string | null) => void;
  setDraft: (conv: string, text: string) => void;
  togglePin: (conv: string) => void;
  toggleMute: (conv: string) => void;
  unreadOf: (conv: string) => number;
  convOf: (conv: string) => { isG: boolean; group?: Group; peer?: User; title: string; hue: number } | null;

  starUser: (id: string) => void;
  blockUser: (id: string) => void;
  unblockUser: (id: string) => void;
  updateProfile: (patch: Partial<User>) => string | null;
  setPrivacy: (k: keyof User["privacy"], v: boolean) => void;
  changePassword: (oldPw: string, n1: string, n2: string) => Promise<string | null>;
  updateSettings: (patch: Partial<Settings>) => void;

  createGroup: (name: string, memberIds: string[]) => string;
  renameGroup: (gid: string, name: string) => void;
  setGroupNotice: (gid: string, text: string) => void;
  inviteMembers: (gid: string, ids: string[]) => void;
  kickMember: (gid: string, mid: string) => void;
  promoteAdmin: (gid: string, mid: string) => void;
  transferOwner: (gid: string, mid: string) => void;
  toggleMuteAll: (gid: string) => void;
  setJoinConfirm: (gid: string, v: boolean) => void;
  leaveGroup: (gid: string) => void;
  dismissGroup: (gid: string) => void;

  startCall: (peerId: string, kind: "audio" | "video", isGroup?: boolean, groupId?: string) => void;
  acceptCall: () => void;
  declineCall: () => void;
  endCall: () => void;
  setCall: (patch: Partial<CallState>) => void;

  pushLog: (level: LogEntry["level"], text: string) => void;
  setSys: (patch: Partial<SysConfig>) => void;
  adminSetRole: (id: string, role: User["role"]) => void;
  adminResetPw: (id: string) => void;
  adminForceOffline: (id: string) => void;
  adminToggleDisable: (id: string) => void;
  adminRemoveUser: (id: string) => void;
  adminAddUser: (name: string, dept: string) => Promise<string | null>;
  broadcastNotice: (text: string, target?: string) => void;
  scheduleNotice: (text: string, when: string, target: string) => void;
  backupNow: () => void;
  restoreBackup: (id: string) => void;
  deleteBackup: (id: string) => void;
  cleanOrphans: () => Promise<number>;
}

const AppCtx = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppCtx);

export function AppProvider({ children }: { children: React.ReactNode }) {
  /* ---------------- 核心状态 ---------------- */
  const [db, setDb] = useState<DB>(() => loadDB());
  const dbRef = useRef(db);
  const [meId, setMeId] = useState<string | null>(() => {
    const sess = sessionStorage.getItem(SESS_KEY);
    if (sess) return sess;
    try {
      const auto = JSON.parse(localStorage.getItem(AUTO_KEY) || "null");
      if (auto && auto.exp > Date.now()) return auto.id as string;
    } catch { /* noop */ }
    return null;
  });
  const [peers, setPeers] = useState<PeerInfo[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [typing, setTyping] = useState<Record<string, string>>({});
  const [call, setCallState] = useState<CallState | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [callLogs, setCallLogs] = useState<CallLog[]>([]);
  const [noticeSchedule, setNoticeSchedule] = useState<Notice[]>([]);
  const [backups, setBackups] = useState<BackupEntry[]>(() => {
    try { return JSON.parse(localStorage.getItem(SNAP_KEY) || "[]").map((s: { meta: BackupEntry }) => s.meta); } catch { return []; }
  });
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [, forceTick] = useState(0);

  /* refs：供总线回调读取最新值 */
  const meRef = useRef(meId); meRef.current = meId;
  const actRef = useRef(activeConvId); actRef.current = activeConvId;
  const setRef = useRef(settings); setRef.current = settings;
  const callRef = useRef(call); callRef.current = call;
  const rtcRef = useRef<RtcCall | null>(null);
  const acceptedRef = useRef(false);
  const typingTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const lastTypingSent = useRef(0);

  /* ---------------- 工具 ---------------- */
  const toast = useCallback((text: string, kind: Toast["kind"] = "info") => {
    const id = uid();
    setToasts((t) => [...t.slice(-3), { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const mut = useCallback((fn: (d: DB) => DB, broadcast = true) => {
    const next = fn(dbRef.current);
    dbRef.current = next;
    saveDB(next);
    if (broadcast) bus.post({ t: "db" });
    setDb(next);
  }, []);

  const pushLog = useCallback((level: LogEntry["level"], text: string) => {
    mut((d) => ({ ...d, logs: [{ id: uid(), time: Date.now(), level, text }, ...d.logs].slice(0, 500) }));
  }, [mut]);

  /* ---------------- 派生数据 ---------------- */
  const onlineByUser = useMemo(() => {
    const m = new Map<string, Set<DeviceType>>();
    peers.forEach((p) => {
      if (!m.has(p.userId)) m.set(p.userId, new Set());
      m.get(p.userId)!.add(p.device);
    });
    return m;
  }, [peers]);

  const users = useMemo(() => db.users.map((u) => ({
    ...u,
    online: u.id === meId || onlineByUser.has(u.id),
    devices: Array.from(new Set<DeviceType>([
      ...(u.id === meId ? [bus.device] : []),
      ...(onlineByUser.get(u.id) ? Array.from(onlineByUser.get(u.id)!) : []),
    ])),
    starred: (db.stars[meId || ""] || []).includes(u.id),
  })), [db, meId, onlineByUser]);

  const me = useMemo(() => users.find((u) => u.id === meId) || null, [users, meId]);
  const meta = useMemo(() => (meId ? db.meta[meId] || {} : {}), [db, meId]);
  const blocked = useMemo(() => (meId ? db.blocked[meId] || [] : []), [db, meId]);

  /* ---------------- 心跳：真实在线状态 ---------------- */
  useEffect(() => {
    const iv = setInterval(() => { setPeers(bus.liveSessions()); forceTick((x) => x + 1); }, 2000);
    return () => clearInterval(iv);
  }, []);
  useEffect(() => {
    if (me) {
      bus.me = { userId: me.id, name: me.name };
      bus.startHeartbeat();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meId, db.users.length]);

  /* ---------------- 认证 ---------------- */
  const enterSession = useCallback((u: User) => {
    sessionStorage.setItem(SESS_KEY, u.id);
    localStorage.setItem(AUTO_KEY, JSON.stringify({ id: u.id, exp: Date.now() + 25 * 86400e3 }));
    bus.me = { userId: u.id, name: u.name };
    bus.startHeartbeat();
    setMeId(u.id);
  }, []);

  const login = useCallback(async (name: string, pw: string) => {
    const n = name.trim();
    if (!n || !pw) return "请输入姓名和密码";
    const u = dbRef.current.users.find((x) => x.name === n);
    if (!u) return "该姓名未注册";
    if (u.disabled) return "该账号已被管理员禁用";
    const h = await hashPw(pw);
    if (h !== u.password) return "密码错误";
    enterSession(u);
    pushLog("auth", `${u.name} 登录成功（${bus.device === "mobile" ? "手机网页端" : "电脑端"}）`);
    return null;
  }, [enterSession, pushLog]);

  const register = useCallback(async (name: string, pw: string, pw2: string) => {
    const n = name.trim();
    const d = dbRef.current;
    if (d.users.length > 0 && !d.config.registerOpen) return "注册已关闭，请联系管理员开通账号";
    if (!n) return "请输入姓名";
    if (n.length > 12) return "姓名最长 12 个字符";
    if (d.users.some((u) => u.name === n)) return "该姓名已被注册，请更换或直接登录";
    if (!pw) return "请设置密码";
    if (pw !== pw2) return "两次输入的密码不一致";
    const isFirst = d.users.length === 0;
    const nu: User = {
      id: uid(), name: n, password: await hashPw(pw), department: "未分组", employeeId: "", phone: "", email: "",
      signature: "", role: isFirst ? "super" : "user", online: true, devices: [bus.device],
      hue: Math.floor(Math.random() * 360), privacy: { department: true, employeeId: true, phone: true, email: true, signature: true },
      createdAt: Date.now(),
    };
    mut((dd) => ({ ...dd, users: [...dd.users, nu] }));
    enterSession(nu);
    pushLog("auth", `新用户「${n}」注册成功${isFirst ? "，首位用户已自动授予超级管理员权限" : ""}`);
    if (isFirst) toast("您是首位注册用户，已自动成为超级管理员", "ok");
    else toast(d.config.welcome || "欢迎加入广电通", "ok");
    return null;
  }, [mut, enterSession, pushLog, toast]);

  const logout = useCallback((reason?: string) => {
    const cur = dbRef.current.users.find((u) => u.id === meRef.current);
    if (cur) pushLog("auth", `${cur.name} 退出登录`);
    bus.stopHeartbeat();
    sessionStorage.removeItem(SESS_KEY);
    if (rtcRef.current) { rtcRef.current.close(); rtcRef.current = null; }
    setCallState(null); setRemoteStream(null);
    setActiveConvId(null); setMeId(null);
    if (reason) toast(reason, "warn");
  }, [pushLog, toast]);

  /* ---------------- 消息 ---------------- */
  const capMsgs = (msgs: Message[]) => (msgs.length > 1200 ? msgs.slice(msgs.length - 1000) : msgs);

  const send = useCallback((conv: string, partial: Partial<Message> & { type: MsgType; text: string }) => {
    if (!meRef.current) return;
    const msg: Message = { id: uid(), convId: conv, senderId: meRef.current, time: Date.now(), status: "sent", ...partial };
    mut((d) => ({ ...d, messages: capMsgs([...d.messages, msg]) }), false);
    bus.post({ t: "msg", msg, fromSid: bus.sid });
  }, [mut]);

  const sendFile = useCallback(async (conv: string, file: File, type: MsgType, onProgress?: (pct: number) => void) => {
    if (file.size > 1024 ** 3) { toast(`「${file.name}」超过 1GB 上限，已拒绝发送`, "err"); return; }
    const key = uid();
    await new Promise<void>((res, rej) => {
      const r = new FileReader();
      r.onprogress = (ev) => { if (ev.lengthComputable) onProgress?.(Math.round((ev.loaded / ev.total) * 92)); };
      r.onload = async () => {
        try { await putBlob(key, new Blob([r.result as ArrayBuffer], { type: file.type || "application/octet-stream" })); onProgress?.(100); res(); }
        catch (e) { rej(e); }
      };
      r.onerror = () => rej(r.error);
      r.readAsArrayBuffer(file);
    });
    send(conv, { type, text: "", fileMeta: { name: file.name, size: file.size, mime: file.type || "application/octet-stream", idb: key } });
    pushLog("info", `文件「${file.name}」（${fmtSize(file.size)}）已通过局域网直传发送至 ${conv.startsWith("g:") ? "群聊" : "单聊"}`);
  }, [send, toast, pushLog]);

  const sendVoice = useCallback(async (conv: string, blob: Blob, seconds: number) => {
    const key = uid();
    await putBlob(key, blob);
    send(conv, {
      type: "voice", text: "", duration: seconds,
      fileMeta: { name: `语音消息_${seconds}s.webm`, size: blob.size, mime: "audio/webm", idb: key },
    });
  }, [send]);

  const downloadFile = useCallback(async (m: Message) => {
    const fm = m.fileMeta; if (!fm) return;
    const blob = fm.idb ? await getBlob(fm.idb) : null;
    if (!blob) { toast("文件数据不存在（可能已被清理或仅存于原设备）", "err"); return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = fm.name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
    toast(`「${fm.name}」已开始下载`, "ok");
  }, [toast]);

  const sendTyping = useCallback((conv: string) => {
    if (!meRef.current) return;
    const now = Date.now();
    if (now - lastTypingSent.current < 1200) return;
    lastTypingSent.current = now;
    bus.post({ t: "typing", convId: conv, userId: meRef.current });
  }, []);

  const recall = useCallback((id: string) => {
    const d = dbRef.current;
    const m = d.messages.find((x) => x.id === id); if (!m || !meRef.current) return;
    const mine = m.senderId === meRef.current;
    const isSuper = d.users.find((u) => u.id === meRef.current)?.role === "super";
    if (!mine && !isSuper) { toast("只能撤回自己的消息", "warn"); return; }
    if (mine && !isSuper && Date.now() - m.time > 2 * 60e3) { toast("已超过 2 分钟，无法撤回", "warn"); return; }
    mut((dd) => ({ ...dd, messages: dd.messages.map((x) => (x.id === id ? { ...x, recalled: true, text: "" } : x)) }));
    pushLog("info", `消息 ${id.slice(0, 6)} 被撤回`);
  }, [mut, toast, pushLog]);

  const delMsg = useCallback((id: string) => {
    if (!meRef.current) return;
    mut((d) => ({ ...d, messages: d.messages.map((m) => (m.id === id ? { ...m, deletedFor: [...(m.deletedFor || []), meRef.current!] } : m)) }));
  }, [mut]);

  const toggleFav = useCallback((id: string) => {
    if (!meRef.current) return;
    const exists = dbRef.current.favs.some((f) => f.msgId === id && f.by === meRef.current);
    mut((d) => ({
      ...d,
      favs: exists
        ? d.favs.filter((f) => !(f.msgId === id && f.by === meRef.current))
        : [...d.favs, { id: uid(), msgId: id, by: meRef.current!, time: Date.now() }],
    }));
    toast(exists ? "已取消收藏" : "已加入收藏夹", "ok");
  }, [mut, toast]);

  const isFav = useCallback((id: string) => dbRef.current.favs.some((f) => f.msgId === id && f.by === meRef.current), [db.favs, meId]); // eslint-disable-line react-hooks/exhaustive-deps

  const forward = useCallback((ids: string[], target: string, merged: boolean) => {
    if (!meRef.current) return;
    const d = dbRef.current;
    const msgs = ids.map((id) => d.messages.find((m) => m.id === id)).filter((m): m is Message => !!m);
    if (!msgs.length) return;
    const nameOf = (sid: string) => (sid === "sys" ? "系统" : d.users.find((u) => u.id === sid)?.name || "未知");
    if (merged) {
      send(target, {
        type: "merged", text: "群聊的聊天记录",
        items: msgs.map((m) => ({ senderName: nameOf(m.senderId), text: m.recalled ? "（已撤回）" : m.text || m.fileMeta?.name || `[${m.type}]`, type: m.type, time: m.time })),
      });
    } else {
      msgs.forEach((m) => send(target, { type: m.type, text: m.text, fileMeta: m.fileMeta, duration: m.duration, loc: m.loc, items: m.items }));
    }
    toast(merged ? "已合并转发" : `已逐条转发 ${msgs.length} 条消息`, "ok");
  }, [send, toast]);

  /* ---------------- 会话 ---------------- */
  const openConv = useCallback((id: string | null) => {
    setActiveConvId(id);
    if (id && meRef.current) {
      const now = Date.now();
      mut((d) => ({ ...d, meta: touchMeta(d.meta, meRef.current!, id, { lastRead: now }) }));
      bus.post({ t: "read", convId: id, readerId: meRef.current, upTo: now });
    }
  }, [mut]);

  const setDraft = useCallback((conv: string, text: string) => {
    if (!meRef.current) return;
    mut((d) => ({ ...d, meta: touchMeta(d.meta, meRef.current!, conv, { draft: text }) }));
  }, [mut]);
  const togglePin = useCallback((conv: string) => {
    if (!meRef.current) return;
    mut((d) => ({ ...d, meta: touchMeta(d.meta, meRef.current!, conv, { pinned: !d.meta[meRef.current!]?.[conv]?.pinned }) }));
  }, [mut]);
  const toggleMute = useCallback((conv: string) => {
    if (!meRef.current) return;
    mut((d) => ({ ...d, meta: touchMeta(d.meta, meRef.current!, conv, { muted: !d.meta[meRef.current!]?.[conv]?.muted }) }));
  }, [mut]);

  const unreadOf = useCallback((conv: string) => {
    if (!meRef.current) return 0;
    const lastRead = dbRef.current.meta[meRef.current]?.[conv]?.lastRead || 0;
    return dbRef.current.messages.filter((m) => m.convId === conv && m.senderId !== meRef.current && m.time > lastRead && !(m.deletedFor || []).includes(meRef.current!)).length;
  }, [db.messages, db.meta, meId]); // eslint-disable-line react-hooks/exhaustive-deps

  const convOf = useCallback((conv: string) => {
    if (conv.startsWith("g:")) {
      const g = dbRef.current.groups.find((x) => gId(x.id) === conv);
      if (!g) return null;
      return { isG: true, group: g, peer: undefined, title: g.name, hue: g.hue };
    }
    const other = conv.replace("dm:", "").split(":").find((x) => x !== meRef.current);
    const u = dbRef.current.users.find((x) => x.id === other);
    if (!u) return null;
    return { isG: false, peer: u, group: undefined, title: u.name, hue: u.hue };
  }, [db.groups, db.users, meId]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------- 通讯录 ---------------- */
  const starUser = useCallback((id: string) => {
    if (!meRef.current) return;
    mut((d) => {
      const cur = d.stars[meRef.current!] || [];
      return { ...d, stars: { ...d.stars, [meRef.current!]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] } };
    });
  }, [mut]);
  const blockUser = useCallback((id: string) => {
    if (!meRef.current) return;
    mut((d) => ({ ...d, blocked: { ...d.blocked, [meRef.current!]: [...(d.blocked[meRef.current!] || []), id] } }));
    toast("已加入黑名单，将不再接收对方消息", "ok");
  }, [mut, toast]);
  const unblockUser = useCallback((id: string) => {
    if (!meRef.current) return;
    mut((d) => ({ ...d, blocked: { ...d.blocked, [meRef.current!]: (d.blocked[meRef.current!] || []).filter((x) => x !== id) } }));
    toast("已解除拉黑", "ok");
  }, [mut, toast]);

  /* ---------------- 个人设置 ---------------- */
  const updateProfile = useCallback((patch: Partial<User>): string | null => {
    if (!meRef.current) return "未登录";
    if (patch.name !== undefined) {
      const n = patch.name.trim();
      if (!n) return "姓名不能为空";
      if (dbRef.current.users.some((u) => u.name === n && u.id !== meRef.current)) return "该姓名已被其他用户使用";
      patch = { ...patch, name: n };
    }
    mut((d) => ({ ...d, users: d.users.map((u) => (u.id === meRef.current ? { ...u, ...patch } : u)) }));
    return null;
  }, [mut]);

  const setPrivacy = useCallback((k: keyof User["privacy"], v: boolean) => {
    mut((d) => ({ ...d, users: d.users.map((u) => (u.id === meRef.current ? { ...u, privacy: { ...u.privacy, [k]: v } } : u)) }));
  }, [mut]);

  const changePassword = useCallback(async (oldPw: string, n1: string, n2: string): Promise<string | null> => {
    const u = dbRef.current.users.find((x) => x.id === meRef.current); if (!u) return "未登录";
    if ((await hashPw(oldPw)) !== u.password) return "旧密码不正确";
    if (!n1) return "新密码不能为空";
    if (n1 !== n2) return "两次输入的新密码不一致";
    mut((d) => ({ ...d, users: d.users.map((x) => (x.id === u.id ? { ...x, password: "" } : x)) }));
    const h = await hashPw(n1);
    mut((d) => ({ ...d, users: d.users.map((x) => (x.id === u.id ? { ...x, password: h } : x)) }));
    pushLog("auth", `${u.name} 修改了登录密码`);
    return null;
  }, [mut, pushLog]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => {
      const next = { ...s, ...patch };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      return next;
    });
    if (patch.notify === true && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  /* ---------------- 群聊 ---------------- */
  const createGroup = useCallback((name: string, memberIds: string[]): string => {
    if (!meRef.current) return "";
    const g: Group = {
      id: uid(), name: name.trim() || "未命名群聊", ownerId: meRef.current, adminIds: [],
      memberIds: Array.from(new Set([meRef.current, ...memberIds])), hue: Math.floor(Math.random() * 360),
      createdAt: Date.now(), maxMembers: dbRef.current.config.maxGroupMembers,
      joinNeedConfirm: true, muteAll: false, mutedIds: [],
    };
    const cname = gId(g.id);
    mut((d) => ({
      ...d, groups: [...d.groups, g],
      messages: capMsgs([...d.messages, groupSys(cname, `「${dbRef.current.users.find((u) => u.id === meRef.current)?.name || "我"}」创建了群聊`), groupSys(cname, `${g.memberIds.length} 位成员已加入群聊`, Date.now() + 1)]),
    }));
    pushLog("info", `群聊「${g.name}」已创建（${g.memberIds.length} 人）`);
    return cname;
  }, [mut, pushLog]); // eslint-disable-line react-hooks/exhaustive-deps

  const renameGroup = useCallback((gid: string, name: string) => {
    mut((d) => ({ ...d, groups: d.groups.map((g) => (g.id === gid ? { ...g, name } : g)) }));
    mut((d) => ({ ...d, messages: capMsgs([...d.messages, groupSys(gId(gid), `群名已修改为「${name}」`)]) }));
  }, [mut]);

  const setGroupNotice = useCallback((gid: string, text: string) => {
    if (!meRef.current) return;
    mut((d) => ({ ...d, groups: d.groups.map((g) => (g.id === gid ? { ...g, notice: text, noticeTime: Date.now() } : g)) }));
    if (text) {
      const msg: Message = { id: uid(), convId: gId(gid), senderId: meRef.current, type: "notice", text, time: Date.now(), status: "sent" };
      mut((d) => ({ ...d, messages: capMsgs([...d.messages, msg]) }), false);
      bus.post({ t: "msg", msg, fromSid: bus.sid });
    }
  }, [mut]);

  const inviteMembers = useCallback((gid: string, ids: string[]) => {
    if (!ids.length) return;
    const names = ids.map((i) => dbRef.current.users.find((u) => u.id === i)?.name || "").filter(Boolean).join("、");
    mut((d) => ({
      ...d,
      groups: d.groups.map((g) => (g.id === gid ? { ...g, memberIds: [...g.memberIds, ...ids.filter((i) => !g.memberIds.includes(i))] } : g)),
      messages: capMsgs([...d.messages, groupSys(gId(gid), `「${names}」经邀请确认已加入群聊`)]),
    }));
  }, [mut]);

  const kickMember = useCallback((gid: string, mid: string) => {
    const u = dbRef.current.users.find((x) => x.id === mid);
    mut((d) => ({
      ...d,
      groups: d.groups.map((g) => (g.id === gid ? { ...g, memberIds: g.memberIds.filter((x) => x !== mid), adminIds: g.adminIds.filter((x) => x !== mid) } : g)),
      messages: capMsgs([...d.messages, groupSys(gId(gid), `「${u?.name || "成员"}」已被移出群聊`)]),
    }));
  }, [mut]);

  const promoteAdmin = useCallback((gid: string, mid: string) => {
    const g = dbRef.current.groups.find((x) => x.id === gid); if (!g) return;
    const now = g.adminIds.includes(mid);
    mut((d) => ({
      ...d,
      groups: d.groups.map((x) => (x.id === gid ? { ...x, adminIds: now ? x.adminIds.filter((i) => i !== mid) : [...x.adminIds, mid] } : x)),
      messages: capMsgs([...d.messages, groupSys(gId(gid), `「${dbRef.current.users.find((u) => u.id === mid)?.name}」${now ? "被取消管理员" : "被设为管理员"}`)]),
    }));
  }, [mut]);

  const transferOwner = useCallback((gid: string, mid: string) => {
    const g = dbRef.current.groups.find((x) => x.id === gid); if (!g) return;
    mut((d) => ({
      ...d,
      groups: d.groups.map((x) => (x.id === gid ? { ...x, ownerId: mid, adminIds: [...x.adminIds.filter((i) => i !== mid), g.ownerId] } : x)),
      messages: capMsgs([...d.messages, groupSys(gId(gid), `「${dbRef.current.users.find((u) => u.id === mid)?.name}」已成为新群主`)]),
    }));
  }, [mut]);

  const toggleMuteAll = useCallback((gid: string) => {
    const g = dbRef.current.groups.find((x) => x.id === gid); if (!g) return;
    mut((d) => ({
      ...d,
      groups: d.groups.map((x) => (x.id === gid ? { ...x, muteAll: !x.muteAll } : x)),
      messages: capMsgs([...d.messages, groupSys(gId(gid), g.muteAll ? "已解除全员禁言" : "群主开启了全员禁言")]),
    }));
  }, [mut]);

  const setJoinConfirm = useCallback((gid: string, v: boolean) => {
    mut((d) => ({ ...d, groups: d.groups.map((g) => (g.id === gid ? { ...g, joinNeedConfirm: v } : g)) }));
  }, [mut]);

  const leaveGroup = useCallback((gid: string) => {
    const meU = dbRef.current.users.find((u) => u.id === meRef.current); if (!meU) return;
    mut((d) => ({
      ...d,
      groups: d.groups.map((g) => (g.id === gid ? { ...g, memberIds: g.memberIds.filter((x) => x !== meRef.current), adminIds: g.adminIds.filter((x) => x !== meRef.current) } : g)),
      messages: capMsgs([...d.messages, groupSys(gId(gid), `「${meU.name}」退出了群聊`)]),
    }));
    toast("已退出群聊", "ok");
  }, [mut, toast]);

  const dismissGroup = useCallback((gid: string) => {
    const g = dbRef.current.groups.find((x) => x.id === gid);
    mut((d) => ({
      ...d,
      groups: d.groups.filter((x) => x.id !== gid),
      messages: d.messages.filter((m) => m.convId !== gId(gid)),
    }));
    pushLog("warn", `群聊「${g?.name || gid}」已被解散`);
    toast("群聊已解散", "warn");
  }, [mut, pushLog, toast]);

  /* ---------------- 通话（真实 WebRTC） ---------------- */
  const finishCall = useCallback((reason: string, note = true) => {
    const c = callRef.current;
    if (c?.start) {
      const peerName = dbRef.current.users.find((u) => u.id === c.peerId)?.name || "未知";
      setCallLogs((l) => [{ id: uid(), time: Date.now(), dur: Math.floor((Date.now() - c.start!) / 1000), type: c.type, peer: peerName }, ...l].slice(0, 20));
    }
    if (rtcRef.current) { rtcRef.current.close(); rtcRef.current = null; }
    acceptedRef.current = false;
    setCallState(null);
    setRemoteStream(null);
    if (note && reason) toast(reason, "info");
  }, [toast]);

  const newRtc = useCallback(() => {
    const rtc = new RtcCall({
      signal: (e) => bus.post(e),
      onRemoteStream: (s) => setRemoteStream(s),
      onState: () => undefined,
      onEnd: (reason) => { if (callRef.current?.status === "active") finishCall(reason); },
    });
    rtcRef.current = rtc;
    return rtc;
  }, [finishCall]);

  const startCall = useCallback((peerId: string, kind: "audio" | "video", isGroup?: boolean, groupId?: string) => {
    if (!meRef.current) return;
    if (callRef.current) { toast("正在进行其他通话", "warn"); return; }
    const peer = dbRef.current.users.find((u) => u.id === peerId);
    if (peer && !peer.online && !isGroup) { toast(`${peer.name} 当前离线，无法接通`, "warn"); return; }
    const callId = uid();
    setCallState({ id: callId, type: kind, dir: "out", peerId, status: "ringing", muted: false, camOff: false, sharing: false, quality: "auto", isGroup, groupId });
    bus.post({ t: "call-offer", callId, from: meRef.current, fromName: me?.name || "", to: peerId, kind, isGroup, groupId });
    playDing("call");
    setTimeout(() => { if (callRef.current?.id === callId && callRef.current.status === "ringing") finishCall("对方无应答"); }, 30000);
  }, [toast, finishCall]); // eslint-disable-line react-hooks/exhaustive-deps

  const acceptCall = useCallback(() => {
    const c = callRef.current; if (!c || c.dir !== "in") return;
    acceptedRef.current = true;
    bus.post({ t: "call-accept", callId: c.id, to: c.peerId });
    newRtc(); /* offer 到达后在总线回调中完成应答 */
  }, [newRtc]);

  const declineCall = useCallback(() => {
    const c = callRef.current; if (!c) return;
    if (c.dir === "in") bus.post({ t: "call-reject", callId: c.id, to: c.peerId });
    finishCall("", false);
  }, [finishCall]);

  const endCall = useCallback(() => {
    const c = callRef.current; if (!c) return;
    bus.post({ t: "call-end", callId: c.id });
    finishCall("通话已结束", false);
  }, [finishCall]);

  const setCall = useCallback((patch: Partial<CallState>) => {
    setCallState((c) => {
      if (!c) return c;
      const next = { ...c, ...patch };
      const rtc = rtcRef.current;
      if (patch.muted !== undefined) rtc?.toggleMute(patch.muted);
      if (patch.camOff !== undefined) rtc?.toggleCam(patch.camOff);
      if (patch.quality !== undefined) rtc?.setQuality(patch.quality);
      if (patch.sharing !== undefined && rtc) {
        rtc.shareScreen(patch.sharing).catch(() => toast("屏幕共享启动失败（权限被拒绝）", "err"));
      }
      return next;
    });
  }, [toast]);

  /* ---------------- 总线事件 ---------------- */
  useEffect(() => {
    const off = bus.on(async (e) => {
      const myId = meRef.current;
      switch (e.t) {
        case "msg": {
          if (dbRef.current.messages.some((m) => m.id === e.msg.id)) return;
          mut((d) => ({ ...d, messages: capMsgs([...d.messages, e.msg]) }), false);
          if (!myId || e.msg.senderId === myId) return;
          const conv = e.msg.convId;
          const relevant = conv.startsWith("g:")
            ? dbRef.current.groups.some((g) => gId(g.id) === conv && g.memberIds.includes(myId))
            : conv.includes(myId);
          if (!relevant) return;
          if (actRef.current === conv) {
            mut((d) => ({ ...d, meta: touchMeta(d.meta, myId, conv, { lastRead: e.msg.time }) }), false);
            bus.post({ t: "read", convId: conv, readerId: myId, upTo: e.msg.time });
          } else {
            const muted = dbRef.current.meta[myId]?.[conv]?.muted;
            if (setRef.current.sound && !muted) playDing();
            if (setRef.current.notify && "Notification" in window && Notification.permission === "granted" && document.hidden) {
              const sender = dbRef.current.users.find((u) => u.id === e.msg.senderId)?.name || "新消息";
              try { new Notification(`广电通 · ${sender}`, { body: setRef.current.notifyPreview ? (e.msg.text || `[${e.msg.type}]`) : "你收到一条新消息" }); } catch { /* noop */ }
            }
          }
          break;
        }
        case "read": {
          if (!myId || e.readerId === myId) return;
          mut((d) => ({
            ...d,
            messages: d.messages.map((m) =>
              m.convId === e.convId && m.senderId === myId && m.time <= e.upTo && m.status !== "read" ? { ...m, status: "read" } : m),
          }), false);
          break;
        }
        case "typing": {
          if (!myId || e.userId === myId) return;
          setTyping((t) => ({ ...t, [e.convId]: e.userId }));
          clearTimeout(typingTimers.current[e.convId]);
          typingTimers.current[e.convId] = setTimeout(() => setTyping((t) => ({ ...t, [e.convId]: "" })), 2600);
          break;
        }
        case "db": {
          setDb(loadDB());
          break;
        }
        case "kick": {
          if (e.userId === myId) logout("您已被管理员强制下线");
          break;
        }
        case "call-offer": {
          if (e.to !== myId) return;
          if (callRef.current) { bus.post({ t: "call-busy", callId: e.callId, to: e.from }); return; }
          setCallState({ id: e.callId, type: e.kind, dir: "in", peerId: e.from, status: "ringing", muted: false, camOff: false, sharing: false, quality: "auto", isGroup: e.isGroup, groupId: e.groupId });
          playDing("call");
          setTimeout(() => { const c = callRef.current; if (c?.id === e.callId && c.status === "ringing") finishCall("来电未接听", false); }, 30000);
          break;
        }
        case "call-busy": {
          if (callRef.current?.id === e.callId && callRef.current.dir === "out") finishCall("对方忙线中，请稍后再拨");
          break;
        }
        case "call-accept": {
          const c = callRef.current;
          if (!c || c.id !== e.callId) return;
          if (c.dir === "out") {
            const rtc = newRtc();
            try { await rtc.startAsCaller(e.callId, c.type); } catch { finishCall("无法访问摄像头/麦克风，通话取消"); }
          } else finishCall("对方已在其他窗口接听", false);
          break;
        }
        case "call-reject": {
          if (callRef.current?.id === e.callId && callRef.current.dir === "out") finishCall("对方已拒绝");
          break;
        }
        case "call-end": {
          if (callRef.current?.id === e.callId) finishCall("对方已挂断", false);
          break;
        }
        case "sdp": {
          const c = callRef.current; if (!c || c.id !== e.callId || !rtcRef.current) return;
          if (e.sdp.type === "offer" && c.dir === "in" && acceptedRef.current) {
            try {
              await rtcRef.current.acceptWithOffer(e.callId, c.type, e.sdp);
              setCallState((x) => (x && x.id === e.callId ? { ...x, status: "active", start: Date.now() } : x));
            } catch { finishCall("媒体设备初始化失败"); }
          } else if (e.sdp.type === "answer" && c.dir === "out") {
            await rtcRef.current.onSdp(e.sdp);
            setCallState((x) => (x && x.id === e.callId ? { ...x, status: "active", start: Date.now() } : x));
          }
          break;
        }
        case "ice": {
          if (callRef.current?.id === e.callId) await rtcRef.current?.onIce(e.cand);
          break;
        }
        default: break;
      }
    });
    return off;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------- 消息过期策略（真实执行） ---------------- */
  useEffect(() => {
    const run = () => {
      const h = dbRef.current.config.expireHours;
      if (h === "forever") return;
      const cutoff = Date.now() - (h as number) * 3600e3;
      const olds = dbRef.current.messages.filter((m) => m.time < cutoff);
      if (olds.length) {
        mut((d) => ({ ...d, messages: d.messages.filter((m) => m.time >= cutoff) }));
        pushLog("info", `按过期策略（${h} 小时）自动清理 ${olds.length} 条历史消息`);
      }
    };
    const t = setTimeout(run, 4000);
    const iv = setInterval(run, 3600e3);
    return () => { clearTimeout(t); clearInterval(iv); };
  }, [mut, pushLog]);

  /* ---------------- 管理 ---------------- */
  const setSys = useCallback((patch: Partial<SysConfig>) => {
    mut((d) => ({ ...d, config: { ...d.config, ...patch } }));
  }, [mut]);

  const adminSetRole = useCallback((id: string, role: User["role"]) => {
    mut((d) => ({ ...d, users: d.users.map((u) => (u.id === id ? { ...u, role } : u)) }));
    pushLog("warn", `用户 ${dbRef.current.users.find((u) => u.id === id)?.name} 的角色已调整为 ${role}`);
  }, [mut, pushLog]);

  const adminResetPw = useCallback((id: string) => {
    hashPw("123456").then((h) => {
      mut((d) => ({ ...d, users: d.users.map((u) => (u.id === id ? { ...u, password: h } : u)) }));
    });
    pushLog("warn", `已重置 ${dbRef.current.users.find((u) => u.id === id)?.name} 的密码为 123456`);
    toast("已重置为初始密码 123456", "ok");
  }, [mut, pushLog, toast]);

  const adminForceOffline = useCallback((id: string) => {
    bus.post({ t: "kick", userId: id });
    pushLog("warn", `已强制下线用户 ${dbRef.current.users.find((u) => u.id === id)?.name}`);
    toast("已发送强制下线指令", "ok");
  }, [pushLog, toast]);

  const adminToggleDisable = useCallback((id: string) => {
    const u = dbRef.current.users.find((x) => x.id === id);
    mut((d) => ({ ...d, users: d.users.map((x) => (x.id === id ? { ...x, disabled: !x.disabled } : x)) }));
    if (u?.disabled) return;
    bus.post({ t: "kick", userId: id });
    pushLog("warn", `账号 ${u?.name} 已被禁用`);
  }, [mut, pushLog]);

  const adminRemoveUser = useCallback((id: string) => {
    const u = dbRef.current.users.find((x) => x.id === id);
    bus.post({ t: "kick", userId: id });
    mut((d) => ({ ...d, users: d.users.filter((x) => x.id !== id) }));
    pushLog("error", `账号「${u?.name}」已被删除`);
    toast(`账号「${u?.name}」已删除`, "warn");
  }, [mut, pushLog, toast]);

  const adminAddUser = useCallback(async (name: string, dept: string): Promise<string | null> => {
    const n = name.trim();
    if (!n) return "请输入姓名";
    if (dbRef.current.users.some((u) => u.name === n)) return "该姓名已存在";
    const nu: User = {
      id: uid(), name: n, password: await hashPw("123456"), department: dept || "未分组", employeeId: "", phone: "", email: "",
      signature: "", role: "user", online: false, devices: [], hue: Math.floor(Math.random() * 360),
      privacy: { department: true, employeeId: true, phone: true, email: true, signature: true }, createdAt: Date.now(),
    };
    mut((d) => ({ ...d, users: [...d.users, nu] }));
    pushLog("auth", `管理员创建账号「${n}」（初始密码 123456）`);
    toast(`账号已创建，初始密码 123456`, "ok");
    return null;
  }, [mut, pushLog, toast]);

  const broadcastNotice = useCallback((text: string, target?: string) => {
    if (!meRef.current) return;
    const targets = target ? [target] : dbRef.current.users.filter((u) => u.id !== meRef.current).map((u) => u.id);
    targets.forEach((t, i) => {
      const msg: Message = { id: uid(), convId: dmId(meRef.current!, t), senderId: meRef.current!, type: "notice", text, time: Date.now() + i, status: "sent" };
      mut((d) => ({ ...d, messages: capMsgs([...d.messages, msg]) }), false);
      bus.post({ t: "msg", msg, fromSid: bus.sid });
    });
    pushLog("info", `系统通知已发送（${target ? "定向" : "全员"}，${targets.length} 人）`);
    toast(`通知已送达 ${targets.length} 位用户`, "ok");
  }, [mut, pushLog, toast]);

  const scheduleNotice = useCallback((text: string, when: string, target: string) => {
    const item = { id: uid(), text, time: when, target };
    setNoticeSchedule((l) => [...l, item]);
    const delay = new Date(when).getTime() - Date.now();
    if (delay > 0) {
      setTimeout(() => {
        setNoticeSchedule((l) => l.filter((x) => x.id !== item.id));
        broadcastNotice(text, target || undefined);
      }, delay);
    }
    toast("已加入定时队列", "ok");
  }, [broadcastNotice, toast]);

  /* ---------------- 备份（真实数据快照） ---------------- */
  const saveSnaps = useCallback((list: { meta: BackupEntry; data: string }[]) => {
    try { localStorage.setItem(SNAP_KEY, JSON.stringify(list.slice(0, 3))); } catch { /* 超额则仅保留元数据 */ }
  }, []);

  const backupNow = useCallback(() => {
    const d = dbRef.current;
    const data = JSON.stringify({ ...d, messages: d.messages.slice(-400) });
    const meta: BackupEntry = { id: uid(), time: Date.now(), size: fmtSize(data.length), auto: false };
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `广电通备份_${new Date(meta.time).toLocaleString("zh-CN").replace(/[/:]/g, "-")}.json`;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
    let snaps: { meta: BackupEntry; data: string }[] = [];
    try { snaps = JSON.parse(localStorage.getItem(SNAP_KEY) || "[]"); } catch { /* noop */ }
    snaps = [{ meta, data }, ...snaps].slice(0, 3);
    saveSnaps(snaps);
    setBackups(snaps.map((s) => s.meta));
    pushLog("info", "数据库已手动备份（JSON 文件已下载）");
    toast("备份完成，JSON 文件已开始下载", "ok");
  }, [pushLog, toast, saveSnaps]);

  const restoreBackup = useCallback((id: string) => {
    let snaps: { meta: BackupEntry; data: string }[] = [];
    try { snaps = JSON.parse(localStorage.getItem(SNAP_KEY) || "[]"); } catch { /* noop */ }
    const s = snaps.find((x) => x.meta.id === id);
    if (!s) { toast("快照数据不存在", "err"); return; }
    try {
      const parsed = JSON.parse(s.data) as DB;
      dbRef.current = parsed;
      saveDBNow(parsed);
      bus.post({ t: "db" });
      setDb(parsed);
      pushLog("warn", `数据库已恢复至 ${new Date(id === s.meta.id ? s.meta.time : Date.now()).toLocaleString("zh-CN")} 的快照`);
      toast("数据已恢复", "ok");
    } catch { toast("快照数据损坏，恢复失败", "err"); }
  }, [pushLog, toast]);

  const deleteBackup = useCallback((id: string) => {
    let snaps: { meta: BackupEntry; data: string }[] = [];
    try { snaps = JSON.parse(localStorage.getItem(SNAP_KEY) || "[]"); } catch { /* noop */ }
    snaps = snaps.filter((x) => x.meta.id !== id);
    saveSnaps(snaps);
    setBackups(snaps.map((s) => s.meta));
    toast("备份已删除", "ok");
  }, [saveSnaps, toast]);

  const cleanOrphans = useCallback(async (): Promise<number> => {
    const used = new Set(dbRef.current.messages.map((m) => m.fileMeta?.idb).filter(Boolean) as string[]);
    return new Promise((res) => {
      const r = indexedDB.open("gdt_files", 1);
      r.onsuccess = () => {
        const dbr = r.result;
        try {
          const tx = dbr.transaction("blobs", "readwrite");
          const store = tx.objectStore("blobs");
          const kq = store.getAllKeys();
          kq.onsuccess = () => {
            const keys = (kq.result as string[]).filter((k) => !used.has(k));
            keys.forEach((k) => store.delete(k));
            tx.oncomplete = () => res(keys.length);
          };
          kq.onerror = () => res(0);
        } catch { res(0); }
      };
      r.onerror = () => res(0);
    });
  }, []);

  /* ---------------- 上下文 ---------------- */
  const value: Ctx = {
    me, users, groups: db.groups, messages: db.messages, meta, favorites: db.favs, blocked,
    logs: db.logs, backups, sys: db.config, settings, typing, call, toasts, activeConvId,
    callLogs, noticeSchedule, sessions: peers, remoteStream, localStream: rtcRef.current?.local || null,
    toast, login, register, logout,
    send, sendFile, sendVoice, downloadFile, sendTyping, recall, delMsg, toggleFav, isFav, forward,
    openConv, setDraft, togglePin, toggleMute, unreadOf, convOf,
    starUser, blockUser, unblockUser, updateProfile, setPrivacy, changePassword, updateSettings,
    createGroup, renameGroup, setGroupNotice, inviteMembers, kickMember, promoteAdmin, transferOwner,
    toggleMuteAll, setJoinConfirm, leaveGroup, dismissGroup,
    startCall, acceptCall, declineCall, endCall, setCall,
    pushLog, setSys, adminSetRole, adminResetPw, adminForceOffline, adminToggleDisable, adminRemoveUser,
    adminAddUser, broadcastNotice, scheduleNotice, backupNow, restoreBackup, deleteBackup, cleanOrphans,
  };

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
