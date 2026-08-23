import React, { useEffect, useMemo, useState } from "react";
import type { Message } from "../types";
import { useApp, ADMIN_PASSWORD } from "../store";
import { Avatar, Badge, DeviceIcons, Modal, RoleTag, Toggle } from "./ui";
import {
  IAlert, IBell, ICheck, IChevR, IClose, ICrown, IDownload, IFile, IImage, ILock,
  IMegaphone, IMic, IMicOff, ICam, ICamOff, IPause, IPhone, IPhoneEnd, IPlay, IQr,
  ISearch, ISend, IShield, IShieldStar, ISmartphone, IStar, IStarFill, ITrash, IUsers,
  IComputer, IScreenShare, IVideo, IInfo, IEdit, IPlus,
} from "../icons";
import { fmtSize, fmtTime, gId, qrCells, timeLabel, uid, dmId } from "../data";

/* ================= Toasts ================= */
export const Toasts = () => {
  const { toasts } = useApp();
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[80] flex -translate-x-1/2 flex-col items-center gap-2">
      {toasts.map((t) => (
        <div key={t.id} className={`a-pop pointer-events-auto flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-bold shadow-2xl ${
          t.kind === "err" ? "bg-red-500 text-white" : t.kind === "warn" ? "bg-amber-500 text-white" : t.kind === "info" ? "bg-slate-800 text-white dark:bg-slate-700" : "grad-brand text-white"}`}>
          {t.kind === "err" ? <IAlert size={15} /> : t.kind === "warn" ? <IAlert size={15} /> : t.kind === "info" ? <IInfo size={15} /> : <ICheck size={15} />}
          {t.text}
        </div>
      ))}
    </div>
  );
};

/* ================= 个人主页 ================= */
export const ProfileModal = ({ userId, onClose, onMsg, onCall }: { userId: string; onClose: () => void; onMsg: (id: string) => void; onCall: (id: string, t: "audio" | "video") => void }) => {
  const app = useApp();
  const u = app.users.find((x) => x.id === userId);
  if (!u) return null;
  const blocked = app.blocked.includes(u.id);
  const Field = ({ label, value, visible }: { label: string; value: string; visible: boolean }) => (
    <div className="flex items-center justify-between border-b border-slate-100 py-2.5 text-[13px] last:border-0 dark:border-night3">
      <span className="text-slate-400">{label}</span>
      <span className="font-medium text-ink dark:text-slate-200">{visible ? value || "未填写" : <span className="flex items-center gap-1 text-slate-300 dark:text-slate-600"><ILock size={12} /> 仅自己可见</span>}</span>
    </div>
  );
  return (
    <Modal onClose={onClose} w={400}>
      <div className="grad-brand relative h-[86px]">
        <button onClick={onClose} className="absolute right-3 top-3 rounded-lg bg-white/15 p-1.5 text-white hover:bg-white/30"><IClose size={15} /></button>
        <div className="absolute -bottom-9 left-5"><Avatar user={u} size={74} dot className="ring-4 ring-white dark:ring-night2" /></div>
      </div>
      <div className="px-5 pb-5 pt-11">
        <div className="flex items-center gap-2">
          <span className="text-[19px] font-black text-ink dark:text-slate-100">{u.name}</span>
          <RoleTag role={u.role} />
        </div>
        <div className="mt-1 flex items-center gap-2 text-[12px]">
          <span className={u.online ? "flex items-center gap-1 font-bold text-emerald-500" : "text-slate-400"}>
            <span className={`h-1.5 w-1.5 rounded-full ${u.online ? "bg-emerald-500" : "bg-slate-300"}`} />{u.online ? "在线" : "离线"}
          </span>
          {u.online && <span className="text-slate-400">来自 {u.devices.includes("mobile") ? "手机端" : "电脑端"}</span>}
          <DeviceIcons devices={u.devices} />
        </div>
        <div className="mt-3 rounded-xl border border-slate-100 px-3.5 dark:border-night3">
          <Field label="部门" value={u.department} visible={u.privacy.department} />
          <Field label="工号" value={u.employeeId} visible={u.privacy.employeeId} />
          <Field label="手机" value={u.phone} visible={u.privacy.phone} />
          <Field label="邮箱" value={u.email} visible={u.privacy.email} />
          <Field label="签名" value={u.signature} visible={u.privacy.signature} />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button onClick={() => { onMsg(u.id); onClose(); }} className="grad-brand flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-bold text-white shadow-md transition hover:scale-[1.03]"><ISend size={14} />发消息</button>
          <button onClick={() => { onCall(u.id, "audio"); onClose(); }} className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2.5 text-[13px] font-bold text-slate-600 transition hover:bg-slate-200 dark:bg-night3 dark:text-slate-200 dark:hover:bg-night"><IPhone size={14} />语音</button>
          <button onClick={() => { onCall(u.id, "video"); onClose(); }} className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2.5 text-[13px] font-bold text-slate-600 transition hover:bg-slate-200 dark:bg-night3 dark:text-slate-200 dark:hover:bg-night"><IVideo size={15} />视频</button>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button onClick={() => { app.starUser(u.id); app.toast(u.starred ? "已取消星标" : "已加为星标联系人", "ok"); }}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-[12.5px] font-bold text-slate-500 transition hover:border-amber-300 hover:text-amber-500 dark:border-night3 dark:text-slate-300">
            {u.starred ? <IStarFill size={14} className="text-amber-400" /> : <IStar size={14} />}{u.starred ? "已星标" : "星标"}
          </button>
          <button onClick={() => { blocked ? app.unblockUser(u.id) : app.blockUser(u.id); }}
            className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[12.5px] font-bold transition ${blocked ? "border-emerald-300 text-emerald-600 dark:border-emerald-500/40" : "border-slate-200 text-slate-500 hover:border-red-300 hover:text-red-500 dark:border-night3 dark:text-slate-300"}`}>
            <ILock size={13} />{blocked ? "移出黑名单" : "加入黑名单"}
          </button>
        </div>
      </div>
    </Modal>
  );
};

/* ================= 群资料面板 ================= */
export const GroupPanel = ({ groupId, onClose, onMsg, onProfile, onCall }: { groupId: string; onClose: () => void; onMsg: (id: string) => void; onProfile: (id: string) => void; onCall: (id: string, t: "audio" | "video", isGroup: boolean, gid: string) => void }) => {
  const app = useApp();
  const g = app.groups.find((x) => x.id === groupId);
  const [showQr, setShowQr] = useState(false);
  const [editNotice, setEditNotice] = useState(false);
  const [notice, setNotice] = useState(g?.notice || "");
  const [invite, setInvite] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [rename, setRename] = useState("");
  if (!g) return null;
  const me = app.me!;
  const isOwner = g.ownerId === me.id;
  const isAdmin = isOwner || g.adminIds.includes(me.id) || me.role === "super";
  const cells = useMemo(() => qrCells(gId(g.id) + g.name), [g.id, g.name]);

  return (
    <Modal onClose={onClose} w={460} title={
      <span className="flex items-center gap-2">群聊资料 <button onClick={() => setShowQr(true)} title="群二维码" className="rounded-lg p-1 text-slate-400 hover:text-brandv hoverable"><IQr size={15} /></button></span>
    }>
      <div className="p-5">
        <div className="flex items-center gap-3">
          <Avatar group={g} size={52} />
          <div className="min-w-0 flex-1">
            {rename !== "" ? (
              <div className="flex items-center gap-1.5">
                <input className="field py-1.5" value={rename} onChange={(e) => setRename(e.target.value)} autoFocus />
                <button onClick={() => { if (rename.trim()) app.renameGroup(g.id, rename.trim()); setRename(""); }} className="grad-brand rounded-lg p-1.5 text-white"><ICheck size={14} /></button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="truncate text-[16px] font-black text-ink dark:text-slate-100">{g.name}</span>
                {isAdmin && <button onClick={() => setRename(g.name)} className="rounded p-1 text-slate-300 hover:text-brandv"><IEdit size={13} /></button>}
              </div>
            )}
            <div className="mt-0.5 font-mono text-[11px] text-slate-400">{g.memberIds.length} / {g.maxMembers} 人 · 创建于 {timeLabel(g.createdAt).split(" ")[0]}</div>
          </div>
          <button onClick={() => onCall(g.ownerId, "video", true, g.id)} className="grad-brand flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-bold text-white shadow-md hover:scale-[1.03]"><IVideo size={15} />视频会议</button>
        </div>

        {/* 公告 */}
        <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50/70 p-3 dark:border-amber-500/15 dark:bg-amber-500/10">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[12px] font-black text-amber-700 dark:text-amber-300"><IMegaphone size={13} />群公告</span>
            {isAdmin && !editNotice && <button onClick={() => { setNotice(g.notice || ""); setEditNotice(true); }} className="text-[11px] font-bold text-amber-600 hover:underline dark:text-amber-400">编辑</button>}
          </div>
          {editNotice ? (
            <div className="mt-2">
              <textarea className="field min-h-[64px]" value={notice} onChange={(e) => setNotice(e.target.value)} placeholder="输入群公告…" />
              <div className="mt-1.5 flex gap-2">
                <button onClick={() => { app.setGroupNotice(g.id, notice.trim()); setEditNotice(false); }} className="grad-brand rounded-lg px-3 py-1.5 text-[12px] font-bold text-white">发布</button>
                <button onClick={() => setEditNotice(false)} className="rounded-lg bg-white px-3 py-1.5 text-[12px] font-bold text-slate-500 dark:bg-night3">取消</button>
              </div>
            </div>
          ) : (
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-amber-800/90 dark:text-amber-200/80">{g.notice || "暂无公告"}</p>
          )}
        </div>

        {/* 成员 */}
        <div className="mt-4 flex items-center justify-between">
          <span className="text-[12px] font-black tracking-wide text-slate-400">成员（{g.memberIds.length}）</span>
          <button onClick={() => setInvite(true)} className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11.5px] font-bold text-slate-500 transition hover:text-brandv dark:bg-night3 dark:text-slate-300"><IPlus size={12} />邀请</button>
        </div>
        <div className="mt-2 max-h-[230px] space-y-0.5 overflow-y-auto pr-1">
          {g.memberIds.map((mid) => {
            const u = app.users.find((x) => x.id === mid);
            if (!u) return null;
            return (
              <div key={mid} className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 hoverable">
                <button onClick={() => onProfile(u.id)}><Avatar user={u} size={32} dot /></button>
                <button onClick={() => onProfile(u.id)} className="min-w-0 flex-1 text-left">
                  <span className="flex items-center gap-1.5 text-[13px] font-bold text-ink dark:text-slate-100">
                    {u.name}
                    {g.ownerId === u.id && <span className="grad-brand flex items-center gap-0.5 rounded px-1 py-px text-[9.5px] font-bold text-white"><ICrown size={9} />群主</span>}
                    {g.adminIds.includes(u.id) && g.ownerId !== u.id && <span className="rounded bg-amber-100 px-1 py-px text-[9.5px] font-bold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">管理员</span>}
                  </span>
                </button>
                {mid !== me.id && (
                  <span className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                    <button title="发消息" onClick={() => { onMsg(mid); }} className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-brandv dark:hover:bg-night"><ISend size={13} /></button>
                    {isAdmin && g.ownerId !== mid && !g.adminIds.includes(mid) && (
                      <button title="设为管理员" onClick={() => app.promoteAdmin(g.id, mid)} className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-amber-500 dark:hover:bg-night"><IShield size={13} /></button>
                    )}
                    {isOwner && mid !== g.ownerId && (
                      <button title="转让群主" onClick={() => app.transferOwner(g.id, mid)} className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-brandv dark:hover:bg-night"><ICrown size={13} /></button>
                    )}
                    {isAdmin && g.ownerId !== mid && (
                      <button title="移出群聊" onClick={() => app.kickMember(g.id, mid)} className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-red-500 dark:hover:bg-night"><ITrash size={13} /></button>
                    )}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* 群管理 */}
        <div className="mt-3 space-y-2 rounded-xl border border-slate-100 p-3 dark:border-night3">
          <Row label="入群需确认" desc="新成员需被邀请人同意">
            <Toggle on={g.joinNeedConfirm} onChange={(v) => { app.toast(v ? "已开启入群确认" : "新成员将自动加入", "info"); }} />
          </Row>
          {isAdmin && (
            <Row label="全员禁言" desc="仅群主和管理员可发言">
              <Toggle on={g.muteAll} onChange={() => app.toggleMuteAll(g.id)} />
            </Row>
          )}
        </div>

        <div className="mt-3 flex gap-2">
          {!isOwner && (
            <button onClick={() => { app.leaveGroup(g.id); onClose(); }} className="flex-1 rounded-xl border border-slate-200 py-2.5 text-[13px] font-bold text-slate-500 transition hover:border-red-300 hover:text-red-500 dark:border-night3">退出群聊</button>
          )}
          {isOwner && (
            <button onClick={() => { app.dismissGroup(g.id); onClose(); }} className="flex-1 rounded-xl border border-red-200 py-2.5 text-[13px] font-bold text-red-500 transition hover:bg-red-50 dark:border-red-500/30 dark:hover:bg-red-500/10">解散群聊</button>
          )}
        </div>
      </div>

      {showQr && (
        <Modal onClose={() => setShowQr(false)} w={300} title="群二维码">
          <div className="flex flex-col items-center p-5">
            <svg viewBox={`0 0 ${cells.length} ${cells.length}`} className="h-[190px] w-[190px] rounded-xl border-8 border-white bg-white shadow-lg dark:border-slate-100">
              {cells.map((row, y) => row.map((on, x) => (on ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#232733" /> : null)))}
            </svg>
            <p className="mt-3 text-center text-[12px] leading-relaxed text-slate-400">台内同事扫码即可申请加入「{g.name}」<br /><span className="font-mono text-[10.5px]">局域网内免流量 · 扫码走内网直连</span></p>
          </div>
        </Modal>
      )}

      {invite && (
        <Modal onClose={() => setInvite(false)} w={360} title="邀请成员（需对方确认）">
          <div className="max-h-[300px] overflow-y-auto p-4">
            {app.users.filter((u) => u.id !== me.id && !g.memberIds.includes(u.id)).map((u) => (
              <label key={u.id} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 hoverable">
                <input type="checkbox" checked={picked.includes(u.id)} onChange={() => setPicked((p) => (p.includes(u.id) ? p.filter((x) => x !== u.id) : [...p, u.id]))} className="h-4 w-4 accent-[var(--brand-a)]" />
                <Avatar user={u} size={30} dot /><span className="text-[13px] font-bold text-ink dark:text-slate-100">{u.name}</span>
                <span className="ml-auto text-[11px] text-slate-400">{u.department}</span>
              </label>
            ))}
            {app.users.filter((u) => u.id !== me.id && !g.memberIds.includes(u.id)).length === 0 && (
              <p className="py-6 text-center text-[12.5px] text-slate-400">所有同事都已在群中</p>
            )}
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 p-3.5 dark:border-night3">
            <button onClick={() => setInvite(false)} className="rounded-xl bg-slate-100 px-4 py-2 text-[13px] font-bold text-slate-500 dark:bg-night3 dark:text-slate-300">取消</button>
            <button onClick={() => {
              if (picked.length) {
                app.inviteMembers(g.id, picked);
                app.toast(`邀请已发送，${picked.length} 位同事已确认加入`, "ok");
              }
              setInvite(false); setPicked([]);
            }} className="grad-brand rounded-xl px-5 py-2 text-[13px] font-bold text-white shadow-md">发送邀请</button>
          </div>
        </Modal>
      )}
    </Modal>
  );
};

const Row = ({ label, desc, children }: { label: string; desc: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between">
    <div><div className="text-[13px] font-bold text-ink dark:text-slate-100">{label}</div><div className="text-[11px] text-slate-400">{desc}</div></div>
    {children}
  </div>
);

/* ================= 转发 ================= */
export const ForwardModal = ({ msgIds, onClose }: { msgIds: string[]; onClose: () => void }) => {
  const app = useApp();
  const [target, setTarget] = useState<string | null>(null);
  const [merged, setMerged] = useState(msgIds.length > 1);
  const list = useMemo(() => {
    const groups = app.groups.filter((g) => g.memberIds.includes(app.me!.id)).map((g) => ({ id: gId(g.id), title: g.name, isG: true, g, u: undefined as undefined | typeof app.users[0] }));
    const dms = app.users.filter((u) => u.id !== app.me!.id && !app.blocked.includes(u.id)).map((u) => ({ id: dmId(app.me!.id, u.id), title: u.name, isG: false, g: undefined, u }));
    return [...groups, ...dms];
  }, [app]);
  return (
    <Modal onClose={onClose} w={380} title={`转发 ${msgIds.length} 条消息`}>
      <div className="max-h-[340px] overflow-y-auto p-3">
        {list.map((c) => (
          <button key={c.id} onClick={() => setTarget(c.id)} className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${target === c.id ? "grad-soft ring-1 ring-brandv/50" : "hoverable"}`}>
            {c.isG ? <Avatar group={c.g} size={36} /> : <Avatar user={c.u} size={36} />}
            <span className="min-w-0 flex-1 truncate text-[13.5px] font-bold text-ink dark:text-slate-100">{c.title}</span>
            {target === c.id && <ICheck size={16} className="text-brandv" />}
          </button>
        ))}
      </div>
      {msgIds.length > 1 && (
        <label className="flex cursor-pointer items-center gap-2 border-t border-slate-100 px-5 py-3 text-[13px] font-bold text-slate-600 dark:border-night3 dark:text-slate-300">
          <input type="checkbox" checked={merged} onChange={() => setMerged(!merged)} className="h-4 w-4 accent-[var(--brand-a)]" />合并为一条「聊天记录」转发
        </label>
      )}
      <div className="flex justify-end gap-2 border-t border-slate-100 p-3.5 dark:border-night3">
        <button onClick={onClose} className="rounded-xl bg-slate-100 px-4 py-2 text-[13px] font-bold text-slate-500 dark:bg-night3 dark:text-slate-300">取消</button>
        <button disabled={!target} onClick={() => { app.forward(msgIds, target!, merged); onClose(); }}
          className="grad-brand rounded-xl px-5 py-2 text-[13px] font-bold text-white shadow-md disabled:opacity-40">发送</button>
      </div>
    </Modal>
  );
};

/* ================= 图片预览 ================= */
export const Lightbox = ({ url, onClose }: { url: string; onClose: () => void }) => (
  <div className="a-overlay fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-6 backdrop-blur-sm" onClick={onClose}>
    <button className="absolute right-5 top-5 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/25" onClick={onClose}><IClose size={20} /></button>
    <a href={url} download onClick={(e) => e.stopPropagation()} className="absolute bottom-6 flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-[13px] font-bold text-white hover:bg-white/25"><IDownload size={15} />下载原图</a>
    <img src={url} alt="" className="a-pop max-h-full max-w-full rounded-lg object-contain shadow-2xl" onClick={(e) => e.stopPropagation()} />
  </div>
);

/* ================= 视频播放 ================= */
export const VideoModal = ({ m, onClose }: { m: Message; onClose: () => void }) => {
  const [playing, setPlaying] = useState(true);
  const [prog, setProg] = useState(0);
  const dur = m.duration || 45;
  useEffect(() => {
    if (!playing) return;
    const iv = window.setInterval(() => setProg((p) => (p >= 100 ? (setPlaying(false), 0) : p + 100 / (dur * 10))), 100);
    return () => clearInterval(iv);
  }, [playing, dur]);
  const t = Math.floor((prog / 100) * dur);
  return (
    <div className="a-overlay fixed inset-0 z-[70] flex items-center justify-center bg-black/88 p-6 backdrop-blur-sm" onClick={onClose}>
      <div className="a-pop w-[680px] max-w-full overflow-hidden rounded-2xl bg-slate-950 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="relative">
          <img src={m.fileMeta?.url} alt="" className="h-[380px] w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
          {!playing && (
            <button onClick={() => setPlaying(true)} className="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-2xl transition hover:scale-110"><IPlay size={26} /></button>
          )}
          {playing && <span className="a-blink absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white"><span className="h-1.5 w-1.5 rounded-full bg-white" /> 内网流播放中</span>}
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="h-1.5 cursor-pointer overflow-hidden rounded-full bg-white/25" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setProg(((e.clientX - r.left) / r.width) * 100); }}>
              <div className="grad-brand-h h-full rounded-full" style={{ width: `${prog}%` }} />
            </div>
            <div className="mt-2 flex items-center gap-3 text-white">
              <button onClick={() => setPlaying(!playing)} className="rounded-full bg-white/15 p-2 hover:bg-white/30">{playing ? <IPause size={15} /> : <IPlay size={15} />}</button>
              <span className="font-mono text-[12px]">{String(Math.floor(t / 60)).padStart(2, "0")}:{String(t % 60).padStart(2, "0")} / {String(Math.floor(dur / 60)).padStart(2, "0")}:{String(dur % 60).padStart(2, "0")}</span>
              <span className="ml-auto truncate text-[13px] font-bold">{m.fileMeta?.name}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================= 通话 UI ================= */
export const CallUI = () => {
  const app = useApp();
  const { call } = app;
  const [, force] = useState(0);
  useEffect(() => {
    if (!call || call.status !== "active") return;
    const iv = window.setInterval(() => force((x) => x + 1), 1000);
    return () => clearInterval(iv);
  }, [call]);
  if (!call) return null;
  const peer = app.users.find((u) => u.id === call.peerId);
  const grp = call.groupId ? app.groups.find((g) => g.id === call.groupId) : undefined;
  const title = grp ? grp.name : peer?.name || "";
  const elapsed = call.start ? Math.floor((Date.now() - call.start) / 1000) : 0;
  const timer = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;

  /* 来电 */
  if (call.status === "ringing" && call.dir === "in") {
    return (
      <div className="a-overlay fixed inset-0 z-[75] flex items-center justify-center bg-slate-900/60 backdrop-blur-md">
        <div className="a-pop w-[320px] rounded-3xl border border-white/10 bg-slate-900/90 p-7 text-center text-white shadow-2xl">
          <div className="relative mx-auto w-fit">
            <span className="absolute inset-0 rounded-[30%] bg-emerald-400/30" style={{ animation: "ripple 1.5s ease-out infinite" }} />
            <span className="absolute inset-0 rounded-[30%] bg-emerald-400/30" style={{ animation: "ripple 1.5s ease-out infinite .5s" }} />
            <Avatar user={peer} size={84} />
          </div>
          <div className="mt-4 text-[19px] font-black">{title}</div>
          <div className="mt-1 flex items-center justify-center gap-1.5 text-[12.5px] text-emerald-300">
            <span className="a-blink h-1.5 w-1.5 rounded-full bg-emerald-400" /> 局域网来电 · {call.type === "audio" ? "语音通话" : "视频通话"} · WebRTC P2P
          </div>
          <div className="mt-6 flex items-center justify-center gap-8">
            <button onClick={app.declineCall} className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500 shadow-lg shadow-red-500/40 transition hover:scale-105"><IPhoneEnd size={24} /></button>
            <button onClick={app.acceptCall} className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/40 transition hover:scale-105"><IPhone size={24} /></button>
          </div>
          <div className="mt-3 flex justify-center gap-8 font-mono text-[10px] text-slate-400"><span>拒绝</span><span className="pl-2">接听</span></div>
        </div>
      </div>
    );
  }

  /* 呼出中 / 通话中 */
  return (
    <div className="a-overlay fixed inset-0 z-[75] flex items-center justify-center bg-[#0d0f1e]/95 p-4 backdrop-blur-md">
      <div className="w-full max-w-[720px]">
        <div className="mb-4 text-center text-white">
          <div className="font-mono text-[11px] tracking-[0.25em] text-slate-400">{call.isGroup ? "群组通话" : "P2P 直连"} · {call.type === "audio" ? "语音" : "视频"} · {call.quality}</div>
          <div className="mt-1 text-[22px] font-black">{title}</div>
          <div className={`mt-1 font-mono text-[15px] ${call.status === "active" ? "text-emerald-400" : "text-amber-300 a-blink"}`}>
            {call.status === "active" ? timer : "正在呼叫，等待对方接听…"}
          </div>
        </div>

        <div className={`grid gap-3 ${call.type === "video" ? "grid-cols-2" : "grid-cols-1"}`}>
          {call.type === "video" ? (
            <>
              <div className="relative flex h-[300px] items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-slate-800">
                {call.camOff ? (
                  <div className="text-center text-slate-400"><ICamOff size={34} className="mx-auto" /><div className="mt-2 text-[12.5px] font-bold">摄像头已关闭</div></div>
                ) : call.sharing ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-slate-900">
                    <IScreenShare size={38} className="text-brandv" />
                    <div className="mt-2 text-[13px] font-bold text-white">正在共享屏幕</div>
                    <div className="mt-1 font-mono text-[11px] text-slate-400">1920×1080 · 30fps · 内网直传</div>
                  </div>
                ) : (
                  <>
                    <div className="absolute inset-0 opacity-40" style={{ background: `linear-gradient(135deg, hsl(${peer?.hue || 200} 60% 30%), hsl(${((peer?.hue || 200) + 60) % 360} 55% 18%))` }} />
                    <div className="a-float"><Avatar user={peer} size={92} /></div>
                    <span className="absolute bottom-3 left-3 rounded-full bg-black/45 px-2.5 py-1 text-[11.5px] font-bold text-white">{title}</span>
                    <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 font-mono text-[10px] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> 1080p</span>
                  </>
                )}
              </div>
              <div className="relative flex h-[300px] items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-slate-800">
                <div className="absolute inset-0 opacity-50 grad-brand" />
                <Avatar user={app.me!} size={80} />
                <span className="absolute bottom-3 left-3 rounded-full bg-black/45 px-2.5 py-1 text-[11.5px] font-bold text-white">我（本机摄像头）</span>
                {call.muted && <span className="absolute right-3 top-3 rounded-full bg-black/45 p-1.5 text-red-300"><IMicOff size={13} /></span>}
              </div>
            </>
          ) : (
            <div className="flex h-[220px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-800/80">
              <div className="relative">
                <span className="absolute inset-0 rounded-[30%]" style={{ animation: "ripple 2s ease-out infinite", background: "rgba(102,126,234,.35)" }} />
                <Avatar user={call.isGroup ? undefined : peer} group={grp} size={96} />
              </div>
              <div className="mt-4 flex items-end gap-[4px]">
                {Array.from({ length: 14 }).map((_, i) => (
                  <span key={i} className="wave-bar w-1 rounded-full bg-emerald-400/80" style={{ height: 10 + (i % 4) * 6, animationDelay: `${i * 0.08}s`, animationPlayState: call.status === "active" ? "running" : "paused" }} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 控制条 */}
        <div className="mt-5 flex items-center justify-center gap-3">
          <CallBtn on={call.muted} onClick={() => app.setCall({ muted: !call.muted })} label={call.muted ? "取消静音" : "静音"} danger={call.muted}>{call.muted ? <IMicOff size={19} /> : <IMic size={19} />}</CallBtn>
          {call.type === "video" && (
            <>
              <CallBtn on={call.camOff} onClick={() => app.setCall({ camOff: !call.camOff })} label="摄像头" danger={call.camOff}>{call.camOff ? <ICamOff size={19} /> : <ICam size={19} />}</CallBtn>
              <CallBtn on={call.sharing} onClick={() => { app.setCall({ sharing: !call.sharing }); app.toast(call.sharing ? "已停止屏幕共享" : "已开始屏幕共享", "info"); }} label="共享屏幕">{<IScreenShare size={19} />}</CallBtn>
              <select value={call.quality} onChange={(e) => app.setCall({ quality: e.target.value as never })}
                className="h-[52px] rounded-2xl border border-white/15 bg-white/5 px-2 font-mono text-[11.5px] font-bold text-white outline-none">
                <option value="auto" className="text-slate-900">自动画质</option>
                <option value="720p" className="text-slate-900">720p</option>
                <option value="1080p" className="text-slate-900">1080p</option>
              </select>
            </>
          )}
          <button onClick={app.endCall} className="flex h-[52px] w-[64px] items-center justify-center rounded-2xl bg-red-500 text-white shadow-lg shadow-red-500/40 transition hover:scale-105 active:scale-95" title="挂断">
            <IPhoneEnd size={22} />
          </button>
        </div>
        <div className="mt-3 text-center font-mono text-[10.5px] text-slate-500">音视频通话仅限局域网 · ICE host 候选直连 · 不经过任何中转</div>
      </div>
    </div>
  );
};

const CallBtn = ({ on, onClick, label, children, danger }: { on?: boolean; onClick: () => void; label: string; children: React.ReactNode; danger?: boolean }) => (
  <button onClick={onClick} className="flex flex-col items-center gap-1">
    <span className={`flex h-[52px] w-[52px] items-center justify-center rounded-2xl border transition hover:scale-105 ${danger ? "border-red-400/40 bg-red-500/25 text-red-300" : on ? "border-white/25 bg-white/20 text-white" : "border-white/15 bg-white/5 text-slate-300"}`}>{children}</span>
    <span className={`text-[10.5px] font-bold ${on ? "text-white" : "text-slate-500"}`}>{label}</span>
  </button>
);

/* ================= 全局消息搜索 ================= */
export const SearchModal = ({ onClose, onJump }: { onClose: () => void; onJump: (convId: string) => void }) => {
  const app = useApp();
  const [q, setQ] = useState("");
  const [type, setType] = useState<"all" | "text" | "file" | "media">("all");
  const results = useMemo(() => {
    const ql = q.trim().toLowerCase();
    if (!ql) return [];
    const myConvs = (m: Message) => (m.convId.startsWith("g:") ? app.groups.some((g) => gId(g.id) === m.convId && g.memberIds.includes(app.me!.id)) : m.convId.includes(app.me!.id));
    return app.messages.filter((m) => {
      if (!myConvs(m) || m.recalled) return false;
      if (type === "file" && m.type !== "file") return false;
      if (type === "media" && !["image", "video", "voice"].includes(m.type)) return false;
      const hay = (m.text + " " + (m.fileMeta?.name || "") + " " + (app.users.find((u) => u.id === m.senderId)?.name || "")).toLowerCase();
      return hay.includes(ql);
    }).sort((a, b) => b.time - a.time).slice(0, 40);
  }, [q, type, app]);
  return (
    <Modal onClose={onClose} w={520} title="全局消息搜索">
      <div className="p-4">
        <div className="relative">
          <ISearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input autoFocus className="field pl-9" placeholder="按关键词、发送人、文件名搜索…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="mt-2.5 flex gap-1.5">
          {([["all", "全部"], ["text", "文字"], ["file", "文件"], ["media", "图片/音视频"]] as const).map(([k, l]) => (
            <button key={k} onClick={() => setType(k)} className={`rounded-full px-3 py-1 text-[11.5px] font-bold transition ${type === k ? "grad-brand text-white" : "bg-slate-100 text-slate-500 hover:text-brandv dark:bg-night3 dark:text-slate-400"}`}>{l}</button>
          ))}
        </div>
        <div className="mt-3 max-h-[340px] space-y-1 overflow-y-auto">
          {q && results.length === 0 && <p className="py-8 text-center text-[12.5px] text-slate-400">未找到相关消息</p>}
          {results.map((m) => {
            const sender = app.users.find((u) => u.id === m.senderId);
            return (
              <button key={m.id} onClick={() => { onJump(m.convId); onClose(); }} className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left hoverable">
                <Avatar user={sender} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[12.5px] font-bold text-ink dark:text-slate-100">{sender?.name}</span>
                    <span className="font-mono text-[10px] text-slate-400">{timeLabel(m.time)}</span>
                  </div>
                  <div className="truncate text-[12.5px] text-slate-500 dark:text-slate-400">{m.text || m.fileMeta?.name || `[${m.type}]`}</div>
                </div>
                <IChevR size={14} className="shrink-0 text-slate-300" />
              </button>
            );
          })}
        </div>
      </div>
    </Modal>
  );
};

/* ================= 管理后台入口验证 ================= */
export const AdminGate = ({ onClose, onPass }: { onClose: () => void; onPass: () => void }) => {
  const app = useApp();
  const [pw, setPw] = useState(app.sys.adminAutofill ? ADMIN_PASSWORD : "");
  const [err, setErr] = useState(false);
  const submit = () => {
    if (pw === ADMIN_PASSWORD) { app.pushLog("auth", "管理后台验证通过，进入控制面板"); onPass(); }
    else { setErr(true); app.pushLog("warn", "管理后台密码验证失败"); }
  };
  return (
    <Modal onClose={onClose} w={360}>
      <div className="p-6">
        <div className="flex items-center gap-3">
          <span className="grad-brand flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-md"><IShieldStar size={22} /></span>
          <div>
            <div className="text-[16px] font-black text-ink dark:text-slate-100">管理后台验证</div>
            <div className="text-[11.5px] text-slate-400">隐蔽入口 · Ctrl + Shift + M</div>
          </div>
        </div>
        <label className="mt-4 block">
          <span className="mb-1.5 block text-[12.5px] font-bold text-slate-500 dark:text-slate-400">管理员密码</span>
          <input type="password" className={`field ${err ? "a-shake border-red-400" : ""}`} value={pw} autoFocus onChange={(e) => { setPw(e.target.value); setErr(false); }} onKeyDown={(e) => e.key === "Enter" && submit()} />
        </label>
        {err && <p className="mt-1.5 text-[12px] font-bold text-red-500">密码错误，无权访问</p>}
        <label className="mt-3 flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-[12px] font-bold text-slate-500 dark:bg-night3 dark:text-slate-300">
          自动填充密码
          <Toggle on={app.sys.adminAutofill} onChange={(v) => app.setSys({ adminAutofill: v })} />
        </label>
        <button onClick={submit} className="grad-brand mt-4 w-full rounded-xl py-2.5 text-[14px] font-bold text-white shadow-md">进入管理后台</button>
      </div>
    </Modal>
  );
};
