const paths = {
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3.3 2" />
    </>
  ),
  infinity: <path d="M12 12c-2-3-3.600-4.200-5.500-4.200a4.200 4.200 0 0 0 0 8.400C8.400 16.200 10 15 12 12s3.600-4.200 5.500-4.200a4.200 4.200 0 0 1 0 8.400C15.600 16.200 14 15 12 12Z" />,
  sliders: (
    <>
      <path d="M4 8h8M16.500 8H20M4 16h3.500M12 16h8" />
      <circle cx="14.200" cy="8" r="2.200" />
      <circle cx="9.800" cy="16" r="2.200" />
    </>
  ),
  pulse: <path d="M3 12.500h4l2.500-6 4.500 11 2.500-5H21" />,
  cross: <path d="M9.500 4h5v5.500H20v5h-5.500V20h-5v-5.500H4v-5h5.500V4Z" />,
  leaf: <path d="M5 19C4 11 9 4.500 20 4.500 20 15 14 20 7.500 17.500M5 19.500c1.500-4 4.500-7 8.500-9" />,
  help: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.700 9.700a2.400 2.400 0 1 1 3.500 2.100c-.8.4-1.200.9-1.200 1.700M12 16.400v.1" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.500" rx="3" />
      <path d="M3.500 10h17M8 3v3.500M16 3v3.500" />
    </>
  ),
  chevron: <path d="m7 10 5 5 5-5" />,
  heart: (
    <path d="M12 20.200S3.500 15.300 3.500 9.200A4.600 4.600 0 0 1 12 6.700a4.600 4.600 0 0 1 8.500 2.500c0 6.100-8.500 11-8.500 11Z" />
  ),
  briefcase: (
    <>
      <rect x="3" y="7.500" width="18" height="12.500" rx="2" />
      <path d="M8.500 7.500V5.200A1.200 1.200 0 0 1 9.700 4h4.600a1.200 1.200 0 0 1 1.200 1.200v2.300M3 13h18M12 12v2.200" />
    </>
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
