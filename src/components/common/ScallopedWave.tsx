import React from 'react';

interface ScallopedWaveProps {
  position: 'top' | 'bottom';
  fillColor?: string;
}

/**
 * 16 continuous rounded arches across 1440px (height 40px).
 * Solid strip spans y=0..12 so bottom waves seamlessly extend down from #0944ba sections,
 * and top waves (rotated 180deg) sit flush above #0944ba sections with zero triangular gaps.
 */
export const ScallopedWave: React.FC<ScallopedWaveProps> = ({
  position,
  fillColor = '#0944ba',
}) => {
  const arches = 16;
  const width = 1440;
  const step = width / arches; // 90px
  let d = `M 0 0 L ${width} 0 L ${width} 12 `;
  for (let i = arches - 1; i >= 0; i--) {
    const midX = i * step + step / 2;
    const nextX = i * step;
    d += `Q ${midX} 46 ${nextX} 12 `;
  }
  d += 'Z';

  return (
    <div
      className={position === 'top' ? 'wave-divider-top' : 'wave-divider-bottom'}
      aria-hidden="true"
    >
      <svg
        className="wave-divider-svg"
        viewBox="0 0 1440 40"
        preserveAspectRatio="none"
      >
        <path d={d} fill={fillColor} />
      </svg>
    </div>
  );
};
