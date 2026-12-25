import type { SVGProps } from 'react';

const paths = {
  arrowRight: 'M4 12h16m-7-7 7 7-7 7',
  sort: 'M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4',
  sortUp: 'M12 3v18M6 9l6-6 6 6',
  sortDown: 'M12 3v18M6 15l6 6 6-6',
  more: 'M5 12h.1M12 12h.1M19 12h.1',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  edit: 'M15 5l4 4 M4 16 17 3a2.83 2.83 0 0 1 4 4L8 20l-5 1z',
  circleX: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9l6 6 M15 9l-6 6',
  plus: 'M12 5v14 M5 12h14',
  calendar:
    'M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2',
  circleCheck: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M7 12l3 3 7-7',
  currency: 'M12 2v20 M17 5H9a4 4 0 0 0 0 8h6a3 3 0 0 1 0 6H6',
  menu: 'M4 6h16 M4 12h16 M4 18h16',
  search: 'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  chevronRight: 'm9 6 6 6-6 6',
  close: 'm6 6 12 12 M18 6 6 18',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5l1.5 1.5 M5 19l1.5-1.5 M17.5 6.5l1.5-1.5',
  moon: 'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  clipboard:
    'M9 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-3 M9 3h6v4H9z M9 12h6 M9 16h6',
  car: 'M5 17H3v-6l2-6h14l2 6v6h-2 M5 17h14 M5 17v3 M19 17v3 M3 11h18 M7 14h.01 M17 14h.01',
  users:
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M16 3a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  settings:
    'M9 3h6l.5 3 2 1.2 2.8-1 3 5.2-2.3 2v2.3l2.3 2-3 5.2-2.8-1-2 1.2-.5 3H9l-.5-3-2-1.2-2.8 1-3-5.2 2.3-2v-2.3l-2.3-2 3-5.2 2.8 1 2-1.2z M15 14a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  warehouse: 'M3 21V8l9-5 9 5v13H3z M7 21V11h10v10 M10 14h4 M10 17h4',
  shield: 'M12 3 3 7v10l9 5 9-5V7L12 3z M8 12l3 3 5-6',
} as const;

export type IconName = keyof typeof paths;

type IconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'name'> & {
  name: IconName;
};

export function Icon({ name, ...props }: IconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox={name === 'settings' ? '0 0 24 28' : '0 0 24 24'}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  );
}
