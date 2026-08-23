/**
 * 广电通 · 真实网络运行时
 * - BroadcastChannel：本机浏览器多窗口/多会话之间的实时消息总线（真实收发，非模拟）
 * - localStorage：共享数据库持久化（所有会话读写同一份真实数据）
 * - IndexedDB：文件 / 图片 / 语音 / 视频 Blob 的真实存储
 * - WebRTC：真实 P2P 音视频通话（getUserMedia + RTCPeerConnection），BC 仅作信令
 * 桌面版(Electron)中，此层由主进程的 UDP 广播发现 + WebSocket Mesh 实现跨设备互联，接口一致。
 */
import type { CallState, ConvMeta, Favorite, Group, LogEntry, Message, SysConfig, User, DeviceType } from "./types";

export interface DB {
  v: number;
  users: User[];
  groups: Group[];
  messages: Message[];
  meta: Record<string, Record<string, ConvMeta>>;
  stars: Record<string, string[]>;
  blocked: Record<string, string[]>;
  favs: Favorite[];
  logs: LogEntry[];
  config: SysConfig;
}

export const emptyDB = (): DB => ({
  v: 2,
  users: [],
  groups: [],
  messages: [],
  meta: {},
  stars: {},
  blocked: {},
  favs: [],
  logs: [],
  config: {
    expireHours: 12, fileThresholdMB: 10, registerOpen: true, maxGroupMembers: 200,
    themeColor: "#667eea", welcome: "欢迎加入广电通！这里是辽宁广播电视台内部即时通讯系统。", adminAutofill: true,
  },
});

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const detectDevice = (): DeviceType =>
  /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? "mobile" : "pc";

/* ---------------- 数据库持久化 ---------------- */
const DB_KEY = "gdt_db_v2";

export function loadDB(): DB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const db = JSON.parse(raw) as DB;
      return { ...emptyDB(), ...db, config: { ...emptyDB().config, ...db.config } };
    }
  } catch { /* 损坏则重建 */ }
  return emptyDB();
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
export function saveDB(db: DB) {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch { /* 配额满时静默 */ }
  }, 120);
}
export function saveDBNow(db: DB) {
  if (saveTimer) clearTimeout(saveTimer);
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch { /* noop */ }
}

/* ---------------- IndexedDB Blob 存储 ---------------- */
const idb = () =>
  new Promise<IDBDatabase>((res, rej) => {
    const r = indexedDB.open("gdt_files", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("blobs");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });

export async function putBlob(key: string, blob: Blob) {
  const db = await idb();
  return new Promise<void>((res, rej) => {
    const tx = db.transaction("blobs", "readwrite");
    tx.objectStore("blobs").put(blob, key);
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
}
export async function getBlob(key: string): Promise<Blob | null> {
  const db = await idb();
  return new Promise((res) => {
    const tx = db.transaction("blobs", "readonly");
    const q = tx.objectStore("blobs").get(key);
    q.onsuccess = () => res((q.result as Blob) || null);
    q.onerror = () => res(null);
  });
}
export async function delBlob(key: string) {
  const db = await idb();
  return new Promise<void>((res) => {
    const tx = db.transaction("blobs", "readwrite");
    tx.objectStore("blobs").delete(key);
    tx.oncomplete = () => res();
    tx.onerror = () => res();
  });
}
const urlCache = new Map<string, string>();
export async function blobUrl(key: string): Promise<string | null> {
  if (urlCache.has(key)) return urlCache.get(key)!;
  const b = await getBlob(key);
  if (!b) return null;
  const u = URL.createObjectURL(b);
  urlCache.set(key, u);
  return u;
}

/* ---------------- 密码哈希（真实 SHA-256） ---------------- */
export async function hashPw(pw: string): Promise<string> {
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("gdt::" + pw));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    let h = 5381;
    const s = "gdt::" + pw;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return "fb_" + (h >>> 0).toString(16);
  }
}

/* ---------------- 实时总线 ---------------- */
export type BusEvent =
  | { t: "hb"; sid: string; userId: string; device: DeviceType; name: string }
  | { t: "bye"; sid: string }
  | { t: "db" }
  | { t: "msg"; msg: Message; fromSid: string }
  | { t: "read"; convId: string; readerId: string; upTo: number }
  | { t: "typing"; convId: string; userId: string }
  | { t: "kick"; userId: string }
  | { t: "call-offer"; callId: string; from: string; fromName: string; to: string; kind: "audio" | "video"; isGroup?: boolean; groupId?: string }
  | { t: "call-busy"; callId: string; to: string }
  | { t: "call-accept"; callId: string; to: string }
  | { t: "call-reject"; callId: string; to: string }
  | { t: "call-end"; callId: string }
  | { t: "sdp"; callId: string; sdp: RTCSessionDescriptionInit }
  | { t: "ice"; callId: string; cand: RTCIceCandidateInit };

export interface PeerInfo { sid: string; userId: string; device: DeviceType; name: string; ts: number }

class Bus {
  ch: BroadcastChannel;
  sid = uid();
  peers = new Map<string, PeerInfo>();
  device = detectDevice();
  private listeners = new Set<(e: BusEvent) => void>();
  private hbTimer: ReturnType<typeof setInterval> | null = null;
  me = { userId: "", name: "" };

  constructor() {
    this.ch = new BroadcastChannel("gdt_lan_bus");
    this.ch.onmessage = (ev: MessageEvent<BusEvent & { _sid?: string }>) => {
      const e = ev.data;
      if (!e || (e as { _sid?: string })._sid === this.sid) return;
      if (e.t === "hb") {
        this.peers.set(e.sid, { sid: e.sid, userId: e.userId, device: e.device, name: e.name, ts: Date.now() });
      }
      if (e.t === "bye") this.peers.delete(e.sid);
      this.listeners.forEach((fn) => fn(e));
    };
    window.addEventListener("beforeunload", () => this.post({ t: "bye", sid: this.sid }));
  }

  on(fn: (e: BusEvent) => void) { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; }
  post(e: BusEvent) { this.ch.postMessage({ ...e, _sid: this.sid } as BusEvent & { _sid: string }); }

  startHeartbeat() {
    const beat = () => {
      if (this.me.userId) this.post({ t: "hb", sid: this.sid, userId: this.me.userId, device: this.device, name: this.me.name });
      const now = Date.now();
      this.peers.forEach((p, k) => { if (now - p.ts > 6500) this.peers.delete(k); });
    };
    beat();
    this.hbTimer = setInterval(beat, 2000);
  }
  stopHeartbeat() { if (this.hbTimer) clearInterval(this.hbTimer); this.post({ t: "bye", sid: this.sid }); this.me = { userId: "", name: "" }; }

  liveSessions(): PeerInfo[] {
    const now = Date.now();
    return Array.from(this.peers.values()).filter((p) => now - p.ts < 6500);
  }
}

export const bus = new Bus();

/* ---------------- WebRTC 通话（真实 P2P） ---------------- */
export interface CallEvents {
  onRemoteStream: (s: MediaStream) => void;
  onState: (patch: Partial<CallState>) => void;
  onEnd: (reason: string) => void;
  signal: (e: BusEvent) => void;
}

export class RtcCall {
  pc: RTCPeerConnection | null = null;
  local: MediaStream | null = null;
  remote: MediaStream | null = null;
  callId = "";
  ev: CallEvents;
  kind: "audio" | "video" = "audio";

  constructor(ev: CallEvents) { this.ev = ev; }

  private newPC() {
    const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
    pc.onicecandidate = (e) => { if (e.candidate) this.ev.signal({ t: "ice", callId: this.callId, cand: e.candidate.toJSON() }); };
    pc.ontrack = (e) => {
      if (!this.remote) this.remote = new MediaStream();
      this.remote.addTrack(e.track);
      this.ev.onRemoteStream(this.remote);
    };
    pc.onconnectionstatechange = () => {
      if (["failed", "disconnected", "closed"].includes(pc.connectionState)) this.ev.onEnd("连接已结束");
    };
    this.pc = pc;
    return pc;
  }

  async getMedia(kind: "audio" | "video") {
    this.kind = kind;
    this.local = await navigator.mediaDevices.getUserMedia({ audio: true, video: kind === "video" ? { width: 1280, height: 720 } : false });
    this.local.getTracks().forEach((tr) => this.pc?.addTrack(tr, this.local!));
  }

  /** 主叫：创建 offer */
  async startAsCaller(callId: string, kind: "audio" | "video") {
    this.callId = callId;
    this.newPC();
    await this.getMedia(kind);
    const offer = await this.pc!.createOffer();
    await this.pc!.setLocalDescription(offer);
    this.ev.signal({ t: "sdp", callId, sdp: offer });
  }

  /** 被叫接受：收到 offer 后应答 */
  async acceptWithOffer(callId: string, kind: "audio" | "video", offer: RTCSessionDescriptionInit) {
    this.callId = callId;
    this.newPC();
    await this.getMedia(kind);
    await this.pc!.setRemoteDescription(offer);
    const answer = await this.pc!.createAnswer();
    await this.pc!.setLocalDescription(answer);
    this.ev.signal({ t: "sdp", callId, sdp: answer });
  }

  async onSdp(sdp: RTCSessionDescriptionInit) {
    if (!this.pc) return;
    if (sdp.type === "answer") await this.pc.setRemoteDescription(sdp);
  }
  async onIce(cand: RTCIceCandidateInit) {
    try { await this.pc?.addIceCandidate(cand); } catch { /* 忽略过期候选 */ }
  }

  toggleMute(muted: boolean) { this.local?.getAudioTracks().forEach((t) => (t.enabled = !muted)); }
  toggleCam(off: boolean) { this.local?.getVideoTracks().forEach((t) => (t.enabled = !off)); }
  async shareScreen(on: boolean) {
    if (!this.pc || !this.local) return;
    if (on) {
      const scr = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const track = scr.getVideoTracks()[0];
      const sender = this.pc.getSenders().find((s) => s.track?.kind === "video");
      if (sender) await sender.replaceTrack(track);
      track.onended = () => this.shareScreen(false);
      (this as unknown as { _scr?: MediaStream })._scr = scr;
    } else {
      const scr = (this as unknown as { _scr?: MediaStream })._scr;
      if (scr) {
        const cam = this.local.getVideoTracks()[0];
        const sender = this.pc.getSenders().find((s) => s.track?.kind === "video");
        if (sender && cam) await sender.replaceTrack(cam);
        scr.getTracks().forEach((t) => t.stop());
        (this as unknown as { _scr?: MediaStream })._scr = undefined;
      }
    }
  }
  setQuality(q: "auto" | "720p" | "1080p") {
    const h = q === "1080p" ? 1080 : 720;
    this.local?.getVideoTracks().forEach((t) => t.applyConstraints({ height: { ideal: h } }).catch(() => undefined));
  }

  close() {
    this.local?.getTracks().forEach((t) => t.stop());
    const scr = (this as unknown as { _scr?: MediaStream })._scr;
    scr?.getTracks().forEach((t) => t.stop());
    this.pc?.close();
    this.pc = null; this.local = null; this.remote = null;
  }
}

/* ---------------- 提示音（WebAudio 真实合成） ---------------- */
let actx: AudioContext | null = null;
export function playDing(kind: "msg" | "call" = "msg") {
  try {
    actx = actx || new AudioContext();
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.connect(g); g.connect(actx.destination);
    o.type = "sine";
    o.frequency.value = kind === "msg" ? 880 : 660;
    g.gain.setValueAtTime(0.0001, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.12, actx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.35);
    o.start(); o.stop(actx.currentTime + 0.4);
    if (kind === "msg") {
      const o2 = actx.createOscillator(); const g2 = actx.createGain();
      o2.connect(g2); g2.connect(actx.destination);
      o2.type = "sine"; o2.frequency.value = 1318;
      g2.gain.setValueAtTime(0.0001, actx.currentTime + 0.12);
      g2.gain.exponentialRampToValueAtTime(0.08, actx.currentTime + 0.14);
      g2.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.42);
      o2.start(actx.currentTime + 0.12); o2.stop(actx.currentTime + 0.45);
    }
  } catch { /* 无音频环境 */ }
}
