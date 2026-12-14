import { useEffect, useRef } from 'react';
import type { MouseEvent, PointerEvent } from 'react';

const LONG_PRESS_MS = 450;

/** Toque corto y pulsación larga (o clic derecho) sobre el mismo botón. Al
 *  hacer scroll el navegador cancela el puntero y no dispara nada. */
export function useLongPress(onTap: () => void, onLongPress: () => void) {
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const fired = useRef(false);
  const cancel = () => clearTimeout(timer.current);
  useEffect(() => cancel, []);

  const fire = () => {
    cancel();
    if (fired.current) return;
    fired.current = true;
    onLongPress();
  };

  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0) return;
      fired.current = false;
      cancel();
      timer.current = setTimeout(fire, LONG_PRESS_MS);
    },
    onPointerUp: cancel,
    onPointerLeave: cancel,
    onPointerCancel: cancel,
    onKeyDown: () => {
      fired.current = false;
    },
    onClick: () => {
      if (fired.current) fired.current = false;
      else onTap();
    },
    onContextMenu: (e: MouseEvent) => {
      e.preventDefault();
      fire();
    },
  };
}
