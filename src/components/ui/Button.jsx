export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}) {
  const sizeClass =
    size === 'sm' ? 'px-3.5 py-2 text-xs gap-1.5' : 'px-4 py-2.5 text-sm gap-2';

  const variantClass =
    variant === 'primary'
      ? 'bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#06B6D4] text-white shadow-[0_4px_14px_rgba(14,165,233,0.28)] hover:brightness-[1.04] active:scale-[0.98]'
      : variant === 'secondary'
        ? 'bg-white text-[#0F172A] border border-[#DCE5F2] hover:bg-[#F8FAFC] hover:border-[#C5D4E8] active:scale-[0.98]'
        : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]';

  return (
    <button
      className={`inline-flex items-center justify-center font-medium rounded-xl whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]/50 disabled:opacity-60 disabled:pointer-events-none cursor-pointer ${sizeClass} ${variantClass} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
