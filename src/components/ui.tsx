import React, { useEffect, useState } from "react";
import type { Group, User } from "../types";
import { hueBg } from "../data";
import { blobUrl } from "../net";
import { IClose, IImage } from "../icons";

/* ---------- 真实二进制媒体：从 IndexedDB 解析 Blob URL ---------- */
export function useBlobUrl(idb?: string): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let on = true;
    if (idb) blobUrl(idb).then((u) => { if (on) setUrl(u); });
    return () => { on = false; };
  }, [idb]);
  return url;
}

export const BlobImg = ({ idb, url, className, onClick, alt }: { idb?: string; url?: string; className?: string; onClick?: () => void; alt?: string }) => {
  const u = useBlobUrl(idb);
  const src = u || url;
  if (!src) return <span className={`flex items-center justify-center bg-slate-100 text-slate-300 dark:bg-night3 dark:text-slate-600 ${className || ""}`}><IImage size={22} /></span>;
  return <img src={src} alt={alt || ""} className={className} onClick={onClick} loading="lazy" />;
};

export const BlobVideo = ({ idb, url, className, poster, controls = true }: { idb?: string; url?: string; className?: string; poster?: string; controls?: boolean }) => {
  const u = useBlobUrl(idb);
  const src = u || url;
  if (!src) return <span className={`flex items-center justify-center bg-slate-100 text-[11px] text-slate-400 dark:bg-night3 ${className || ""}`}>视频数据加载中…</span>;
  return <video src={src} poster={poster} controls={controls} className={className} playsInline />;
};

export const Avatar = ({
  user, group, size = 40, dot, className = "",
}: { user?: User; group?: Group; size?: number; dot?: boolean; className?: string }) => {
  const name = group ? group.name : user?.name || "?";
  const hue = group ? group.hue : user?.hue || 200;
  const url = group ? group.avatarUrl : user?.avatarUrl;
  const online = !!user?.online;
  return (
    <div className={`relative shrink-0 ${className}`} style={{ width: size, height: size }}>
      {url ? (
        <img src={url} alt={name} className="h-full w-full rounded-[26%] object-cover" />
      ) : group ? (
        <div className="flex h-full w-full items-center justify-center rounded-[26%] text-white" style={{ backgroundImage: `linear-gradient(135deg, hsl(${hue} 70% 56%), hsl(${(hue + 60) % 360} 68% 44%))` }}>
          <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="9" cy="8.5" r="3" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0" /><circle cx="16.5" cy="9.5" r="2.4" /><path d="M15.5 13.6A4.8 4.8 0 0 1 20.5 19" />
          </svg>
        </div>
      ) : (
        <div className="flex h-full w-full items-center justify-center rounded-[26%] font-bold text-white" style={{ background: hueBg(hue), fontSize: size * 0.42 }}>
          {name.slice(0, 1)}
        </div>
      )}
      {dot && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 block rounded-full ring-2 ring-white dark:ring-night2 ${online ? "bg-ok" : "bg-slate-300 dark:bg-slate-600"}`}
          style={{ width: size * 0.28, height: size * 0.28 }}
        />
      )}
    </div>
  );
};

export const Modal = ({
  onClose, children, w = 440, title, bare,
}: { onClose: () => void; children: React.ReactNode; w?: number; title?: React.ReactNode; bare?: boolean }) => {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div className="a-overlay fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[3px]" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`a-pop relative max-h-[88vh] overflow-auto rounded-2xl shadow-2xl ${bare ? "" : "border border-slate-200/70 bg-white dark:border-night3 dark:bg-night2"}`} style={{ width: w, maxWidth: "94vw" }}>
        {!bare && title !== undefined && (
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-night3">
            <div className="text-[15px] font-bold text-ink dark:text-slate-100">{title}</div>
            <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hoverable hover:text-slate-600 dark:hover:text-slate-200"><IClose size={17} /></button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
};

export const Toggle = ({ on, onChange, disabled }: { on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) => (
  <button
    disabled={disabled}
    onClick={() => onChange(!on)}
    className={`relative h-[22px] w-[40px] shrink-0 rounded-full transition-colors duration-200 ${on ? "grad-brand" : "bg-slate-300 dark:bg-night3"} ${disabled ? "opacity-50" : ""}`}
    aria-pressed={on}
  >
    <span className={`absolute top-[2px] h-[18px] w-[18px] rounded-full bg-white shadow transition-all duration-200 ${on ? "left-[19px]" : "left-[2px]"}`} />
  </button>
);

export const Seg = <T extends string>({ options, value, onChange }: { options: { v: T; label: React.ReactNode }[]; value: T; onChange: (v: T) => void }) => (
  <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-night3">
    {options.map((o) => (
      <button
        key={o.v}
        onClick={() => onChange(o.v)}
        className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-all duration-200 ${value === o.v ? "bg-white text-ink shadow-sm dark:bg-night dark:text-slate-100" : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"}`}
      >
        {o.label}
      </button>
    ))}
  </div>
);

export const Badge = ({ n, max = 99 }: { n: number; max?: number }) =>
  n <= 0 ? null : (
    <span className="grad-brand inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10.5px] font-bold leading-none text-white shadow-sm">
      {n > max ? `${max}+` : n}
    </span>
  );

export const RoleTag = ({ role }: { role: User["role"] }) => {
  if (role === "super") return <span className="grad-brand inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10.5px] font-bold text-white">超管</span>;
  if (role === "admin") return <span className="inline-flex items-center rounded bg-amber-100 px-1.5 py-0.5 text-[10.5px] font-bold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">管理员</span>;
  return null;
};

export const DeviceIcons = ({ devices, size = 12 }: { devices: User["devices"]; size?: number }) => (
  <span className="inline-flex items-center gap-0.5 text-slate-400">
    {devices.includes("pc") && (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><rect x="2.5" y="4" width="19" height="12.5" rx="2" /><path d="M8 20.5h8M12 16.5v4" /></svg>
    )}
    {devices.includes("mobile") && (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></svg>
    )}
    {devices.includes("web") && (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a13.4 13.4 0 0 1 0 18 13.4 13.4 0 0 1 0-18z" /></svg>
    )}
  </span>
);

export const SectionTitle = ({ children, extra }: { children: React.ReactNode; extra?: React.ReactNode }) => (
  <div className="mb-2.5 flex items-center justify-between px-1">
    <div className="text-[12px] font-bold tracking-wide text-slate-400 dark:text-slate-500">{children}</div>
    {extra}
  </div>
);
