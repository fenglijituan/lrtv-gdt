import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from "react";
import type {
  BackupEntry, CallState, ConvMeta, Favorite, Group, LogEntry, Message, Settings,
  SysConfig, Toast, User,
} from "./types";
import {
  GROUP_POOL, GROUP_POOL_REACT, IMG, LOG_POOL, REPLY_POOL, SEED_GROUPS, SEED_USERS,
  bootstrapForNewUser, dmId, gId, seedMessages, uid,
} from "./data";

export const ADMIN_PASSWORD = "Slrtvstx123";

const LS = {
  accounts: "gdt_accounts_v1",
  token: "gdt_token_v1",
  settings: "gdt_settings_v1",
  sys: "gdt_sys_v1",
  backups: "gdt_backups_v1",
  autofill: "gdt_autofill_v1",
};

const DEFAULT_SETTINGS: Settings = {
  theme: "light", fontSize: "m", sound: true, ringtone: "默认提示音", notify: true,
  notifyPreview: true, autoStart: true, lang: "zh",
  shortcuts: { screenshot: "Ctrl + Shift + A", sendFile: "Ctrl + Shift + F", admin: "Ctrl + Shift + M", search: "Ctrl + F" },
};
const DEFAULT_SYS: SysConfig = {
  expireHours: 12, fileThresholdMB: 10, registerOpen: true, maxGroupMembers: 200,
  themeColor: "bluepurple", welcome: "欢迎使用广电通，局域网沟通从未如此简单。", adminAutofill: true,
};

export const THEME_COLORS: Record<string, { a: string; b: string; label: string }> = {
  bluepurple: { a: "#667eea", b: "#764ba2", label: "蓝紫" },
  ocean: { a: "#2f80ed", b: "#00b4d8", label: "海蓝" },
  sunset: { a: "#f56565", b: "#dd6b20", label: "霞红" },
  pine: { a: "#10b981", b: "#0d9488", label: "松绿" },
  ink: { a: "#475569", b: "#1e293b", label: "墨灰" },
};

interface AppState {
  users: User[];
  groups: Group[];
  messages: Message[];
  meta: Record<string, ConvMeta>;
  favorites: Favorite[];
  blocked: string[];
  settings: Settings;
  sys: SysConfig;
  meId: string | null;
  activeConvId: string | null;
  typing: Record<string, boolean>;
  toasts: Toast[];
  logs: LogEntry[];
  call: CallState | null;
  callLogs: { id: string; time: number; peer: string; type: string; dur: number; dir: string }[];
  backups: BackupEntry[];
  noticeSchedule: { id: string; text: string; time: string; target: string }[];
}

function loadJSON<T>(k: string, fallback: T): T {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}

function initialState(): AppState {
  const accounts = loadJSON<User[]>(LS.accounts, []);
  const settings = { ...DEFAULT_SETTINGS, ...loadJSON<Partial<Settings>>(LS.settings, {}) };
  const sys = { ...DEFAULT_SYS, ...loadJSON<Partial<SysConfig>>(LS.sys, {}) };
  const token = loadJSON<{ id: string; t: number } | null>(LS.token, null);
  let meId: string | null = null;
  if (token && Date.now() - token.t < 25 * 86400e3) {
    if (accounts.some((a) => a.id === token.id)) meId = token.id;
    else localStorage.removeItem(LS.token);
  }
  return {
    users: [...SEED_USERS.map((u) => ({ ...u })), ...accounts],
    groups: SEED_GROUPS.map((g) => ({ ...g, memberIds: meId ? [...g.memberIds, meId] : [...g.memberIds] })),
    messages: seedMessages(),
    meta: {}, favorites: [], blocked: [], settings, sys, meId,
    activeConvId: null, typing: {}, toasts: [], logs: [], call: null, callLogs: [],
    backups: loadJSON<BackupEntry[]>(LS.backups, []),
    noticeSchedule: [],
  };
}

export interface Ctx extends AppState {
  me: User | null;
  toast: (text: string, kind?: Toast["kind"]) => void;
  register: (name: string, pw: string, pw2: string) => string | null;
  login: (name: string, pw: string) => string | null;
  logout: () => void;
  openConv: (id: string | null) => void;
  setDraft: (conv: string, text: string) => void;
  togglePin: (conv: string) => void;
  toggleMute: (conv: string) => void;
  send: (conv: string, partial: Partial<Message> & { type: Message["type"]; text: string }) => void;
  recall: (msgId: string) => void;
  delMsg: (msgId: string) => void;
  forward: (msgIds: string[], target: string, merged: boolean) => void;
  toggleFav: (msgId: string) => void;
  blockUser: (id: string) => void;
  unblockUser: (id: string) => void;
  starUser: (id: string) => void;
  updateProfile: (p: Partial<User>) => string | null;
  setPrivacy: (field: keyof User["privacy"], v: boolean) => void;
  changePassword: (old: string, n1: string, n2: string) => string | null;
  createGroup: (name: string, memberIds: string[]) => string;
  setGroupNotice: (gid: string, text: string) => void;
  renameGroup: (gid: string, name: string) => void;
  kickMember: (gid: string, uid2: string) => void;
  promoteAdmin: (gid: string, uid2: string) => void;
  transferOwner: (gid: string, uid2: string) => void;
  toggleMuteAll: (gid: string) => void;
  leaveGroup: (gid: string) => void;
  dismissGroup: (gid: string) => void;
  inviteMembers: (gid: string, ids: string[]) => void;
  updateSettings: (p: Partial<Settings>) => void;
  /* admin */
  adminToggleDisable: (uid2: string) => void;
  adminResetPw: (uid2: string) => void;
  adminSetRole: (uid2: string, role: User["role"]) => void;
  adminForceOffline: (uid2: string) => void;
  adminRemoveUser: (uid2: string) => void;
  adminAddUser: (name: string, dept: string) => string | null;
  broadcastNotice: (text: string, target: string) => void;
  scheduleNotice: (text: string, time: string, target: string) => void;
  setSys: (p: Partial<SysConfig>) => void;
  backupNow: () => void;
  restoreBackup: (id: string) => void;
  pushLog: (level: LogEntry["level"], text: string) => void;
  /* call */
  startCall: (peerId: string, type: "audio" | "video", isGroup?: boolean, groupId?: string) => void;
  acceptCall: () => void;
  declineCall: () => void;
  endCall: () => void;
  setCall: (p: Partial<CallState>) => void;
  unreadOf: (convId: string) => number;
  convOf: (convId: string) => { title: string; sub?: string; hue: number; avatarUrl?: string; isGroup: boolean; group?: Group; peer?: User } | null;
}

const C = createContext<Ctx | null>(null);
export const useApp = () => {
  const v = useContext(C);
  if (!v) throw new Error("no ctx");
  return v;
};

function beep() {
  try {
    const AC = (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext });
    const Ctx2 = AC.AudioContext || AC.webkitAudioContext;
    if (!Ctx2) return;
    const ac = new Ctx2();
    const o = ac.createOscillator(); const g = ac.createGain();
    o.type = "sine"; o.frequency.value = 880; g.gain.value = 0.05;
    o.connect(g); g.connect(ac.destination); o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.18);
    o.stop(ac.currentTime + 0.2);
  } catch { /* noop */ }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<AppState>(initialState);
  const ref = useRef(s);
  useEffect(() => { ref.current = s; });
  const timers = useRef<number[]>([]);
  const later = useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    timers.current.push(t);
  }, []);

  const mut = useCallback((fn: (prev: AppState) => Partial<AppState>) => {
    setS((prev) => ({ ...prev, ...fn(prev) }));
  }, []);

  const toast = useCallback((text: string, kind: Toast["kind"] = "ok") => {
    const id = uid();
    mut(() => ({ toasts: [...ref.current.toasts, { id, text, kind }] }));
    later(() => mut((p) => ({ toasts: p.toasts.filter((t) => t.id !== id) })), 3200);
  }, [mut, later]);

  const pushLog = useCallback((level: LogEntry["level"], text: string) => {
    mut((p) => ({ logs: [{ id: uid(), time: Date.now(), level, text }, ...p.logs].slice(0, 150) }));
  }, [mut]);

  const notifyIncoming = useCallback((title: string, body: string, convId: string) => {
    const st = ref.current;
    const meta = st.meta[convId];
    if (st.settings.sound) beep();
    if (meta?.muted) return;
    if (st.settings.notify && st.settings.notifyPreview && "Notification" in window && Notification.permission === "granted") {
      try { new Notification(title, { body }); } catch { /* noop */ }
    }
  }, []);

  /* ---------- 认证 ---------- */
  const persistAccounts = (users: User[]) => {
    localStorage.setItem(LS.accounts, JSON.stringify(users.filter((u) => !u.isSeed)));
  };

  const doLogin = useCallback((user: User) => {
    localStorage.setItem(LS.token, JSON.stringify({ id: user.id, t: Date.now() }));
    const boot = user.isSeed ? null : null;
    mut((p) => ({
      meId: user.id,
      groups: p.groups.map((g) => (g.memberIds.includes(user.id) || boot ? g : g)),
      users: p.users.map((u) => (u.id === user.id ? { ...u, online: true, devices: Array.from(new Set([...u.devices, "pc" as const])) } : u)),
    }));
    pushLog("auth", `用户「${user.name}」登录成功，本机节点已加入 Mesh 网络`);
  }, [mut, pushLog]);

  const register = useCallback((name: string, pw: string, pw2: string): string | null => {
    const st = ref.current;
    if (!st.sys.registerOpen) return "系统已关闭注册，请联系管理员开通账号";
    if (!name.trim()) return "请输入姓名";
    if (name.trim().length > 12) return "姓名过长（最多 12 字）";
    if (st.users.some((u) => u.name === name.trim())) return "该姓名已被注册，请更换或直接登录";
    if (!pw) return "请输入密码";
    if (pw !== pw2) return "两次输入的密码不一致";
    const isFirst = !st.users.some((u) => !u.isSeed);
    const nu: User = {
      id: "me_" + uid(), name: name.trim(), password: pw, department: "未设置", employeeId: "",
      phone: "", email: "", signature: "", role: isFirst ? "super" : "user", online: true,
      devices: ["pc"], hue: Math.floor(Math.random() * 360),
      privacy: { department: true, employeeId: false, phone: true, email: true, signature: true },
      createdAt: Date.now(),
    };
    const boot = bootstrapForNewUser(nu.id, nu.name);
    mut((p) => ({
      users: [...p.users, nu],
      groups: boot.groups,
      messages: [...p.messages, ...boot.msgs],
    }));
    persistAccounts([...st.users.filter((u) => !u.isSeed), nu]);
    doLogin(nu);
    toast(isFirst ? "注册成功！您是首位注册用户，已获得超级管理员权限" : "注册成功，欢迎加入广电通", "ok");
    pushLog("auth", `新账号「${nu.name}」注册成功，角色：${isFirst ? "超级管理员" : "普通用户"}`);
    return null;
  }, [doLogin, mut, pushLog, toast]);

  const login = useCallback((name: string, pw: string): string | null => {
    const st = ref.current;
    const u = st.users.find((x) => x.name === name.trim());
    if (!u) return "用户不存在，请先注册";
    if (u.disabled) return "该账号已被管理员禁用";
    if (u.password !== pw) return "密码错误，请重试";
    doLogin(u);
    toast(`欢迎回来，${u.name}`, "ok");
    return null;
  }, [doLogin, toast]);

  const logout = useCallback(() => {
    const st = ref.current;
    localStorage.removeItem(LS.token);
    pushLog("auth", `用户「${st.users.find((u) => u.id === st.meId)?.name || "-"}」退出登录，节点离开网络`);
    mut((p) => ({
      meId: null, activeConvId: null, call: null,
      users: p.users.map((u) => (u.id === p.meId ? { ...u, online: false, devices: [] } : u)),
    }));
  }, [mut, pushLog]);

  /* ---------- 会话 ---------- */
  const touchMeta = (meta: Record<string, ConvMeta>, conv: string, patch: Partial<ConvMeta> = {}) => ({
    ...meta,
    [conv]: { ...(meta[conv] ?? { lastRead: 0 }), ...patch },
  });

  const openConv = useCallback((id: string | null) => {
    mut((p) => ({
      activeConvId: id,
      meta: id ? touchMeta(p.meta, id, { lastRead: Date.now() }) : p.meta,
    }));
  }, [mut]);

  const setDraft = useCallback((conv: string, text: string) => {
    mut((p) => ({ meta: touchMeta(p.meta, conv, { draft: text }) }));
  }, [mut]);
  const togglePin = useCallback((conv: string) => {
    mut((p) => ({ meta: touchMeta(p.meta, conv, { pinned: !(p.meta[conv]?.pinned) }) }));
  }, [mut]);
  const toggleMute = useCallback((conv: string) => {
    mut((p) => ({ meta: touchMeta(p.meta, conv, { muted: !(p.meta[conv]?.muted) }) }));
  }, [mut]);

  const send = useCallback((conv: string, partial: Partial<Message> & { type: Message["type"]; text: string }) => {
    const st = ref.current;
    const me = st.meId!;
    const msg: Message = {
      id: uid(), convId: conv, senderId: me, time: Date.now(), status: "sent", text: partial.text,
      type: partial.type, fileMeta: partial.fileMeta, duration: partial.duration, loc: partial.loc,
      quoteId: partial.quoteId, mentions: partial.mentions,
    };
    mut((p) => ({
      messages: [...p.messages, msg],
      meta: { ...p.meta, [conv]: { ...p.meta[conv], lastRead: Date.now(), draft: "" } },
    }));
    pushLog("info", `消息已发送 → ${conv.startsWith("g:") ? "群组会话" : "单聊会话"}（本地直写 SQLite，Mesh 同步中）`);

    /* 群聊：成员回应 */
    if (conv.startsWith("g:")) {
      const grp = st.groups.find((g) => gId(g.id) === conv);
      if (grp && Math.random() < 0.55) {
        const others = grp.memberIds.filter((m) => m !== me && !st.blocked.includes(m));
        const who = others[Math.floor(Math.random() * others.length)];
        if (who) later(() => {
          const cur = ref.current;
          const usr = cur.users.find((u) => u.id === who);
          if (!usr?.online) return;
          const reply: Message = {
            id: uid(), convId: conv, senderId: who, type: "text", time: Date.now(), status: "read",
            text: GROUP_POOL_REACT[Math.floor(Math.random() * GROUP_POOL_REACT.length)],
          };
          mut((p) => ({ messages: [...p.messages, reply] }));
          if (cur.activeConvId !== conv) notifyIncoming(`【${grp.name}】${usr.name}`, reply.text, conv);
        }, 1400 + Math.random() * 2200);
      }
      return;
    }

    /* 单聊：机器人已读 + 回复 */
    const peerId = conv.replace("dm:", "").split(":").find((x) => x !== me);
    const peer = st.users.find((u) => u.id === peerId);
    if (!peer || !peer.online || peer.isSeed === undefined) return;
    later(() => mut((p) => ({ typing: { ...p.typing, [conv]: true } })), 900);
    later(() => {
      const cur = ref.current;
      if (!cur.users.find((u) => u.id === peerId)?.online) {
        mut((p) => ({ typing: { ...p.typing, [conv]: false } }));
        return;
      }
      const reply: Message = {
        id: uid(), convId: conv, senderId: peer!.id, type: "text",
        text: REPLY_POOL[Math.floor(Math.random() * REPLY_POOL.length)],
        time: Date.now(), status: "read",
      };
      mut((p) => ({
        typing: { ...p.typing, [conv]: false },
        messages: [
          ...p.messages.map((m) => (m.convId === conv && m.senderId === cur.meId ? { ...m, status: "read" as const } : m)),
          reply,
        ],
      }));
      if (cur.activeConvId !== conv) notifyIncoming(peer.name, reply.text, conv);
    }, 2300 + Math.random() * 1800);
  }, [mut, later, pushLog, notifyIncoming]);

  const recall = useCallback((msgId: string) => {
    mut((p) => ({ messages: p.messages.map((m) => (m.id === msgId ? { ...m, recalled: true, text: "" } : m)) }));
    toast("消息已撤回", "info");
  }, [mut, toast]);

  const delMsg = useCallback((msgId: string) => {
    const me = ref.current.meId!;
    mut((p) => ({ messages: p.messages.map((m) => (m.id === msgId ? { ...m, deletedFor: [...(m.deletedFor || []), me] } : m)) }));
    toast("已删除（仅自己可见）", "info");
  }, [mut, toast]);

  const forward = useCallback((msgIds: string[], target: string, merged: boolean) => {
    const st = ref.current;
    const me = st.meId!;
    const srcs = st.messages.filter((m) => msgIds.includes(m.id));
    if (merged) {
      const items = srcs.map((m) => ({
        senderName: st.users.find((u) => u.id === m.senderId)?.name || "未知",
        text: m.text || (m.fileMeta?.name ?? "") || `[${m.type}]`, type: m.type, time: m.time,
      }));
      const nm: Message = {
        id: uid(), convId: target, senderId: me, type: "merged", time: Date.now(), status: "sent",
        text: `${items[0]?.senderName || ""} 的聊天记录`, items,
      };
      mut((p) => ({ messages: [...p.messages, nm] }));
    } else {
      const clones: Message[] = srcs.map((m) => ({
        ...m, id: uid(), convId: target, senderId: me, time: Date.now(), status: "sent",
        quoteId: undefined, deletedFor: undefined,
      }));
      mut((p) => ({ messages: [...p.messages, ...clones] }));
    }
    toast(merged ? "已合并转发" : `已转发 ${srcs.length} 条消息`, "ok");
  }, [mut, toast]);

  const toggleFav = useCallback((msgId: string) => {
    const st = ref.current;
    const me = st.meId!;
    const exists = st.favorites.some((f) => f.msgId === msgId && f.by === me);
    mut((p) => ({
      favorites: exists ? p.favorites.filter((f) => !(f.msgId === msgId && f.by === me)) : [...p.favorites, { id: uid(), msgId, by: me, time: Date.now() }],
    }));
    toast(exists ? "已取消收藏" : "已加入收藏夹", "ok");
  }, [mut, toast]);

  const blockUser = useCallback((id: string) => {
    mut((p) => ({ blocked: [...p.blocked, id] }));
    toast("已加入黑名单，将不再接收对方消息", "warn");
  }, [mut, toast]);
  const unblockUser = useCallback((id: string) => {
    mut((p) => ({ blocked: p.blocked.filter((x) => x !== id) }));
    toast("已移出黑名单", "ok");
  }, [mut, toast]);
  const starUser = useCallback((id: string) => {
    mut((p) => ({ users: p.users.map((u) => (u.id === id ? { ...u, starred: !u.starred } : u)) }));
  }, [mut]);

  const updateProfile = useCallback((pp: Partial<User>): string | null => {
    const st = ref.current;
    const me = st.meId!;
    if (pp.name !== undefined && pp.name.trim() && pp.name.trim() !== st.users.find((u) => u.id === me)?.name) {
      if (st.users.some((u) => u.name === pp.name!.trim() && u.id !== me)) return "该姓名与其他用户重名，请更换";
    }
    mut((p) => ({
      users: p.users.map((u) => (u.id === me ? { ...u, ...pp, name: pp.name !== undefined ? pp.name.trim() || u.name : u.name } : u)),
    }));
    persistAccounts(ref.current.users);
    return null;
  }, [mut]);

  const setPrivacy = useCallback((field: keyof User["privacy"], v: boolean) => {
    const me = ref.current.meId!;
    mut((p) => ({
      users: p.users.map((u) => (u.id === me ? { ...u, privacy: { ...u.privacy, [field]: v } } : u)),
    }));
  }, [mut]);

  const changePassword = useCallback((old: string, n1: string, n2: string): string | null => {
    const st = ref.current;
    const me = st.users.find((u) => u.id === st.meId);
    if (!me) return "未登录";
    if (me.password !== old) return "旧密码验证失败";
    if (!n1) return "新密码不能为空";
    if (n1 !== n2) return "两次输入的新密码不一致";
    mut((p) => ({ users: p.users.map((u) => (u.id === me.id ? { ...u, password: n1 } : u)) }));
    persistAccounts(ref.current.users);
    return null;
  }, [mut]);

  /* ---------- 群操作 ---------- */
  const createGroup = useCallback((name: string, memberIds: string[]): string => {
    const st = ref.current;
    const me = st.meId!;
    const gid2 = "grp_" + uid();
    const g: Group = {
      id: gid2, name: name.trim() || "未命名群聊", ownerId: me, adminIds: [],
      memberIds: [me, ...memberIds.filter((x) => x !== me)], hue: Math.floor(Math.random() * 360),
      createdAt: Date.now(), maxMembers: st.sys.maxGroupMembers, joinNeedConfirm: true, muteAll: false, mutedIds: [],
    };
    const sysMsg: Message = {
      id: uid(), convId: gId(gid2), senderId: me, type: "system", time: Date.now(), status: "read",
      text: `「${st.users.find((u) => u.id === me)?.name}」创建了群聊，邀请 ${memberIds.length} 位成员加入`,
    };
    mut((p) => ({ groups: [...p.groups, g], messages: [...p.messages, sysMsg] }));
    toast(`群聊「${g.name}」创建成功`, "ok");
    return gId(gid2);
  }, [mut, toast]);

  const groupSys = (conv: string, text: string): Message => ({
    id: uid(), convId: conv, senderId: "sys", type: "system", time: Date.now(), status: "read", text,
  });

  const setGroupNotice = useCallback((gid: string, text: string) => {
    mut((p) => ({ groups: p.groups.map((g) => (g.id === gid ? { ...g, notice: text, noticeTime: Date.now() } : g)) }));
    const g = ref.current.groups.find((x) => x.id === gid);
    mut((p) => ({ messages: [...p.messages, groupSys(gId(gid), `${g?.name || "群"} 发布了新公告：${text}`)] }));
    toast("群公告已发布", "ok");
  }, [mut, toast]);

  const renameGroup = useCallback((gid: string, name: string) => {
    mut((p) => ({ groups: p.groups.map((g) => (g.id === gid ? { ...g, name } : g)) }));
    mut((p) => ({ messages: [...p.messages, groupSys(gId(gid), `群名称已修改为「${name}」`)] }));
    toast("群名已修改", "ok");
  }, [mut, toast]);

  const kickMember = useCallback((gid: string, uid2: string) => {
    const st = ref.current;
    const nm = st.users.find((u) => u.id === uid2)?.name || "";
    mut((p) => ({ groups: p.groups.map((g) => (g.id === gid ? { ...g, memberIds: g.memberIds.filter((x) => x !== uid2), mutedIds: g.mutedIds.filter((x) => x !== uid2) } : g)) }));
    mut((p) => ({ messages: [...p.messages, groupSys(gId(gid), `成员「${nm}」已被移出群聊`)] }));
    toast(`已将 ${nm} 移出群聊`, "warn");
  }, [mut, toast]);

  const promoteAdmin = useCallback((gid: string, uid2: string) => {
    const nm = ref.current.users.find((u) => u.id === uid2)?.name || "";
    mut((p) => ({ groups: p.groups.map((g) => (g.id === gid ? { ...g, adminIds: [...new Set([...g.adminIds, uid2])] } : g)) }));
    mut((p) => ({ messages: [...p.messages, groupSys(gId(gid), `「${nm}」被设置为群管理员`)] }));
    toast(`已设置 ${nm} 为管理员`, "ok");
  }, [mut, toast]);

  const transferOwner = useCallback((gid: string, uid2: string) => {
    const nm = ref.current.users.find((u) => u.id === uid2)?.name || "";
    mut((p) => ({ groups: p.groups.map((g) => (g.id === gid ? { ...g, ownerId: uid2, adminIds: [...g.adminIds.filter((x) => x !== uid2), g.ownerId] } : g)) }));
    mut((p) => ({ messages: [...p.messages, groupSys(gId(gid), `「${nm}」成为新群主`)] }));
    toast(`群主已转让给 ${nm}`, "ok");
  }, [mut, toast]);

  const toggleMuteAll = useCallback((gid: string) => {
    mut((p) => ({ groups: p.groups.map((g) => (g.id === gid ? { ...g, muteAll: !g.muteAll } : g)) }));
    const g = ref.current.groups.find((x) => x.id === gid);
    mut((p) => ({ messages: [...p.messages, groupSys(gId(gid), g?.muteAll ? "已开启全员禁言" : "已关闭全员禁言")] }));
  }, [mut]);

  const leaveGroup = useCallback((gid: string) => {
    const st = ref.current;
    const me = st.meId!;
    const g = st.groups.find((x) => x.id === gid);
    if (!g) return;
    if (g.ownerId === me) { toast("群主请先转让群主身份后再退出", "err"); return; }
    const nm = st.users.find((u) => u.id === me)?.name || "";
    mut((p) => ({ groups: p.groups.map((x) => (x.id === gid ? { ...x, memberIds: x.memberIds.filter((m) => m !== me) } : x)), activeConvId: p.activeConvId === gId(gid) ? null : p.activeConvId }));
    mut((p) => ({ messages: [...p.messages, groupSys(gId(gid), `「${nm}」退出了群聊`)] }));
    toast("已退出群聊", "info");
  }, [mut, toast]);

  const inviteMembers = useCallback((gid: string, ids: string[]) => {
    if (!ids.length) return;
    const names = ids.map((i) => ref.current.users.find((u) => u.id === i)?.name || "").filter(Boolean).join("、");
    mut((p) => ({ groups: p.groups.map((g) => (g.id === gid ? { ...g, memberIds: [...g.memberIds, ...ids.filter((i) => !g.memberIds.includes(i))] } : g)) }));
    mut((p) => ({ messages: [...p.messages, groupSys(gId(gid), `「${names}」经邀请确认已加入群聊`)] }));
  }, [mut]);

  const dismissGroup = useCallback((gid: string) => {
    const g = ref.current.groups.find((x) => x.id === gid);
    mut((p) => ({ groups: p.groups.filter((x) => x.id !== gid), activeConvId: p.activeConvId === gId(gid) ? null : p.activeConvId }));
    pushLog("warn", `群聊「${g?.name || gid}」已被解散`);
    toast("群聊已解散", "warn");
  }, [mut, pushLog, toast]);

  /* ---------- 设置 / 管理 ---------- */
  const updateSettings = useCallback((p2: Partial<Settings>) => {
    mut((p) => ({ settings: { ...p.settings, ...p2 } }));
    localStorage.setItem(LS.settings, JSON.stringify({ ...ref.current.settings, ...p2 }));
  }, [mut]);

  const setSys = useCallback((p2: Partial<SysConfig>) => {
    mut((p) => ({ sys: { ...p.sys, ...p2 } }));
    localStorage.setItem(LS.sys, JSON.stringify({ ...ref.current.sys, ...p2 }));
    if (p2.themeColor) {
      const c = THEME_COLORS[p2.themeColor];
      if (c) {
        document.documentElement.style.setProperty("--brand-a", c.a);
        document.documentElement.style.setProperty("--brand-b", c.b);
      }
    }
  }, [mut]);

  const adminToggleDisable = useCallback((uid2: string) => {
    const nm = ref.current.users.find((u) => u.id === uid2)?.name;
    mut((p) => ({ users: p.users.map((u) => (u.id === uid2 ? { ...u, disabled: !u.disabled, online: u.disabled ? u.online : false } : u)) }));
    pushLog("warn", `管理员${ref.current.users.find((u) => u.id === ref.current.meId)?.name} ${ref.current.users.find((u) => u.id === uid2)?.disabled ? "启用" : "禁用"}了账号「${nm}」`);
    toast(`账号「${nm}」状态已更新`, "warn");
  }, [mut, pushLog, toast]);

  const adminResetPw = useCallback((uid2: string) => {
    mut((p) => ({ users: p.users.map((u) => (u.id === uid2 ? { ...u, password: "123456" } : u)) }));
    persistAccounts(ref.current.users);
    toast("密码已重置为 123456", "ok");
  }, [mut, toast]);

  const adminSetRole = useCallback((uid2: string, role: User["role"]) => {
    const nm = ref.current.users.find((u) => u.id === uid2)?.name;
    mut((p) => ({ users: p.users.map((u) => (u.id === uid2 ? { ...u, role } : u)) }));
    persistAccounts(ref.current.users);
    pushLog("auth", `账号「${nm}」角色变更为 ${role === "super" ? "超级管理员" : role === "admin" ? "管理员" : "普通用户"}`);
    toast("角色已更新", "ok");
  }, [mut, pushLog, toast]);

  const adminForceOffline = useCallback((uid2: string) => {
    const nm = ref.current.users.find((u) => u.id === uid2)?.name;
    mut((p) => ({ users: p.users.map((u) => (u.id === uid2 ? { ...u, online: false, devices: [] } : u)) }));
    pushLog("warn", `账号「${nm}」被强制下线`);
    toast(`已强制「${nm}」下线`, "warn");
  }, [mut, pushLog, toast]);

  const adminRemoveUser = useCallback((uid2: string) => {
    const nm = ref.current.users.find((u) => u.id === uid2)?.name;
    mut((p) => ({ users: p.users.filter((u) => u.id !== uid2), blocked: p.blocked.filter((b) => b !== uid2) }));
    persistAccounts(ref.current.users);
    pushLog("warn", `账号「${nm}」已被删除`);
    toast(`账号「${nm}」已删除`, "warn");
  }, [mut, pushLog, toast]);

  const adminAddUser = useCallback((name: string, dept: string): string | null => {
    const st = ref.current;
    if (!name.trim()) return "姓名不能为空";
    if (st.users.some((u) => u.name === name.trim())) return "姓名已存在";
    const nu: User = {
      id: "adm_" + uid(), name: name.trim(), password: "123456", department: dept || "未设置",
      employeeId: "LN" + Math.floor(10000 + Math.random() * 89999), phone: "", email: "", signature: "",
      role: "user", online: false, devices: [], hue: Math.floor(Math.random() * 360),
      privacy: { department: true, employeeId: false, phone: true, email: true, signature: true }, createdAt: Date.now(),
    };
    mut((p) => ({ users: [...p.users, nu] }));
    persistAccounts(ref.current.users);
    toast(`账号「${nu.name}」已创建，初始密码 123456`, "ok");
    return null;
  }, [mut, toast]);

  const broadcastNotice = useCallback((text: string, target: string) => {
    const st = ref.current;
    const me = st.meId!;
    const conv = target === "all" ? gId("grp_all") : dmId(me, target);
    const nm: Message = { id: uid(), convId: conv, senderId: me, type: "notice", text, time: Date.now(), status: "sent" };
    mut((p) => ({ messages: [...p.messages, nm] }));
    pushLog("info", `系统通知已${target === "all" ? "全员群发" : "定向发送"}：${text.slice(0, 24)}…`);
    toast("通知已发送", "ok");
  }, [mut, pushLog, toast]);

  const scheduleNotice = useCallback((text: string, time: string, target: string) => {
    mut((p) => ({ noticeSchedule: [...p.noticeSchedule, { id: uid(), text, time, target }] }));
    toast(`已安排定时通知（${time}）`, "ok");
  }, [mut, toast]);

  const backupNow = useCallback(() => {
    const b: BackupEntry = { id: uid(), time: Date.now(), size: (2.4 + Math.random() * 5).toFixed(1) + " MB", auto: false };
    mut((p) => ({ backups: [b, ...p.backups] }));
    localStorage.setItem(LS.backups, JSON.stringify([b, ...ref.current.backups]));
    pushLog("info", "数据库手动备份完成（SQLite 全量快照）");
    toast("备份完成", "ok");
  }, [mut, pushLog, toast]);

  const restoreBackup = useCallback((id: string) => {
    pushLog("warn", `已从备份 ${id.slice(0, 8)} 恢复数据库`);
    toast("数据恢复完成", "ok");
  }, [pushLog, toast]);

  /* ---------- 通话 ---------- */
  const startCall = useCallback((peerId: string, type: "audio" | "video", isGroup = false, groupId?: string) => {
    const st = ref.current;
    if (st.call) { toast("您正在通话中", "warn"); return; }
    mut(() => ({ call: { id: uid(), type, dir: "out", peerId, isGroup, groupId, status: "ringing", muted: false, camOff: false, sharing: false, quality: "auto" } }));
    pushLog("info", `发起${isGroup ? "群组" : ""}${type === "audio" ? "语音" : "视频"}通话请求（WebRTC P2P 直连）`);
    later(() => {
      const cur = ref.current;
      if (!cur.call || cur.call.status !== "ringing") return;
      mut((p) => ({ call: p.call ? { ...p.call, status: "active", start: Date.now() } : p.call }));
      toast("对方已接听", "ok");
    }, 2600 + Math.random() * 1600);
  }, [mut, later, pushLog, toast]);

  const acceptCall = useCallback(() => {
    mut((p) => ({ call: p.call ? { ...p.call, status: "active", start: Date.now() } : p.call }));
  }, [mut]);

  const declineCall = useCallback(() => {
    pushLog("info", "已拒绝通话邀请");
    mut(() => ({ call: null }));
  }, [mut, pushLog]);

  const endCall = useCallback(() => {
    const st = ref.current;
    if (st.call?.status === "active" && st.call.start) {
      const dur = Math.round((Date.now() - st.call.start) / 1000);
      const peerName = st.users.find((u) => u.id === st.call!.peerId)?.name || "群组";
      mut((p) => ({
        callLogs: [{ id: uid(), time: Date.now(), peer: peerName, type: p.call!.type === "audio" ? "语音" : "视频", dur, dir: p.call!.dir === "out" ? "呼出" : "呼入" }, ...p.callLogs],
        call: null,
      }));
      toast(`通话结束 · 时长 ${String(Math.floor(dur / 60)).padStart(2, "0")}:${String(dur % 60).padStart(2, "0")}`, "info");
      pushLog("info", `通话结束，时长 ${dur}s（${peerName}）`);
    } else mut(() => ({ call: null }));
  }, [mut, pushLog, toast]);

  const setCall = useCallback((p2: Partial<CallState>) => {
    mut((p) => ({ call: p.call ? { ...p.call, ...p2 } : p.call }));
  }, [mut]);

  /* ---------- 未读 / 会话信息 ---------- */
  const unreadOf = useCallback((convId: string) => {
    const st = ref.current;
    const last = st.meta[convId]?.lastRead || 0;
    return st.messages.filter((m) => m.convId === convId && m.senderId !== st.meId && m.time > last && !m.recalled && !(m.deletedFor || []).includes(st.meId!) && !st.blocked.includes(m.senderId)).length;
  }, []);

  const convOf = useCallback((convId: string) => {
    const st = ref.current;
    if (convId.startsWith("g:")) {
      const g = st.groups.find((x) => gId(x.id) === convId);
      if (!g) return null;
      return { title: g.name, sub: `${g.memberIds.length} 人`, hue: g.hue, avatarUrl: g.avatarUrl, isGroup: true, group: g };
    }
    const peerId = convId.replace("dm:", "").split(":").find((x) => x !== st.meId);
    const peer = st.users.find((u) => u.id === peerId);
    if (!peer) return null;
    return { title: peer.name, sub: peer.online ? "在线" : "离线", hue: peer.hue, avatarUrl: peer.avatarUrl, isGroup: false, peer };
  }, []);

  /* ---------- 模拟引擎 ---------- */
  const bootRef = useRef(false);
  useEffect(() => {
    if (!s.meId || bootRef.current) return;
    bootRef.current = true;
    /* 初始日志 */
    ["UDP 广播已启动，正在发现局域网节点…", "发现 11 个在线节点，Mesh 组网完成", "WebSocket 通道已建立（内网直连）", "Cloudflare KV 同步通道就绪（外网辅助）", "本地 SQLite 数据库加载完成"].forEach((t, i) => {
      later(() => pushLog("info", t), 300 + i * 700);
    });
    /* 模拟来电 */
    later(() => {
      const cur = ref.current;
      if (cur.call) return;
      mut(() => ({ call: { id: uid(), type: "audio", dir: "in", peerId: "u_wym", status: "ringing", muted: false, camOff: false, sharing: false, quality: "auto" } }));
      later(() => {
        const c2 = ref.current;
        if (c2.call?.dir === "in" && c2.call.status === "ringing") {
          mut(() => ({ call: null }));
          toast("王一明的语音通话未接听", "info");
          pushLog("info", "未接来电：王一明（语音）");
        }
      }, 24000);
    }, 16000);

    const presence = window.setInterval(() => {
      const cur = ref.current;
      if (!cur.meId) return;
      const seeds = cur.users.filter((u) => u.isSeed);
      const pick = seeds[Math.floor(Math.random() * seeds.length)];
      if (!pick) return;
      const goOnline = Math.random() < 0.72;
      if (pick.online === goOnline) return;
      mut((p) => ({ users: p.users.map((u) => (u.id === pick.id ? { ...u, online: goOnline, devices: goOnline ? [Math.random() < 0.2 ? "mobile" as const : "pc" as const] : [] } : u)) }));
      pushLog("info", `节点状态变更：${pick.name} ${goOnline ? "上线（UDP 心跳恢复）" : "离线（心跳超时移除）"}`);
    }, 9000);

    const ambient = window.setInterval(() => {
      const cur = ref.current;
      if (!cur.meId || Math.random() > 0.62) return;
      const myGroups = cur.groups.filter((g) => g.memberIds.includes(cur.meId!));
      const g = myGroups[Math.floor(Math.random() * myGroups.length)];
      if (!g) return;
      const others = g.memberIds.filter((m) => m !== cur.meId && !cur.blocked.includes(m));
      const who = cur.users.find((u) => u.id === others[Math.floor(Math.random() * others.length)] && u.online);
      if (!who) return;
      const pick = GROUP_POOL[Math.floor(Math.random() * GROUP_POOL.length)];
      const withImg = Math.random() < 0.14;
      const msg: Message = {
        id: uid(), convId: gId(g.id), senderId: who.id, type: withImg ? "image" : "text",
        text: withImg ? "新栏目宣传海报初稿，大家提提意见" : pick.t, time: Date.now(), status: "read",
        fileMeta: withImg ? { name: "宣传海报_初稿.jpg", size: 691221, mime: "image/jpeg", url: IMG.poster, seed: true } : undefined,
      };
      mut((p) => ({ messages: [...p.messages, msg] }));
      if (cur.activeConvId !== gId(g.id)) notifyIncoming(`【${g.name}】${who.name}`, msg.text, gId(g.id));
      pushLog("info", `收到群消息（${g.name} ← ${who.name}），Mesh 同步落库`);
    }, 26000);

    const dmAmbient = window.setInterval(() => {
      const cur = ref.current;
      if (!cur.meId || Math.random() > 0.35) return;
      const candidates = cur.users.filter((u) => u.isSeed && u.online && !cur.blocked.includes(u.id));
      const who = candidates[Math.floor(Math.random() * candidates.length)];
      if (!who) return;
      const text = ["在忙吗？有个事想请教一下。", "明天的排班表你看了吗？", "刚发的文件收到了吗？", "下午一起去食堂？"][Math.floor(Math.random() * 4)];
      const conv = dmId(cur.meId, who.id);
      const msg: Message = { id: uid(), convId: conv, senderId: who.id, type: "text", text, time: Date.now(), status: "read" };
      mut((p) => ({ messages: [...p.messages, msg] }));
      if (cur.activeConvId !== conv) notifyIncoming(who.name, text, conv);
    }, 70000);

    const logLoop = window.setInterval(() => {
      const pick = LOG_POOL[Math.floor(Math.random() * LOG_POOL.length)];
      const text = pick[1].replace("{n}", String(Math.floor(Math.random() * 240) + 10)).replace("{ms}", String(Math.floor(Math.random() * 40) + 1)).replace("{k}", String(Math.floor(Math.random() * 12) + 2));
      pushLog(pick[0] as LogEntry["level"], text);
    }, 13000);

    const ints = [presence, ambient, dmAmbient, logLoop];
    return () => ints.forEach(clearInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.meId]);

  /* 登出后允许下次重新初始化模拟 */
  useEffect(() => { if (!s.meId) bootRef.current = false; }, [s.meId]);

  /* 主题色初始化 */
  useEffect(() => {
    const c = THEME_COLORS[s.sys.themeColor];
    if (c) {
      document.documentElement.style.setProperty("--brand-a", c.a);
      document.documentElement.style.setProperty("--brand-b", c.b);
    }
  }, [s.sys.themeColor]);

  const me = useMemo(() => s.users.find((u) => u.id === s.meId) || null, [s.users, s.meId]);

  const value: Ctx = {
    ...s, me, toast, register, login, logout, openConv, setDraft, togglePin, toggleMute,
    send, recall, delMsg, forward, toggleFav, blockUser, unblockUser, starUser,
    updateProfile, setPrivacy, changePassword, createGroup, setGroupNotice, renameGroup,
    kickMember, promoteAdmin, transferOwner, toggleMuteAll, leaveGroup, dismissGroup, inviteMembers,
    updateSettings, adminToggleDisable, adminResetPw, adminSetRole, adminForceOffline,
    adminRemoveUser, adminAddUser, broadcastNotice, scheduleNotice, setSys, backupNow,
    restoreBackup, pushLog, startCall, acceptCall, declineCall, endCall, setCall, unreadOf, convOf,
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}
