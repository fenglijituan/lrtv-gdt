import React, { useState } from "react";
import { useApp } from "../store";
import { Logo, ICheck, IWifi, IServer, IGlobe, IDb, IShieldStar, IEye, IEyeOff, IArrowR, IPhone, IComputer } from "../icons";

const FEATURES = [
  { ic: <IServer size={17} />, t: "去中心化 Mesh", d: "每台电脑既是客户端也是服务器" },
  { ic: <IWifi size={17} />, t: "真实实时总线", d: "多窗口消息、已读回执实时互联" },
  { ic: <IGlobe size={17} />, t: "WebRTC P2P 通话", d: "音视频与屏幕共享真实直连" },
  { ic: <IDb size={17} />, t: "本地持久存储", d: "IndexedDB + localStorage 真实落盘" },
];

export default function Login() {
  const { login, register, sessions, users } = useApp();
  const [tab, setTab] = useState<"login" | "reg">("login");
  const [name, setName] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setErr(null); setBusy(true);
    const r = tab === "login" ? await login(name, pw) : await register(name, pw, pw2);
    setBusy(false);
    if (r) { setErr(r); setShake((x) => x + 1); }
  };

  const onlineNames = Array.from(new Set(sessions.map((s) => s.name)));

  return (
    <div className="relative flex min-h-full w-full items-center justify-center overflow-hidden bg-[#0e1020] p-4">
      <div className="absolute inset-0 opacity-[0.5]" style={{ backgroundImage: "radial-gradient(rgba(140,150,220,.14) 1px, transparent 1px)", backgroundSize: "26px 26px" }} />
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 62% 58% at 50% 45%, transparent 0%, rgba(10,12,26,.86) 100%)" }} />

      <div className="relative z-10 grid w-full max-w-[980px] items-center gap-10 lg:grid-cols-[1.1fr_420px]">
        {/* 品牌区 */}
        <div className="hidden text-white lg:block">
          <div className="a-fade-up flex items-center gap-4">
            <Logo size={62} />
            <div>
              <div className="text-[46px] leading-none tracking-wide" style={{ fontFamily: "var(--font-display)" }}>广电通</div>
              <div className="mt-1.5 font-mono text-[11px] tracking-[0.3em] text-indigo-300/80">LNRTV · LAN MESSENGER</div>
            </div>
          </div>
          <p className="a-fade-up mt-6 max-w-md text-[15px] leading-relaxed text-slate-300/90" style={{ animationDelay: ".08s" }}>
            辽宁广播电视台企业级局域网即时通讯系统。本页面是<span className="text-indigo-200">真实运行</span>的通讯内核——
            再开一个窗口注册另一个账号，即可实时互发消息、拨打真实的音视频电话。
          </p>
          <div className="stagger mt-8 grid max-w-md grid-cols-2 gap-3">
            {FEATURES.map((f) => (
              <div key={f.t} className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3.5 backdrop-blur-sm transition hover:border-indigo-300/40 hover:bg-white/[0.09]">
                <div className="flex items-center gap-2 text-indigo-200">{f.ic}<span className="text-[13.5px] font-bold text-white">{f.t}</span></div>
                <div className="mt-1 text-[12px] leading-snug text-slate-400">{f.d}</div>
              </div>
            ))}
          </div>
          <div className="a-fade-up mt-8 space-y-2 font-mono text-[11.5px] text-slate-400" style={{ animationDelay: ".3s" }}>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              实时在线会话 {sessions.length + (users.length ? 1 : 0)} 个
              {onlineNames.length > 0 && <span className="text-emerald-300/80">（{onlineNames.slice(0, 3).join("、")}{onlineNames.length > 3 ? "…" : ""}）</span>}
            </div>
            <div className="flex items-center gap-2 text-slate-500">
              {sessions.some((s) => s.device === "mobile") ? <IPhone size={12} /> : <IComputer size={12} />}
              已注册账号 {users.length} 个 · 首个账号自动成为超级管理员
            </div>
          </div>
        </div>

        {/* 登录卡片 */}
        <div key={shake} className={`a-pop w-full ${err ? "a-shake" : ""}`}>
          <div className="overflow-hidden rounded-2xl bg-white shadow-[0_30px_80px_-20px_rgba(20,20,60,.6)] dark:bg-night2">
            <div className="grad-brand relative px-7 pb-6 pt-7 text-white">
              <div className="flex items-center gap-3">
                <Logo size={40} />
                <div>
                  <div className="text-xl font-black tracking-wide" style={{ fontFamily: "var(--font-display)" }}>广电通</div>
                  <div className="text-[11px] text-white/75">企业级局域网即时通讯</div>
                </div>
              </div>
              <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10" />
              <div className="absolute -bottom-14 right-16 h-24 w-24 rounded-full bg-white/10" />
            </div>

            <div className="px-7 py-6">
              <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-night3">
                {(["login", "reg"] as const).map((t) => (
                  <button key={t} onClick={() => { setTab(t); setErr(null); }}
                    className={`rounded-lg py-2 text-sm font-bold transition-all duration-200 ${tab === t ? "bg-white text-ink shadow dark:bg-night dark:text-slate-100" : "text-slate-500 dark:text-slate-400"}`}>
                    {t === "login" ? "登录" : "注册"}
                  </button>
                ))}
              </div>

              <form onSubmit={submit} className="space-y-3.5">
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-bold text-slate-500 dark:text-slate-400">姓名</label>
                  <input className="field" placeholder="请输入真实姓名" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-bold text-slate-500 dark:text-slate-400">密码</label>
                  <div className="relative">
                    <input className="field pr-10" type={showPw ? "text" : "password"} placeholder={tab === "reg" ? "设置密码（无复杂度限制）" : "请输入密码"} value={pw} onChange={(e) => setPw(e.target.value)} />
                    <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                      {showPw ? <IEyeOff size={17} /> : <IEye size={17} />}
                    </button>
                  </div>
                </div>
                {tab === "reg" && (
                  <div className="a-fade-up">
                    <label className="mb-1.5 block text-[12.5px] font-bold text-slate-500 dark:text-slate-400">确认密码</label>
                    <input className="field" type={showPw ? "text" : "password"} placeholder="再输入一次密码" value={pw2} onChange={(e) => setPw2(e.target.value)} />
                  </div>
                )}
                {err && (
                  <div className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-[12.5px] font-medium text-red-600 dark:bg-red-500/10 dark:text-red-400">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" /></svg>
                    {err}
                  </div>
                )}
                <button type="submit" disabled={busy} className="grad-brand group mt-1 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-[15px] font-bold text-white shadow-lg shadow-indigo-500/25 transition-transform duration-150 hover:scale-[1.015] active:scale-[0.99] disabled:opacity-60">
                  {busy ? "验证中…" : tab === "login" ? "登录" : "注册并登录"}
                  {!busy && <IArrowR size={16} className="transition-transform group-hover:translate-x-0.5" />}
                </button>
              </form>

              <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-3.5 py-3 text-[11.5px] leading-relaxed text-slate-500 dark:border-night3 dark:bg-night/40 dark:text-slate-400">
                <div className="flex items-start gap-1.5"><ICheck size={13} className="mt-0.5 shrink-0 text-emerald-500" /> 登录成功后 25 天内本机免登录；首位注册用户自动成为<b className="text-slate-600 dark:text-slate-300">超级管理员</b>。</div>
                <div className="mt-1 flex items-start gap-1.5"><IShieldStar size={13} className="mt-0.5 shrink-0 text-brandv" /> 管理后台：<kbd className="rounded bg-white px-1 font-mono text-[10.5px] shadow-sm dark:bg-night3">Ctrl + Shift + M</kbd> 唤出</div>
                <div className="mt-1 flex items-start gap-1.5"><IWifi size={13} className="mt-0.5 shrink-0 text-brandv" /> 体验多用户实时对话：请再开一个窗口（或无痕窗口）注册另一个姓名。</div>
              </div>
            </div>
          </div>
          <div className="mt-4 text-center font-mono text-[10.5px] tracking-wider text-slate-500/70">
            数据真实存储于本机 · 多会话 BroadcastChannel 实时互联 · WebRTC 直连通话
          </div>
        </div>
      </div>
    </div>
  );
}
