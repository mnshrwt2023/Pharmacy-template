import { useEffect, useRef } from 'react';

export function CursorMorph() {
  const cursorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (
      !cursor ||
      !window.matchMedia(
        '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
      ).matches
    ) {
      return;
    }

    let pointerX = 0;
    let pointerY = 0;
    let animationFrame = 0;

    const hideCursor = () => {
      cursor.classList.remove('is-visible', 'is-morphed');
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;

      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>('[data-cursor-morph]')
          : null;

      if (!target) {
        hideCursor();
        return;
      }

      pointerX = event.clientX;
      pointerY = event.clientY;
      cursor.dataset.label = target.dataset.cursorMorph || 'VIEW';
      cursor.classList.add('is-visible', 'is-morphed');

      if (animationFrame) return;
      animationFrame = window.requestAnimationFrame(() => {
        cursor.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
        animationFrame = 0;
      });
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) hideCursor();
    };

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerout', handlePointerOut);
    window.addEventListener('blur', hideCursor);

    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerout', handlePointerOut);
      window.removeEventListener('blur', hideCursor);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return <span ref={cursorRef} className="custom-cursor" aria-hidden="true" />;
}
