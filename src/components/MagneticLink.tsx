import type { AnchorHTMLAttributes, PointerEvent } from 'react';

interface MagneticLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  cursorLabel?: string;
}

export function MagneticLink({
  children,
  className = '',
  cursorLabel = 'GO',
  onPointerLeave,
  onPointerMove,
  ...props
}: MagneticLinkProps) {
  const handlePointerMove = (event: PointerEvent<HTMLAnchorElement>) => {
    onPointerMove?.(event);
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const offsetX = Math.max(-3, Math.min(3, ((event.clientX - bounds.left) / bounds.width - 0.5) * 6));
    const offsetY = Math.max(-2, Math.min(2, ((event.clientY - bounds.top) / bounds.height - 0.5) * 4));
    event.currentTarget.style.setProperty('--magnetic-x', `${offsetX}px`);
    event.currentTarget.style.setProperty('--magnetic-y', `${offsetY}px`);
  };

  const handlePointerLeave = (event: PointerEvent<HTMLAnchorElement>) => {
    event.currentTarget.style.setProperty('--magnetic-x', '0px');
    event.currentTarget.style.setProperty('--magnetic-y', '0px');
    onPointerLeave?.(event);
  };

  return (
    <a
      {...props}
      className={`magnetic-button ${className}`.trim()}
      data-cursor-morph={cursorLabel}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </a>
  );
}
