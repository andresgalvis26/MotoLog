import { useEffect } from 'react';

/**
 * Bloquea el scroll de la página mientras un overlay (modal, lightbox, drawer)
 * está abierto. Evita que la rueda del mouse mueva el fondo detrás del overlay
 * y que el navegador repinte la página completa en cada frame.
 */
export const useBodyScrollLock = (locked) => {
  useEffect(() => {
    if (!locked) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [locked]);
};
