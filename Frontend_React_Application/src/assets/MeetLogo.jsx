import React from "react";

/**
 * MeetLogo - SVG-based logo component for the Meet application.
 * 
 * Uses CSS custom properties for theming:
 *   --logo-left:  Color of the left ring   (default: #4F6BF6 - vibrant blue)
 *   --logo-right: Color of the right ring   (default: #E9327C - vibrant pink)
 *   --logo-blend: Overlap blend color       (default: #8B5CF6 - purple)
 * 
 * These can be overridden per-theme (Modern, Professional, Traditional).
 */
export default function MeetLogo({ size = 40, className = "" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 80"
      width={size}
      height={size * (80 / 120)}
      className={`meet-logo ${className}`}
      aria-label="Meet logo"
      role="img"
    >
      <defs>
        {/* Mask to cut the overlap area from the left ring */}
        <mask id="meet-mask-left">
          <rect width="120" height="80" fill="white" />
          <circle cx="72" cy="36" r="22" fill="black" />
        </mask>
        {/* Mask to cut the overlap area from the right ring */}
        <mask id="meet-mask-right">
          <rect width="120" height="80" fill="white" />
          <circle cx="48" cy="36" r="22" fill="black" />
        </mask>
        {/* Mask for the overlap intersection */}
        <clipPath id="meet-clip-overlap">
          <circle cx="48" cy="36" r="22" />
        </clipPath>
      </defs>

      {/* Left ring (masked to remove overlap) */}
      <circle
        cx="48"
        cy="36"
        r="22"
        fill="none"
        stroke="var(--logo-left, #4F6BF6)"
        strokeWidth="8"
        mask="url(#meet-mask-left)"
      />

      {/* Right ring (masked to remove overlap) */}
      <circle
        cx="72"
        cy="36"
        r="22"
        fill="none"
        stroke="var(--logo-right, #E9327C)"
        strokeWidth="8"
        mask="url(#meet-mask-right)"
      />

      {/* Overlap section - blend color */}
      <g clipPath="url(#meet-clip-overlap)">
        <circle
          cx="72"
          cy="36"
          r="22"
          fill="none"
          stroke="var(--logo-blend, #8B5CF6)"
          strokeWidth="8"
        />
      </g>
    </svg>
  );
}
