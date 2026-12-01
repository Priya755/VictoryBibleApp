import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function Icon({
  name,
  ...props
}: IconProps & { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
    cart: <><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 1.9-1.5L22 8H6" /><circle cx="10" cy="21" r="1" /><circle cx="18" cy="21" r="1" /></>,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    left: <><path d="m15 18-6-6 6-6" /></>,
    right: <><path d="m9 18 6-6-6-6" /></>,
    "book-open": <><path d="M12 7v14" /><path d="M3 18V5a1 1 0 0 1 1-1h3a5 5 0 0 1 5 5 5 5 0 0 1 5-5h3a1 1 0 0 1 1 1v13" /><path d="M3 18c0-1.1.9-2 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3c1.1 0 2 .9 2 2" /></>,
    "devotional-book": <><path d="M12 9s-4-2.2-4-4.5a2.3 2.3 0 0 1 4-1.5 2.3 2.3 0 0 1 4 1.5C16 6.8 12 9 12 9Z" /><path d="M12 21v-8c-1.3-1.3-3-2-5-2H4v8h3c2 0 3.7.7 5 2Zm0-8c1.3-1.3 3-2 5-2h3v8h-3c-2 0-3.7.7-5 2Z" /></>,
    "christian-books": <><path d="M4.5 5h4v14h-4zM10 3.5h4v15h-4zM15.5 6h4v13h-4z" /><path d="M12 9v4m-1.5-2h3" /></>,
    "kids-book": <><path d="M6.5 9.5c-.6-2.4 1.5-5.5 5.5-5.5s6.1 3.1 5.5 5.5M7 8c1.8 1 3.2 1 5 0 1.8 1 3.2 1 5 0" /><circle cx="12" cy="11" r="5" /><path d="M9.8 11h.01M14.2 11h.01M10 13.3c1.2 1 2.8 1 4 0M5 21a7 7 0 0 1 14 0M3.5 6.5l1-1m16 1-1-1" /></>,
    hands: <><path d="m12 14 2 2 5-5a2 2 0 0 1 3 3l-7 7-5-5" /><path d="m8 14-2 2-4-4a2 2 0 0 1 3-3l3 3" /><path d="M12 13V4a2 2 0 1 1 4 0v6" /><path d="M8 11V6a2 2 0 1 1 4 0" /></>,
    books: <><path d="M4 5a2 2 0 0 1 2-2h14v5H6a2 2 0 0 1-2-2Z" /><path d="M4 5v13a2 2 0 0 0 2 2h14v-5H6a2 2 0 0 1-2-2" /><path d="M8 3v5M8 15v5" /></>,
    child: <>
      <path d="M3.5 15.2c.4-2.2 2.1-3.8 4.6-3.8s4.2 1.6 4.6 3.8v1.3h-9.2z" fill="#7cae98" stroke="none" />
      <path d="M11.3 15.2c.4-2.2 2.1-3.8 4.6-3.8s4.2 1.6 4.6 3.8v1.3h-9.2z" fill="#e9a365" stroke="none" />
      <circle cx="8.1" cy="7.5" r="3.3" fill="#f3c387" stroke="none" />
      <circle cx="15.9" cy="7.5" r="3.3" fill="#edb17b" stroke="none" />
      <path d="M4.9 7.4a3.2 3.2 0 0 1 6.4 0v.5c-1.1-.6-2-.5-2.8.1-.9-.8-2.2-.8-3.6-.1z" fill="#76513d" stroke="none" />
      <path d="M12.7 7.4a3.2 3.2 0 0 1 6.4 0v.5c-1.1-.6-2-.5-2.8.1-.9-.8-2.2-.8-3.6-.1z" fill="#76513d" stroke="none" />
      <g fill="#493b35" stroke="none">
        <circle cx="7.1" cy="8" r=".35" />
        <circle cx="9.1" cy="8" r=".35" />
        <circle cx="14.9" cy="8" r=".35" />
        <circle cx="16.9" cy="8" r=".35" />
      </g>
      <path d="M4.5 14.2c2.6-.8 5-.4 7.5 1.2v5.3c-2.5-1.6-4.9-2-7.5-1.2zm15 0c-2.6-.8-5-.4-7.5 1.2v5.3c2.5-1.6 4.9-2 7.5-1.2z" fill="#fffaf0" stroke="#a97818" strokeWidth="1.1" />
      <path d="M12 15.4v5.3m-5.3-4 .9.1m8.8-.1-.9.1" fill="none" stroke="#d3a866" strokeWidth=".8" />
    </>,
    gift: <><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M5 12v9h14v-9M12 8v13" /><path d="M12 8H8.5a2.5 2.5 0 1 1 2.5-2.5V8Zm0 0h3.5a2.5 2.5 0 1 0-2.5-2.5V8Z" /></>,
    frame: <><rect x="3" y="3" width="18" height="18" rx="1" /><rect x="7" y="7" width="10" height="10" rx="1" /></>,
    truck: <><path d="M3 7h11v11H3zM14 11h4l3 3v4h-7z" /><circle cx="7.5" cy="19" r="1.5" /><circle cx="17.5" cy="19" r="1.5" /><path d="M6 4h6M5 2h5" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    heart: <><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></>,
    headset: <><path d="M3 13v-2a9 9 0 0 1 18 0v2" /><path d="M5 13h3v7H6a3 3 0 0 1-3-3v-1a3 3 0 0 1 2-3Zm14 0h-3v7h2a3 3 0 0 0 3-3v-1a3 3 0 0 0-2-3Z" /></>,
    chat: <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-4-1L3 21l1.5-5A8.5 8.5 0 1 1 21 11.5Z" />,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    minus: <path d="M5 12h14" />,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  };
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      {...props}
    >
      {paths[name] ?? null}
    </svg>
  );
}
