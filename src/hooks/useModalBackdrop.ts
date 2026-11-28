import { useReducedMotion } from 'motion/react';

// A constant blur layer is composited with the modal's opacity, never repainted
// at a changing full-screen blur radius.
export function useModalBackdrop(_isOpen: boolean, blur = 24) {
  const reduced = useReducedMotion();
  return { reduced, style: { backdropFilter: 'blur(' + blur + 'px)', WebkitBackdropFilter: 'blur(' + blur + 'px)' } };
}
