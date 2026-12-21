import { useState, useEffect, useCallback } from 'react';

/**
 * Keeps modal backdrops sized strictly to the visible visualViewport
 * so mobile soft keyboards never cover focused form inputs or trap scroll.
 */
export function useModalViewport(isOpen = true) {
  const [backdropStyle, setBackdropStyle] = useState(undefined);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return undefined;
    const vv = window.visualViewport;
    if (!vv) return undefined;

    const update = () => {
      setBackdropStyle({
        top: `${vv.offsetTop}px`,
        height: `${vv.height}px`,
      });
    };

    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, [isOpen]);

  const handleFocusCapture = useCallback((e) => {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      setTimeout(() => {
        try {
          e.target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch {
          // Ignore unsupported smooth scroll options
        }
      }, 280);
    }
  }, []);

  return { backdropStyle, handleFocusCapture };
}
