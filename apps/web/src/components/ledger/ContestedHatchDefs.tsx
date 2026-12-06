import React from 'react';

/**
 * Global SVG `<defs>` providing the canonical `#contested-hatch` diagonal stripe
 * pattern for Recharts/D3 SVG elements displaying contested data series.
 */
export function ContestedHatchDefs() {
  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
    >
      <defs>
        <pattern
          id="contested-hatch"
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="8" height="8" fill="var(--contested-tint)" />
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="8"
            stroke="var(--contested)"
            strokeWidth="2"
            strokeOpacity="0.45"
          />
        </pattern>
      </defs>
    </svg>
  );
}
