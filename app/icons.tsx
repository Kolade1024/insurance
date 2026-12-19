const paths = {
  shield: (
    <>
      <path d="M12 2.8c2.3 1.7 4.9 2.6 7.7 2.7v6.2c0 4.6-3 8-7.7 9.6-4.700-1.600-7.700-5-7.700-9.600V5.500c2.800-.1 5.400-1 7.700-2.700Z" />
      <path d="m8.700 12 2.300 2.300 4.400-4.500" />
    </>
  ),
  home: (
    <>
      <path d="m3.500 11 8.500-7.200 8.500 7.200" />
      <path d="M5.700 9.500v10.700h12.600V9.500M9.800 20.200v-5.700h4.400v5.700" />
    </>
  ),
  car: (
    <>
      <path d="M4.700 16.500H3.500a1 1 0 0 1-1-1v-3.200a2 2 0 0 1 1.600-2l1.700-.3 2-3a2 2 0 0 1 1.700-.9h5.200a2 2 0 0 1 1.600.8l2.300 3.100 1.500.3a1.800 1.800 0 0 1 1.400 1.800v3.400a1 1 0 0 1-1 1h-1.200M9.300 16.500h5.400" />
      <circle cx="7" cy="16.700" r="2.200" />
      <circle cx="17" cy="16.700" r="2.200" />
    </>
  ),
  boat: (
    <>
      <path d="M3 16.500h18l-2 4H5.500L3 16.500Z" />
      <path d="M11 3v10.500M11 4l7 9.500h-7M8.500 8 5 13.500h3.500" />
    </>
  ),
  heart: (
    <path d="M12 20.200S3.500 15.300 3.500 9.200A4.600 4.600 0 0 1 12 6.700a4.600 4.600 0 0 1 8.500 2.500c0 6.100-8.500 11-8.500 11Z" />
  ),
  briefcase: (
    <>
      <rect x="3" y="7.500" width="18" height="12.500" rx="2" />
      <path d="M8.500 7.500V5.200A1.200 1.200 0 0 1 9.700 4h4.600a1.200 1.200 0 0 1 1.200 1.200v2.300M3 13h18M12 12v2.200" />
    </>
  ),
  motorcycle: (
    <>
      <circle cx="5.500" cy="16" r="3" />
      <circle cx="18.500" cy="16" r="3" />
      <path d="M13.500 6.500H16l2.500 9.500M5.500 16l4-5.500h6.800M9.500 10.500 12 16h3.500M7 9.500h3" />
    </>
  ),
  waves: (
    <path d="M3 8c1.500-1.500 3-1.500 4.500 0s3 1.500 4.500 0 3-1.500 4.500 0 3 1.500 4.500 0M3 15.500c1.500-1.500 3-1.500 4.500 0s3 1.500 4.500 0 3-1.500 4.500 0 3 1.500 4.500 0" />
  ),
  umbrella: (
    <path d="M12 3v1.500M3.500 13a8.500 8.500 0 0 1 17 0H3.500ZM12 13v5.700a2 2 0 0 0 4 0" />
  ),
  phone: (
    <path d="M6.200 3.500h2.600l1.500 4-2 1.500a12 12 0 0 0 5.700 5.700l1.500-2 4 1.500v2.600a2.200 2.200 0 0 1-2.400 2.200A16.500 16.500 0 0 1 4 5.900a2.200 2.200 0 0 1 2.200-2.400Z" />
  ),
  arrowUpRight: <path d="M7 17 17 7M8.500 7H17v8.500" />,
  arrowRight: <path d="M4.500 12h15M13 5.500l6.500 6.500-6.500 6.500" />,
  menu: <path d="M4 9h16M9 15h11" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12.500 4.500 4.500L19 7.500" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
};

export type IconName = keyof typeof paths;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.800"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

/** Illustrated stand-ins, so no real person is presented as a customer. */
export type AvatarVariant = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export function Avatar({ variant }: { variant: AvatarVariant }) {
  const v = [
    { bg: "#f3d9c9", hair: "#c8743f", skin: "#f6cfb4", top: "#8c9aa8", long: true },
    { bg: "#e9c4a2", hair: "#33241c", skin: "#e0a47e", top: "#3d4a42", long: false },
    { bg: "#dcd8d2", hair: "#54372a", skin: "#f1c4a6", top: "#b98a4e", long: true },
    { bg: "#cfd6cb", hair: "#1d1714", skin: "#8a5a3c", top: "#c9822f", long: false },
    { bg: "#ecd3a8", hair: "#1f1815", skin: "#b9794f", top: "#7a3b2e", long: true },
    { bg: "#d3dbe0", hair: "#b9b4ac", skin: "#efc3a4", top: "#4a5a68", long: false },
    { bg: "#e6d9cf", hair: "#d9b36c", skin: "#f6d2ba", top: "#5d6b52", long: true },
    { bg: "#e3c6b4", hair: "#2b1d18", skin: "#d39a72", top: "#ece4d6", long: true },
  ][variant];
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" fill={v.bg} />
      {v.long && <path d="M12 42V22a12 12 0 0 1 24 0v20Z" fill={v.hair} />}
      <path d="M7 50c1-9 8-12 17-12s16 3 17 12Z" fill={v.top} />
      <path d="M20 30h8v8a4 4 0 0 1-8 0Z" fill={v.skin} />
      <ellipse cx="24" cy="23.500" rx="8" ry="9.800" fill={v.skin} />
      <path
        d={
          v.long
            ? "M15.500 24c0-5 2-7 6-8 5 4 9 3 11 8 .6-9-3-12.500-8.500-12.500S15 15 15.500 24Z"
            : "M15.500 22c.5-4 3-4.500 8.500-4.500s8 .5 8.500 4.500c1.500-7-1-12-8.500-12s-10 5-8.500 12Z"
        }
        fill={v.hair}
      />
      <path d="M21 27.500c1.800 1.700 4.200 1.700 6 0" stroke="#8a4b34" strokeWidth="1.200" fill="none" strokeLinecap="round" />
    </svg>
  );
}
