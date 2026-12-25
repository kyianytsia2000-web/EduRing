import React from 'react';

// Логотип EduRing (той самий, що в меню)
export function Logo({ size = 58 }) {
  // Унікальний id, бо логотип може бути на екрані двічі (меню й «Про додаток»)
  const cid = "lc" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width={size} height={size}>
      <defs><clipPath id={cid}><rect x="0" y="0" width="100" height="100" rx="26" /></clipPath></defs>
      <rect x="0" y="0" width="100" height="100" rx="26" fill="#0f172a" />
      <circle cx="50" cy="50" r="44" fill="none" stroke="#f59e0b" strokeWidth="2.8" clipPath={`url(#${cid})`} />
      <circle cx="50" cy="50" r="32" fill="none" stroke="#f59e0b" strokeWidth="1.5" opacity="0.35" clipPath={`url(#${cid})`} />
      <rect x="34" y="28" width="32" height="5.5" rx="2.8" fill="#f59e0b" />
      <rect x="34" y="46" width="23" height="5.5" rx="2.8" fill="#f59e0b" />
      <rect x="34" y="64" width="32" height="5.5" rx="2.8" fill="#f59e0b" />
      <rect x="28" y="28" width="5.5" height="41" rx="2.8" fill="#f59e0b" />
      <circle cx="78" cy="22" r="12" fill="#1a56a0" clipPath={`url(#${cid})`} />
      <circle cx="78" cy="22" r="6" fill="#f7d400" clipPath={`url(#${cid})`} />
    </svg>
  );
}
