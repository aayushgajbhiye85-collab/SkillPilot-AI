import { useState } from 'react';

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_MAP = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

export function Avatar({ src, name, size = 'md' }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  if (!src || failed) {
    return (
      <div
        className={`${SIZE_MAP[size]} rounded-full bg-indigo-950/10 dark:bg-indigo-500/20 text-indigo-900 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center font-semibold shrink-0 select-none`}
        aria-label={name}
      >
        {initials || 'SP'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${SIZE_MAP[size]} rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0`}
    />
  );
}
