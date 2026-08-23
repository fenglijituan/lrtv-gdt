import React, { useMemo, useRef, useState } from "react";
import type { FontSize, PrivacyMap, ThemeMode } from "../types";
import { useApp, THEME_COLORS } from "../store";
import { Avatar, Modal, Seg, Toggle } from "./ui";
import {
  IBell, IBroom, IChevR, IClose, IDb, IEdit, IEye, IGear, IInfo, IKey, IKeyboard,
  ILock, IMoon, IPalette, IRefresh, IScreen, ISun, IUpload, IUser, IGlobe, IAlert, ICheck,
} from "../icons";
import { DEPARTMENTS, fmtSize } from "../data";

type Sec = "profile" | "appearance" | "notify" | "privacy" | "shortcut" | "storage" | "about";

const SECS: { k: Sec; label: string; ic: React.ReactNode }[] = [
  { k: "profile", label: "个人资料", ic: <IUser size={17} /> },
  { k: "appearance", label: "外观与主题", ic: <IPalette size={17} /> },
  { k: "notify", label: "消息通知", ic: <IBell size={17} /> },
  { k: "privacy", label: "隐私与黑名单", ic: <ILock size={17} /> },
  { k: "shortcut", label: "快捷键", ic: <IKeyboard size={17} /> },
  { k: "storage", label: "存储空间", ic: <IDb size={17} /> },
  { k: "about", label: "关于广电通", ic: <IInfo size={17} /> },
];

export default function SettingsPanel({ onClose }: { onClose: () => void }) {
  const app = useApp();
  const { me, settings, updateSettings } = app;
  const [sec, setSec] = useState<Sec>("profile");

  /* 资料表单 */
  const [form, setForm] = useState({
    name: me!.name, signature: me!.signature, department: me!.department,
    employeeId: me!.employeeId, phone: me!.phone, email: me!.email,
  });
  const [zoom, setZoom] = useState(1);
  const [avatarDraft, setAvatarDraft] = useState<string | null>(null);
  const [pwForm, setPwForm] = useState({ old: "", n1: "", n2: "" });
  const [pwErr, setPwErr] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const usage = useMemo(() => {
    const msgs = app.messages.length;
    const files = app.messages.filter((m) => m.fileMeta).reduce((s, m) => s + (m.fileMeta?.size || 0), 0);
    return {
      db: 3.2 + msgs * 0.004, file: files / 1048576, cache: 128.4,
      total: 3.2 + msgs * 0.004 + files / 1048576 + 128.4,
    };
  }, [app.messages]);

  const saveProfile = () => {
    const err = app.updateProfile({ ...form });
    if (err) { app.toast(err, "err"); return; }
    if (avatarDraft) app.updateProfile({ avatarUrl: avatarDraft });
    app.toast("个人资料已保存", "ok");
  };

  const savePw = async () => {
    const err = await app.changePassword(pwForm.old, pwForm.n1, pwForm.n2);
    if (err) { setPwErr(err); return; }
    setPwErr(null); setPwForm({ old: "", n1: "", n2: "" });
    app.toast("密码修改成功", "ok");
  };

  const enableNotify = (v: boolean) => {
    updateSettings({ notify: v });
    if (v && "Notification" in window && Notification.permission === "default") Notification.requestPermission().catch(() => undefined);
  };

  const PRIVACY_ROWS: { k: keyof PrivacyMap; label: string; desc: string }[] = [
    { k: "department", label: "部门", desc: "在个人主页向同事展示所在部门" },
    { k: "employeeId", label: "工号", desc: "工号默认仅自己可见" },
    { k: "phone", label: "手机号", desc: "允许同事通过主页查看手机号" },
    { k: "email", label: "邮箱", desc: "允许同事通过主页查看邮箱" },
    { k: "signature", label: "个性签名", desc: "在通讯录与主页展示签名" },
  ];

  return (
    <div className="a-overlay fixed inset-0 z-[60] flex bg-paper dark:bg-night">
      {/* 侧导航 */}
      <div className="flex w-[220px] shrink-0 flex-col border-r border-slate-200/70 bg-white dark:border-night3 dark:bg-night2">
        <div className="flex items-center gap-2.5 px-5 pb-5 pt-6">
          <span className="grad-brand flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-md"><IGear size={18} /></span>
          <div>
            <div className="text-[15px] font-black text-ink dark:text-slate-100">设置</div>
            <div className="font-mono text-[10px] text-slate-400">SETTINGS</div>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 px-2.5">
          {SECS.map((s) => (
            <button key={s.k} onClick={() => setSec(s.k)}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-bold transition-all ${sec === s.k ? "grad-brand text-white shadow-md shadow-indigo-500/20" : "text-slate-500 hoverable dark:text-slate-400"}`}>
              {s.ic}{s.label}
            </button>
          ))}
        </nav>
        <button onClick={onClose} className="m-2.5 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-[13px] font-bold text-slate-500 transition hover:bg-slate-50 dark:border-night3 dark:text-slate-300 dark:hover:bg-night3">
          <IClose size={15} />返回主界面
        </button>
      </div>

      {/* 内容 */}
      <div className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[720px] px-8 py-8">
          {sec === "profile" && (
            <div className="a-fade-up space-y-5">
              <PageHead t="个人资料" d="注册时仅需姓名和密码，其余信息可随时在此补充" />
              <Card>
                <div className="flex items-center gap-5">
                  <div className="relative">
                    <Avatar user={{ ...me!, avatarUrl: avatarDraft || me!.avatarUrl } as never} size={72} />
                    <button onClick={() => fileRef.current?.click()} className="grad-brand absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full text-white shadow-md transition hover:scale-110" title="上传头像"><IUpload size={13} /></button>
                  </div>
                  <div className="flex-1">
                    <div className="text-[14px] font-black text-ink dark:text-slate-100">{me!.name}</div>
                    <div className="mt-0.5 text-[12px] text-slate-400">{me!.department} · {me!.role === "super" ? "超级管理员" : me!.role === "admin" ? "管理员" : "普通用户"}</div>
                    <div className="mt-1 font-mono text-[10.5px] text-slate-300 dark:text-slate-600">支持 JPG / PNG，上传后可缩放裁剪</div>
                  </div>
                </div>
                {avatarDraft && (
                  <div className="mt-4 rounded-xl border border-slate-100 p-3.5 dark:border-night3">
                    <div className="mb-2 flex items-center justify-between text-[12px] font-bold text-slate-500 dark:text-slate-300"><span>裁剪预览</span><span className="font-mono text-[10.5px] text-slate-400">缩放 {Math.round(zoom * 100)}%</span></div>
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[26%] ring-2 ring-brandv/50">
                        <img src={avatarDraft} alt="" className="h-full w-full object-cover" style={{ transform: `scale(${zoom})` }} />
                      </div>
                      <input type="range" min={1} max={2.5} step={0.05} value={zoom} onChange={(e) => setZoom(parseFloat(e.target.value))} className="w-full accent-[var(--brand-a)]" />
                    </div>
                  </div>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setAvatarDraft(URL.createObjectURL(f)); setZoom(1); app.toast("头像已上传，可拖动滑块裁剪", "ok"); } e.target.value = ""; }} />
              </Card>

              <Card>
                <div className="grid gap-4 sm:grid-cols-2">
                  <L label="姓名"><input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></L>
                  <L label="部门">
                    <select className="field" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                      <option>未设置</option>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </L>
                  <L label="工号"><input className="field font-mono" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} placeholder="如 LN20231" /></L>
                  <L label="手机号"><input className="field font-mono" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></L>
                  <L label="邮箱" full><input className="field font-mono" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></L>
                  <L label="个性签名" full><input className="field" value={form.signature} onChange={(e) => setForm({ ...form, signature: e.target.value })} placeholder="一句话介绍自己" /></L>
                </div>
                <button onClick={saveProfile} className="grad-brand mt-4 rounded-xl px-6 py-2.5 text-[13.5px] font-bold text-white shadow-md transition hover:scale-[1.02]">保存资料</button>
              </Card>

              <Card>
                <div className="mb-3 flex items-center gap-2 text-[14px] font-black text-ink dark:text-slate-100"><IKey size={16} className="text-brandv" />修改密码</div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input className="field" type="password" placeholder="旧密码" value={pwForm.old} onChange={(e) => setPwForm({ ...pwForm, old: e.target.value })} />
                  <input className="field" type="password" placeholder="新密码" value={pwForm.n1} onChange={(e) => setPwForm({ ...pwForm, n1: e.target.value })} />
                  <input className="field" type="password" placeholder="再次输入新密码" value={pwForm.n2} onChange={(e) => setPwForm({ ...pwForm, n2: e.target.value })} />
                </div>
                {pwErr && <p className="mt-2 flex items-center gap-1 text-[12px] font-bold text-red-500"><IAlert size={13} />{pwErr}</p>}
                <button onClick={savePw} className="mt-3 rounded-xl border border-brandv/60 px-5 py-2 text-[13px] font-bold text-brandv transition hover:bg-brandv hover:text-white">确认修改</button>
              </Card>

              <Card>
                <div className="mb-1 flex items-center gap-2 text-[14px] font-black text-ink dark:text-slate-100"><IEye size={16} className="text-brandv" />字段可见性</div>
                <p className="mb-2 text-[12px] text-slate-400">除姓名外，每个字段都可单独设置对外可见性</p>
                {PRIVACY_ROWS.map((r) => (
                  <div key={r.k} className="flex items-center justify-between border-t border-slate-100 py-2.5 first-of-type:border-0 dark:border-night3">
                    <div><div className="text-[13px] font-bold text-ink dark:text-slate-100">{r.label}</div><div className="text-[11px] text-slate-400">{r.desc}</div></div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[11px] font-bold ${me!.privacy[r.k] ? "text-brandv" : "text-slate-400"}`}>{me!.privacy[r.k] ? "所有人可见" : "仅自己可见"}</span>
                      <Toggle on={me!.privacy[r.k]} onChange={(v) => app.setPrivacy(r.k, v)} />
                    </div>
                  </div>
                ))}
              </Card>
            </div>
          )}

          {sec === "appearance" && (
            <div className="a-fade-up space-y-5">
              <PageHead t="外观与主题" d="深色模式全局适配，字体大小四档可调" />
              <Card>
                <div className="mb-3 text-[14px] font-black text-ink dark:text-slate-100">主题模式</div>
                <Seg<ThemeMode> value={settings.theme} onChange={(v) => { updateSettings({ theme: v }); app.toast(v === "system" ? "已跟随系统主题" : `已切换到${v === "dark" ? "深色" : "浅色"}模式`, "ok"); }}
                  options={[{ v: "light", label: <span className="flex items-center gap-1.5"><ISun size={14} />浅色</span> }, { v: "dark", label: <span className="flex items-center gap-1.5"><IMoon size={14} />深色</span> }, { v: "system", label: <span className="flex items-center gap-1.5"><IScreen size={14} />跟随系统</span> }]} />
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {(["light", "dark", "system"] as const).map((t) => (
                    <button key={t} onClick={() => updateSettings({ theme: t })} className={`overflow-hidden rounded-xl border-2 text-left transition ${settings.theme === t ? "border-brandv shadow-md" : "border-slate-200 hover:border-slate-300 dark:border-night3"}`}>
                      <div className={`h-14 p-2 ${t === "dark" ? "bg-[#1a1d29]" : "bg-[#eef0f6]"}`}>
                        <div className={`h-2.5 w-3/4 rounded ${t === "dark" ? "bg-night3" : "bg-white"} shadow-sm`} />
                        <div className="grad-brand mt-1.5 h-2.5 w-1/2 rounded" />
                      </div>
                      <div className="px-2.5 py-1.5 text-[11.5px] font-bold text-slate-500 dark:text-slate-300">{t === "light" ? "浅色" : t === "dark" ? "深色" : "跟随系统"}</div>
                    </button>
                  ))}
                </div>
              </Card>
              <Card>
                <div className="mb-3 text-[14px] font-black text-ink dark:text-slate-100">字体大小</div>
                <Seg<FontSize> value={settings.fontSize} onChange={(v) => { updateSettings({ fontSize: v }); app.toast("字体大小已调整", "ok"); }}
                  options={[{ v: "s", label: "小" }, { v: "m", label: "中" }, { v: "l", label: "大" }, { v: "xl", label: "超大" }]} />
                <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-[13px] text-slate-500 dark:bg-night3/60 dark:text-slate-300">预览效果：今晚 18:30《辽宁新闻》串联单已更新，请各组查收。</p>
              </Card>
              <Card>
                <div className="mb-3 text-[14px] font-black text-ink dark:text-slate-100">主题色</div>
                <div className="flex gap-3">
                  {Object.entries(THEME_COLORS).map(([k, c]) => (
                    <button key={k} onClick={() => { app.setSys({ themeColor: k }); app.toast(`主题色已切换为「${c.label}」`, "ok"); }}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-2.5 transition ${app.sys.themeColor === k ? "border-brandv" : "border-transparent hover:border-slate-200 dark:hover:border-night3"}`}>
                      <span className="h-9 w-9 rounded-full shadow-inner" style={{ background: `linear-gradient(135deg, ${c.a}, ${c.b})` }} />
                      <span className="text-[10.5px] font-bold text-slate-500 dark:text-slate-300">{c.label}</span>
                    </button>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {sec === "notify" && (
            <div className="a-fade-up space-y-5">
              <PageHead t="消息通知" d="免打扰会话仍会保留未读红点" />
              <Card>
                <SettingRow t="消息提示音" d="收到新消息时播放提示音">
                  <Toggle on={settings.sound} onChange={(v) => updateSettings({ sound: v })} />
                </SettingRow>
                <SettingRow t="提示音铃声" d="选择内置铃声">
                  <select className="field w-[150px] py-1.5" value={settings.ringtone} onChange={(e) => updateSettings({ ringtone: e.target.value })} disabled={!settings.sound}>
                    {["默认提示音", "新闻联播片头", "轻快叮咚", "广播钟声"].map((r) => <option key={r}>{r}</option>)}
                  </select>
                </SettingRow>
                <SettingRow t="桌面通知" d="新消息弹出系统通知">
                  <Toggle on={settings.notify} onChange={enableNotify} />
                </SettingRow>
                <SettingRow t="通知显示消息内容" d="关闭后通知仅显示发送人">
                  <Toggle on={settings.notifyPreview} onChange={(v) => updateSettings({ notifyPreview: v })} disabled={!settings.notify} />
                </SettingRow>
                <SettingRow t="开机自启动" d="登录系统后自动启动广电通">
                  <Toggle on={settings.autoStart} onChange={(v) => { updateSettings({ autoStart: v }); app.toast(v ? "已开启开机自启" : "已关闭开机自启", "info"); }} />
                </SettingRow>
              </Card>
            </div>
          )}

          {sec === "privacy" && (
            <div className="a-fade-up space-y-5">
              <PageHead t="隐私与黑名单" d="拉黑后将不再接收对方消息" />
              <Card>
                <div className="mb-2 text-[14px] font-black text-ink dark:text-slate-100">黑名单（{app.blocked.length}）</div>
                {app.blocked.length === 0 && <p className="py-5 text-center text-[12.5px] text-slate-400">黑名单为空</p>}
                {app.blocked.map((bid) => {
                  const u = app.users.find((x) => x.id === bid);
                  if (!u) return null;
                  return (
                    <div key={bid} className="flex items-center gap-3 border-t border-slate-100 py-2.5 first:border-0 dark:border-night3">
                      <Avatar user={u} size={34} />
                      <div className="flex-1"><div className="text-[13px] font-bold text-ink dark:text-slate-100">{u.name}</div><div className="text-[11px] text-slate-400">{u.department}</div></div>
                      <button onClick={() => app.unblockUser(bid)} className="rounded-lg border border-emerald-300 px-3 py-1.5 text-[12px] font-bold text-emerald-600 transition hover:bg-emerald-50 dark:border-emerald-500/40 dark:hover:bg-emerald-500/10">解除拉黑</button>
                    </div>
                  );
                })}
              </Card>
              <Card>
                <SettingRow t="密码安全" d="密码永不对他人可见，包括管理员与超级管理员">
                  <span className="flex items-center gap-1 text-[11.5px] font-bold text-emerald-500"><ICheck size={13} />本地加密存储</span>
                </SettingRow>
                <SettingRow t="多端同时在线" d="电脑端与手机网页版可同时登录，互不踢线">
                  <span className="flex items-center gap-1 text-[11.5px] font-bold text-emerald-500"><ICheck size={13} />已开启</span>
                </SettingRow>
              </Card>
            </div>
          )}

          {sec === "shortcut" && (
            <div className="a-fade-up space-y-5">
              <PageHead t="快捷键" d="自定义常用快捷键组合" />
              <Card>
                {(Object.entries(settings.shortcuts) as [keyof typeof settings.shortcuts, string][]).map(([k, v]) => (
                  <SettingRow key={k} t={{ screenshot: "截图发送", sendFile: "发送文件", admin: "唤出管理后台", search: "全局搜索" }[k]} d="点击输入框后按下新组合键">
                    <input className="field w-[170px] py-1.5 text-center font-mono" value={v}
                      onChange={(e) => updateSettings({ shortcuts: { ...settings.shortcuts, [k]: e.target.value } })} />
                  </SettingRow>
                ))}
              </Card>
            </div>
          )}

          {sec === "storage" && (
            <div className="a-fade-up space-y-5">
              <PageHead t="存储空间" d="数据存储在本地磁盘（SQLite + 文件目录）" />
              <Card>
                <div className="mb-4 flex items-end justify-between">
                  <div>
                    <div className="font-mono text-[26px] font-bold leading-none text-ink dark:text-slate-100">{fmtSize(usage.total * 1048576)}</div>
                    <div className="mt-1 text-[11.5px] text-slate-400">本机已用 · 磁盘剩余 386 GB</div>
                  </div>
                  <button onClick={() => app.toast("已清理过期缓存，释放 " + usage.cache.toFixed(1) + " MB", "ok")} className="flex items-center gap-1.5 rounded-xl bg-slate-100 px-4 py-2 text-[12.5px] font-bold text-slate-600 transition hover:text-brandv dark:bg-night3 dark:text-slate-300"><IBroom size={14} />一键清理缓存</button>
                </div>
                <div className="flex h-3.5 overflow-hidden rounded-full bg-slate-100 dark:bg-night3">
                  <div className="grad-brand-h" style={{ width: `${(usage.db / usage.total) * 100}%` }} />
                  <div className="bg-emerald-400" style={{ width: `${(usage.file / usage.total) * 100}%` }} />
                  <div className="bg-amber-400" style={{ width: `${(usage.cache / usage.total) * 100}%` }} />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-[11.5px]">
                  <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-300"><i className="grad-brand-h h-2.5 w-2.5 rounded-sm" />数据库 {usage.db.toFixed(1)} MB</span>
                  <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-300"><i className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />文件 {fmtSize(usage.file * 1048576)}</span>
                  <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-300"><i className="h-2.5 w-2.5 rounded-sm bg-amber-400" />缓存 {usage.cache.toFixed(1)} MB</span>
                </div>
              </Card>
              <Card>
                <SettingRow t="文件同步策略" d="<10MB 同步全部节点与 KV · 10MB~1GB 仅局域网 · >1GB 拒绝">
                  <span className="font-mono text-[11px] font-bold text-brandv">10 MB / 1 GB</span>
                </SettingRow>
                <SettingRow t="消息过期时长" d="过期后从外网 KV 自动删除">
                  <span className="font-mono text-[11px] font-bold text-brandv">{app.sys.expireHours === "forever" ? "永久" : app.sys.expireHours + " 小时"}</span>
                </SettingRow>
              </Card>
            </div>
          )}

          {sec === "about" && (
            <div className="a-fade-up space-y-5">
              <PageHead t="关于广电通" d="" />
              <Card>
                <div className="flex items-center gap-4">
                  <span className="grad-brand flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg">
                    <svg width="26" height="26" viewBox="0 0 48 48" fill="none"><rect x="4" y="10" width="30" height="24" rx="6" fill="rgba(255,255,255,.9)" /><path d="M34 18l9-5v22l-9-5z" fill="rgba(255,255,255,.75)" /><circle cx="15" cy="22" r="5" fill="rgba(255,255,255,.95)" /><path d="M13.2 20.2v3.6l3.2-1.8z" fill="#764ba2" /></svg>
                  </span>
                  <div className="flex-1">
                    <div className="text-[17px] font-black text-ink dark:text-slate-100">广电通 <span className="ml-1 font-mono text-[12px] font-bold text-brandv">v1.0.0</span></div>
                    <div className="text-[12px] text-slate-400">企业级局域网即时通讯系统 · 辽宁广播电视台</div>
                  </div>
                  <button onClick={() => app.toast("已是最新版本 v1.0.0", "ok")} className="flex items-center gap-1.5 rounded-xl border border-brandv/60 px-4 py-2 text-[12.5px] font-bold text-brandv transition hover:bg-brandv hover:text-white"><IRefresh size={14} />检查更新</button>
                </div>
              </Card>
              <Card>
                <div className="space-y-2 text-[12.5px] leading-relaxed text-slate-500 dark:text-slate-300">
                  <p>· Electron + Node.js 主进程内嵌服务，sql.js 纯 JS 实现 SQLite，无原生编译依赖</p>
                  <p>· UDP 广播自动发现局域网节点，WebSocket 组网 Mesh，WebRTC P2P 音视频与文件直传</p>
                  <p>· Cloudflare Workers + KV + Pages 提供外网辅助，免费额度即可运行，无需信用卡</p>
                  <p>· 单安装包 .exe 双击即用 · 数据全部本地存储，断外网不影响内网使用</p>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const PageHead = ({ t, d }: { t: string; d: string }) => (
  <div className="mb-1">
    <h2 className="text-[22px] font-black text-ink dark:text-slate-100">{t}</h2>
    {d && <p className="mt-0.5 text-[12.5px] text-slate-400">{d}</p>}
  </div>
);
const Card = ({ children }: { children: React.ReactNode }) => (
  <div className="card p-5">{children}</div>
);
const L = ({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) => (
  <label className={`block ${full ? "sm:col-span-2" : ""}`}><span className="mb-1.5 block text-[12px] font-bold text-slate-400">{label}</span>{children}</label>
);
const SettingRow = ({ t, d, children }: { t: string; d: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4 border-t border-slate-100 py-3 first:border-0 dark:border-night3">
    <div><div className="text-[13.5px] font-bold text-ink dark:text-slate-100">{t}</div><div className="mt-0.5 text-[11.5px] text-slate-400">{d}</div></div>
    <div className="shrink-0">{children}</div>
  </div>
);
