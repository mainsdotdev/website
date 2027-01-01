import type { SVGProps } from "react";

/** Pi's mark in its own colors, from the app's `Pi` icon. */
export default function Pi(props: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="-40 -40 640 640" fill="none" {...props}>
      <path fill="#f1be58" d="M560 560H420V280H560V560Z" />
      <path fill="#f08f88" d="M420 0V280H280V140H0V0H420Z" />
      <path fill="#4d9abf" d="M140 560H0V140H140V280H280V420H140V560Z" />
    </svg>
  );
}
