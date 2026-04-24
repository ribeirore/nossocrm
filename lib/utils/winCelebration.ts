import confetti from 'canvas-confetti';

/**
 * Fires a short confetti burst to celebrate closing a won deal.
 * Respects prefers-reduced-motion.
 */
export function celebrateWin(dealValue?: number): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Quick double-burst for a satisfying feel
  confetti({
    particleCount: 80,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#10b981', '#34d399', '#6ee7b7', '#fbbf24', '#f59e0b'],
    zIndex: 10000,
  });

  setTimeout(() => {
    confetti({
      particleCount: 40,
      spread: 50,
      origin: { y: 0.5, x: 0.4 },
      colors: ['#10b981', '#34d399', '#f59e0b'],
      zIndex: 10000,
    });
  }, 180);

  // Scale up burst for large deals
  if (dealValue && dealValue >= 10000) {
    setTimeout(() => {
      confetti({
        particleCount: 60,
        spread: 90,
        origin: { y: 0.55, x: 0.6 },
        colors: ['#fbbf24', '#f59e0b', '#10b981', '#6ee7b7'],
        zIndex: 10000,
      });
    }, 350);
  }
}
