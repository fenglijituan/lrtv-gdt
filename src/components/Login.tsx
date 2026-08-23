import React, { useMemo, useState } from "react";
import { useApp } from "../store";
import { Logo, ICheck, IWifi, IServer, IGlobe, IDb, IShieldStar, IEye, IEyeOff, IArrowR } from "../icons";

const NODES = [
  { x: 12, y: 18, n: "DESKTOP-204", s: 1 }, { x: 30, y: 10, n: "DESKTOP-117", s: 1 },
  { x: 52, y: 16, n: "编辑-03", s: 1 }, { x: 76, y: 9, n: "DESKTOP-093", s: 0.8 },
  { x: 90, y: 22, n: "播控-01", s: 1 }, { x: 8, y: 48, n: "记者站-抚顺", s: 0.8 },
  { x: 24, y: 62, n: "DESKTOP-156", s: 1 }, { x: 45, y: 72, n: "导播间-A", s: 1 },
  { x: 66, y: 60, n: "DESKTOP-078", s: 0.8 }, { x: 86, y: 70, n: "广告-05", s: 1 },
  { x: 15, y: 85, n: "DESKTOP-233", s: 0.8 }, { x: 58, y: 90, n: "机房-核心", s: 1.1 },
  { x: 92, y: 46, n: "DESKTOP-141", s: 0.9 }, { x: 38, y: 38, n: "您的设备", s: 1.2 },
];
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [8, 9], [6, 10], [7, 11], [8, 12], [4, 12], [13, 2], [13, 7], [13, 1], [13, 8], [9, 12], [10, 11]];

const FEATURES = [
  { ic: <IServer size={17} />, t: "去中心化 Mesh", d: "每台电脑既是客户端也是服务器" },
  { ic: <IWifi size={17} />, t: "局域网 P2P 直连", d: "文件传输跑满内网带宽" },
  { ic: <IGlobe size={17} />, t: "Cloudflare 外网辅助", d: "出差在外，消息照样同步" },
  { ic: <IDb size={17} />, t: "本地 SQLite 存储", d: "数据不出内网，安全可控" },
];

export default function Login() {
  const { login, register } = useApp();
  const [tab, setTab] = useState<"login" | "reg">("login");
  const [name, setName] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [shake, setShake] = useState(0);

  const mesh = useMemo(() => ({ NODES, LINKS }), []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const r = tab === "login" ? login(name, pw) : register(name, pw, pw2);
    if (r) { setErr(r); setShake((x) => x + 1); }
  };

  return (
    <div className="relative flex min-h-full w-full items-center justify-center overflow-hidden bg-[#0e1020] p-4">
      {/* 点阵网格 */}
      <div className="absolute inset-0 opacity-[0.5]" style={{ backgroundImage: "radial-gradient(rgba(140,150,220,.14) 1px, transparent 1px)", backgroundSize: "26px 26px" }} />
      {/* Mesh 网络动画 */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        {mesh.LINKS.map(([a, b], i) => (
          <line key={i} x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y}
            stroke="rgba(130,145,255,.22)" strokeWidth="0.16" className="mesh-line" style={{ animationDelay: `${i * -1.3}s` }} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      {mesh.NODES.map((n, i) => (
        <div key={n.n} className="a-float absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${n.x}%`, top: `${n.y}%`, animationDelay: `${i * 0.4}s` }}>
          <div className="flex flex-col items-center gap-1.5">
            <span className={`rounded-full ${n.n === "您的设备" ? "grad-brand pulse-ring" : "bg-[#2a2f52]"} block`} style={{ width: 9 * n.s, height: 9 * n.s, border: n.n === "您的设备" ? "none" : "1.5px solid rgba(140,150,255,.5)" }} />
            <span className="whitespace-nowrap font-mono text-[10px] tracking-wide text-indigo-200/50">{n.n}</span>
          </div>
        </div>
      ))}
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 55% at 50% 45%, transparent 0%, rgba(10,12,26,.82) 100%)" }} />

      {/* 主体 */}
      <div className="relative z-10 grid w-full max-w-[980px] items-center gap-10 lg:grid-cols-[1.1fr_420px]">
        {/* 品牌区 */}
        <div className="hidden text-white lg:block">
          <div className="a-fade-up flex items-center gap-4">
            <Logo size={62} />
            <div>
              <div className="font-display text-[46px] leading-none tracking-wide" style={{ fontFamily: "var(--font-display)" }}>广电通</div>
              <div className="mt-1.5 font-mono text-[11px] tracking-[0.3em] text-indigo-300/80">LNRTV · LAN MESSENGER</div>
            </div>
          </div>
          <p className="a-fade-up mt-6 max-w-md text-[15px] leading-relaxed text-slate-300/90" style={{ animationDelay: ".08s" }}>
            辽宁广播电视台企业级局域网即时通讯系统。<span className="text-indigo-200">断网不断联</span> —— 只要还在台里内网，消息、文件、音视频通话一切照常。
          </p>
          <div className="stagger mt-8 grid max-w-md grid-cols-2 gap-3">
            {FEATURES.map((f) => (
              <div key={f.t} className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3.5 backdrop-blur-sm transition hover:border-indigo-300/40 hover:bg-white/[0.09]">
                <div className="flex items-center gap-2 text-indigo-200">{f.ic}<span className="text-[13.5px] font-bold text-white">{f.t}</span></div>
                <div className="mt-1 text-[12px] leading-snug text-slate-400">{f.d}</div>
              </div>
            ))}
          </div>
          <div className="a-fade-up mt-8 flex items-center gap-5 font-mono text-[11.5px] text-slate-400" style={{ animationDelay: ".3s" }}>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" /> 11 个节点在线</span>
            <span>内网延迟 3ms</span>
            <span>v1.0.0</span>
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
                <button type="submit" className="grad-brand group mt-1 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-[15px] font-bold text-white shadow-lg shadow-indigo-500/25 transition-transform duration-150 hover:scale-[1.015] active:scale-[0.99]">
                  {tab === "login" ? "登录" : "注册并登录"}
                  <IArrowR size={16} className="transition-transform group-hover:translate-x-0.5" />
                </button>
              </form>

              <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-3.5 py-3 text-[11.5px] leading-relaxed text-slate-500 dark:border-night3 dark:bg-night/40 dark:text-slate-400">
                <div className="flex items-start gap-1.5"><ICheck size={13} className="mt-0.5 shrink-0 text-emerald-500" /> 首位注册用户将自动成为<b className="text-slate-600 dark:text-slate-300">超级管理员</b>，其余信息可稍后在个人设置中补充。</div>
                <div className="mt-1 flex items-start gap-1.5"><IShieldStar size={13} className="mt-0.5 shrink-0 text-brandv" /> 管理后台：<kbd className="rounded bg-white px-1 font-mono text-[10.5px] shadow-sm dark:bg-night3">Ctrl + Shift + M</kbd> 唤出（密码自动填充）</div>
                <div className="mt-1 flex items-start gap-1.5"><ICheck size={13} className="mt-0.5 shrink-0 text-emerald-500" /> 也可直接登录内置同事账号（如 王一明 / 张启航，密码 <b className="font-mono text-slate-600 dark:text-slate-300">123456</b>）体验普通成员视角</div>
              </div>
            </div>
          </div>
          <div className="mt-4 text-center font-mono text-[10.5px] tracking-wider text-slate-500/70">
            局域网免安装 · 数据本地存储 · 免费 Cloudflare 额度即可运行
          </div>
        </div>
      </div>
    </div>
  );
}
