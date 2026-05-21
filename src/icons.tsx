import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const iconProps: IconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};

export const Icons = {
  inbox: () => <svg {...iconProps}><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6L5.5 5z" /></svg>,
  users: () => <svg {...iconProps}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  spark: () => <svg {...iconProps}><path d="M13 2 3 14h8l-1 8 10-12h-8l1-8z" /></svg>,
  bot: () => <svg {...iconProps}><rect x="4" y="7" width="16" height="12" rx="2" /><path d="M12 3v4" /><path d="M8 11h.01M16 11h.01" /><path d="M9 15h6" /></svg>,
  terminal: () => <svg {...iconProps}><polyline points="4 17 10 11 4 5" /><line x1="12" y1="19" x2="20" y2="19" /></svg>,
  calendar: () => <svg {...iconProps}><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>,
  chart: () => <svg {...iconProps}><path d="M3 3v18h18" /><path d="M7 16v-5M12 16V8M17 16v-9" /></svg>,
  settings: () => <svg {...iconProps}><path d="M12 15.5A3.5 3.5 0 1 0 12 8a3.5 3.5 0 0 0 0 7.5z" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.08V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.6 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.08-.4H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.6a1.7 1.7 0 0 0-.34-1.88l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6c.38-.16.7-.36 1-.6.3-.27.4-.67.4-1.08V3a2 2 0 1 1 4 0v.09c0 .41.1.81.4 1.08.3.24.62.44 1 .6a1.7 1.7 0 0 0 1.88-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.16.38.36.7.6 1 .27.3.67.4 1.08.4H21a2 2 0 1 1 0 4h-.09c-.41 0-.81.1-1.08.4-.24.3-.44.62-.6 1z" /></svg>,
  search: () => <svg {...iconProps}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>,
  plus: () => <svg {...iconProps}><path d="M12 5v14M5 12h14" /></svg>,
  bolt: () => <svg {...iconProps}><path d="M13 2 3 14h8l-1 8 10-12h-8l1-8z" /></svg>,
  bell: () => <svg {...iconProps}><path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 7h18s-3 0-3-7" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>,
  sort: () => <svg {...iconProps}><path d="M11 5h10M7 12h14M3 19h18" /></svg>,
  filter: () => <svg {...iconProps}><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" /></svg>,
  more: () => <svg {...iconProps}><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" /></svg>,
  coffee: () => <svg {...iconProps}><path d="M18 8h1a4 4 0 0 1 0 8h-1" /><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" /><path d="M6 1v3M10 1v3M14 1v3" /></svg>,
  check: () => <svg {...iconProps} strokeWidth={2.5}><path d="m20 6-11 11-5-5" /></svg>,
  edit: () => <svg {...iconProps}><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" /></svg>,
  refresh: () => <svg {...iconProps}><path d="M3 12a9 9 0 0 1 15-6.7L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-15 6.7L3 16" /><path d="M3 21v-5h5" /></svg>,
  x: () => <svg {...iconProps}><path d="M18 6 6 18M6 6l12 12" /></svg>,
  paperclip: () => <svg {...iconProps}><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 1 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" /></svg>,
  smile: () => <svg {...iconProps}><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><path d="M9 9h.01M15 9h.01" /></svg>,
  mic: () => <svg {...iconProps}><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" /></svg>,
  reply: () => <svg {...iconProps}><path d="m10 17-5-5 5-5" /><path d="M20 18v-2a4 4 0 0 0-4-4H5" /></svg>,
  send: () => <svg {...iconProps}><path d="m22 2-7 20-4-9-9-4 20-7z" /><path d="M22 2 11 13" /></svg>,
  phone: () => <svg {...iconProps}><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3.1 5.18 2 2 0 0 1 5.11 3h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.63 2.62a2 2 0 0 1-.45 2.11L9 10.74a16 16 0 0 0 4.26 4.26l1.29-1.29a2 2 0 0 1 2.11-.45c.84.3 1.72.51 2.62.63A2 2 0 0 1 22 16.92z" /></svg>,
  clock: () => <svg {...iconProps}><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
};
