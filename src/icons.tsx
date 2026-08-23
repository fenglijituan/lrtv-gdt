import React from "react";

type P = React.SVGProps<SVGSVGElement> & { size?: number };
const mk =
  (node: React.ReactNode) =>
  ({ size = 20, ...p }: P) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...p}
    >
      {node}
    </svg>
  );

/* ============ 导航 / 通用 ============ */
export const IChat = mk(<><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.6 0-3.1-.4-4.4-1.2L3 20l1.3-4.6A8.5 8.5 0 1 1 21 11.5z" /><path d="M8.5 10h.01M12 10h.01M15.5 10h.01" strokeWidth={2.4} /></>);
export const IBook = mk(<><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 20.5V5.5M20 18v3H6.5A2.5 2.5 0 0 1 4 18.5" /><path d="M9 8h7M9 12h5" /></>);
export const IStar = mk(<path d="M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.9l-5.3 2.7 1-5.8-4.2-4.1 5.9-.9z" />);
export const IStarFill = mk(<path d="M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.9l-5.3 2.7 1-5.8-4.2-4.1 5.9-.9z" fill="currentColor" stroke="none" />);
export const IFolder = mk(<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />);
export const IGear = mk(<><circle cx="12" cy="12" r="3.2" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.01a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.01a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1z" /></>);
export const ISun = mk(<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>);
export const IMoon = mk(<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />);
export const IScreen = mk(<><rect x="2.5" y="4" width="19" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></>);
export const ILogout = mk(<><path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3" /><path d="M16 17l5-5-5-5M21 12H9" /></>);
export const ISearch = mk(<><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>);
export const IPlus = mk(<path d="M12 5v14M5 12h14" />);
export const IClose = mk(<path d="M6 6l12 12M18 6L6 18" />);
export const IMore = mk(<><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>);
export const IArrowL = mk(<path d="M19 12H5M11 18l-6-6 6-6" />);
export const IArrowR = mk(<path d="M5 12h14M13 6l6 6-6 6" />);
export const IChevD = mk(<path d="M6 9l6 6 6-6" />);
export const IChevR = mk(<path d="M9 6l6 6-6 6" />);
export const ICheck = mk(<path d="M4 12.5l5 5L20 6.5" />);
export const IDblCheck = mk(<><path d="M2.5 13l4 4L15 8.5" /><path d="M11 15.5l1.5 1.5L21 8.5" /></>);
export const IBell = mk(<><path d="M18 8.4a6 6 0 1 0-12 0c0 6.6-2.5 8.1-2.5 8.1h17S18 15 18 8.4" /><path d="M10 20a2.2 2.2 0 0 0 4 0" /></>);
export const IBellOff = mk(<><path d="M18 8.4a6 6 0 0 0-9.6-4.9M6.2 6.2C6.1 6.9 6 7.6 6 8.4c0 6.6-2.5 8.1-2.5 8.1h13" /><path d="M10 20a2.2 2.2 0 0 0 4 0M3 3l18 18" /></>);
export const IPin = mk(<><path d="M12 17v5" /><path d="M8 3h8l-1 7 3.5 3.5a1 1 0 0 1-.7 1.5H6.2a1 1 0 0 1-.7-1.5L9 10z" /></>);
export const IEdit = mk(<><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></>);
export const ITrash = mk(<><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /></>);
export const ICopy = mk(<><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>);
export const IForward = mk(<><path d="M13 5l7 6-7 6" /><path d="M20 11H8a5 5 0 0 0-5 5v3" /></>);
export const IDownload = mk(<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M7 10l5 5 5-5M12 15V3" /></>);
export const IUpload = mk(<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M7 8l5-5 5 5M12 3v12" /></>);
export const IRefresh = mk(<><path d="M21 12a9 9 0 1 1-2.6-6.3" /><path d="M21 3v6h-6" /></>);
export const IFilter = mk(<path d="M4 5h16l-6.5 8v5.5l-3 1.5v-7z" />);
export const IExport = mk(<><path d="M14 3h5v5" /><path d="M19 3l-8 8" /><path d="M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" /></>);
export const IEye = mk(<><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z" /><circle cx="12" cy="12" r="2.6" /></>);
export const IEyeOff = mk(<><path d="M9.9 5.8A10.6 10.6 0 0 1 12 5.5c6.5 0 10 6.5 10 6.5a17.6 17.6 0 0 1-3 3.8M6.1 8A17 17 0 0 0 2 12s3.5 6.5 10 6.5a10 10 0 0 0 4-.8" /><path d="M3 3l18 18" /><path d="M9.9 9.9a2.9 2.9 0 0 0 4.1 4.1" /></>);
export const ILock = mk(<><rect x="4.5" y="10.5" width="15" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>);
export const IKey = mk(<><circle cx="8" cy="15" r="4.5" /><path d="M11.2 11.8L20 3M17 6l2.5 2.5M14 9l2 2" /></>);
export const IWifi = mk(<><path d="M2.5 9a15 15 0 0 1 19 0" /><path d="M5.5 12.5a10.5 10.5 0 0 1 13 0" /><path d="M8.6 16a6 6 0 0 1 6.8 0" /><circle cx="12" cy="19.3" r="1" fill="currentColor" /></>);
export const IServer = mk(<><rect x="3" y="3.5" width="18" height="7" rx="1.5" /><rect x="3" y="13.5" width="18" height="7" rx="1.5" /><path d="M7 7h.01M7 17h.01M11 7h3M11 17h3" /></>);
export const IGlobe = mk(<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a13.4 13.4 0 0 1 0 18 13.4 13.4 0 0 1 0-18z" /></>);
export const IShield = mk(<path d="M12 2.5l7.5 3v6c0 5-3.2 8.3-7.5 10-4.3-1.7-7.5-5-7.5-10v-6z" />);
export const IShieldStar = mk(<><path d="M12 2.5l7.5 3v6c0 5-3.2 8.3-7.5 10-4.3-1.7-7.5-5-7.5-10v-6z" /><path d="M12 8l1.2 2.4 2.6.4-1.9 1.9.4 2.6-2.3-1.2-2.3 1.2.4-2.6-1.9-1.9 2.6-.4z" /></>);
export const ICrown = mk(<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-1.5 10h-15z" />);
export const IUsers = mk(<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.2a6.5 6.5 0 0 1 3 5.8" /></>);
export const IUser = mk(<><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" /></>);
export const IAlert = mk(<><path d="M12 3.5L1.8 20.5h20.4z" /><path d="M12 10v4.5M12 17.8h.01" /></>);
export const IInfo = mk(<><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.5h.01" /></>);
export const IClock = mk(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>);
export const ICalendar = mk(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></>);
export const IDb = mk(<><ellipse cx="12" cy="5.5" rx="8" ry="3" /><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13" /><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>);
export const IMegaphone = mk(<><path d="M3 10v4a1 1 0 0 0 1 1h2l4 4V5L6 9H4a1 1 0 0 0-1 1z" /><path d="M14 8a5 5 0 0 1 0 8M17.5 5.5a9.5 9.5 0 0 1 0 13" /></>);
export const IQr = mk(<><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3zM21 14v.01M14 21h.01M18 18h3v3h-3z" /></>);
export const IAt = mk(<><circle cx="12" cy="12" r="4" /><path d="M16 12v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1" /></>);
export const ILink = mk(<><path d="M10 14a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.1" /><path d="M14 10a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.1" /></>);

/* ============ 媒体 / 聊天工具 ============ */
export const IImage = mk(<><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="M3 17l5.5-5 4 3.7L16 12.5 21 17" /></>);
export const IFile = mk(<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></>);
export const IFileDoc = mk(<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 16.5h6" /></>);
export const IFileSheet = mk(<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M8.5 13h7v4h-7zM12 13v4M8.5 15h7" /></>);
export const IFilePdf = mk(<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M8.5 17v-4h1.2a1.3 1.3 0 0 1 0 2.6H8.5M14.8 17v-4h1a1.9 2 0 0 1 0 4z" strokeWidth={1.4} /></>);
export const IFileZip = mk(<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M12 6v1.5M12 9.5V11M12 13v1.5" /><rect x="10.6" y="15.5" width="2.8" height="3" rx=".6" /></>);
export const IFileAudio = mk(<><path d="M9 18V6l10-2v11.5" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="15.5" r="2.5" /></>);
export const IVideo = mk(<><rect x="2.5" y="6" width="13.5" height="12" rx="2" /><path d="M16 10.5l5.5-3v9l-5.5-3z" /></>);
export const IMic = mk(<><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5" /></>);
export const IMicOff = mk(<><path d="M15 9.5V6a3 3 0 0 0-5.6-1.5M9 9.5v4.5a3 3 0 0 0 5.2 2" /><path d="M5.5 11.5a6.5 6.5 0 0 0 10.6 5M18.5 11.5a6.4 6.4 0 0 1-.4 2.2M12 18v3.5M3 3l18 18" /></>);
export const ICam = mk(<><path d="M4 7.5h9A2.5 2.5 0 0 1 15.5 10v4A2.5 2.5 0 0 1 13 16.5H4A1.5 1.5 0 0 1 2.5 15v-6A1.5 1.5 0 0 1 4 7.5z" transform="translate(1 0)" /><path d="M16.5 10.5l5-2.5v8l-5-2.5z" /></>);
export const ICamOff = mk(<><path d="M10 5.5h3.5A2 2 0 0 1 15.5 7.5v3M15.5 14v.5a2 2 0 0 1-2 2H5a1.5 1.5 0 0 1-1.5-1.5V9a1.5 1.5 0 0 1 1.5-1.5h.5M21.5 8l-5 2.7v2.6l5 2.7z" /><path d="M3 3l18 18" /></>);
export const IPhone = mk(<path d="M6.8 3.5c.6 0 1.2.4 1.4 1l1 2.7a1.5 1.5 0 0 1-.5 1.7L7.4 10a13.3 13.3 0 0 0 6.6 6.6l1.1-1.3a1.5 1.5 0 0 1 1.7-.5l2.7 1c.6.2 1 .8 1 1.4v2.3a2 2 0 0 1-2.1 2A17.8 17.8 0 0 1 3.5 5.6a2 2 0 0 1 2-2.1z" />);
export const IPhoneEnd = mk(<path d="M3.5 14.5c5.2-5.2 11.8-5.2 17 0l-2.4 2.9a1.5 1.5 0 0 1-1.9.3l-2-1.2a12.3 12.3 0 0 0-4.4 0l-2 1.2a1.5 1.5 0 0 1-1.9-.3z" />);
export const IScreenShare = mk(<><rect x="2.5" y="4" width="19" height="12.5" rx="2" /><path d="M8 21h8M12 16.5V21M12 13.5V8.5M9.8 10.7L12 8.5l2.2 2.2" /></>);
export const IPlay = mk(<path d="M7 4.8v14.4L19.5 12z" />);
export const IPause = mk(<path d="M8 5v14M16 5v14" strokeWidth={2.6} />);
export const ILocation = mk(<><path d="M12 21.5s7-6.1 7-11.5a7 7 0 1 0-14 0c0 5.4 7 11.5 7 11.5z" /><circle cx="12" cy="10" r="2.6" /></>);
export const ISend = mk(<path d="M21.5 2.5L10.8 13.2M21.5 2.5l-7 19-3.7-8.3L2.5 9.5z" />);
export const IQuote = mk(<><path d="M9.5 7.5H5v5h3.5a2.5 2.5 0 0 1-2.4 3" /><path d="M19 7.5h-4.5v5H18a2.5 2.5 0 0 1-2.4 3" transform="translate(0 .5)" /></>);
export const IUndo = mk(<><path d="M4 9h10a6 6 0 0 1 0 12h-4" /><path d="M8 5L4 9l4 4" /></>);
export const ISmile = mk(<><circle cx="12" cy="12" r="9" /><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01" strokeWidth={2} /></>);
export const IComputer = mk(<><rect x="2.5" y="4" width="19" height="12.5" rx="2" /><path d="M8 20.5h8M10 16.5v4M14 16.5v4" /></>);
export const ISmartphone = mk(<><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>);
export const IScan = mk(<><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3" /><path d="M3 12h18" /></>);
export const IHistory = mk(<><path d="M3.5 12a8.5 8.5 0 1 1 2.5 6" /><path d="M3.5 12H7M3.5 12V8.5" /><path d="M12 8v4l2.8 1.8" /></>);
export const IBroom = mk(<><path d="M14 3l-3.5 7.5" /><path d="M5 21c.5-4 2.5-7.5 5.5-10.5l3 3C10.5 16.5 9 19.5 8.5 21z" /><path d="M13 12.5l2.5-4 3 3-4 2.5" /></>);
export const IPalette = mk(<><path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 0-4H12a2 2 0 0 1 0-4h6.5A2.5 2.5 0 0 0 21 10.5 9 9 0 0 0 12 3z" /><circle cx="7.5" cy="10.5" r="1" fill="currentColor" /><circle cx="11" cy="7" r="1" fill="currentColor" /><circle cx="15.5" cy="8" r="1" fill="currentColor" /></>);
export const IKeyboard = mk(<><rect x="2.5" y="6" width="19" height="12" rx="2" /><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M6.5 14h.01M17 14h.01M9.5 14h5" /></>);
export const ISignal = mk(<path d="M4 19.5v-3M9 19.5v-7M14 19.5V7.5M19 19.5v-15" />);

/* ============ 品牌 Logo ============ */
export const Logo = ({ size = 34 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <rect x="4" y="10" width="30" height="24" rx="6" fill="url(#lg1)" />
    <path d="M34 18l9-5v22l-9-5z" fill="url(#lg2)" />
    <circle cx="15" cy="22" r="5" fill="rgba(255,255,255,.92)" />
    <path d="M13.2 20.2v3.6l3.2-1.8z" fill="#764ba2" />
    <circle cx="41" cy="10" r="3.4" fill="#667eea" />
    <circle cx="41" cy="34" r="2.4" fill="#9a6dd7" />
    <defs>
      <linearGradient id="lg1" x1="4" y1="10" x2="34" y2="34">
        <stop stopColor="var(--brand-a, #667eea)" /><stop offset="1" stopColor="var(--brand-b, #764ba2)" />
      </linearGradient>
      <linearGradient id="lg2" x1="34" y1="13" x2="43" y2="35">
        <stop stopColor="var(--brand-b, #764ba2)" /><stop offset="1" stopColor="var(--brand-a, #667eea)" />
      </linearGradient>
    </defs>
  </svg>
);

/* ============ SVG 表情包（非 Emoji 字符） ============ */
const face = (children: React.ReactNode, bg = "#FFC93C") => (
  <svg viewBox="0 0 64 64" className="h-full w-full">
    <circle cx="32" cy="32" r="29" fill={bg} stroke="#E8A400" strokeWidth="2" />
    {children}
  </svg>
);
const eye = (x: number) => <circle cx={x} cy="26" r="3.4" fill="#5b4300" />;
const smileMouth = <path d="M20 38a12 12 0 0 0 24 0" stroke="#5b4300" strokeWidth="3.4" fill="none" strokeLinecap="round" />;

export const EMOJIS: { key: string; label: string; el: React.ReactNode }[] = [
  { key: "微笑", label: "微笑", el: face(<>{eye(22)}{eye(42)}{smileMouth}</>) },
  { key: "开心", label: "开心", el: face(<>{eye(22)}{eye(42)}<path d="M18 36a14 14 0 0 0 28 0z" fill="#5b4300" /><path d="M22 36a10 6 0 0 0 20 0z" fill="#ff8fa3" /></>) },
  { key: "大笑", label: "大笑", el: face(<><path d="M17 25a6 6 0 0 1 10 0M37 25a6 6 0 0 1 10 0" stroke="#5b4300" strokeWidth="3.2" fill="none" strokeLinecap="round" /><path d="M17 34a15 15 0 0 0 30 0z" fill="#5b4300" /></>) },
  { key: "害羞", label: "害羞", el: face(<>{eye(22)}{eye(42)}<path d="M25 40a8 8 0 0 0 14 0" stroke="#5b4300" strokeWidth="3.2" fill="none" strokeLinecap="round" /><circle cx="15" cy="35" r="4.5" fill="#ff9d9d" opacity=".8" /><circle cx="49" cy="35" r="4.5" fill="#ff9d9d" opacity=".8" /></>, "#FFD35C") },
  { key: "墨镜", label: "酷", el: face(<><rect x="12" y="20" width="16" height="10" rx="4" fill="#2b2f3a" /><rect x="36" y="20" width="16" height="10" rx="4" fill="#2b2f3a" /><path d="M28 24h8" stroke="#2b2f3a" strokeWidth="3" /><path d="M22 41a11 11 0 0 0 20 0" stroke="#5b4300" strokeWidth="3.2" fill="none" strokeLinecap="round" /></>) },
  { key: "眨眼", label: "眨眼", el: face(<>{eye(22)}<path d="M37 26h9" stroke="#5b4300" strokeWidth="3.4" strokeLinecap="round" /><path d="M20 37a13 13 0 0 0 25-3" stroke="#5b4300" strokeWidth="3.4" fill="none" strokeLinecap="round" /></>) },
  { key: "惊讶", label: "惊讶", el: face(<>{eye(22)}{eye(42)}<ellipse cx="32" cy="41" rx="6" ry="7.5" fill="#5b4300" /><path d="M16 15l5 3M48 15l-5 3" stroke="#5b4300" strokeWidth="3" strokeLinecap="round" /></>) },
  { key: "难过", label: "难过", el: face(<>{eye(22)}{eye(42)}<path d="M21 43a12 12 0 0 1 22 0" stroke="#5b4300" strokeWidth="3.4" fill="none" strokeLinecap="round" /></>) },
  { key: "流泪", label: "流泪", el: face(<>{eye(22)}{eye(42)}<path d="M22 42a11 11 0 0 1 20 0" stroke="#5b4300" strokeWidth="3.4" fill="none" strokeLinecap="round" /><path d="M45 32c2.5 4 4 6.5 4 9a4 4 0 0 1-8 0c0-2.5 1.5-5 4-9z" fill="#5ec6ff" /></>) },
  { key: "生气", label: "生气", el: face(<><path d="M16 21l8 4M48 21l-8 4" stroke="#5b4300" strokeWidth="3.2" strokeLinecap="round" />{eye(23)}{eye(41)}<path d="M22 44a11 11 0 0 1 20 0" stroke="#5b4300" strokeWidth="3.4" fill="none" strokeLinecap="round" /></>, "#ff9d6b") },
  { key: "犯困", label: "犯困", el: face(<><path d="M17 26a6 6 0 0 1 10 0M37 26a6 6 0 0 1 10 0" stroke="#5b4300" strokeWidth="3.2" fill="none" strokeLinecap="round" /><ellipse cx="32" cy="41" rx="4.5" ry="5.5" fill="#5b4300" /><text x="46" y="16" fontSize="12" fill="#5b9bd5" fontWeight="bold">z</text></>) },
  { key: "爱心", label: "爱心", el: face(<>{eye(22)}{eye(42)}{smileMouth}<path d="M32 50s-9-5.6-9-11a4.8 4.8 0 0 1 9-2.4A4.8 4.8 0 0 1 41 39c0 5.4-9 11-9 11z" fill="#ff5d73" transform="translate(0 -8) scale(.9) translate(3.5 6)" /></>) },
  { key: "强", label: "点赞", el: <svg viewBox="0 0 64 64" className="h-full w-full"><path d="M12 28h8v22h-8zM20 48l6 4h18a6 6 0 0 0 6-6l4-14a5 5 0 0 0-5-6H34l2-8a5 5 0 0 0-9-3l-7 13z" fill="#ffc93c" stroke="#E8A400" strokeWidth="2.4" strokeLinejoin="round" /></svg> },
  { key: "OK", label: "OK", el: <svg viewBox="0 0 64 64" className="h-full w-full"><circle cx="32" cy="32" r="29" fill="#5ec6ff" stroke="#2f9de0" strokeWidth="2" /><path d="M18 33l10 10L46 23" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg> },
  { key: "咖啡", label: "咖啡", el: <svg viewBox="0 0 64 64" className="h-full w-full"><path d="M12 24h32v16a12 12 0 0 1-12 12h-8a12 12 0 0 1-12-12z" fill="#b5825a" stroke="#8a5a34" strokeWidth="2.4" /><path d="M44 27h4a6 6 0 0 1 0 12h-4M18 18c0-3 3-3 3-6M28 18c0-3 3-3 3-6" stroke="#8a5a34" strokeWidth="2.6" fill="none" strokeLinecap="round" /></svg> },
  { key: "火", label: "火", el: <svg viewBox="0 0 64 64" className="h-full w-full"><path d="M32 6s4 8-2 16c-4 5-12 9-12 20a14 14 0 0 0 28 0c0-6-2-10-5-14-1 5-4 7-6 7 2-8 1-21-3-29z" fill="#ff8a3c" stroke="#e05e00" strokeWidth="2" /><path d="M32 56a8 8 0 0 0 8-8c0-5-4-7-8-12-4 5-8 7-8 12a8 8 0 0 0 8 8z" fill="#ffd23c" /></svg> },
  { key: "玫瑰", label: "玫瑰", el: <svg viewBox="0 0 64 64" className="h-full w-full"><path d="M32 30v26M32 42l-8-6M32 48l9-7" stroke="#3e9e4e" strokeWidth="3" strokeLinecap="round" /><circle cx="32" cy="20" r="12" fill="#ff5d73" stroke="#d63357" strokeWidth="2" /><path d="M32 12a8 8 0 0 1 0 16 5.5 5.5 0 0 0 0-11 3 3 0 0 1 0 6" fill="none" stroke="#d63357" strokeWidth="2" /></svg> },
  { key: "蛋糕", label: "蛋糕", el: <svg viewBox="0 0 64 64" className="h-full w-full"><rect x="12" y="30" width="40" height="24" rx="4" fill="#ffd9e3" stroke="#e891ac" strokeWidth="2" /><path d="M12 36c4-4 8 3 12 0s8 3 12 0 8 3 12 0" stroke="#ff5d73" strokeWidth="3" fill="none" /><rect x="29" y="18" width="6" height="12" rx="2" fill="#fff3c4" stroke="#e8b93c" strokeWidth="1.6" /><path d="M32 12c2 2.5 2 4 0 5.5-2-1.5-2-3 0-5.5z" fill="#ff8a3c" /></svg> },
];
export const EmojiGlyph = ({ k, size = 22 }: { k: string; size?: number }) => {
  const e = EMOJIS.find((x) => x.key === k);
  if (!e) return <span>[{k}]</span>;
  return <span className="inline-block align-[-0.35em]" style={{ width: size, height: size }}>{e.el}</span>;
};
