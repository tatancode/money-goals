import confetti from 'canvas-confetti'

const MINT = '#3bbd9a'
const GOLD = '#f5c451'
const COLORS = ['#3bbd9a', '#f5c451', '#f2795b', '#5aa9e6', '#9bd66b']

export function popConfetti() {
  confetti({
    particleCount: 60,
    spread: 70,
    origin: { y: 0.7 },
    colors: COLORS,
    scalar: 0.9,
    disableForReducedMotion: true,
  })
}

export function coinBurst(x: number, y: number) {
  confetti({
    particleCount: 30,
    spread: 55,
    startVelocity: 28,
    origin: { x, y },
    colors: [MINT, GOLD],
    scalar: 0.8,
    disableForReducedMotion: true,
  })
}

export function bigCelebration() {
  const end = Date.now() + 1200
  const frame = () => {
    confetti({
      particleCount: 6,
      angle: 60,
      spread: 65,
      origin: { x: 0 },
      colors: COLORS,
      disableForReducedMotion: true,
    })
    confetti({
      particleCount: 6,
      angle: 120,
      spread: 65,
      origin: { x: 1 },
      colors: COLORS,
      disableForReducedMotion: true,
    })
    if (Date.now() < end) requestAnimationFrame(frame)
  }
  confetti({
    particleCount: 160,
    spread: 100,
    origin: { y: 0.6 },
    colors: COLORS,
    startVelocity: 45,
    disableForReducedMotion: true,
  })
  frame()
}
