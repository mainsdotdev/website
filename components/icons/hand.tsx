import type { SVGProps } from "react";

export default function Hand(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v5M17 11V9a1.5 1.5 0 0 1 3 0v6a6 6 0 0 1-6 6h-2.3a6 6 0 0 1-4.5-2L4.3 15.7a1.7 1.7 0 0 1 2.5-2.3L8 14.5" />
    </svg>
  );
}
