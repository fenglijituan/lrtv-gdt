import React, { useEffect, useMemo, useState } from "react";
import { AppProvider, useApp } from "./store";
import type { Message, ViewTab } from "./types";
import Login from "./components/Login";
import MidPanel from "./components/MidPanel";
import ChatWindow from "./components/ChatWindow";
import SettingsPanel from "./components/SettingsPanel";
import AdminPanel from "./components/AdminPanel";
import {
  AdminGate, CallUI, ForwardModal, GroupPanel, Lightbox, ProfileModal, SearchModal, Toasts, VideoModal,
} from "./components/Overlays";
import { Avatar, Badge, Modal } from "./components/ui";
import {
  IBook, IChat, IFolder, IGear, ILogout, IMoon, IPlus, ISearch, IStar, ISun, IWifi,
  IShield, ICheck, Logo, IChevR,
} from "./icons";
import { dmId, gId } from "./data";

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

function Shell() {
  const app = useApp();
  const { me, settings } = app;

  /* 主题 & 字号 */
  useEffect(() => {
    const root = document.documentElement;
    const sys = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = settings.theme === "dark" || (settings.theme === "system" && sys.matches);
      root.classList.toggle("dark", dark);
    };
    apply();
    sys.addEventListener?.("change", apply);
    return () => sys.removeEventListener?.("change", apply);
  }, [settings.theme]);
  useEffect(() => { document.documentElement.setAttribute("data-fs", settings.fontSize); }, [settings.fontSize]);

  if (!me) return (<><Login /><Toasts /></>);
  return <Workbench />;
}

function Workbench() {
  const app = useApp();
  const me = app.me!;
  const [tab, setTab] = useState<ViewTab>("chat");
  const [profileId, setProfileId] = useState<string | null>(null);
  const [groupId, setGroupId] = useState<string | null>(null);
  const [forwardIds, setForwardIds] = useState<string[] | null>(null);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [video, setVideo] = useState<Message | null>(null);
  const [createGroup, setCreateGroup] = useState(false);
  const [search, setSearch] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [adminGate, setAdminGate] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [mobileChat, setMobileChat] = useState(false);

  /* 隐蔽管理入口 Ctrl+Shift+M */
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === "M" || e.key === "m")) {
        e.preventDefault();
        setAdminGate(true);
      }
      if (e.ctrlKey && e.key === "f" && document.activeElement?.tagName !== "TEXTAREA" && document.activeElement?.tagName !== "INPUT") {
        /* 保留浏览器行为，仅提示可用全局搜索 */
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const totalUnread = useMemo(() => {
    const ids = new Set<string>();
    app.messages.forEach((m) => ids.add(m.convId));
    let n = 0;
    ids.forEach((id) => {
      const ok = id.startsWith("g:")
        ? app.groups.some((g) => gId(g.id) === id && g.memberIds.includes(me.id))
        : id.includes(me.id);
      if (ok) n += app.unreadOf(id);
    });
    return n;
  }, [app.messages, app.groups, me.id, app.unreadOf, app.meta, app.users, app.blocked]);

  const openConv = (id: string) => { app.openConv(id); setTab("chat"); setMobileChat(true); };
  const openDm = (uid2: string) => openConv(dmId(me.id, uid2));

  const NAV: { k: ViewTab; label: string; ic: React.ReactNode; badge?: number }[] = [
    { k: "chat", label: "消息", ic: <IChat size={21} />, badge: totalUnread },
    { k: "contacts", label: "通讯录", ic: <IBook size={21} /> },
    { k: "fav", label: "收藏", ic: <IStar size={21} /> },
    { k: "files", label: "文件", ic: <IFolder size={21} /> },
  ];

  return (
    <div className="flex h-full w-full overflow-hidden bg-paper text-ink dark:bg-night dark:text-slate-100">
      {/* ===== 左侧极窄导航 ===== */}
      <div className="flex w-[64px] shrink-0 flex-col items-center border-r border-slate-200/70 bg-white py-3 dark:border-night3 dark:bg-night2">
        <div className="mb-4" title="广电通 v1.0.0"><Logo size={36} /></div>
        <nav className="flex flex-col items-center gap-1">
          {NAV.map((n) => (
            <button key={n.k} onClick={() => setTab(n.k)} title={n.label}
              className={`relative flex h-[46px] w-[46px] flex-col items-center justify-center rounded-xl transition-all duration-150 ${tab === n.k ? "grad-brand text-white shadow-lg shadow-indigo-500/25" : "text-slate-400 hover:bg-slate-100 hover:text-brandv dark:hover:bg-night3"}`}>
              {n.ic}
              {!!n.badge && n.badge > 0 && <span className="absolute -right-0.5 -top-0.5"><Badge n={n.badge} /></span>}
            </button>
          ))}
        </nav>

        <button onClick={() => setSearch(true)} title="全局消息搜索" className="mt-2 flex h-[40px] w-[46px] items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-brandv dark:hover:bg-night3">
          <ISearch size={19} />
        </button>

        <div className="mt-auto flex flex-col items-center gap-2">
          {/* 局域网状态 */}
          <div className="mb-1 flex w-[52px] flex-col items-center rounded-xl border border-emerald-200/60 bg-emerald-50 py-1.5 dark:border-emerald-500/20 dark:bg-emerald-500/10" title="局域网 Mesh 网络正常">
            <span className="relative flex h-2 w-2"><span className="absolute h-full w-full rounded-full bg-emerald-400 opacity-60" style={{ animation: "ripple 1.8s ease-out infinite" }} /><span className="h-2 w-2 rounded-full bg-emerald-500" /></span>
            <span className="mt-1 font-mono text-[8.5px] font-bold leading-none text-emerald-600 dark:text-emerald-400">内网</span>
          </div>
          <button onClick={() => app.updateSettings({ theme: app.settings.theme === "dark" ? "light" : "dark" })} title="切换深浅色"
            className="flex h-[40px] w-[46px] items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-night3">
            {app.settings.theme === "dark" ? <ISun size={19} /> : <IMoon size={18} />}
          </button>
          <button onClick={() => setSettingsOpen(true)} title="设置"
            className={`flex h-[40px] w-[46px] items-center justify-center rounded-xl transition ${settingsOpen ? "grad-brand text-white" : "text-slate-400 hover:bg-slate-100 hover:text-brandv dark:hover:bg-night3"}`}>
            <IGear size={19} />
          </button>
          <button onClick={() => setCreateGroup(true)} title="发起群聊" className="flex h-[40px] w-[46px] items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-brandv dark:hover:bg-night3">
            <IPlus size={20} />
          </button>
          <button onClick={app.logout} title="退出登录" className="flex h-[40px] w-[46px] items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10">
            <ILogout size={18} />
          </button>
          <button onClick={() => setSettingsOpen(true)} title={`${me.name} · 个人设置`} className="mt-1 transition hover:scale-105">
            <Avatar user={me} size={38} dot />
          </button>
        </div>
      </div>

      {/* ===== 中部列表面板 ===== */}
      <div className={`w-full shrink-0 md:w-[300px] lg:w-[330px] ${mobileChat && app.activeConvId ? "hidden md:block" : "block"}`}>
        <MidPanel tab={tab} onOpenConv={openConv} onNewGroup={() => setCreateGroup(true)} onShowProfile={setProfileId} />
      </div>

      {/* ===== 右侧主区 ===== */}
      <div className={`min-w-0 flex-1 bg-[#eceff6] dark:bg-[#0e1018] ${mobileChat && app.activeConvId ? "block" : "hidden md:block"}`}>
        {app.activeConvId && app.convOf(app.activeConvId) ? (
          <ChatWindow
            convId={app.activeConvId}
            onPreviewImage={setLightbox}
            onForward={setForwardIds}
            onShowProfile={setProfileId}
            onGroupInfo={setGroupId}
            onVideo={setVideo}
            onGoBack={() => { app.openConv(null); setMobileChat(false); }}
            onSearch={() => setSearch(true)}
          />
        ) : (
          <EmptyDesk onPick={() => setTab("contacts")} />
        )}
      </div>

      {/* ===== 覆盖层 ===== */}
      {profileId && <ProfileModal userId={profileId} onClose={() => setProfileId(null)} onMsg={openDm} onCall={(id, t) => app.startCall(id, t)} />}
      {groupId && <GroupPanel groupId={groupId} onClose={() => setGroupId(null)} onMsg={openDm} onProfile={(id) => { setGroupId(null); setProfileId(id); }} onCall={(id, t, isG, gid2) => app.startCall(id, t, isG, gid2)} />}
      {forwardIds && <ForwardModal msgIds={forwardIds} onClose={() => setForwardIds(null)} />}
      {lightbox && <Lightbox url={lightbox} onClose={() => setLightbox(null)} />}
      {video && <VideoModal m={video} onClose={() => setVideo(null)} />}
      {search && <SearchModal onClose={() => setSearch(false)} onJump={(cid) => openConv(cid)} />}
      {createGroup && <CreateGroupModal onClose={() => setCreateGroup(false)} onCreated={(cid) => { setCreateGroup(false); openConv(cid); }} />}
      {settingsOpen && <SettingsPanel onClose={() => setSettingsOpen(false)} />}
      {adminGate && <AdminGate onClose={() => setAdminGate(false)} onPass={() => {
        if (app.me!.role === "user") { app.toast("普通用户无管理权限", "err"); app.pushLog("warn", `用户「${app.me!.name}」尝试访问管理后台被拒绝`); return; }
        setAdminGate(false); setAdminOpen(true);
      }} />}
      {adminOpen && <AdminPanel onClose={() => setAdminOpen(false)} />}
      <CallUI />
      <Toasts />
    </div>
  );
}

/* ===== 空状态 ===== */
function EmptyDesk({ onPick }: { onPick: () => void }) {
  const app = useApp();
  return (
    <div className="relative flex h-full flex-col items-center justify-center overflow-hidden p-8">
      <div className="absolute inset-0 opacity-60 dark:opacity-30" style={{ backgroundImage: "radial-gradient(rgba(102,126,234,.14) 1.2px, transparent 1.2px)", backgroundSize: "24px 24px" }} />
      <svg className="a-float" width="190" height="130" viewBox="0 0 190 130" fill="none">
        <defs>
          <linearGradient id="eg1" x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--brand-a)" /><stop offset="1" stopColor="var(--brand-b)" /></linearGradient>
        </defs>
        <path d="M30 95 L75 45 L120 70 L160 30" stroke="var(--brand-a)" strokeOpacity=".35" strokeWidth="1.6" strokeDasharray="5 6" className="mesh-line" />
        <rect x="14" y="84" width="32" height="24" rx="7" fill="url(#eg1)" opacity=".9" />
        <rect x="60" y="32" width="32" height="24" rx="7" fill="url(#eg1)" opacity=".55" />
        <rect x="104" y="58" width="32" height="24" rx="7" fill="url(#eg1)" opacity=".75" />
        <rect x="146" y="18" width="32" height="24" rx="7" fill="url(#eg1)" opacity=".4" />
        <circle cx="30" cy="96" r="3" fill="#22c55e" /><circle cx="76" cy="44" r="3" fill="#22c55e" /><circle cx="120" cy="70" r="3" fill="#94a3b8" /><circle cx="162" cy="30" r="3" fill="#22c55e" />
      </svg>
      <div className="relative mt-5 text-center">
        <div className="text-[19px] font-black text-ink dark:text-slate-100">选择一个会话开始沟通</div>
        <p className="mt-1.5 max-w-[360px] text-[13px] leading-relaxed text-slate-400">
          再开一个窗口注册另一个账号，即可与本会话实时互发消息、文件，<br />并拨打真实的音视频电话。按 <kbd className="rounded-md border border-slate-300 bg-white px-1.5 font-mono text-[11px] shadow-sm dark:border-night3 dark:bg-night2">Ctrl + Shift + M</kbd> 可唤出管理后台。
        </p>
        <button onClick={onPick} className="grad-brand mt-5 inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-[13.5px] font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:scale-[1.03]">
          打开通讯录<IChevR size={15} />
        </button>
      </div>
      <div className="relative mt-8 flex items-center gap-4 font-mono text-[10.5px] text-slate-400/80">
        <span className="flex items-center gap-1.5"><IWifi size={13} /> 实时会话 {app.sessions.length + 1} 个</span>
        <span className="flex items-center gap-1.5"><IShield size={13} /> 在线用户 {app.users.filter((u) => u.online).length} 人</span>
        <span className="flex items-center gap-1.5"><ICheck size={13} /> 消息 {app.messages.length} 条已落盘</span>
      </div>
    </div>
  );
}

/* ===== 创建群聊 ===== */
function CreateGroupModal({ onClose, onCreated }: { onClose: () => void; onCreated: (cid: string) => void }) {
  const app = useApp();
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const candidates = app.users.filter((u) => u.id !== app.me!.id);
  return (
    <Modal onClose={onClose} w={400} title="发起群聊">
      <div className="p-5">
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-bold text-slate-400">群名称</span>
          <input className="field" autoFocus placeholder="如：栏目策划攻坚组" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <div className="mt-3 mb-1.5 flex items-center justify-between">
          <span className="text-[12px] font-bold text-slate-400">选择成员（{picked.length}）</span>
          <button onClick={() => setPicked(picked.length === candidates.length ? [] : candidates.map((c) => c.id))} className="text-[11.5px] font-bold text-brandv hover:underline">
            {picked.length === candidates.length ? "清空" : "全选"}
          </button>
        </div>
        <div className="max-h-[260px] space-y-0.5 overflow-y-auto rounded-xl border border-slate-100 p-1.5 dark:border-night3">
          {candidates.map((u) => (
            <label key={u.id} className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 transition ${picked.includes(u.id) ? "grad-soft" : "hoverable"}`}>
              <input type="checkbox" className="h-4 w-4 accent-[var(--brand-a)]" checked={picked.includes(u.id)} onChange={() => setPicked((p) => (p.includes(u.id) ? p.filter((x) => x !== u.id) : [...p, u.id]))} />
              <Avatar user={u} size={30} dot />
              <span className="flex-1 text-[13px] font-bold text-ink dark:text-slate-100">{u.name}</span>
              <span className="text-[11px] text-slate-400">{u.department}</span>
            </label>
          ))}
        </div>
        <button
          onClick={() => { if (!picked.length) { app.toast("请至少选择一位成员", "err"); return; } onCreated(app.createGroup(name || "未命名群聊", picked)); }}
          className="grad-brand mt-4 w-full rounded-xl py-2.5 text-[14px] font-bold text-white shadow-md transition hover:scale-[1.015]">
          创建群聊（被邀请人需确认）
        </button>
      </div>
    </Modal>
  );
}
