import React from 'react';

export function BrandLogo({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="11"
        className="fill-[#111F2D] stroke-[#55E6B0]/35"
        strokeWidth="1.5"
      />
      {/* Location Pin Silhouette */}
      <path
        d="M20 7.5C14.753 7.5 10.5 11.753 10.5 17C10.5 23.625 20 32.5 20 32.5C20 32.5 29.5 23.625 29.5 17C29.5 11.753 25.247 7.5 20 7.5Z"
        stroke="#54B8FF"
        strokeWidth="1.75"
        strokeLinejoin="round"
        fill="#0D1925"
      />
      {/* Mountain Peaks inside Pin */}
      <path
        d="M13.5 20.5L17.8 14.5L21 18.8L23.2 15.8L26.5 20.5"
        stroke="#55E6B0"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Blind-Turn Summit Beacon */}
      <circle cx="20" cy="11.5" r="1.4" fill="#55E6B0" />
    </svg>
  );
}
