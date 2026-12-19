// Inline icons keep the bundle free of an icon dependency.
// All are decorative: every caller supplies its own accessible label.
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, focusable: "false" }

export const SearchIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></svg>
)
export const CloseIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
)
export const ChevronDownIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="m6 9 6 6 6-6" /></svg>
)
export const StarIcon = ({ filled, ...p }) => (
  <svg viewBox="0 0 24 24" {...base} fill={filled ? "currentColor" : "none"} {...p}>
    <path d="m12 3.6 2.6 5.3 5.8.85-4.2 4.1 1 5.75L12 16.9l-5.2 2.7 1-5.75-4.2-4.1 5.8-.85z" />
  </svg>
)
export const CopyIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3h-6A3.5 3.5 0 0 0 3 6.5v6A2.5 2.5 0 0 0 5.5 15" /></svg>
)
export const CheckIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="m5 12.5 4.5 4.5L19 7" /></svg>
)
// Points right-to-left, matching the reading direction of the page.
export const ArrowIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
)
export const FilterIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 6h16M7 12h10M10 18h4" /></svg>
)
export const ShareIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M12 15V3M8 7l4-4 4 4" /></svg>
)
export const ClockIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7.5V12l3 2" /></svg>
)
export const MenuIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
)
export const LockIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><rect x="4" y="10.5" width="16" height="10.5" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /><path d="M12 14.75v2" /></svg>
)
export const TagIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M20 12.6V5a1 1 0 0 0-1-1h-7.6a2 2 0 0 0-1.42.59l-5.4 5.4a2 2 0 0 0 0 2.83l5.6 5.6a2 2 0 0 0 2.83 0l5.4-5.4A2 2 0 0 0 20 12.6Z" /><circle cx="15.5" cy="8.5" r="1.25" /></svg>
)
// Tab glyphs: one per collection, so the four groups stay distinguishable at a glance.
export const TextIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 5.5h16M4 12h16M4 18.5h9" /></svg>
)
export const ChartIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 20h16" /><path d="M7 16v-5M12 16V6M17 16v-8" /></svg>
)
export const SigmaIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M17.5 5H7l6 7-6 7h10.5" /></svg>
)
export const BlocksIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="8.5" y="3.5" width="7" height="7" rx="1.5" /></svg>
)
export const GridIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></svg>
)
export const LayersIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="m12 3.5 8.5 4.5-8.5 4.5L3.5 8z" /><path d="m3.5 12 8.5 4.5 8.5-4.5" /><path d="m3.5 16 8.5 4.5 8.5-4.5" /></svg>
)
// An exam paper with a tick: the comprehensive exams, verbal and quant together.
export const ExamIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><rect x="4.5" y="3.5" width="15" height="17" rx="2.5" /><path d="M8 8h8M8 11.5h5" /><path d="m11 16 1.9 1.9 3.6-3.8" /></svg>
)
// Two arrows chasing each other: marks a section on the "الأكثر تكرارًا" shortlist.
export const RepeatIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="m17 2.5 3.5 3.5L17 9.5" /><path d="M3.5 11.5V10a4 4 0 0 1 4-4h13" /><path d="m7 21.5-3.5-3.5L7 14.5" /><path d="M20.5 12.5V14a4 4 0 0 1-4 4h-13" /></svg>
)
// Four-point sparkle with a small one beside it: «الجديد».
export const SparkIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1-5.1-1.9 5.1-1.9z" /><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" /></svg>
)
// Circle with an exclamation mark: an answer that still needs confirming.
export const AlertIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5" /><path d="M12 16.5h.01" /></svg>
)
export const QuestionsIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M9.6 9.3a2.5 2.5 0 0 1 4.85.85c0 1.7-2.45 2.2-2.45 3.6" /><path d="M12 17h.01" /></svg>
)
// ---- Installing the app ----------------------------------------------------
// Arrow into a tray: the install button.
export const DownloadIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5" /><path d="M4 15.5v2.5A2.5 2.5 0 0 0 6.5 20.5h11a2.5 2.5 0 0 0 2.5-2.5v-2.5" /></svg>
)
// The glyphs a student looks for in their own browser, drawn the way the
// browsers draw them, so the how-to dialog's steps can be matched by eye.
export const PlusSquareIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><path d="M12 8v8M8 12h8" /></svg>
)
export const DotsVerticalIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} strokeWidth={2.75} {...p}><path d="M12 5h.01M12 12h.01M12 19h.01" /></svg>
)
export const DotsIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} strokeWidth={2.75} {...p}><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg>
)
// Monitor with a down arrow: Chrome's and Edge's install icon in the address bar.
export const InstallAppIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M9 4.5H5.5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-3" /><path d="M8.5 21h7M12 17.5V21" /><path d="M16 3v7.5M13 7.5l3 3 3-3" /></svg>
)
export const ExternalIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M14 4h6v6M20 4l-8.5 8.5" /><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" /></svg>
)
