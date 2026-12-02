import { FONT_SCALES } from '../data/initialData';

interface FontScaleControlProps {
  scaleIdx: number;
  onChangeScale: (delta: number) => void;
  variant?: 'default' | 'login';
}

export function FontScaleControl({ scaleIdx, onChangeScale, variant = 'default' }: FontScaleControlProps) {
  const currentLabel = FONT_SCALES[scaleIdx]?.label ?? 'ปกติ';
  const containerClass =
    variant === 'login'
      ? 'inline-flex items-center gap-1 bg-light-surface-container-lowest border border-light-outline-variant rounded-full p-1 shrink-0'
      : 'inline-flex items-center gap-0.5 bg-light-surface-container-low border border-light-outline-variant rounded-full p-0.5 shrink-0';
  const btnSizeClass = variant === 'login' ? 'w-9 h-9' : 'w-8 h-8';

  return (
    <div className={containerClass} role="group" aria-label="ปรับขนาดตัวอักษร">
      <button
        type="button"
        onClick={() => onChangeScale(-1)}
        disabled={scaleIdx <= 0}
        aria-label="ลดขนาดตัวอักษร"
        className={`${btnSizeClass} rounded-full flex items-center justify-center text-light-primary hover:bg-light-primary-tint disabled:opacity-40 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-light-primary cursor-pointer disabled:cursor-not-allowed`}
      >
        <span className="text-token-label-sm">ก-</span>
      </button>
      <span className="px-1.5 text-token-label-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
        {currentLabel}
      </span>
      <button
        type="button"
        onClick={() => onChangeScale(1)}
        disabled={scaleIdx >= FONT_SCALES.length - 1}
        aria-label="เพิ่มขนาดตัวอักษร"
        className={`${btnSizeClass} rounded-full flex items-center justify-center text-light-primary hover:bg-light-primary-tint disabled:opacity-40 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-light-primary cursor-pointer disabled:cursor-not-allowed`}
      >
        <span className="text-token-label-lg">ก+</span>
      </button>
    </div>
  );
}
