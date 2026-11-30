export type IconName =
  | "up" | "down" | "copy" | "trash" | "play" | "pause"
  | "next" | "prev" | "stop" | "grip" | "plus" | "edit";

export default function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {name === "up" && <path {...common} d="M6 15l6-6 6 6" />}
      {name === "down" && <path {...common} d="M6 9l6 6 6-6" />}
      {name === "copy" && (
        <g {...common}>
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15V6a2 2 0 0 1 2-2h9" />
        </g>
      )}
      {name === "trash" && <path {...common} d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />}
      {name === "play" && <path d="M7 4l13 8-13 8z" fill="currentColor" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" />}
      {name === "pause" && <path {...common} strokeWidth={3} d="M8 5v14M16 5v14" />}
      {name === "next" && <path d="M5 5l10 7-10 7zM19 5v14" fill="currentColor" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />}
      {name === "prev" && <path d="M19 5L9 12l10 7zM5 5v14" fill="currentColor" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />}
      {name === "stop" && <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />}
      {name === "grip" && (
        <g fill="currentColor">
          <circle cx="9" cy="6" r="1.5" /><circle cx="15" cy="6" r="1.5" />
          <circle cx="9" cy="12" r="1.5" /><circle cx="15" cy="12" r="1.5" />
          <circle cx="9" cy="18" r="1.5" /><circle cx="15" cy="18" r="1.5" />
        </g>
      )}
      {name === "edit" && <path {...common} d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z" />}
      {name === "plus" && <path {...common} d="M12 5v14M5 12h14" />}
    </svg>
  );
}
