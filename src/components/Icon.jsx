// Iconos SVG personalizados (sin emojis). Stroke = currentColor.
const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round'
};

export function IconRack(p) {
  return (
    <svg {...base} {...p}>
      <rect x="4" y="3" width="16" height="6" rx="1" />
      <rect x="4" y="11" width="16" height="6" rx="1" />
      <circle cx="7" cy="6" r="0.8" fill="currentColor" />
      <circle cx="7" cy="14" r="0.8" fill="currentColor" />
      <path d="M11 6h6M11 14h6" />
      <path d="M8 19v2M16 19v2" />
    </svg>
  );
}

export function IconWave(p) {
  return (
    <svg {...base} {...p}>
      <path d="M3 12c2 0 2-4 4-4s2 8 4 8 2-8 4-8 2 4 4 4 2-2 2-2" />
    </svg>
  );
}

export function IconShield(p) {
  return (
    <svg {...base} {...p}>
      <path d="M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z" />
      <path d="M9 12l2.2 2.2L15 10.4" />
    </svg>
  );
}

export function IconCool(p) {
  return (
    <svg {...base} {...p}>
      <path d="M12 3v18M5 7l14 10M5 17L19 7" />
      <path d="M9 5l3-2 3 2M9 19l3 2 3-2" />
    </svg>
  );
}

export function IconReboot(p) {
  return (
    <svg {...base} {...p}>
      <path d="M3 12a9 9 0 0 1 15.5-6.3L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15.5 6.3L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  );
}

export function IconPower(p) {
  return (
    <svg {...base} {...p}>
      <path d="M12 3v9" />
      <path d="M7.5 6.5a7 7 0 1 0 9 0" />
    </svg>
  );
}

export function IconKey(p) {
  return (
    <svg {...base} {...p}>
      <circle cx="8" cy="14" r="4" />
      <path d="M11 12l9-9" />
      <path d="M16 4l4 4M14 6l4 4" />
    </svg>
  );
}

export function IconRadar(p) {
  return (
    <svg {...base} {...p}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      <path d="M12 12L20 6" />
    </svg>
  );
}

export function IconWrench(p) {
  return (
    <svg {...base} {...p}>
      <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5 2.5-2.5z" />
    </svg>
  );
}

export function IconTerminal(p) {
  return (
    <svg {...base} {...p}>
      <rect x="3" y="4" width="18" height="16" rx="1.5" />
      <path d="M7 9l3 3-3 3" />
      <path d="M13 15h5" />
    </svg>
  );
}

export function IconBolt(p) {
  return (
    <svg {...base} {...p}>
      <path d="M13 3L4 14h7l-1 7 9-11h-7l1-7z" />
    </svg>
  );
}

export function IconChevron(p) {
  return (
    <svg {...base} {...p}>
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

export function IconAlert(p) {
  return (
    <svg {...base} {...p}>
      <path d="M12 3l10 17H2L12 3z" />
      <path d="M12 10v5" />
      <circle cx="12" cy="18" r="0.8" fill="currentColor" />
    </svg>
  );
}

export function IconNetwork(p) {
  return (
    <svg {...base} {...p}>
      <circle cx="12" cy="5" r="2" />
      <circle cx="5" cy="19" r="2" />
      <circle cx="19" cy="19" r="2" />
      <path d="M12 7v4M12 11l-5 6M12 11l5 6" />
    </svg>
  );
}

export function IconLogo(p) {
  return (
    <svg {...base} {...p} strokeWidth="1.4">
      <rect x="2" y="2" width="20" height="20" />
      <path d="M2 8h20M2 16h20" />
      <circle cx="6" cy="5" r="0.8" fill="currentColor" />
      <circle cx="6" cy="12" r="0.8" fill="currentColor" />
      <circle cx="6" cy="19" r="0.8" fill="currentColor" />
      <path d="M10 5h8M10 12h8M10 19h8" />
    </svg>
  );
}
