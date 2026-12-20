import { useEffect, useRef } from 'react'

const spacing = 24
const radius = 145

export default function MagneticDots() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const motion = matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)')
    let pointer: { x: number; y: number } | null = null
    let frame = 0
    let previous = 0
    let width = 0
    let height = 0
    const dots: { x: number; y: number; dx: number; dy: number; vx: number; vy: number }[] = []

    function draw(now: number) {
      frame = 0
      if (!ctx) return
      const dt = Math.min(1, (now - previous) / 16.67)
      previous = now
      ctx.clearRect(0, 0, width, height)
      let moving = false
      for (const dot of dots) {
        const x = pointer ? pointer.x - dot.x : 0
        const y = pointer ? pointer.y - dot.y : 0
        const pull = pointer ? Math.max(0, 1 - Math.hypot(x, y) / radius) ** 2 : 0
        const ax = x * pull * .95 - dot.dx
        const ay = y * pull * .95 - dot.dy
        dot.vx = (dot.vx + ax * .18 * dt) * .69 ** dt
        dot.vy = (dot.vy + ay * .18 * dt) * .69 ** dt
        dot.dx += dot.vx * dt
        dot.dy += dot.vy * dt
        if (Math.abs(ax) + Math.abs(ay) + Math.abs(dot.vx) + Math.abs(dot.vy) > .05) moving = true

        ctx.globalAlpha = .26 + pull * .65
        ctx.beginPath()
        ctx.arc(dot.x + dot.dx, dot.y + dot.dy, 1.15 + pull, 0, Math.PI * 2)
        ctx.fill()
      }
      if (moving) schedule()
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    function reset() {
      pointer = null
      if (motion.matches) schedule()
    }

    function move(event: PointerEvent) {
      if (!motion.matches || event.pointerType === 'touch') return
      pointer = { x: event.clientX, y: event.clientY }
      schedule()
    }

    const resize = () => {
      cancelAnimationFrame(frame)
      frame = 0
      pointer = null
      dots.length = 0
      canvas.removeAttribute('data-active')
      if (!motion.matches) {
        canvas.width = 0
        return
      }
      width = canvas.clientWidth
      height = canvas.clientHeight
      const scale = Math.min(devicePixelRatio, 2)
      canvas.width = width * scale
      canvas.height = height * scale
      ctx.scale(scale, scale)
      ctx.fillStyle = getComputedStyle(canvas).color
      for (let x = spacing / 2; x < width; x += spacing) {
        for (let y = spacing / 2; y < height; y += spacing) {
          dots.push({ x, y, dx: 0, dy: 0, vx: 0, vy: 0 })
        }
      }
      draw(performance.now())
      canvas.dataset.active = 'true'
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    motion.addEventListener('change', resize)
    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('pointerleave', reset)
    window.addEventListener('blur', reset)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', resize)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', reset)
      window.removeEventListener('blur', reset)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="magnetic-dots" />
}
