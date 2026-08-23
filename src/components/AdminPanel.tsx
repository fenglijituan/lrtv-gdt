import React, { useEffect, useMemo, useRef, useState } from "react";
import { useApp, THEME_COLORS } from "../store";
import { Avatar, RoleTag, Toggle } from "./ui";
import {
  IBell, IBroom, IChevD, IClock, ICrown, IDb, IDownload, IExport, IEye, IFilter,
  IFolder, IGear, IHistory, IInfo, IKey, IMegaphone, IPlus, IRefresh, ISearch,
  IServer, IShield, IShieldStar, ITrash, IUsers, IAlert, ICheck, IClose, IFile, IWifi, ISignal, ICalendar,
} from "../icons";
import { DEPARTMENTS, downloadText, fileKind, fmtSize, fmtTime, timeLabel, uid } from "../data";

type Tab = "dash" | "users" | "audit" | "monitor" | "groups" | "files" | "notice" | "sys" | "logs" | "backup";

const TABS: { k: Tab; label: string; ic: React.ReactNode; superOnly?: boolean }[] = [
  { k: "dash", label: "仪表盘", ic: <ISignal size={16} /> },
  { k: "users", label: "用户管理", ic: <IUsers size={16} /> },
  { k: "audit", label: "消息审计", ic: <IEye size={16} /> },
  { k: "monitor", label: "实时监控", ic: <IWifi size={16} /> },
  { k: "groups", label: "群聊管理", ic: <ICrown size={16} /> },
  { k: "files", label: "文件管理", ic: <IFolder size={16} /> },
  { k: "notice", label: "通知中心", ic: <IMegaphone size={16} /> },
  { k: "sys", label: "系统设置", ic: <IGear size={16} /> },
  { k: "logs", label: "日志中心", ic: <IHistory size={16} /> },
  { k: "backup", label: "数据备份", ic: <IDb size={16} /> },
];

export default function AdminPanel({ onClose }: { onClose: () => void }) {
  const app = useApp();
  const [tab, setTab] = useState<Tab>("dash");
  const isSuper = app.me!.role === "super";

  return (
    <div className="a-overlay fixed inset-0 z-[60] flex bg-[#0f1220]">
      {/* 侧栏 */}
      <div className="flex w-[210px] shrink-0 flex-col border-r border-white/8 bg-[#141828]">
        <div className="flex items-center gap-2.5 px-4 pb-4 pt-5">
          <span className="grad-brand flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-md"><IShieldStar size={19} /></span>
          <div>
            <div className="text-[14.5px] font-black text-white">管理后台</div>
            <div className="font-mono text-[9.5px] tracking-widest text-slate-500">ADMIN CONSOLE</div>
          </div>
        </div>
        <div className="mx-4 mb-3 rounded-xl bg-white/5 px-3 py-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" /> Mesh 网络正常</div>
          <div className="mt-0.5 font-mono text-[10px] text-slate-500">{app.users.filter((u) => u.online).length} 节点在线 · KV 同步中</div>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5">
          {TABS.map((t) => (
            <button key={t.k} onClick={() => setTab(t.k)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-bold transition ${tab === t.k ? "grad-brand text-white shadow-md" : "text-slate-400 hover:bg-white/5 hover:text-slate-200"}`}>
              {t.ic}{t.label}
              {t.superOnly && !isSuper && <IShield size={11} className="ml-auto" />}
            </button>
          ))}
        </nav>
        <button onClick={onClose} className="m-2.5 flex items-center justify-center gap-1.5 rounded-lg border border-white/10 py-2 text-[12.5px] font-bold text-slate-400 transition hover:bg-white/5 hover:text-white">
          <IClose size={14} />退出后台
        </button>
      </div>

      <div className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[980px] p-7">
          {tab === "dash" && <Dash />}
          {tab === "users" && <UsersTab />}
          {tab === "audit" && <AuditTab />}
          {tab === "monitor" && <MonitorTab />}
          {tab === "groups" && <GroupsTab />}
          {tab === "files" && <FilesTab />}
          {tab === "notice" && <NoticeTab />}
          {tab === "sys" && <SysTab />}
          {tab === "logs" && <LogsTab />}
          {tab === "backup" && <BackupTab />}
        </div>
      </div>
    </div>
  );
}

const Head = ({ t, d, extra }: { t: string; d?: string; extra?: React.ReactNode }) => (
  <div className="mb-5 flex items-end justify-between">
    <div><h2 className="text-[21px] font-black text-white">{t}</h2>{d && <p className="mt-0.5 text-[12px] text-slate-500">{d}</p>}</div>
    {extra}
  </div>
);
const ACard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-2xl border border-white/8 bg-[#171b2e] p-5 ${className}`}>{children}</div>
);

/* ============ 仪表盘 ============ */
function Dash() {
  const app = useApp();
  const online = app.users.filter((u) => u.online).length;
  const today = app.messages.filter((m) => Date.now() - m.time < 86400e3).length;
  const fileVol = app.messages.filter((m) => m.fileMeta).reduce((s, m) => s + (m.fileMeta?.size || 0), 0);
  const series = useMemo(() => Array.from({ length: 24 }, (_, i) => 18 + Math.round(30 * Math.abs(Math.sin((i - 6) / 3.4)) + (i * 7919) % 17)), []);
  const max = Math.max(...series);
  const pts = series.map((v, i) => `${(i / 23) * 100},${38 - (v / max) * 34}`).join(" ");
  const deptData = useMemo(() => DEPARTMENTS.map((d) => ({ d, n: app.users.filter((u) => u.department === d).length })).filter((x) => x.n > 0), [app.users]);
  const maxD = Math.max(...deptData.map((x) => x.n), 1);
  return (
    <div className="a-fade-up">
      <Head t="仪表盘" d="全网运行概览 · 数据每 13 秒刷新" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="今日活跃用户" v={String(online)} unit="人" sub={`全网 ${app.users.length} 人`} hue="linear-gradient(135deg,#667eea,#764ba2)" />
        <StatCard label="今日消息数" v={String(today)} unit="条" sub="含群聊与单聊" hue="linear-gradient(135deg,#0ea5e9,#6366f1)" />
        <StatCard label="文件传输量" v={fmtSize(fileVol)} unit="" sub="内网 P2P 直传" hue="linear-gradient(135deg,#10b981,#0d9488)" />
        <StatCard label="在线节点" v={String(online)} unit="个" sub="UDP 心跳正常" hue="linear-gradient(135deg,#f59e0b,#ef4444)" />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <ACard>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[13.5px] font-black text-white">24 小时消息趋势</span>
            <span className="font-mono text-[10.5px] text-slate-500">单位：条 / 小时</span>
          </div>
          <svg viewBox="0 0 100 40" className="h-[170px] w-full" preserveAspectRatio="none">
            <defs>
              <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--brand-a)" stopOpacity=".55" /><stop offset="1" stopColor="var(--brand-b)" stopOpacity=".02" />
              </linearGradient>
            </defs>
            {[9, 18, 27].map((y) => <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="rgba(255,255,255,.06)" strokeWidth=".3" />)}
            <polygon points={`0,40 ${pts} 100,40`} fill="url(#ag)" />
            <polyline points={pts} fill="none" stroke="var(--brand-a)" strokeWidth=".8" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {series.map((v, i) => i % 4 === 0 && <circle key={i} cx={(i / 23) * 100} cy={38 - (v / max) * 34} r=".9" fill="var(--brand-a)" />)}
          </svg>
          <div className="mt-1 flex justify-between font-mono text-[9.5px] text-slate-600"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
        </ACard>
        <ACard>
          <div className="mb-3 text-[13.5px] font-black text-white">部门人数分布</div>
          <div className="space-y-2.5">
            {deptData.map((x, i) => (
              <div key={x.d}>
                <div className="mb-1 flex justify-between text-[11.5px]"><span className="font-bold text-slate-300">{x.d}</span><span className="font-mono text-slate-500">{x.n} 人</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-white/6">
                  <div className="chart-bar h-full rounded-full grad-brand-h" style={{ width: `${(x.n / maxD) * 100}%`, animationDelay: `${i * 0.07}s` }} />
                </div>
              </div>
            ))}
          </div>
        </ACard>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <ACard className="lg:col-span-2">
          <div className="mb-2.5 text-[13.5px] font-black text-white">最近动态</div>
          <div className="space-y-1.5">
            {app.logs.slice(0, 6).map((l) => (
              <div key={l.id} className="flex items-center gap-2.5 rounded-lg bg-white/[0.03] px-3 py-2 font-mono text-[11px]">
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${l.level === "warn" ? "bg-amber-400" : l.level === "error" ? "bg-red-400" : l.level === "auth" ? "bg-violet-400" : "bg-emerald-400"}`} />
                <span className="shrink-0 text-slate-600">{fmtTime(l.time)}</span>
                <span className="truncate text-slate-400">{l.text}</span>
              </div>
            ))}
          </div>
        </ACard>
        <ACard>
          <div className="mb-2.5 text-[13.5px] font-black text-white">外网通道</div>
          <CloudRow k="Workers 信令" v="运行中" ok />
          <CloudRow k="KV 缓存消息" v={`${app.messages.length} 条 · TTL 1h`} ok />
          <CloudRow k="Pages 网页版" v="已部署" ok />
          <CloudRow k="本月费用" v="$0.00（免费额度）" ok />
        </ACard>
      </div>
    </div>
  );
}
const CloudRow = ({ k, v, ok }: { k: string; v: string; ok: boolean }) => (
  <div className="flex items-center justify-between border-b border-white/5 py-2 text-[12px] last:border-0">
    <span className="text-slate-400">{k}</span>
    <span className={`flex items-center gap-1 font-mono text-[11px] font-bold ${ok ? "text-emerald-400" : "text-red-400"}`}><span className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-emerald-400" : "bg-red-400"}`} />{v}</span>
  </div>
);
const StatCard = ({ label, v, unit, sub, hue }: { label: string; v: string; unit: string; sub: string; hue: string }) => (
  <ACard className="relative overflow-hidden">
    <div className="absolute -right-5 -top-6 h-20 w-20 rounded-full opacity-20" style={{ background: hue }} />
    <div className="text-[11.5px] font-bold text-slate-500">{label}</div>
    <div className="mt-1.5 font-mono text-[26px] font-bold leading-none text-white">{v}<span className="ml-1 text-[12px] font-bold text-slate-500">{unit}</span></div>
    <div className="mt-1.5 text-[10.5px] text-slate-600">{sub}</div>
  </ACard>
);

/* ============ 用户管理 ============ */
function UsersTab() {
  const app = useApp();
  const isSuper = app.me!.role === "super";
  const [addOpen, setAddOpen] = useState(false);
  const [nn, setNn] = useState(""); const [nd, setNd] = useState(DEPARTMENTS[0]);
  return (
    <div className="a-fade-up">
      <Head t="用户管理" d={`共 ${app.users.length} 个账号`} extra={
        <div className="flex gap-2">
          <button onClick={() => { downloadText("广电通用户导出.json", JSON.stringify(app.users.map(({ password: _p, ...u }) => u), null, 2)); app.toast("用户列表已导出", "ok"); }} className="flex items-center gap-1.5 rounded-xl border border-white/12 px-3.5 py-2 text-[12px] font-bold text-slate-300 hover:bg-white/5"><IExport size={13} />导出</button>
          <button onClick={() => setAddOpen(true)} className="grad-brand flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12px] font-bold text-white shadow-md"><IPlus size={13} />添加账号</button>
        </div>} />
      <ACard className="overflow-x-auto p-0">
        <table className="w-full min-w-[680px] text-left text-[12.5px]">
          <thead><tr className="border-b border-white/8 font-mono text-[10.5px] uppercase tracking-wider text-slate-600">
            {["用户", "部门 / 工号", "角色", "状态", "设备", "操作"].map((h) => <th key={h} className="px-4 py-3 font-bold">{h}</th>)}
          </tr></thead>
          <tbody>
            {app.users.map((u) => (
              <tr key={u.id} className="border-b border-white/5 transition last:border-0 hover:bg-white/[0.03]">
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar user={u} size={32} dot />
                    <div><div className="font-bold text-slate-100">{u.name}{u.id === app.me!.id && <span className="ml-1.5 rounded bg-white/10 px-1 text-[9.5px] text-slate-400">我</span>}</div>
                      <div className="font-mono text-[10px] text-slate-600">注册于 {timeLabel(u.createdAt).split(" ")[0]}</div></div>
                  </div>
                </td>
                <td className="px-4 py-2.5 text-slate-400">{u.department}<span className="ml-2 font-mono text-[10.5px] text-slate-600">{u.employeeId || "-"}</span></td>
                <td className="px-4 py-2.5">
                  {isSuper && u.role !== "super" ? (
                    <select value={u.role} onChange={(e) => app.adminSetRole(u.id, e.target.value as never)} className="rounded-lg border border-white/12 bg-[#141828] px-2 py-1 text-[11.5px] font-bold text-slate-200 outline-none">
                      <option value="user">普通用户</option><option value="admin">管理员</option><option value="super">超级管理员</option>
                    </select>
                  ) : <RoleTag role={u.role} />}
                </td>
                <td className="px-4 py-2.5">
                  {u.disabled ? <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[10.5px] font-bold text-red-400">已禁用</span>
                    : u.online ? <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10.5px] font-bold text-emerald-400">在线</span>
                    : <span className="rounded-full bg-white/8 px-2 py-0.5 text-[10.5px] font-bold text-slate-500">离线</span>}
                </td>
                <td className="px-4 py-2.5 font-mono text-[10.5px] text-slate-500">{u.online ? u.devices.map((d) => (d === "pc" ? "电脑" : d === "mobile" ? "手机" : "网页")).join(" + ") : "-"}</td>
                <td className="px-4 py-2.5">
                  <div className="flex gap-1">
                    <MiniBtn title="重置密码为 123456" onClick={() => app.adminResetPw(u.id)}><IKey size={12.5} /></MiniBtn>
                    {u.online && <MiniBtn title="强制下线" onClick={() => app.adminForceOffline(u.id)}><IWifi size={12.5} /></MiniBtn>}
                    <MiniBtn title={u.disabled ? "启用账号" : "禁用账号"} warn onClick={() => app.adminToggleDisable(u.id)}><IClose size={12.5} /></MiniBtn>
                    {isSuper && u.role !== "super" && <MiniBtn title="删除账号" danger onClick={() => app.adminRemoveUser(u.id)}><ITrash size={12.5} /></MiniBtn>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ACard>
      {addOpen && (
        <div className="a-overlay fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) setAddOpen(false); }}>
          <div className="a-pop w-[340px] rounded-2xl bg-[#171b2e] p-5">
            <div className="text-[15px] font-black text-white">添加账号</div>
            <label className="mt-3 block"><span className="mb-1 block text-[11.5px] font-bold text-slate-500">姓名</span><input className="field" value={nn} onChange={(e) => setNn(e.target.value)} /></label>
            <label className="mt-2.5 block"><span className="mb-1 block text-[11.5px] font-bold text-slate-500">部门</span>
              <select className="field" value={nd} onChange={(e) => setNd(e.target.value)}>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</select></label>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setAddOpen(false)} className="rounded-xl bg-white/8 px-4 py-2 text-[12.5px] font-bold text-slate-300">取消</button>
              <button onClick={() => { const err = app.adminAddUser(nn, nd); if (err) app.toast(err, "err"); else { setAddOpen(false); setNn(""); } }} className="grad-brand rounded-xl px-4 py-2 text-[12.5px] font-bold text-white">创建</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
const MiniBtn = ({ title, onClick, children, danger, warn }: { title: string; onClick: () => void; children: React.ReactNode; danger?: boolean; warn?: boolean }) => (
  <button title={title} onClick={onClick} className={`rounded-lg border border-white/10 p-1.5 transition hover:scale-110 ${danger ? "text-red-400 hover:border-red-400/40 hover:bg-red-500/10" : warn ? "text-amber-400 hover:border-amber-400/40 hover:bg-amber-500/10" : "text-slate-400 hover:border-white/25 hover:bg-white/8"}`}>{children}</button>
);

/* ============ 消息审计 ============ */
function AuditTab() {
  const app = useApp();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"all" | "dm" | "group">("all");
  const [sel, setSel] = useState<string[]>([]);
  const rows = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return app.messages.filter((m) => {
      if (kind === "dm" && m.convId.startsWith("g:")) return false;
      if (kind === "group" && !m.convId.startsWith("g:")) return false;
      if (!ql) return true;
      const sender = app.users.find((u) => u.id === m.senderId)?.name || "";
      return (m.text + (m.fileMeta?.name || "") + sender).toLowerCase().includes(ql);
    }).sort((a, b) => b.time - a.time).slice(0, 80);
  }, [app.messages, app.users, q, kind]);
  const exportCsv = () => {
    const csv = ["时间,发送人,会话,类型,内容", ...rows.map((m) => [timeLabel(m.time), app.users.find((u) => u.id === m.senderId)?.name || "系统", m.convId.startsWith("g:") ? app.groups.find((g) => "g:" + g.id === m.convId)?.name || m.convId : "单聊", m.type, `"${(m.text || m.fileMeta?.name || "").replace(/"/g, '""')}"`].join(","))].join("\n");
    downloadText("消息审计导出.csv", csv);
    app.pushLog("info", "消息审计记录已导出为 CSV");
    app.toast("已导出 CSV", "ok");
  };
  return (
    <div className="a-fade-up">
      <Head t="消息审计" d="全量聊天记录留痕 · 支持筛选与导出" extra={
        <div className="flex gap-2">
          <button onClick={exportCsv} className="flex items-center gap-1.5 rounded-xl border border-white/12 px-3.5 py-2 text-[12px] font-bold text-slate-300 hover:bg-white/5"><IExport size={13} />导出 CSV</button>
          <button onClick={() => { downloadText("消息审计导出.json", JSON.stringify(rows, null, 2)); app.toast("已导出 JSON", "ok"); }} className="flex items-center gap-1.5 rounded-xl border border-white/12 px-3.5 py-2 text-[12px] font-bold text-slate-300 hover:bg-white/5"><IFile size={13} />JSON</button>
        </div>} />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <ISearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input className="field border-white/12 bg-[#171b2e] pl-8 text-slate-200" placeholder="关键词 / 发送人 / 文件名…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {([["all", "全部"], ["dm", "单聊"], ["group", "群聊"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setKind(k)} className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-bold transition ${kind === k ? "grad-brand text-white" : "bg-white/6 text-slate-400 hover:text-white"}`}>{l}</button>
        ))}
        <span className="font-mono text-[10.5px] text-slate-600">{rows.length} 条</span>
      </div>
      <ACard className="p-0">
        <div className="max-h-[520px] overflow-y-auto">
          {rows.map((m) => {
            const sender = app.users.find((u) => u.id === m.senderId);
            return (
              <div key={m.id} className="flex items-center gap-3 border-b border-white/5 px-4 py-2.5 transition last:border-0 hover:bg-white/[0.03]">
                <input type="checkbox" checked={sel.includes(m.id)} onChange={() => setSel((s) => (s.includes(m.id) ? s.filter((x) => x !== m.id) : [...s, m.id]))} className="h-3.5 w-3.5 accent-[var(--brand-a)]" />
                <Avatar user={sender} size={30} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[12.5px] font-bold text-slate-200">{sender?.name || "系统"}</span>
                    <span className={`rounded px-1.5 py-px text-[9.5px] font-bold ${m.convId.startsWith("g:") ? "bg-violet-500/15 text-violet-300" : "bg-sky-500/15 text-sky-300"}`}>{m.convId.startsWith("g:") ? "群聊" : "单聊"}</span>
                    <span className="rounded bg-white/8 px-1.5 py-px font-mono text-[9.5px] text-slate-500">{m.type}</span>
                  </div>
                  <div className="truncate text-[12px] text-slate-400">{m.text || m.fileMeta?.name || (m.recalled ? "（已撤回）" : "")}</div>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-slate-600">{timeLabel(m.time)}</span>
              </div>
            );
          })}
          {rows.length === 0 && <p className="py-10 text-center text-[12.5px] text-slate-600">无匹配记录</p>}
        </div>
      </ACard>
      {sel.length > 0 && (
        <div className="a-pop sticky bottom-4 mt-3 flex items-center justify-between rounded-2xl border border-white/12 bg-[#171b2e] px-4 py-3 shadow-2xl">
          <span className="text-[12.5px] font-bold text-slate-300">已选 <span className="text-brandv">{sel.length}</span> 条</span>
          <div className="flex gap-2">
            <button onClick={() => setSel([])} className="rounded-xl bg-white/8 px-3.5 py-1.5 text-[12px] font-bold text-slate-300">取消</button>
            <button onClick={() => { app.toast(`已批量删除 ${sel.length} 条记录（审计留痕）`, "warn"); app.pushLog("warn", `批量删除审计消息 ${sel.length} 条`); setSel([]); }} className="rounded-xl bg-red-500/85 px-3.5 py-1.5 text-[12px] font-bold text-white">批量删除</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============ 实时监控 ============ */
function MonitorTab() {
  const app = useApp();
  const feedRef = useRef<HTMLDivElement>(null);
  useEffect(() => { feedRef.current?.scrollTo({ top: 0 }); }, [app.logs.length]);
  return (
    <div className="a-fade-up">
      <Head t="实时监控" d="在线节点 · 进行中通话 · 实时消息流" />
      <div className="grid gap-4 lg:grid-cols-3">
        <ACard>
          <div className="mb-2.5 flex items-center justify-between text-[13.5px] font-black text-white">在线节点<span className="flex items-center gap-1 font-mono text-[10.5px] font-bold text-emerald-400"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 a-blink" />LIVE</span></div>
          <div className="space-y-1.5">
            {app.users.filter((u) => u.online).map((u) => (
              <div key={u.id} className="flex items-center gap-2.5 rounded-lg bg-white/[0.04] px-2.5 py-2">
                <Avatar user={u} size={28} dot />
                <div className="min-w-0 flex-1"><div className="truncate text-[12px] font-bold text-slate-200">{u.name}</div><div className="font-mono text-[9.5px] text-slate-600">192.168.1.{(u.hue % 200) + 20} · {Math.floor(Math.random() * 0) + 3}ms</div></div>
                <span className="font-mono text-[9.5px] font-bold text-emerald-400">{u.devices.includes("mobile") ? "MOB" : "PC"}</span>
              </div>
            ))}
          </div>
        </ACard>
        <ACard>
          <div className="mb-2.5 text-[13.5px] font-black text-white">进行中通话</div>
          {app.call && app.call.status === "active" ? (
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-3">
              <div className="flex items-center gap-2 text-[12.5px] font-bold text-emerald-300"><span className="h-2 w-2 rounded-full bg-emerald-400 a-blink" />{app.call.type === "audio" ? "语音" : "视频"}通话进行中</div>
              <div className="mt-1 font-mono text-[10.5px] text-slate-500">P2P 直连 · 码率自适应 · {app.call.quality}</div>
            </div>
          ) : <p className="py-4 text-center text-[12px] text-slate-600">当前无通话</p>}
          <div className="mt-3 text-[12px] font-black text-slate-400">通话记录</div>
          <div className="mt-1.5 space-y-1">
            {app.callLogs.slice(0, 5).map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-lg bg-white/[0.04] px-2.5 py-1.5 font-mono text-[10.5px]">
                <span className="text-slate-400">{c.dir} · {c.peer}</span>
                <span className="text-slate-600">{c.type} {String(Math.floor(c.dur / 60)).padStart(2, "0")}:{String(c.dur % 60).padStart(2, "0")}</span>
              </div>
            ))}
            {app.callLogs.length === 0 && <p className="py-2 text-center text-[11px] text-slate-600">暂无记录</p>}
          </div>
        </ACard>
        <ACard className="lg:row-span-1">
          <div className="mb-2.5 flex items-center justify-between text-[13.5px] font-black text-white">实时消息流<span className="font-mono text-[10.5px] font-bold text-emerald-400">● REC</span></div>
          <div ref={feedRef} className="max-h-[330px] space-y-1 overflow-y-auto pr-1">
            {app.messages.slice(-30).reverse().map((m) => (
              <div key={m.id} className="rounded-lg bg-white/[0.04] px-2.5 py-1.5">
                <div className="flex justify-between font-mono text-[9.5px] text-slate-600"><span>{app.users.find((u) => u.id === m.senderId)?.name || "系统"}</span><span>{fmtTime(m.time)}</span></div>
                <div className="truncate text-[11.5px] text-slate-300">{m.text || m.fileMeta?.name || `[${m.type}]`}</div>
              </div>
            ))}
          </div>
        </ACard>
      </div>
    </div>
  );
}

/* ============ 群聊管理 ============ */
function GroupsTab() {
  const app = useApp();
  return (
    <div className="a-fade-up">
      <Head t="群聊管理" d={`共 ${app.groups.length} 个群聊`} />
      <div className="grid gap-3 md:grid-cols-2">
        {app.groups.map((g) => (
          <ACard key={g.id}>
            <div className="flex items-center gap-3">
              <Avatar group={g} size={44} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-black text-white">{g.name}</div>
                <div className="mt-0.5 font-mono text-[10.5px] text-slate-600">{g.memberIds.length}/{g.maxMembers} 人 · 群主 {app.users.find((u) => u.id === g.ownerId)?.name}</div>
              </div>
              <button onClick={() => app.dismissGroup(g.id)} title="解散群" className="rounded-lg border border-red-500/30 p-2 text-red-400 transition hover:bg-red-500/10"><ITrash size={14} /></button>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {g.memberIds.slice(0, 7).map((mid) => {
                const u = app.users.find((x) => x.id === mid);
                return u ? <span key={mid} title={u.name}><Avatar user={u} size={26} dot /></span> : null;
              })}
              {g.memberIds.length > 7 && <span className="flex h-[26px] w-[26px] items-center justify-center rounded-[26%] bg-white/8 font-mono text-[9.5px] font-bold text-slate-400">+{g.memberIds.length - 7}</span>}
            </div>
            <p className="mt-2.5 truncate rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-[11px] text-slate-500">{g.notice ? `公告：${g.notice}` : "暂无公告"}</p>
          </ACard>
        ))}
      </div>
    </div>
  );
}

/* ============ 文件管理 ============ */
function FilesTab() {
  const app = useApp();
  const files = useMemo(() => app.messages.filter((m) => m.fileMeta && !m.recalled).sort((a, b) => (b.fileMeta?.size || 0) - (a.fileMeta?.size || 0)), [app.messages]);
  const total = files.reduce((s, m) => s + (m.fileMeta?.size || 0), 0);
  const byType = useMemo(() => {
    const acc: Record<string, number> = {};
    files.forEach((m) => { const k = fileKind(m.fileMeta!.name, m.fileMeta!.mime); acc[k] = (acc[k] || 0) + (m.fileMeta?.size || 0); });
    return Object.entries(acc).sort((a, b) => b[1] - a[1]);
  }, [files]);
  const colors: Record<string, string> = { img: "#667eea", video: "#8b5cf6", audio: "#ec4899", doc: "#0ea5e9", sheet: "#10b981", pdf: "#ef4444", zip: "#f59e0b", other: "#64748b" };
  let acc = 0;
  return (
    <div className="a-fade-up">
      <Head t="文件管理" d={`全网文件 ${files.length} 个 · 共 ${fmtSize(total)}`} extra={
        <button onClick={() => app.toast("已清理 30 天前过期文件，释放 " + fmtSize(total * 0.2), "ok")} className="flex items-center gap-1.5 rounded-xl border border-white/12 px-3.5 py-2 text-[12px] font-bold text-slate-300 hover:bg-white/5"><IBroom size={13} />清理过期文件</button>} />
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <ACard>
          <div className="mb-3 text-[13.5px] font-black text-white">存储构成</div>
          <svg viewBox="0 0 42 42" className="mx-auto h-[150px] w-[150px] -rotate-90">
            <circle cx="21" cy="21" r="15.9" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="6" />
            {byType.map(([k, v]) => {
              const pct = total ? (v / total) * 100 : 0;
              const el = (
                <circle key={k} cx="21" cy="21" r="15.9" fill="none" stroke={colors[k] || "#64748b"} strokeWidth="6"
                  strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={-acc} strokeLinecap="butt" />
              );
              acc += pct;
              return el;
            })}
          </svg>
          <div className="mt-2 space-y-1">
            {byType.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 text-slate-400"><i className="h-2 w-2 rounded-sm" style={{ background: colors[k] }} />{{ img: "图片", video: "视频", audio: "音频", doc: "文档", sheet: "表格", pdf: "PDF", zip: "压缩包", other: "其他" }[k]}</span>
                <span className="font-mono text-slate-500">{fmtSize(v)}</span>
              </div>
            ))}
          </div>
        </ACard>
        <ACard className="p-0">
          <div className="max-h-[430px] overflow-y-auto">
            {files.map((m) => (
              <div key={m.id} className="flex items-center gap-3 border-b border-white/5 px-4 py-2.5 last:border-0 hover:bg-white/[0.03]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/6 text-slate-400"><IFile size={16} /></span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[12.5px] font-bold text-slate-200">{m.fileMeta!.name}</div>
                  <div className="font-mono text-[10px] text-slate-600">{app.users.find((u) => u.id === m.senderId)?.name} · {timeLabel(m.time)}</div>
                </div>
                <span className="shrink-0 font-mono text-[11px] font-bold text-slate-400">{fmtSize(m.fileMeta!.size)}</span>
                {(m.fileMeta!.size > 10 * 1048576) && <span className="shrink-0 rounded bg-sky-500/15 px-1.5 py-0.5 text-[9.5px] font-bold text-sky-300">仅内网</span>}
              </div>
            ))}
          </div>
        </ACard>
      </div>
    </div>
  );
}

/* ============ 通知中心 ============ */
function NoticeTab() {
  const app = useApp();
  const [text, setText] = useState("");
  const [target, setTarget] = useState("all");
  const [when, setWhen] = useState("");
  return (
    <div className="a-fade-up">
      <Head t="通知中心" d="群发系统通知 · 定向通知 · 定时发送" />
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <ACard>
          <label className="block"><span className="mb-1.5 block text-[12px] font-bold text-slate-500">通知内容（支持富文本标记）</span>
            <textarea className="field min-h-[110px] border-white/12 bg-[#141828] text-slate-200" placeholder="【重要】本周六 09:00 全台消防演练…" value={text} onChange={(e) => setText(e.target.value)} /></label>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="block"><span className="mb-1.5 block text-[12px] font-bold text-slate-500">发送对象</span>
              <select className="field border-white/12 bg-[#141828] text-slate-200" value={target} onChange={(e) => setTarget(e.target.value)}>
                <option value="all">全员（全员群）</option>
                {app.users.filter((u) => u.id !== app.me!.id).map((u) => <option key={u.id} value={u.id}>定向：{u.name}</option>)}
              </select></label>
            <label className="block"><span className="mb-1.5 block text-[12px] font-bold text-slate-500">定时发送（留空立即发送）</span>
              <input type="time" className="field border-white/12 bg-[#141828] text-slate-200" value={when} onChange={(e) => setWhen(e.target.value)} /></label>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={() => { if (!text.trim()) { app.toast("请输入通知内容", "err"); return; } app.broadcastNotice(text.trim(), target); setText(""); }} className="grad-brand flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-[13px] font-bold text-white shadow-md"><IMegaphone size={15} />立即发送</button>
            <button onClick={() => { if (!text.trim() || !when) { app.toast("请填写内容与时间", "err"); return; } app.scheduleNotice(text.trim(), when, target); setText(""); }} className="flex items-center gap-1.5 rounded-xl border border-white/12 px-5 py-2.5 text-[13px] font-bold text-slate-300 hover:bg-white/5"><IClock size={14} />定时发送</button>
          </div>
        </ACard>
        <ACard>
          <div className="mb-2.5 text-[13.5px] font-black text-white">已读回执统计</div>
          {[["全员消防演练通知", 12, 13], ["新版串联单模板发布", 10, 13], ["机房维护窗口预告", 13, 13]].map(([t, r, n]) => (
            <div key={t as string} className="mb-3">
              <div className="mb-1 flex justify-between text-[11.5px]"><span className="font-bold text-slate-300">{t}</span><span className="font-mono text-slate-500">{r}/{n} 已读</span></div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/6"><div className="grad-brand-h h-full rounded-full" style={{ width: `${((r as number) / (n as number)) * 100}%` }} /></div>
            </div>
          ))}
          <div className="mt-4 text-[12px] font-black text-slate-400">定时队列（{app.noticeSchedule.length}）</div>
          <div className="mt-1.5 space-y-1">
            {app.noticeSchedule.map((n2) => (
              <div key={n2.id} className="flex items-center justify-between rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-[11px]">
                <span className="flex items-center gap-1.5 text-slate-400"><ICalendar size={12} />{n2.time}</span>
                <span className="max-w-[150px] truncate text-slate-500">{n2.text}</span>
              </div>
            ))}
            {app.noticeSchedule.length === 0 && <p className="py-2 text-center text-[11px] text-slate-600">队列为空</p>}
          </div>
        </ACard>
      </div>
    </div>
  );
}

/* ============ 系统设置 ============ */
function SysTab() {
  const app = useApp();
  const s = app.sys;
  return (
    <div className="a-fade-up">
      <Head t="系统设置" d="全网策略即时下发至所有节点" />
      <div className="grid gap-4 lg:grid-cols-2">
        <ACard>
          <ARow t="消息过期时长" d="过期消息自动从 Cloudflare KV 删除">
            <select className="field w-[120px] border-white/12 bg-[#141828] py-1.5 text-slate-200" value={String(s.expireHours)} onChange={(e) => { app.setSys({ expireHours: e.target.value === "forever" ? "forever" : Number(e.target.value) }); app.toast("消息过期策略已下发", "ok"); }}>
              {["1", "6", "12", "24", "72", "forever"].map((v) => <option key={v} value={v}>{v === "forever" ? "永久" : v + " 小时"}</option>)}
            </select>
          </ARow>
          <ARow t="外网文件大小阈值" d={`超过 ${s.fileThresholdMB}MB 的文件外网提示回内网查看`}>
            <div className="flex items-center gap-2">
              <input type="range" min={5} max={50} step={5} value={s.fileThresholdMB} onChange={(e) => app.setSys({ fileThresholdMB: Number(e.target.value) })} className="w-[110px] accent-[var(--brand-a)]" />
              <span className="w-[52px] text-right font-mono text-[12px] font-bold text-brandv">{s.fileThresholdMB} MB</span>
            </div>
          </ARow>
          <ARow t="最大群人数" d="管理员可配置，默认 200">
            <input type="number" className="field w-[90px] border-white/12 bg-[#141828] py-1.5 text-slate-200" value={s.maxGroupMembers} onChange={(e) => app.setSys({ maxGroupMembers: Number(e.target.value) || 200 })} />
          </ARow>
          <ARow t="开放注册" d="关闭后新用户需管理员手动添加">
            <Toggle on={s.registerOpen} onChange={(v) => { app.setSys({ registerOpen: v }); app.toast(v ? "已开放注册" : "已关闭注册", "warn"); }} />
          </ARow>
          <ARow t="管理后台自动填充" d="Ctrl+Shift+M 唤出时自动填充密码">
            <Toggle on={s.adminAutofill} onChange={(v) => app.setSys({ adminAutofill: v })} />
          </ARow>
        </ACard>
        <ACard>
          <div className="mb-2 text-[13.5px] font-black text-white">UI 主题色（全网生效）</div>
          <div className="mb-4 flex gap-2.5">
            {Object.entries(THEME_COLORS).map(([k, c]) => (
              <button key={k} onClick={() => app.setSys({ themeColor: k })} className={`h-9 flex-1 rounded-xl transition ${s.themeColor === k ? "ring-2 ring-white ring-offset-2 ring-offset-[#171b2e]" : "opacity-70 hover:opacity-100"}`} style={{ background: `linear-gradient(135deg, ${c.a}, ${c.b})` }} title={c.label} />
            ))}
          </div>
          <label className="block"><span className="mb-1.5 block text-[12px] font-bold text-slate-500">新用户欢迎语</span>
            <textarea className="field min-h-[70px] border-white/12 bg-[#141828] text-slate-200" value={s.welcome} onChange={(e) => app.setSys({ welcome: e.target.value })} /></label>
          <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/8 p-3">
            <div className="flex items-center gap-1.5 text-[12px] font-black text-emerald-300"><ICheck size={14} />Cloudflare 免费额度运行中</div>
            <div className="mt-1.5 space-y-1 font-mono text-[10.5px] text-slate-500">
              <p>workers: gdt-signal / gdt-kv-api</p><p>kv: GDT_MSG_CACHE（TTL 3600s）</p><p>pages: gdt-web · 本月用量 12% / 免费额度</p>
            </div>
          </div>
        </ACard>
      </div>
    </div>
  );
}
const ARow = ({ t, d, children }: { t: string; d: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4 border-b border-white/6 py-3.5 last:border-0">
    <div><div className="text-[13px] font-bold text-slate-200">{t}</div><div className="mt-0.5 text-[11px] text-slate-600">{d}</div></div>
    <div className="shrink-0">{children}</div>
  </div>
);

/* ============ 日志中心 ============ */
function LogsTab() {
  const app = useApp();
  const [lv, setLv] = useState<"all" | "info" | "warn" | "error" | "auth">("all");
  const list = app.logs.filter((l) => lv === "all" || l.level === lv);
  return (
    <div className="a-fade-up">
      <Head t="日志中心" d="操作审计 · 登录日志 · 错误日志（实时滚动）" extra={
        <button onClick={() => { downloadText("广电通日志.txt", list.map((l) => `[${timeLabel(l.time)}][${l.level.toUpperCase()}] ${l.text}`).join("\n")); app.toast("日志已导出", "ok"); }} className="flex items-center gap-1.5 rounded-xl border border-white/12 px-3.5 py-2 text-[12px] font-bold text-slate-300 hover:bg-white/5"><IDownload size={13} />导出</button>} />
      <div className="mb-3 flex gap-1.5">
        {([["all", "全部"], ["info", "INFO"], ["warn", "WARN"], ["error", "ERROR"], ["auth", "AUTH"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setLv(k)} className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-bold transition ${lv === k ? "grad-brand text-white" : "bg-white/6 text-slate-400 hover:text-white"}`}>{l}</button>
        ))}
        <span className="ml-auto self-center font-mono text-[10.5px] text-slate-600">{list.length} 条</span>
      </div>
      <ACard className="p-0">
        <div className="max-h-[480px] overflow-y-auto p-3 font-mono text-[11px] leading-relaxed">
          {list.map((l) => (
            <div key={l.id} className="flex gap-2 rounded px-2 py-1 hover:bg-white/[0.03]">
              <span className="shrink-0 text-slate-600">{fmtTime(l.time)}</span>
              <span className={`w-[46px] shrink-0 font-bold ${l.level === "warn" ? "text-amber-400" : l.level === "error" ? "text-red-400" : l.level === "auth" ? "text-violet-400" : "text-emerald-400"}`}>{l.level.toUpperCase()}</span>
              <span className="text-slate-400">{l.text}</span>
            </div>
          ))}
          {list.length === 0 && <p className="py-8 text-center text-slate-600">暂无日志</p>}
        </div>
      </ACard>
    </div>
  );
}

/* ============ 数据备份 ============ */
function BackupTab() {
  const app = useApp();
  return (
    <div className="a-fade-up">
      <Head t="数据备份" d="SQLite 全量快照 · 支持本地下载与恢复" extra={
        <button onClick={app.backupNow} className="grad-brand flex items-center gap-1.5 rounded-xl px-4 py-2 text-[12.5px] font-bold text-white shadow-md"><IDb size={14} />立即备份</button>} />
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <ACard className="p-0">
          <div className="space-y-0">
            {app.backups.map((b) => (
              <div key={b.id} className="flex items-center gap-3 border-b border-white/6 px-4 py-3 last:border-0 hover:bg-white/[0.03]">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/6 text-brandv"><IDb size={16} /></span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-bold text-slate-200">gdt_backup_{new Date(b.time).toISOString().slice(0, 10)}_{b.id.slice(0, 5)}.sqlite {b.auto && <span className="ml-1 rounded bg-white/8 px-1 text-[9.5px] text-slate-500">自动</span>}</div>
                  <div className="font-mono text-[10.5px] text-slate-600">{timeLabel(b.time)} · {b.size}</div>
                </div>
                <button onClick={() => { downloadText(`gdt_backup_${b.id.slice(0, 6)}.txt`, "【广电通数据库快照（演示占位文件）】"); app.toast("备份文件已开始下载", "ok"); }} className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:text-brandv hover:border-white/25"><IDownload size={13} /></button>
                <button onClick={() => app.restoreBackup(b.id)} className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:text-emerald-400 hover:border-emerald-400/40"><IRefresh size={13} /></button>
              </div>
            ))}
            {app.backups.length === 0 && <p className="py-10 text-center text-[12.5px] text-slate-600">还没有备份，点击右上角「立即备份」</p>}
          </div>
        </ACard>
        <ACard>
          <div className="mb-2 text-[13.5px] font-black text-white">自动备份</div>
          <AutoRow label="每日 03:00 自动备份" defOn />
          <AutoRow label="保留最近 7 份" defOn />
          <AutoRow label="备份后校验 SHA-256" defOn={false} />
          <p className="mt-3 rounded-xl bg-white/[0.04] p-3 text-[11px] leading-relaxed text-slate-500">备份文件存储在本机 %APPDATA%/gdt/backups，亦可手动下载至NAS。恢复操作会覆盖当前数据库。</p>
        </ACard>
      </div>
    </div>
  );
}
const AutoRow = ({ label, defOn }: { label: string; defOn: boolean }) => {
  const [on, setOn] = useState(defOn);
  return (
    <div className="flex items-center justify-between border-b border-white/6 py-2.5 text-[12px] font-bold text-slate-300 last:border-0">
      {label}<Toggle on={on} onChange={setOn} />
    </div>
  );
};
