import React from "react";

export type IconName =
  | "add_circle"
  | "badge"
  | "bolt"
  | "check_circle"
  | "code"
  | "content_copy"
  | "description"
  | "codeforces"
  | "github"
  | "hackerrank"
  | "hub"
  | "leetcode"
  | "login"
  | "psychology"
  | "shield"
  | "sync"
  | "terminal"
  | "upwork"
  | "verified"
  | "workspace_premium";

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Inline SVG icons with aria-hidden="true" so decorative icons never leak
 * ligature text (e.g. "check_circle", "content_copy") to screen readers or ATS scrapers.
 */
export function Icon({ name, size = 16, className, style }: IconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    className,
    style: { flexShrink: 0, display: "inline-block", verticalAlign: "middle", ...style },
  };

  switch (name) {
    case "check_circle":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "verified":
      return (
        <svg {...common}>
          <path d="M12 2l2.4 2.4 3.4-.5.9 3.3 3 1.7-1.2 3.2 1.2 3.2-3 1.7-.9 3.3-3.4-.5L12 22l-2.4-2.4-3.4.5-.9-3.3-3-1.7 1.2-3.2-1.2-3.2 3-1.7.9-3.3 3.4.5L12 2z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...common}>
          <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    case "content_copy":
      return (
        <svg {...common}>
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      );
    case "code":
      return (
        <svg {...common}>
          <path d="m16 18 6-6-6-6" />
          <path d="m8 6-6 6 6 6" />
        </svg>
      );
    case "terminal":
      return (
        <svg {...common}>
          <path d="m4 17 6-6-6-6" />
          <path d="M12 19h8" />
        </svg>
      );
    case "psychology":
      return (
        <svg {...common}>
          <path d="M9.5 2a4.5 4.5 0 0 0-4.5 4.5v.5A3.5 3.5 0 0 0 2 10.5 3.5 3.5 0 0 0 4.5 14v1a3 3 0 0 0 3 3h1v4h6v-4h1a3 3 0 0 0 3-3v-1a3.5 3.5 0 0 0 2.5-3.5A3.5 3.5 0 0 0 18 7v-.5A4.5 4.5 0 0 0 13.5 2h-4z" />
        </svg>
      );
    case "hub":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <circle cx="5" cy="6" r="2" />
          <circle cx="19" cy="6" r="2" />
          <circle cx="5" cy="18" r="2" />
          <circle cx="19" cy="18" r="2" />
          <path d="M6.7 7.4 10 10.2M17.3 7.4 14 10.2M6.7 16.6 10 13.8M17.3 16.6 14 13.8" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 2 4 5v6c0 5 3.5 9.4 8 11 4.5-1.6 8-6 8-11V5l-8-3z" />
        </svg>
      );
    case "badge":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="9" cy="10" r="2" />
          <path d="M14 9h4M14 13h4M7 16h4" />
        </svg>
      );
    case "description":
      return (
        <svg {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6M8 13h8M8 17h6" />
        </svg>
      );
    case "sync":
      return (
        <svg {...common}>
          <path d="M21 12a9 9 0 0 0-15-6.7L3 8" />
          <path d="M3 3v5h5" />
          <path d="M3 12a9 9 0 0 0 15 6.7L21 16" />
          <path d="M16 16h5v5" />
        </svg>
      );
    case "add_circle":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      );
    case "login":
      return (
        <svg {...common}>
          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
          <path d="m10 17 5-5-5-5" />
          <path d="M15 12H3" />
        </svg>
      );
    case "github":
      return (
        <svg {...common} fill="#181717" stroke="none">
          <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.86.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.73 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.95c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.81 0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.26C22 6.58 17.52 2 12 2z" />
        </svg>
      );
    case "leetcode":
      return (
        <svg {...common} fill="none" stroke="none">
          <path
            d="M16.1 6.2 12.9 3 6.2 9.7a5.3 5.3 0 0 0 0 7.5l1.1 1.1a5.3 5.3 0 0 0 7.5 0l2.1-2.1"
            stroke="#1f2937"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="m13.6 3.7 3.1 3.1"
            stroke="#ffa116"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <path
            d="M11 13.5h9.5"
            stroke="#ffa116"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        </svg>
      );
    case "hackerrank":
      return (
        <svg {...common} fill="none" stroke="none">
          <polygon points="12 2 21 7 21 17 12 22 3 17 3 7" fill="#068932" />
          <path d="M8.5 7.5v9M15.5 7.5v9M8.5 12h7" stroke="#ffffff" strokeWidth={2.3} strokeLinecap="round" />
        </svg>
      );
    case "codeforces":
      return (
        <svg {...common} fill="currentColor" stroke="none">
          <rect x="2.5" y="10" width="5" height="10.5" rx="1.2" fill="#facc15" />
          <rect x="9.5" y="3.5" width="5" height="17" rx="1.2" fill="#2563eb" />
          <rect x="16.5" y="12.5" width="5" height="8" rx="1.2" fill="#ef4444" />
        </svg>
      );
    case "upwork":
      return (
        <svg {...common} fill="none" stroke="none">
          <path
            d="M4 6.5v5.2a3.3 3.3 0 0 0 6.6 0V6.5"
            stroke="#14a800"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <path
            d="M10.6 11.5c1.4 2.4 3.1 3.8 5.2 3.8a3.2 3.2 0 1 0-3.2-3.2v7.4"
            stroke="#14a800"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "workspace_premium":
      return (
        <svg {...common}>
          <circle cx="12" cy="9" r="6" />
          <path d="M8.5 14.5 7 22l5-2.5L17 22l-1.5-7.5" />
        </svg>
      );
  }
}

