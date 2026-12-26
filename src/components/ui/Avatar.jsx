import { useState } from 'react';

const SIZE_CLASSES = {
  sm: 'w-8 h-8 text-[11px]',
  md: 'w-10 h-10 text-xs',
  lg: 'w-11 h-11 text-sm',
};

export function Avatar({
  src,
  name,
  initials,
  color = '#0EA5E9',
  size = 'md',
  className = '',
}) {
  const [imageFailed, setImageFailed] = useState(false);

  if (src && !imageFailed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImageFailed(true)}
        className={`${SIZE_CLASSES[size]} rounded-full object-cover ring-2 ring-white shrink-0 ${className}`}
      />
    );
  }

  return (
    <span
      title={name}
      style={{ backgroundColor: color }}
      className={`${SIZE_CLASSES[size]} rounded-full inline-flex items-center justify-center font-semibold text-white shrink-0 select-none ${className}`}
    >
      {initials.slice(0, 2).toUpperCase()}
    </span>
  );
}
