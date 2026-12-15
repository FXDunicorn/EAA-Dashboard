import type { CSSProperties } from "react";
export type IconName =
  | "dashboard"
  | "projects"
  | "services"
  | "products"
  | "components"
  | "assessments"
  | "catalog"
  | "gaps"
  | "arrow"
  | "chevron"
  | "plus"
  | "search"
  | "bell"
  | "help"
  | "check"
  | "clock"
  | "link"
  | "file"
  | "external"
  | "menu"
  | "close"
  | "filter"
  | "shield"
  | "history"
  | "settings"
  | "info";
const paths: Record<IconName, React.ReactNode> = {
  settings: (
    <>
      <path d="M4 7h9m4 0h3M4 17h3m4 0h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </>
  ),
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.6" />
      <rect x="14" y="3" width="7" height="7" rx="1.6" />
      <rect x="3" y="14" width="7" height="7" rx="1.6" />
      <rect x="14" y="14" width="7" height="7" rx="1.6" />
    </>
  ),
  projects: (
    <>
      <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
      <path d="M3 10h18" />
    </>
  ),
  services: (
    <>
      <path d="m3 9 9-6 9 6M5 10v8m7-8v8m7-8v8M3 21h18M3 9h18" />
    </>
  ),
  products: (
    <>
      <path d="m12 3 9 5v9l-9 5-9-5V8Z" />
      <path d="m3 8 9 5 9-5m-9 5v9M8 5l9 5" />
    </>
  ),
  components: (
    <>
      <path d="M9 3h5v5h5v5h-5v6H9v-6H3V8h6Z" />
      <path d="M19 17h3v5h-5v-3" />
    </>
  ),
  assessments: (
    <>
      <rect x="5" y="4" width="15" height="18" rx="2" />
      <path d="M9 2h6v4H9zm0 9 2 2 4-4M9 17h7" />
    </>
  ),
  catalog: (
    <>
      <path d="M4 4h6a3 3 0 0 1 3 3v15a4 4 0 0 0-4-2H4Zm9 3a3 3 0 0 1 3-3h5v16h-4a4 4 0 0 0-4 2" />
    </>
  ),
  gaps: (
    <>
      <path d="M5 21V3m0 1c4-3 7 3 14 0v10c-7 3-10-3-14 0" />
    </>
  ),
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  chevron: <path d="m9 5 7 7-7 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 8-3 8-3 10h18c0-2-3-2-3-10M10 21h4" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3v.1" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  link: (
    <>
      <path d="m10 7 2-2a5 5 0 0 1 7 7l-2 2m-3 3-2 2a5 5 0 0 1-7-7l2-2m2 6 6-6" />
    </>
  ),
  file: (
    <>
      <path d="M14 2H5v20h14V7Zm0 0v6h5M8 13h8m-8 4h6" />
    </>
  ),
  external: (
    <>
      <path d="M14 3h7v7m0-7L10 14M10 5H3v16h16v-7" />
    </>
  ),
  menu: <path d="M3 6h18M3 12h18M3 18h18" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  filter: (
    <>
      <path d="M4 7h16M7 12h10m-7 5h4" />
      <circle cx="8" cy="7" r="2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12" r="2" fill="currentColor" stroke="none" />
    </>
  ),
  shield: (
    <>
      <path d="M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6Z" />
      <path d="m8 11 3 3 5-6" />
    </>
  ),
  history: (
    <>
      <path d="M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l4 2" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6m0-10v.1" />
    </>
  ),
};
export function Icon({
  name,
  size = 20,
  className,
  style,
}: {
  name: IconName;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={style}
    >
      {paths[name]}
    </svg>
  );
}
