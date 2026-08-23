import React, { useEffect, useMemo, useRef, useState } from "react";
import type { Group, Message, User } from "../types";
import { useApp } from "../store";
import { Avatar, BlobImg, useBlobUrl } from "./ui";
import { EMOJIS, EmojiGlyph } from "../icons";
import { blobUrl } from "../net";
import {
  IAt, ICam, IClose, ICopy, IDownload, IFile, IFileAudio, IFileDoc, IFilePdf, IFileSheet,
  IFileZip, IForward, IImage, ILocation, IMic, IMore, IPause, IPhone, IPin, IBellOff,
  IPlay, IQuote, ISearch, ISend, ISmile, IStar, IStarFill, ITrash, IUndo, IVideo, IMegaphone, IChevD,
} from "../icons";
import { STICKERS, fileKind, fmtSize, fmtTime, timeLabel, MAX_FILE_MB } from "../data";

/* ---------- 富文本（表情 + @高亮） ---------- */
const rich = (text: string) => {
  const parts: React.ReactNode[] = [];
  const re = /\[([^\][]{1,8})\]|(@[\u4e00-\u9fa5A-Za-z0-9_·]+)/g;
  let last = 0; let m: RegExpExecArray | null; let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(<React.Fragment key={`t${k++}`}>{text.slice(last, m.index)}</React.Fragment>);
    if (m[1] !== undefined) parts.push(<EmojiGlyph key={`e${k++}`} k={m[1]} />);
    else parts.push(<span key={`m${k++}`} className="font-bold text-brandv">{m[2]}</span>);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(<React.Fragment key={`t${k++}`}>{text.slice(last)}</React.Fragment>);
  return parts;
};

const FileIcon = ({ name, mime, size = 30 }: { name: string; mime: string; size?: number }) => {
  const k = fileKind(name, mime);
  const cls = k === "pdf" ? "text-red-500" : k === "doc" ? "text-blue-500" : k === "sheet" ? "text-emerald-500" : k === "zip" ? "text-amber-500" : k === "audio" ? "text-purple-500" : "text-slate-400";
  const Ic = k === "pdf" ? IFilePdf : k === "doc" ? IFileDoc : k === "sheet" ? IFileSheet : k === "zip" ? IFileZip : k === "audio" ? IFileAudio : IFile;
  return <span className={cls}><Ic size={size} /></span>;
};

/* ---------- 语音条（真实音频播放） ---------- */
const VoiceBar = ({ m, isMe }: { m: Message; isMe: boolean }) => {
  const src = useBlobUrl(m.fileMeta?.idb);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [prog, setProg] = useState(0);
  const dur = m.duration || 5;
  const bars = [10, 16, 22, 15, 9];
  return (
    <button onClick={() => {
      const a = audioRef.current; if (!a) return;
      if (playing) { a.pause(); setPlaying(false); }
      else a.play().then(() => setPlaying(true)).catch(() => undefined);
    }} className={`flex min-w-[140px] items-center gap-2.5 py-1 text-left ${isMe ? "text-white" : "text-ink dark:text-slate-100"}`}>
      <audio ref={audioRef} src={src || undefined} className="hidden"
        onTimeUpdate={(e) => setProg(Math.min(100, ((e.target as HTMLAudioElement).currentTime / dur) * 100))}
        onEnded={() => { setPlaying(false); setProg(0); }} />
      <span className={`flex h-8 w-8 items-center justify-center rounded-full ${isMe ? "bg-white/20" : "grad-soft text-brandv"}`}>
        {playing ? <IPause size={15} /> : <IPlay size={15} />}
      </span>
      <span className="flex items-end gap-[3px]">
        {bars.map((h, i) => (
          <span key={i} className={`w-[3.5px] rounded-full ${isMe ? "bg-white/85" : "bg-brandv"} ${playing ? "wave-bar" : ""}`}
            style={{ height: h, animationDelay: `${i * 0.12}s`, opacity: playing ? 1 : prog > (i + 1) * 18 ? 1 : isMe ? 0.55 : 0.45 }} />
        ))}
      </span>
      <span className={`text-[12px] ${isMe ? "text-white/80" : "text-slate-400"}`}>{dur}″</span>
    </button>
  );
};

/* ---------- 位置卡片 ---------- */
const LocCard = ({ m, isMe }: { m: Message; isMe: boolean }) => {
  const { toast } = useApp();
  return (
    <button onClick={() => { window.open(`https://uri.amap.com/marker?position=${m.loc?.lng},${m.loc?.lat}&name=${encodeURIComponent(m.loc?.label || "广电通位置")}`, "_blank"); toast("已在高德地图中打开该位置", "ok"); }} className="block w-[240px] overflow-hidden rounded-lg text-left">
      <div className={`px-3 py-2.5 ${isMe ? "bg-white/10" : "bg-slate-50 dark:bg-night3/60"}`}>
        <div className={`text-[13.5px] font-bold ${isMe ? "text-white" : "text-ink dark:text-slate-100"}`}>{m.loc?.label}</div>
        <div className={`mt-0.5 font-mono text-[11px] ${isMe ? "text-white/70" : "text-slate-400"}`}>{m.loc?.lat.toFixed(4)}, {m.loc?.lng.toFixed(4)}</div>
      </div>
      <svg viewBox="0 0 240 90" className="h-[86px] w-full">
        <rect width="240" height="90" fill={isMe ? "rgba(255,255,255,.18)" : "#e8ecf4"} />
        <path d="M0 60 L70 45 L140 55 L240 30" stroke={isMe ? "rgba(255,255,255,.4)" : "#c6cede"} strokeWidth="7" fill="none" />
        <path d="M40 0 L60 90" stroke={isMe ? "rgba(255,255,255,.3)" : "#d3dae8"} strokeWidth="5" />
        <path d="M160 0 L150 90" stroke={isMe ? "rgba(255,255,255,.3)" : "#d3dae8"} strokeWidth="4" />
        <rect x="170" y="8" width="34" height="22" rx="2" fill={isMe ? "rgba(255,255,255,.22)" : "#dfe5f0"} />
        <rect x="20" y="12" width="26" height="18" rx="2" fill={isMe ? "rgba(255,255,255,.22)" : "#dfe5f0"} />
        <circle cx="120" cy="42" r="12" fill="#ef4444" opacity=".25" />
        <path d="M120 30a9 9 0 0 1 9 9c0 6.5-9 15-9 15s-9-8.5-9-15a9 9 0 0 1 9-9z" fill="#ef4444" />
        <circle cx="120" cy="39" r="3.4" fill="#fff" />
      </svg>
    </button>
  );
};

interface Props {
  convId: string;
  onPreviewImage: (url: string) => void;
  onForward: (ids: string[]) => void;
  onShowProfile: (uid2: string) => void;
  onGroupInfo: (gid: string) => void;
  onVideo: (m: Message) => void;
  onGoBack: () => void;
  onSearch: () => void;
}

export default function ChatWindow({ convId, onPreviewImage, onForward, onShowProfile, onGroupInfo, onVideo, onGoBack, onSearch }: Props) {
  const app = useApp();
  const { me, messages, users, groups, meta, typing, send, recall, delMsg, toggleFav, favorites, setDraft, togglePin, toggleMute, startCall, convOf } = app;
  const info = convOf(convId)!;
  const group = info.group;
  const peer = info.peer;
  const myMeta = meta[convId] || { lastRead: 0 };

  const [quote, setQuote] = useState<Message | null>(null);
  const [emojiOpen, setEmojiOpen] = useState<"emoji" | "sticker" | null>(null);
  const [customStickers, setCustomStickers] = useState<string[]>([]);
  const [mention, setMention] = useState<{ q: string; start: number } | null>(null);
  const [recOpen, setRecOpen] = useState(false);
  const [recSec, setRecSec] = useState(0);
  const [locOpen, setLocOpen] = useState(false);
  const [loc, setLoc] = useState({ lat: "41.8057", lng: "123.4315", label: "辽宁广播电视台" });
  const [uploading, setUploading] = useState<{ name: string; pct: number } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(true);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const imgInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const vidInput = useRef<HTMLInputElement>(null);
  const stickerInput = useRef<HTMLInputElement>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const recStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  /* 打开录音弹窗时申请麦克风并开始真实录音 */
  useEffect(() => {
    if (!recOpen) return;
    let dead = false;
    (async () => {
      try {
        const st = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (dead) { st.getTracks().forEach((t) => t.stop()); return; }
        recStreamRef.current = st;
        const mr = new MediaRecorder(st);
        chunksRef.current = [];
        mr.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
        mr.start();
        recRef.current = mr;
      } catch {
        if (!dead) { app.toast("无法访问麦克风，录音已取消", "err"); setRecOpen(false); }
      }
    })();
    return () => { dead = true; };
  }, [recOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const draft = myMeta.draft || "";

  /* 正在输入事件（真实广播给对端会话） */
  useEffect(() => {
    if (draft && taRef.current === document.activeElement) app.sendTyping(convId);
  }, [draft, convId]); // eslint-disable-line react-hooks/exhaustive-deps
  const isGroup = !!group;
  const memberNames = useMemo(() => (group ? group.memberIds.map((id) => users.find((u) => u.id === id)?.name || "").filter(Boolean) : []), [group, users]);

  const visible = useMemo(
    () => messages.filter((m) => m.convId === convId && !(m.deletedFor || []).includes(me!.id) && !app.blocked.includes(m.senderId)),
    [messages, convId, me, app.blocked],
  );

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [visible.length, typing[convId], convId]);

  useEffect(() => { setQuote(null); setEmojiOpen(null); setNoticeOpen(true); }, [convId]);

  /* 录音计时 */
  useEffect(() => {
    if (!recOpen) return;
    setRecSec(0);
    const iv = window.setInterval(() => setRecSec((s) => s + 1), 1000);
    return () => clearInterval(iv);
  }, [recOpen]);

  const autoGrow = () => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 138) + "px";
  };

  const detectMention = (val: string) => {
    if (!isGroup) { setMention(null); return; }
    const caret = taRef.current?.selectionStart ?? val.length;
    const upto = val.slice(0, caret);
    const m = /@([^\s@]*)$/.exec(upto);
    if (m) setMention({ q: m[1], start: caret - m[0].length });
    else setMention(null);
  };

  const pickMention = (name: string) => {
    const el = taRef.current!;
    const caret = el.selectionStart ?? draft.length;
    const nv = draft.slice(0, mention!.start) + "@" + name + " " + draft.slice(caret);
    setDraft(convId, nv);
    setMention(null);
    requestAnimationFrame(() => { el.focus(); el.selectionStart = el.selectionEnd = mention!.start + name.length + 2; });
  };

  const doSend = () => {
    const text = draft.trim();
    if (!text) return;
    const mentions = isGroup ? memberNames.filter((n) => text.includes("@" + n)) : undefined;
    if (group?.muteAll && group.ownerId !== me!.id && !group.adminIds.includes(me!.id) && me!.role !== "super") return;
    send(convId, { type: "text", text, quoteId: quote?.id, mentions });
    setQuote(null);
    requestAnimationFrame(autoGrow);
  };

  /* 真实文件发送：FileReader 真实读取进度 → IndexedDB 落盘 → 广播消息 */
  const sendFiles = async (files: FileList | File[], kind?: "image" | "video" | "file") => {
    const arr = Array.from(files);
    if (!arr.length) return;
    for (const f of arr) {
      if (f.size > MAX_FILE_MB * 1048576) { app.toast(`「${f.name}」超过 1GB 上限，已拒绝发送`, "err"); continue; }
      const type = kind === "image" || f.type.startsWith("image/") ? "image" : kind === "video" || f.type.startsWith("video/") ? "video" : "file";
      setUploading({ name: f.name, pct: 0 });
      try {
        await app.sendFile(convId, f, type, (pct) => setUploading({ name: f.name, pct }));
        app.toast(`「${f.name}」已发送`, "ok");
      } catch { app.toast(`「${f.name}」写入本地存储失败`, "err"); }
    }
    setUploading(null);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (mention) { const first = filteredMentions[0]; if (first) pickMention(first); } else doSend(); }
    if (e.key === "Escape") { setMention(null); setEmojiOpen(null); }
  };

  const onPaste = (e: React.ClipboardEvent) => {
    const items = Array.from(e.clipboardData.items);
    const imgs = items.filter((i) => i.type.startsWith("image/")).map((i) => i.getAsFile()).filter(Boolean) as File[];
    if (imgs.length) { e.preventDefault(); sendFiles(imgs, "image"); app.toast("已通过 Ctrl+V 粘贴发送截图", "ok"); }
  };

  const filteredMentions = mention ? memberNames.filter((n) => n.toLowerCase().includes(mention.q.toLowerCase())) : [];

  const canRecall = (m: Message) => (m.senderId === me!.id && Date.now() - m.time < 2 * 60e3) || me!.role === "super";
  const isFav = (id: string) => favorites.some((f) => f.msgId === id && f.by === me!.id);

  const download = (m: Message) => { app.downloadFile(m); };

  /* ================= 渲染 ================= */
  const rows: React.ReactNode[] = [];
  let prev = 0;
  for (const m of visible) {
    if (m.time - prev > 5 * 60e3) rows.push(
      <div key={"t" + m.id} className="my-3 flex justify-center"><span className="rounded-full bg-slate-200/70 px-2.5 py-0.5 font-mono text-[10.5px] text-slate-500 dark:bg-night3 dark:text-slate-400">{timeLabel(m.time)}</span></div>,
    );
    prev = m.time;
    const sender = users.find((u) => u.id === m.senderId);
    const isMe = m.senderId === me!.id;

    if (m.type === "system" || m.recalled) {
      rows.push(
        <div key={m.id} className="msg-in my-2 flex justify-center px-6">
          <span className="max-w-[80%] rounded-full bg-slate-200/60 px-3 py-1 text-center text-[11.5px] leading-relaxed text-slate-500 dark:bg-night3/80 dark:text-slate-400">
            {m.recalled ? `${isMe ? "你" : sender?.name || "对方"} 撤回了一条消息` : m.text}
          </span>
        </div>,
      );
      continue;
    }
    if (m.type === "notice") {
      rows.push(
        <div key={m.id} className="msg-in my-2.5 flex justify-center px-6">
          <div className="flex max-w-[85%] items-start gap-2 rounded-xl border border-amber-200/70 bg-amber-50 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300">
            <IMegaphone size={15} className="mt-0.5 shrink-0" /><span>{m.text}</span>
          </div>
        </div>,
      );
      continue;
    }

    const quoted = m.quoteId ? messages.find((x) => x.id === m.quoteId) : null;

    const body = (() => {
      switch (m.type) {
        case "image":
          return <BlobImg idb={m.fileMeta?.idb} url={m.fileMeta?.url} alt={m.fileMeta?.name}
            onClick={() => { if (m.fileMeta?.idb) blobUrl(m.fileMeta.idb).then((u) => u && onPreviewImage(u)); else if (m.fileMeta?.url) onPreviewImage(m.fileMeta.url); }}
            className="max-h-[240px] max-w-[240px] cursor-zoom-in rounded-lg object-cover shadow-sm transition hover:brightness-95" />;
        case "video":
          return (
            <button onClick={() => onVideo(m)} className="group relative block overflow-hidden rounded-lg">
              <BlobImg idb={m.fileMeta?.idb} url={m.fileMeta?.url} className="h-[150px] w-[230px] object-cover" />
              <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition group-hover:bg-black/35">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-lg transition group-hover:scale-110"><IPlay size={20} /></span>
              </span>
              <span className="absolute bottom-1.5 right-2 rounded bg-black/55 px-1.5 font-mono text-[10.5px] text-white">{m.duration || 0}s</span>
            </button>
          );
        case "voice": return <VoiceBar m={m} isMe={isMe} />;
        case "location": return <LocCard m={m} isMe={isMe} />;
        case "merged":
          return (
            <div className="w-[230px]">
              <div className="text-[13px] font-bold">{m.text}</div>
              <div className={`mt-1.5 space-y-1 border-t pt-1.5 text-[12px] ${isMe ? "border-white/25 text-white/85" : "border-slate-200 text-slate-500 dark:border-night3 dark:text-slate-400"}`}>
                {(m.items || []).slice(0, 4).map((it, i) => (
                  <div key={i} className="truncate">{it.senderName}：{it.text}</div>
                ))}
                {(m.items || []).length > 4 && <div>… 共 {m.items!.length} 条</div>}
              </div>
              <div className={`mt-1.5 border-t pt-1 text-[11px] ${isMe ? "border-white/25 text-white/70" : "border-slate-200 text-slate-400 dark:border-night3"}`}>聊天记录</div>
            </div>
          );
        case "file":
          return (
            <div className="flex w-[240px] items-center gap-3 py-0.5">
              <FileIcon name={m.fileMeta!.name} mime={m.fileMeta!.mime} size={34} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-bold">{m.fileMeta!.name}</div>
                <div className={`mt-0.5 font-mono text-[11px] ${isMe ? "text-white/70" : "text-slate-400"}`}>{fmtSize(m.fileMeta!.size)}</div>
              </div>
              <button onClick={() => download(m)} title="下载" className={`rounded-lg p-2 transition hover:scale-110 ${isMe ? "bg-white/20 text-white hover:bg-white/30" : "grad-soft text-brandv hover:opacity-80"}`}><IDownload size={17} /></button>
            </div>
          );
        default:
          return <div className="whitespace-pre-wrap break-words text-[14px] leading-relaxed">{rich(m.text)}</div>;
      }
    })();

    rows.push(
      <div key={m.id} className={`msg-in group flex gap-2.5 px-4 py-1 ${isMe ? "flex-row-reverse" : ""}`}>
        <button onClick={() => !isMe && onShowProfile(m.senderId)} className="mt-0.5 self-start">
          <Avatar user={isMe ? me! : sender} size={36} />
        </button>
        <div className={`relative flex max-w-[62%] flex-col ${isMe ? "items-end" : "items-start"}`}>
          {isGroup && !isMe && (
            <div className="mb-1 flex items-center gap-1.5 px-1">
              <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400">{sender?.name}</span>
              {group?.ownerId === m.senderId && <span className="grad-brand rounded px-1 py-px text-[9.5px] font-bold text-white">群主</span>}
              {group?.adminIds.includes(m.senderId) && <span className="rounded bg-amber-100 px-1 py-px text-[9.5px] font-bold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">管理</span>}
            </div>
          )}
          <div className={`relative rounded-2xl px-3.5 py-2.5 shadow-sm transition-shadow group-hover:shadow-md ${isMe ? "grad-brand text-white" : "border border-slate-200/70 bg-white text-ink dark:border-night3 dark:bg-night3 dark:text-slate-100"} ${isMe ? "rounded-tr-md" : "rounded-tl-md"}`}>
            {quoted && (
              <div className={`mb-2 rounded-lg border-l-[3px] px-2.5 py-1.5 text-[12px] leading-snug ${isMe ? "border-white/50 bg-white/15 text-white/90" : "border-brandv bg-slate-50 text-slate-500 dark:bg-night/60 dark:text-slate-400"}`}>
                <span className="font-bold">{users.find((u) => u.id === quoted.senderId)?.name}：</span>
                {quoted.type === "text" ? quoted.text.slice(0, 60) : `[${quoted.type === "image" ? "图片" : quoted.type === "file" ? "文件" : quoted.type === "voice" ? "语音" : "消息"}]`}
              </div>
            )}
            {body}
          </div>
          <div className={`mt-1 flex items-center gap-1.5 px-1 font-mono text-[10.5px] text-slate-400 dark:text-slate-500`}>
            <span>{fmtTime(m.time)}</span>
            {isMe && !isGroup && (
              <span className={m.status === "read" ? "text-brandv" : ""}>{m.status === "read" ? "已读" : "未读"}</span>
            )}
            {isMe && isGroup && m.status === "read" && <span className="text-brandv">2 人已读</span>}
          </div>
          {/* 悬停操作条 */}
          <div className={`absolute -top-3.5 z-10 hidden items-center gap-0.5 rounded-full border border-slate-200/80 bg-white px-1 py-0.5 shadow-lg group-hover:flex dark:border-night3 dark:bg-night2 ${isMe ? "right-0" : "left-0"}`}>
            {m.type === "text" && <ActionBtn title="复制" onClick={() => { navigator.clipboard?.writeText(m.text).catch(() => undefined); app.toast("已复制", "ok"); }}><ICopy size={13.5} /></ActionBtn>}
            <ActionBtn title="引用" onClick={() => { setQuote(m); taRef.current?.focus(); }}><IQuote size={13.5} /></ActionBtn>
            <ActionBtn title="转发" onClick={() => onForward([m.id])}><IForward size={13.5} /></ActionBtn>
            <ActionBtn title={isFav(m.id) ? "取消收藏" : "收藏"} onClick={() => toggleFav(m.id)}>{isFav(m.id) ? <IStarFill size={13.5} className="text-amber-400" /> : <IStar size={13.5} />}</ActionBtn>
            {canRecall(m) && <ActionBtn title="撤回" onClick={() => recall(m.id)}><IUndo size={13.5} /></ActionBtn>}
            <ActionBtn title="删除" onClick={() => delMsg(m.id)}><ITrash size={13.5} /></ActionBtn>
          </div>
        </div>
      </div>,
    );
  }

  const mutedForMe = isGroup && (group!.muteAll || group!.mutedIds.includes(me!.id)) && group!.ownerId !== me!.id && !group!.adminIds.includes(me!.id) && me!.role !== "super";

  return (
    <div className="relative flex h-full min-w-0 flex-col"
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files.length) sendFiles(e.dataTransfer.files); }}>

      {/* 头部 */}
      <div className="flex h-[58px] shrink-0 items-center gap-3 border-b border-slate-200/70 bg-white/85 px-4 backdrop-blur dark:border-night3 dark:bg-night2/85">
        <button onClick={onGoBack} className="rounded-lg p-1.5 text-slate-400 hoverable md:hidden"><IClose size={18} /></button>
        <button onClick={() => (isGroup ? onGroupInfo(group!.id) : onShowProfile(peer!.id))} className="flex min-w-0 items-center gap-3 text-left">
          {isGroup ? <Avatar group={group} size={38} /> : <Avatar user={peer} size={38} dot />}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-[15px] font-bold text-ink dark:text-slate-100">{info.title}</span>
              {isGroup && <span className="shrink-0 rounded bg-slate-100 px-1.5 py-px font-mono text-[10.5px] text-slate-500 dark:bg-night3 dark:text-slate-400">{group!.memberIds.length}人</span>}
            </div>
            <div className="flex items-center gap-1.5 text-[11.5px] text-slate-400">
              {isGroup ? (group!.notice ? "已发布群公告" : "内部群聊 · 局域网直连") : (
                <>{peer!.online ? <span className="text-emerald-500">在线 · {peer!.devices.includes("mobile") ? "手机端" : "电脑端"}</span> : <span>离线</span>}</>
              )}
            </div>
          </div>
        </button>
        <div className="ml-auto flex items-center gap-1">
          <HeaderBtn title={isGroup ? "群语音通话" : "语音通话"} onClick={() => startCall(isGroup ? group!.ownerId : peer!.id, "audio", isGroup, group?.id)}><IPhone size={17} /></HeaderBtn>
          <HeaderBtn title={isGroup ? "群视频会议" : "视频通话"} onClick={() => startCall(isGroup ? group!.ownerId : peer!.id, "video", isGroup, group?.id)}><ICam size={18} /></HeaderBtn>
          <HeaderBtn title={isGroup ? "群内消息搜索" : "搜索聊天记录"} onClick={onSearch}><ISearch size={16.5} /></HeaderBtn>
          <HeaderBtn title={myMeta.pinned ? "取消置顶" : "置顶会话"} active={myMeta.pinned} onClick={() => { togglePin(convId); app.toast(myMeta.pinned ? "已取消置顶" : "已置顶会话", "ok"); }}><IPin size={16.5} /></HeaderBtn>
          <HeaderBtn title={myMeta.muted ? "取消免打扰" : "消息免打扰"} active={myMeta.muted} onClick={() => { toggleMute(convId); app.toast(myMeta.muted ? "已取消免打扰" : "已开启免打扰（仍保留未读红点）", "info"); }}><IBellOff size={16.5} /></HeaderBtn>
          {isGroup && <HeaderBtn title="群资料" onClick={() => onGroupInfo(group!.id)}><IMore size={17} /></HeaderBtn>}
        </div>
      </div>

      {/* 群公告条 */}
      {isGroup && group!.notice && noticeOpen && (
        <div className="a-fade-up flex items-center gap-2 border-b border-amber-100 bg-amber-50/80 px-4 py-2 text-[12.5px] text-amber-800 dark:border-amber-500/15 dark:bg-amber-500/10 dark:text-amber-300">
          <IMegaphone size={14} className="shrink-0" />
          <span className="min-w-0 flex-1 truncate font-medium">公告：{group!.notice}</span>
          <button onClick={() => setNoticeOpen(false)} className="shrink-0 rounded p-0.5 hover:bg-amber-100 dark:hover:bg-amber-500/20"><IClose size={13} /></button>
        </div>
      )}

      {/* 消息区 */}
      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto py-3">
        {rows.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
            <ISend size={30} className="opacity-30" />
            <div className="text-[13px]">暂无消息，打个招呼吧</div>
          </div>
        )}
        {rows}
        {typing[convId] && (
          <div className="msg-in flex items-center gap-2.5 px-4 py-1">
            <Avatar user={users.find((u) => u.id === peer?.id)} size={36} />
            <div className="flex items-center gap-1 rounded-2xl rounded-tl-md border border-slate-200/70 bg-white px-4 py-3 dark:border-night3 dark:bg-night3">
              {[0, 1, 2].map((i) => <span key={i} className="type-dot h-1.5 w-1.5 rounded-full bg-slate-400" style={{ animationDelay: `${i * 0.18}s` }} />)}
            </div>
          </div>
        )}
      </div>

      {/* 引用条 */}
      {quote && (
        <div className="a-fade-up mx-4 mb-1 flex items-center gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-[12px] text-slate-500 dark:border-night3 dark:bg-night3/70 dark:text-slate-400">
          <IQuote size={14} className="shrink-0 text-brandv" />
          <span className="min-w-0 flex-1 truncate">引用 {users.find((u) => u.id === quote.senderId)?.name}：{quote.type === "text" ? quote.text : `[${quote.type}]`}</span>
          <button onClick={() => setQuote(null)} className="rounded p-0.5 hover:bg-slate-200 dark:hover:bg-night3"><IClose size={13} /></button>
        </div>
      )}

      {/* 上传进度 */}
      {uploading && (
        <div className="mx-4 mb-1 rounded-lg border border-slate-200/80 bg-white px-3 py-2 dark:border-night3 dark:bg-night3">
          <div className="mb-1.5 flex justify-between text-[11.5px] text-slate-500 dark:text-slate-400">
            <span className="truncate">正在内网直传「{uploading.name}」…</span><span className="font-mono">{Math.floor(uploading.pct)}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-night">
            <div className="grad-brand-h h-full rounded-full transition-all duration-150" style={{ width: `${uploading.pct}%` }} />
          </div>
        </div>
      )}

      {/* 工具栏 + 输入框 */}
      <div className="shrink-0 border-t border-slate-200/70 bg-white px-4 pb-3.5 pt-2 dark:border-night3 dark:bg-night2">
        <div className="mb-1.5 flex items-center gap-0.5">
          <ToolBtn title="表情" active={!!emojiOpen} onClick={() => setEmojiOpen(emojiOpen ? null : "emoji")}><ISmile size={19} /></ToolBtn>
          <ToolBtn title="发送图片（可 Ctrl+V 粘贴截图）" onClick={() => imgInput.current?.click()}><IImage size={18.5} /></ToolBtn>
          <ToolBtn title="发送文件（≤1GB）" onClick={() => fileInput.current?.click()}><IFile size={18} /></ToolBtn>
          <ToolBtn title="发送视频" onClick={() => vidInput.current?.click()}><IVideo size={18.5} /></ToolBtn>
          <ToolBtn title="语音消息" onClick={() => setRecOpen(true)}><IMic size={18} /></ToolBtn>
          <ToolBtn title="发送位置" onClick={() => setLocOpen(true)}><ILocation size={18} /></ToolBtn>
          {isGroup && <ToolBtn title="@成员" onClick={() => { setDraft(convId, draft + "@"); requestAnimationFrame(() => { taRef.current?.focus(); detectMention(draft + "@"); }); }}><IAt size={18} /></ToolBtn>}
          <span className="ml-auto hidden font-mono text-[10px] text-slate-300 dark:text-slate-600 sm:block">Enter 发送 · Shift+Enter 换行 · 拖拽文件直传</span>
        </div>
        <div className="flex items-end gap-2.5">
          <textarea
            ref={taRef}
            rows={1}
            disabled={mutedForMe}
            placeholder={mutedForMe ? (group!.muteAll ? "全员禁言中，仅群主和管理员可发言" : "你已被禁言") : "输入消息… 支持拖拽文件、粘贴截图"}
            value={draft}
            onChange={(e) => { setDraft(convId, e.target.value); autoGrow(); detectMention(e.target.value); }}
            onKeyDown={onKey}
            onPaste={onPaste}
            className="field max-h-[138px] min-h-[42px] flex-1 resize-none leading-relaxed disabled:cursor-not-allowed disabled:opacity-60"
          />
          <button onClick={doSend} disabled={!draft.trim()}
            className="grad-brand flex h-[42px] w-[74px] shrink-0 items-center justify-center gap-1.5 rounded-xl text-white shadow-md shadow-indigo-500/20 transition-all duration-150 enabled:hover:scale-[1.04] enabled:active:scale-95 disabled:opacity-40 disabled:saturate-50">
            <span className="text-[13.5px] font-bold">发送</span><ISend size={15} />
          </button>
        </div>
      </div>

      {/* @ 成员浮层 */}
      {mention && isGroup && (
        <div className="a-pop absolute bottom-[122px] left-4 z-30 w-[220px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-night3 dark:bg-night2">
          <div className="border-b border-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-400 dark:border-night3">选择成员（{filteredMentions.length}）</div>
          <div className="max-h-[180px] overflow-y-auto py-1">
            {filteredMentions.map((n) => (
              <button key={n} onClick={() => pickMention(n)} className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] hoverable">
                <IAt size={13} className="text-brandv" />{n}
              </button>
            ))}
            {filteredMentions.length === 0 && <div className="px-3 py-3 text-center text-[12px] text-slate-400">无匹配成员</div>}
          </div>
        </div>
      )}

      {/* 表情面板 */}
      {emojiOpen && (
        <div className="a-pop absolute bottom-[122px] left-4 z-30 w-[330px] rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-night3 dark:bg-night2">
          <div className="mb-2 flex items-center gap-1 border-b border-slate-100 pb-2 dark:border-night3">
            <button onClick={() => setEmojiOpen("emoji")} className={`rounded-lg px-2.5 py-1 text-[12px] font-bold ${emojiOpen === "emoji" ? "grad-brand text-white" : "text-slate-500 hoverable"}`}>矢量表情</button>
            <button onClick={() => setEmojiOpen("sticker")} className={`rounded-lg px-2.5 py-1 text-[12px] font-bold ${emojiOpen === "sticker" ? "grad-brand text-white" : "text-slate-500 hoverable"}`}>贴图</button>
            <span className="ml-auto font-mono text-[10px] text-slate-300 dark:text-slate-600">SVG · 非字符</span>
          </div>
          {emojiOpen === "emoji" ? (
            <div className="grid grid-cols-6 gap-1">
              {EMOJIS.map((e) => (
                <button key={e.key} title={e.label} onClick={() => { setDraft(convId, draft + `[${e.key}]`); taRef.current?.focus(); }}
                  className="flex h-11 items-center justify-center rounded-lg p-1.5 transition hover:scale-110 hover:bg-slate-100 dark:hover:bg-night3">
                  <span className="h-7 w-7">{e.el}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {[...STICKERS, ...customStickers.map((u, i) => ({ k: `自定义${i + 1}`, url: u }))].map((s, i) => (
                <button key={i} title={s.k} onClick={() => { send(convId, { type: "image", text: s.k, fileMeta: { name: `${s.k}.png`, size: 102400, mime: "image/png", url: s.url } }); setEmojiOpen(null); }}
                  className="overflow-hidden rounded-lg border border-slate-100 transition hover:scale-105 dark:border-night3">
                  <img src={s.url} alt={s.k} className="h-[68px] w-full object-cover" />
                </button>
              ))}
              <button onClick={() => stickerInput.current?.click()} className="flex h-[68px] flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 text-slate-400 transition hover:border-brandv hover:text-brandv dark:border-night3">
                <IImage size={18} /><span className="text-[10px]">自定义</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* 录音弹窗 */}
      {recOpen && (
        <div className="a-overlay fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[3px]" onMouseDown={(e) => { if (e.target === e.currentTarget) setRecOpen(false); }}>
          <div className="a-pop w-[320px] rounded-2xl bg-white p-6 text-center dark:bg-night2">
            <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-red-500/15" style={{ animation: "ripple 1.6s ease-out infinite" }} />
              <span className="absolute inset-0 rounded-full bg-red-500/15" style={{ animation: "ripple 1.6s ease-out infinite .5s" }} />
              <span className="grad-brand relative flex h-16 w-16 items-center justify-center rounded-full text-white shadow-lg"><IMic size={26} /></span>
            </div>
            <div className="mt-3 flex items-center justify-center gap-2 font-mono text-2xl font-bold text-ink dark:text-slate-100">
              <span className="rec-dot h-2.5 w-2.5 rounded-full bg-red-500" />
              {String(Math.floor(recSec / 60)).padStart(2, "0")}:{String(recSec % 60).padStart(2, "0")}
            </div>
            <div className="mt-2 flex h-8 items-center justify-center gap-[3px]">
              {Array.from({ length: 22 }).map((_, i) => (
                <span key={i} className="wave-bar w-[3.5px] rounded-full bg-brandv" style={{ height: 8 + (i % 5) * 4, animationDelay: `${i * 0.06}s` }} />
              ))}
            </div>
            <div className="mt-5 flex justify-center gap-3">
              <button onClick={() => {
                const mr = recRef.current;
                recStreamRef.current?.getTracks().forEach((t) => t.stop());
                if (mr && mr.state !== "inactive") mr.stop();
                recRef.current = null; setRecOpen(false);
              }} className="rounded-xl bg-slate-100 px-5 py-2 text-[13.5px] font-bold text-slate-500 hoverable dark:bg-night3 dark:text-slate-300">取消</button>
              <button onClick={() => {
                if (recSec < 1) { app.toast("录音时间太短", "warn"); return; }
                const mr = recRef.current; const rs = recStreamRef.current; const sec = recSec;
                const finish = () => {
                  rs?.getTracks().forEach((t) => t.stop());
                  const blob = new Blob(chunksRef.current, { type: "audio/webm" });
                  if (blob.size) { app.sendVoice(convId, blob, sec); app.toast("语音已发送", "ok"); }
                  setRecOpen(false);
                };
                if (mr && mr.state !== "inactive") { mr.onstop = finish; mr.stop(); } else finish();
                recRef.current = null;
              }} className="grad-brand rounded-xl px-6 py-2 text-[13.5px] font-bold text-white shadow-md">发送语音</button>
            </div>
          </div>
        </div>
      )}

      {/* 位置弹窗 */}
      {locOpen && (
        <div className="a-overlay fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[3px]" onMouseDown={(e) => { if (e.target === e.currentTarget) setLocOpen(false); }}>
          <div className="a-pop w-[380px] rounded-2xl bg-white dark:bg-night2">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-night3">
              <span className="text-[15px] font-bold text-ink dark:text-slate-100">发送位置</span>
              <button onClick={() => setLocOpen(false)} className="rounded-lg p-1 text-slate-400 hoverable"><IClose size={16} /></button>
            </div>
            <div className="p-5">
              <div className="relative overflow-hidden rounded-xl">
                <LocCard m={{ ...({} as Message), loc: { lat: parseFloat(loc.lat) || 0, lng: parseFloat(loc.lng) || 0, label: loc.label || "自定义位置" } } as Message} isMe={false} />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <label className="block"><span className="mb-1 block text-[11.5px] font-bold text-slate-400">纬度 lat</span><input className="field font-mono" value={loc.lat} onChange={(e) => setLoc({ ...loc, lat: e.target.value })} /></label>
                <label className="block"><span className="mb-1 block text-[11.5px] font-bold text-slate-400">经度 lng</span><input className="field font-mono" value={loc.lng} onChange={(e) => setLoc({ ...loc, lng: e.target.value })} /></label>
              </div>
              <label className="mt-2.5 block"><span className="mb-1 block text-[11.5px] font-bold text-slate-400">位置名称</span><input className="field" value={loc.label} onChange={(e) => setLoc({ ...loc, label: e.target.value })} /></label>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-400">已自动定位到本机位置；定位失败时可手动输入经纬度。</p>
              <button onClick={() => { send(convId, { type: "location", text: "", loc: { lat: parseFloat(loc.lat) || 0, lng: parseFloat(loc.lng) || 0, label: loc.label || "自定义位置" } }); setLocOpen(false); }}
                className="grad-brand mt-4 w-full rounded-xl py-2.5 text-[14px] font-bold text-white shadow-md">发送位置</button>
            </div>
          </div>
        </div>
      )}

      {/* 拖拽遮罩 */}
      {dragOver && (
        <div className="a-overlay pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-brandv/10 backdrop-blur-[2px]">
          <div className="grad-brand rounded-2xl px-8 py-5 text-center text-white shadow-2xl">
            <IUploadBig />
            <div className="mt-2 text-[15px] font-bold">松开发送文件</div>
            <div className="text-[11.5px] text-white/75">局域网 P2P 直传 · 跑满内网带宽</div>
          </div>
        </div>
      )}

      <input ref={imgInput} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { if (e.target.files) sendFiles(e.target.files, "image"); e.target.value = ""; }} />
      <input ref={vidInput} type="file" accept="video/*" multiple className="hidden" onChange={(e) => { if (e.target.files) sendFiles(e.target.files, "video"); e.target.value = ""; }} />
      <input ref={fileInput} type="file" multiple className="hidden" onChange={(e) => { if (e.target.files) sendFiles(e.target.files); e.target.value = ""; }} />
      <input ref={stickerInput} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setCustomStickers((c) => [...c, URL.createObjectURL(f)]); app.toast("自定义表情已添加", "ok"); } e.target.value = ""; }} />
    </div>
  );
}

const IUploadBig = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mx-auto">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 8l5-5 5 5M12 3v12" />
  </svg>
);

const ActionBtn = ({ title, onClick, children }: { title: string; onClick: () => void; children: React.ReactNode }) => (
  <button title={title} onClick={onClick} className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-brandv dark:hover:bg-night3">{children}</button>
);
const ToolBtn = ({ title, onClick, children, active }: { title: string; onClick: () => void; children: React.ReactNode; active?: boolean }) => (
  <button title={title} onClick={onClick} className={`rounded-lg p-1.5 transition hover:bg-slate-100 dark:hover:bg-night3 ${active ? "text-brandv" : "text-slate-500 dark:text-slate-400"}`}>{children}</button>
);
const HeaderBtn = ({ title, onClick, children, active }: { title: string; onClick: () => void; children: React.ReactNode; active?: boolean }) => (
  <button title={title} onClick={onClick} className={`rounded-lg p-2 transition hover:bg-slate-100 dark:hover:bg-night3 ${active ? "text-brandv" : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"}`}>{children}</button>
);
