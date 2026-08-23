import React, { useMemo, useState } from "react";
import type { Message, ViewTab } from "../types";
import { useApp } from "../store";
import { Avatar, Badge, BlobImg, DeviceIcons, RoleTag, SectionTitle } from "./ui";
import {
  IBellOff, IBroom, IChevD, IChevR, IFile, IImage, ILocation, IMic, IPin, IPlus,
  ISearch, IStarFill, IUsers, IVideo, IFileAudio, IClock, IFolder,
} from "../icons";
import { DEPARTMENTS, dmId, fileKind, fmtSize, lastActiveLabel, timeLabel, dayLabel, fmtTime, gId } from "../data";

const preview = (m: Message | undefined, isGroup: boolean, senderName?: string) => {
  if (!m) return "暂无消息";
  if (m.recalled) return "撤回了一条消息";
  const pfx = isGroup && senderName ? `${senderName}: ` : "";
  switch (m.type) {
    case "text": return pfx + m.text.replace(/\[([^\]]{1,8})\]/g, "[$1]");
    case "image": return pfx + "[图片]";
    case "video": return pfx + "[视频]";
    case "voice": return pfx + "[语音]";
    case "file": return pfx + `[文件] ${m.fileMeta?.name || ""}`;
    case "location": return pfx + "[位置]";
    case "merged": return pfx + "[聊天记录]";
    case "notice": return "[通知] " + m.text;
    case "system": return m.text;
    default: return pfx + m.text;
  }
};

export default function MidPanel({
  tab, onOpenConv, onNewGroup, onShowProfile,
}: { tab: ViewTab; onOpenConv: (id: string) => void; onNewGroup: () => void; onShowProfile: (id: string) => void }) {
  const app = useApp();
  const { me, messages, users, groups, meta, activeConvId, unreadOf, favorites, blocked } = app;
  const [q, setQ] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [fileCat, setFileCat] = useState<"all" | "img" | "video" | "audio" | "doc" | "other">("all");

  /* ---------- 会话列表 ---------- */
  const convs = useMemo(() => {
    const ids = new Set<string>();
    messages.forEach((m) => ids.add(m.convId));
    Object.keys(meta).forEach((k) => ids.add(k));
    const list = Array.from(ids)
      .map((id) => {
        const isG = id.startsWith("g:");
        const grp = isG ? groups.find((g) => gId(g.id) === id) : undefined;
        if (isG && (!grp || !grp.memberIds.includes(me!.id))) return null;
        if (!isG) {
          const peerId = id.replace("dm:", "").split(":").find((x) => x !== me!.id);
          const peer = users.find((u) => u.id === peerId);
          if (!peer || blocked.includes(peer.id)) return null;
        }
        const msgs = messages.filter((m) => m.convId === id);
        const last = msgs[msgs.length - 1];
        const peerName = last ? users.find((u) => u.id === last.senderId)?.name : "";
        return {
          id, isG, last, title: isG ? grp!.name : users.find((u) => u.id === id.replace("dm:", "").split(":").find((x) => x !== me!.id))?.name || "会话",
          hue: isG ? grp!.hue : users.find((u) => u.id === id.replace("dm:", "").split(":").find((x) => x !== me!.id))?.hue || 0,
          avatarUrl: isG ? grp!.avatarUrl : users.find((u) => u.id === id.replace("dm:", "").split(":").find((x) => x !== me!.id))?.avatarUrl,
          peer: isG ? undefined : users.find((u) => u.id === id.replace("dm:", "").split(":").find((x) => x !== me!.id)),
          grp, unread: unreadOf(id), pinned: !!meta[id]?.pinned, muted: !!meta[id]?.muted,
          draft: meta[id]?.draft || "", time: last?.time || 0, peerName: last?.senderId === me!.id ? "" : peerName,
        };
      })
      .filter(Boolean) as NonNullable<ReturnType<typeof Array.prototype.map.call>>[];
    const ql = q.trim().toLowerCase();
    const filtered = ql
      ? (list as any[]).filter((c) => c.title.toLowerCase().includes(ql) || preview(c.last, c.isG, c.peerName).toLowerCase().includes(ql))
      : (list as any[]);
    return filtered.sort((a: any, b: any) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (a.isG !== b.isG) return a.isG ? -1 : 1; /* 群聊在单聊上方 */
      return b.time - a.time;
    });
  }, [messages, meta, groups, users, me, q, unreadOf, blocked]);

  /* ---------- 联系人 ---------- */
  const contacts = useMemo(() => {
    const ql = q.trim().toLowerCase();
    const all = users.filter((u) => u.id !== me!.id && !blocked.includes(u.id));
    if (ql) return all.filter((u) => u.name.toLowerCase().includes(ql) || u.department.toLowerCase().includes(ql) || u.employeeId.toLowerCase().includes(ql));
    return all;
  }, [users, me, q, blocked]);

  const starred = contacts.filter((u) => u.starred);
  const recent = useMemo(() => {
    const lastDm: Record<string, number> = {};
    messages.forEach((m) => { if (m.convId.startsWith("dm:") && m.convId.includes(me!.id)) { const other = m.convId.replace("dm:", "").split(":").find((x) => x !== me!.id)!; lastDm[other] = Math.max(lastDm[other] || 0, m.time); } });
    return contacts.filter((u) => lastDm[u.id]).sort((a, b) => (lastDm[b.id] || 0) - (lastDm[a.id] || 0)).slice(0, 5);
  }, [messages, contacts, me]);

  /* ---------- 收藏 ---------- */
  const favList = useMemo(() => favorites.filter((f) => f.by === me!.id).map((f) => ({ f, m: messages.find((m) => m.id === f.msgId) })).filter((x) => x.m).reverse(), [favorites, messages, me]);

  /* ---------- 文件 ---------- */
  const files = useMemo(() => {
    const myConvIds = new Set(
      messages.filter((m) => (m.convId.startsWith("g:") ? groups.some((g) => gId(g.id) === m.convId && g.memberIds.includes(me!.id)) : m.convId.includes(me!.id))).map((m) => m.convId),
    );
    const all = messages.filter((m) => myConvIds.has(m.convId) && m.fileMeta && !m.recalled);
    const ql = q.trim().toLowerCase();
    const mapped = all.map((m) => ({ m, kind: fileKind(m.fileMeta!.name, m.fileMeta!.mime) as "img" | "video" | "audio" | "doc" | "sheet" | "pdf" | "zip" | "other" }));
    const filtered = mapped.filter((x) => {
      if (ql && !x.m.fileMeta!.name.toLowerCase().includes(ql)) return false;
      if (fileCat === "all") return true;
      if (fileCat === "img") return x.kind === "img";
      if (fileCat === "video") return x.kind === "video";
      if (fileCat === "audio") return x.kind === "audio" || x.m.type === "voice";
      if (fileCat === "doc") return ["doc", "sheet", "pdf", "zip"].includes(x.kind);
      return x.kind === "other";
    });
    return filtered.sort((a, b) => b.m.time - a.m.time);
  }, [messages, groups, me, q, fileCat]);

  const totalSize = useMemo(() => files.reduce((s, x) => s + (x.m.fileMeta?.size || 0), 0), [files]);

  const TAB_TITLE: Record<ViewTab, string> = { chat: "消息", contacts: "通讯录", fav: "收藏夹", files: "文件" };

  return (
    <div className="flex h-full flex-col border-r border-slate-200/70 bg-paper dark:border-night3 dark:bg-night">
      {/* 头部 */}
      <div className="shrink-0 px-3.5 pb-2 pt-3.5">
        <div className="mb-2.5 flex items-center justify-between px-0.5">
          <span className="text-[16.5px] font-black text-ink dark:text-slate-100">{TAB_TITLE[tab]}</span>
          {tab === "chat" && (
            <button onClick={onNewGroup} title="发起群聊" className="grad-brand flex h-7 w-7 items-center justify-center rounded-lg text-white shadow-sm transition hover:scale-105 active:scale-95">
              <IPlus size={15} />
            </button>
          )}
        </div>
        <div className="relative">
          <ISearch size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} className="field pl-8"
            placeholder={tab === "contacts" ? "搜索姓名 / 部门 / 工号" : tab === "files" ? "搜索文件名" : "搜索会话与消息"} />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {/* ============ 会话 ============ */}
        {tab === "chat" && (
          <div className="space-y-0.5">
            {convs.length === 0 && <Empty text="暂无会话，从通讯录找同事聊聊" />}
            {(convs as any[]).map((c) => (
              <button key={c.id} onClick={() => onOpenConv(c.id)}
                className={`group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-all duration-150 ${activeConvId === c.id ? "grad-soft ring-1 ring-brandv/40" : "hover:bg-white dark:hover:bg-night2"} `}>
                <div className="relative">
                  {c.isG ? <Avatar group={c.grp} size={42} /> : <Avatar user={c.peer} size={42} dot />}
                  {c.pinned && <span className="absolute -left-1 -top-1 text-brandv"><IPin size={12} /></span>}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[13.5px] font-bold text-ink dark:text-slate-100">{c.title}</span>
                    <span className="shrink-0 font-mono text-[10px] text-slate-400">{c.last ? dayLabel(c.last.time) + " " + fmtTime(c.last.time) : ""}</span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-1.5">
                    <span className={`min-w-0 truncate text-[12px] ${c.draft ? "text-red-500 font-medium" : "text-slate-400 dark:text-slate-500"}`}>
                      {c.draft ? `草稿: ${c.draft}` : preview(c.last, c.isG, c.peerName)}
                    </span>
                    <span className="flex shrink-0 items-center gap-1">
                      {c.muted && <IBellOff size={12} className="text-slate-300 dark:text-slate-600" />}
                      {c.muted && c.unread > 0 && <span className="h-[8px] w-[8px] rounded-full bg-red-500" />}
                      {!c.muted && <Badge n={c.unread} />}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ============ 通讯录 ============ */}
        {tab === "contacts" && (
          <div className="space-y-3">
            {!q && starred.length > 0 && (
              <div>
                <SectionTitle>星标联系人</SectionTitle>
                {starred.map((u) => <UserRow key={u.id} id={u.id} onOpen={onOpenConv} onProfile={onShowProfile} />)}
              </div>
            )}
            {!q && recent.length > 0 && (
              <div>
                <SectionTitle>最近联系</SectionTitle>
                {recent.map((u) => <UserRow key={u.id} id={u.id} onOpen={onOpenConv} onProfile={onShowProfile} />)}
              </div>
            )}
            {(q ? ["搜索结果"] : DEPARTMENTS).map((dept) => {
              const list = q ? contacts : contacts.filter((u) => u.department === dept);
              if (!q && list.length === 0) return null;
              if (q && list.length === 0) return <Empty key={dept} text={`未找到与「${q}」相关的联系人`} />;
              return (
                <div key={dept}>
                  <button onClick={() => setCollapsed((c) => ({ ...c, [dept]: !c[dept] }))} className="mb-0.5 flex w-full items-center gap-1 px-1 text-left">
                    <SectionTitle extra={<span className="font-mono text-[10.5px] text-slate-400">{list.length}人</span>}>{dept}</SectionTitle>
                    <IChevD size={13} className={`-mt-2 ml-auto text-slate-400 transition-transform ${collapsed[dept] ? "-rotate-90" : ""}`} />
                  </button>
                  {!collapsed[dept] && list.map((u) => <UserRow key={u.id} id={u.id} onOpen={onOpenConv} onProfile={onShowProfile} />)}
                </div>
              );
            })}
          </div>
        )}

        {/* ============ 收藏 ============ */}
        {tab === "fav" && (
          <div className="space-y-1.5">
            {favList.length === 0 && <Empty text="还没有收藏，悬停消息点击星标收藏" />}
            {favList.map(({ f, m }) => (
              <div key={f.id} className="card group px-3 py-2.5 transition hover:shadow-md">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <IStarFill size={11} className="text-amber-400" />
                  <span className="font-bold text-slate-500 dark:text-slate-300">{users.find((u) => u.id === m!.senderId)?.name || "我"}</span>
                  <span className="font-mono">{timeLabel(f.time)}</span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-[13px] text-ink dark:text-slate-100">{preview(m, false)}</span>
                  <button onClick={() => { app.toggleFav(m!.id); }} className="shrink-0 rounded-lg p-1 text-slate-300 opacity-0 transition group-hover:opacity-100 hover:text-red-400 dark:text-slate-600" title="取消收藏">
                    <IBroom size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ============ 文件 ============ */}
        {tab === "files" && (
          <div className="space-y-2">
            <div className="card grad-soft flex items-center gap-3 px-3.5 py-3">
              <span className="text-brandv"><IFolder size={22} /></span>
              <div className="flex-1">
                <div className="text-[13px] font-bold text-ink dark:text-slate-100">本地文件库</div>
                <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{files.length} 个文件 · {fmtSize(totalSize)}</div>
              </div>
              <button onClick={async () => { const n = await app.cleanOrphans(); app.toast(n ? `已清理 ${n} 个无引用文件块` : "存储很干净，没有可清理的孤儿文件", "ok"); }} className="flex items-center gap-1 rounded-lg bg-white/70 px-2.5 py-1.5 text-[11.5px] font-bold text-slate-500 shadow-sm transition hover:text-brandv dark:bg-night3 dark:text-slate-300">
                <IBroom size={13} />清理
              </button>
            </div>
            <div className="flex flex-wrap gap-1 px-0.5">
              {([["all", "全部"], ["img", "图片"], ["video", "视频"], ["audio", "音频"], ["doc", "文档"], ["other", "其他"]] as const).map(([k, l]) => (
                <button key={k} onClick={() => setFileCat(k)} className={`rounded-full px-2.5 py-1 text-[11.5px] font-bold transition ${fileCat === k ? "grad-brand text-white shadow-sm" : "bg-white text-slate-500 hover:text-brandv dark:bg-night2 dark:text-slate-400"}`}>{l}</button>
              ))}
            </div>
            {files.length === 0 && <Empty text="该分类下暂无文件" />}
            <div className="space-y-1.5">
              {files.map(({ m, kind }) => (
                <div key={m.id} className="card flex items-center gap-2.5 px-3 py-2.5 transition hover:shadow-md">
                  {m.type === "image" ? (
                    <BlobImg idb={m.fileMeta?.idb} url={m.fileMeta?.url} className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                  ) : m.type === "video" ? (
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg">
                      <BlobImg idb={m.fileMeta?.idb} url={m.fileMeta?.url} className="h-full w-full object-cover" />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white"><IVideo size={15} /></span>
                    </div>
                  ) : m.type === "voice" ? (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg grad-soft text-brandv"><IMic size={17} /></span>
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-night3">
                      <FileGlyph kind={kind} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-bold text-ink dark:text-slate-100">{m.fileMeta!.name || "语音消息"}</div>
                    <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10.5px] text-slate-400">
                      <span>{fmtSize(m.fileMeta!.size)}</span><span>·</span>
                      <span>{users.find((u) => u.id === m.senderId)?.name}</span><span>·</span>
                      <span>{timeLabel(m.time)}</span>
                    </div>
                  </div>
                  <button onClick={() => app.downloadFile(m)} title="下载到本地" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-brandv dark:hover:bg-night3"><IDownloadMini /></button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const IDownloadMini = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
);
const FileGlyph = ({ kind }: { kind: string }) => {
  const map: Record<string, [React.ComponentType<{ size?: number; className?: string }>, string]> = {
    pdf: [IFile, "text-red-500"], doc: [IFile, "text-blue-500"], sheet: [IFile, "text-emerald-500"],
    zip: [IFile, "text-amber-500"], audio: [IFileAudio, "text-purple-500"], other: [IFile, "text-slate-400"],
  };
  const [Ic, cls] = map[kind] || map.other;
  return <span className={cls}><Ic size={19} /></span>;
};

function UserRow({ id, onOpen, onProfile }: { id: string; onOpen: (conv: string) => void; onProfile: (id: string) => void }) {
  const { users, me } = useApp();
  const u = users.find((x) => x.id === id)!;
  return (
    <div className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 transition hover:bg-white dark:hover:bg-night2">
      <button onClick={() => onProfile(u.id)} className="shrink-0"><Avatar user={u} size={38} dot /></button>
      <button onClick={() => onOpen(dmId(me!.id, u.id))} className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-[13.5px] font-bold text-ink dark:text-slate-100">{u.name}</span>
          <RoleTag role={u.role} />
          {u.starred && <IStarFill size={11} className="shrink-0 text-amber-400" />}
        </div>
        <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-slate-400">
          <span className="truncate">{u.department}{u.signature ? ` · ${u.signature}` : ""}</span>
          <DeviceIcons devices={u.devices} size={11} />
        </div>
      </button>
      <button onClick={() => onOpen(dmId(me!.id, u.id))} title="发消息" className="shrink-0 rounded-lg p-2 text-slate-300 opacity-0 transition group-hover:opacity-100 hover:bg-slate-100 hover:text-brandv dark:text-slate-600 dark:hover:bg-night3">
        <IChevR size={15} />
      </button>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-slate-300 dark:text-slate-600">
      <IClock size={26} className="opacity-60" />
      <span className="text-[12px] text-slate-400 dark:text-slate-500">{text}</span>
    </div>
  );
}
