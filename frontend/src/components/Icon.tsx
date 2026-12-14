import type { ReactNode, SVGProps } from 'react';

type IconName = 'brand' | 'plus' | 'library' | 'shield' | 'upload' | 'search' | 'compare' | 'summary' | 'arrowUp';

const paths: Record<IconName, ReactNode> = {
  brand: <><path d="M7 3.75h7.5L19 8.3v11.95H7z" /><path d="M14.5 3.75V8.5H19M10 12h6M10 15.5h6" /><path d="M4.5 7v13.25H7" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  library: <><path d="M4.5 5.5h6.25a2.5 2.5 0 0 1 2.5 2.5v11H7a2.5 2.5 0 0 0-2.5 1.5z" /><path d="M19.5 5.5h-4.25a2 2 0 0 0-2 2v11H17a2.5 2.5 0 0 1 2.5 1.5z" /></>,
  shield: <><path d="M12 3.5 19 6v5.25c0 4.1-2.65 7.5-7 9.25-4.35-1.75-7-5.15-7-9.25V6z" /><path d="M9.5 11.75 11.25 13.5l3.5-3.75" /></>,
  upload: <><path d="M12 15V4.5M8 8.5l4-4 4 4" /><path d="M5 14.5v4A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-4" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.5 15.5 4 4" /></>,
  compare: <><path d="M4.5 7h14M4.5 17h14M7.5 4l-3 3 3 3M16.5 14l3 3-3 3" /></>,
  summary: <><path d="M6 4.5h8l4 4v11H6z" /><path d="M14 4.5v4h4M9 12h6M9 15.5h6" /></>,
  arrowUp: <><path d="M12 19V5M6 11l6-6 6 6" /></>,
};

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
