import React from 'react';

interface EditableIconProps {
  src: string;
  alt?: string;
  size?: number | string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Renders any CMS-managed icon or sticker image (SVG, PNG, WebP) cleanly without distortion.
 */
export const EditableIcon: React.FC<EditableIconProps> = ({
  src,
  alt = '',
  size = 24,
  className,
  style,
}) => {
  return (
    <img
      src={src}
      alt={alt}
      aria-hidden={alt === '' ? true : undefined}
      className={className}
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        flexShrink: 0,
        ...style,
      }}
    />
  );
};
