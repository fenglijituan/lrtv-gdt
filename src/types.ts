export type DeviceType = "pc" | "mobile" | "web";
export type Role = "super" | "admin" | "user";
export type MsgType =
  | "text"
  | "image"
  | "file"
  | "video"
  | "voice"
  | "location"
  | "system"
  | "merged"
  | "notice";

export interface PrivacyMap {
  department: boolean;
  employeeId: boolean;
  phone: boolean;
  email: boolean;
  signature: boolean;
}

export interface User {
  id: string;
  name: string;
  password: string;
  department: string;
  employeeId: string;
  phone: string;
  email: string;
  signature: string;
  role: Role;
  online: boolean;
  devices: DeviceType[];
  hue: number;
  avatarUrl?: string;
  privacy: PrivacyMap;
  starred?: boolean;
  disabled?: boolean;
  createdAt: number;
  isSeed?: boolean;
}

export interface Group {
  id: string;
  name: string;
  ownerId: string;
  adminIds: string[];
  memberIds: string[];
  hue: number;
  notice?: string;
  noticeTime?: number;
  createdAt: number;
  maxMembers: number;
  joinNeedConfirm: boolean;
  muteAll: boolean;
  mutedIds: string[];
  avatarUrl?: string;
}

export interface FileMeta {
  name: string;
  size: number;
  mime: string;
  url?: string;
  idb?: string;
  seed?: boolean;
}

export interface Message {
  id: string;
  convId: string;
  senderId: string;
  type: MsgType;
  text: string;
  fileMeta?: FileMeta;
  duration?: number;
  loc?: { lat: number; lng: number; label: string };
  quoteId?: string;
  mentions?: string[];
  time: number;
  status: "sent" | "read";
  recalled?: boolean;
  deletedFor?: string[];
  items?: { senderName: string; text: string; type: MsgType; time: number }[];
}

export interface ConvMeta {
  pinned?: boolean;
  muted?: boolean;
  draft?: string;
  lastRead: number;
}

export interface Favorite {
  id: string;
  msgId: string;
  by: string;
  time: number;
}

export type ThemeMode = "light" | "dark" | "system";
export type FontSize = "s" | "m" | "l" | "xl";

export interface Settings {
  theme: ThemeMode;
  fontSize: FontSize;
  sound: boolean;
  ringtone: string;
  notify: boolean;
  notifyPreview: boolean;
  autoStart: boolean;
  lang: "zh" | "en";
  shortcuts: { screenshot: string; sendFile: string; admin: string; search: string };
}

export interface SysConfig {
  expireHours: number | "forever";
  fileThresholdMB: number;
  registerOpen: boolean;
  maxGroupMembers: number;
  themeColor: string;
  welcome: string;
  adminAutofill: boolean;
}

export interface LogEntry {
  id: string;
  time: number;
  level: "info" | "warn" | "error" | "auth";
  text: string;
}

export interface BackupEntry {
  id: string;
  time: number;
  size: string;
  auto: boolean;
}

export interface Toast {
  id: string;
  text: string;
  kind: "ok" | "warn" | "err" | "info";
}

export interface CallState {
  id: string;
  type: "audio" | "video";
  dir: "in" | "out";
  peerId: string;
  isGroup?: boolean;
  groupId?: string;
  status: "ringing" | "active";
  start?: number;
  muted: boolean;
  camOff: boolean;
  sharing: boolean;
  quality: "auto" | "720p" | "1080p";
}

export type ViewTab = "chat" | "contacts" | "fav" | "files";
