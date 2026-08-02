import { useCallback, useState } from 'react';
import { usePrefersFinePointer } from './useMediaQuery';

/**
 * Hover on fine pointer; tap-to-toggle (or press) on touch —
 * so landing-card hover effects also work on mobile.
 */
export function useInteractiveHover({ toggleOnTouch = true } = {}) {
  const finePointer = usePrefersFinePointer();
  const [active, setActive] = useState(false);

  const onMouseEnter = useCallback(() => {
    if (finePointer) setActive(true);
  }, [finePointer]);

  const onMouseLeave = useCallback(() => {
    if (finePointer) setActive(false);
  }, [finePointer]);

  const onClick = useCallback(
    (event) => {
      if (finePointer || !toggleOnTouch) return;
      // Don't steal clicks from nested links/buttons — they still receive the event;
      // toggle happens on the card shell.
      if (event.target.closest('a, button') && event.currentTarget !== event.target) {
        const tag = event.target.closest('a, button');
        if (tag && tag !== event.currentTarget) return;
      }
      setActive((v) => !v);
    },
    [finePointer, toggleOnTouch]
  );

  const onPointerDown = useCallback(
    (event) => {
      if (finePointer || toggleOnTouch) return;
      if (event.pointerType === 'touch' || event.pointerType === 'pen') {
        setActive(true);
      }
    },
    [finePointer, toggleOnTouch]
  );

  const onPointerUp = useCallback(() => {
    if (finePointer || toggleOnTouch) return;
    setActive(false);
  }, [finePointer, toggleOnTouch]);

  const onPointerCancel = useCallback(() => {
    if (!finePointer) setActive(false);
  }, [finePointer]);

  return {
    active,
    finePointer,
    hoverProps: {
      onMouseEnter,
      onMouseLeave,
      onClick,
      onPointerDown,
      onPointerUp,
      onPointerCancel,
      'data-active': active ? 'true' : undefined,
    },
  };
}
