import React from 'react';

// Authentic Code 39 encoding table (n=narrow, w=wide; alternating bar, space, bar...)
const CODE39_MAP = {
  '0': 'nnnwwnwnn',
  '1': 'wnnwnnnnw',
  '2': 'nnwwnnnnw',
  '3': 'wnwwnnnnn',
  '4': 'nnnwwnnnw',
  '5': 'wnnwwnnnn',
  '6': 'nnwwwnnnn',
  '7': 'nnnwnnwnw',
  '8': 'wnnwnnwnn',
  '9': 'nnwwnnwnn',
  A: 'wnnnnwnnw',
  B: 'nnwnnwnnw',
  C: 'wnwnnwnnn',
  D: 'nnnnwwnnw',
  E: 'wnnnwwnnn',
  F: 'nnwnwwnnn',
  G: 'nnnnnwwnw',
  H: 'wnnnnwwnn',
  I: 'nnwnnwwnn',
  J: 'nnnnwwwnn',
  K: 'wnnnnnnww',
  L: 'nnwnnnnww',
  M: 'wnwnnnnwn',
  N: 'nnnnwnnww',
  O: 'wnnnwnnwn',
  P: 'nnwnwnnwn',
  Q: 'nnnnnnwww',
  R: 'wnnnnnwwn',
  S: 'nnwnnnwwn',
  T: 'nnnnwnwwn',
  U: 'wwnnnnnnw',
  V: 'nwwnnnnnw',
  W: 'wwwnnnnnn',
  X: 'nwnnwnnnw',
  Y: 'wwnnwnnnn',
  Z: 'nwwnwnnnn',
  '-': 'nwnnnnwnw',
  '.': 'wwnnnnwnn',
  ' ': 'nwwnnnwnn',
  '*': 'nwnnwnwnn',
  '$': 'nwnwnwnnn',
  '/': 'nwnwnnnwn',
  '+': 'nwnnnwnwn',
  '%': 'nnnwnwnwn',
};

export default function BarcodeSvg({
  value = 'LIB-2026-8841',
  height = 36,
  barColor = '#0f172a',
  showText = true,
  className = '',
}) {
  const sanitized = `*${String(value || '000000')
    .toUpperCase()
    .replace(/[^0-9A-Z\-. $/+%]/g, '-')}*`;

  const narrow = 1.6;
  const wide = 3.8;
  const gap = 1.8;

  let cursorX = 4;
  const bars = [];

  for (let i = 0; i < sanitized.length; i += 1) {
    const ch = sanitized[i];
    const pattern = CODE39_MAP[ch] || CODE39_MAP['-'];

    for (let j = 0; j < pattern.length; j += 1) {
      const width = pattern[j] === 'w' ? wide : narrow;
      const isBar = j % 2 === 0;
      if (isBar) {
        bars.push({ x: cursorX, w: width });
      }
      cursorX += width;
    }
    cursorX += gap;
  }

  const totalWidth = cursorX + 2;
  const svgHeight = showText ? height + 14 : height;

  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <svg
        viewBox={`0 0 ${totalWidth} ${svgHeight}`}
        width="100%"
        height={svgHeight}
        preserveAspectRatio="xMidYMid meet"
        className="block max-w-full"
        aria-label={`Barcode ${value}`}
      >
        <rect x="0" y="0" width={totalWidth} height={svgHeight} fill="#ffffff" />
        {bars.map((bar, idx) => (
          <rect
            key={idx}
            x={bar.x}
            y={2}
            width={bar.w}
            height={height - 2}
            fill={barColor}
          />
        ))}
        {showText && (
          <text
            x={totalWidth / 2}
            y={height + 11}
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize="10"
            fontWeight="700"
            letterSpacing="1.5"
            fill={barColor}
          >
            {String(value || '').toUpperCase()}
          </text>
        )}
      </svg>
    </div>
  );
}
