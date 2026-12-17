// FullstackBrand
'use client'
import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  baseVx: number
  baseVy: number
}

interface ParticleFieldProps {
  className?: string
}

const RGB_EMERALD = '16, 185, 129'

export default function ParticleField({ className = '' }: ParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef({ x: -9999, y: -9999 })
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth)
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight)
    let particles: Particle[] = []
    let isVisible = true
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const REPEL_RADIUS = 150
    const REPEL_STRENGTH = 5
    const CONNECT_DIST = 130

    const initParticles = () => {
      particles = []
      const isMobile = width < 768
      const maxCount = isMobile ? 28 : 68
      const count = Math.min(Math.floor((width * height) / 14640), maxCount)
      for (let i = 0; i < count; i++) {
        const vx = (Math.random() - 0.5) * 0.4
        const vy = (Math.random() - 0.5) * 0.4
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx,
          vy,
          baseVx: vx,
          baseVy: vy,
          size: Math.random() * 2 + 0.6,
        })
      }
    }

    const connect = () => {
      const mx = mouseRef.current.x
      const my = mouseRef.current.y

      for (let a = 0; a < particles.length; a++) {
        for (let b = a + 1; b < particles.length; b++) {
          const dx = particles[a].x - particles[b].x
          const dy = particles[a].y - particles[b].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < CONNECT_DIST) {
            const aDist = Math.hypot(particles[a].x - mx, particles[a].y - my)
            const bDist = Math.hypot(particles[b].x - mx, particles[b].y - my)
            const proximity = Math.min(aDist, bDist)
            const boost = proximity < REPEL_RADIUS ? 2.5 : 1
            const alpha = (1 - dist / CONNECT_DIST) * 0.3 * boost

            const avgY = (particles[a].y + particles[b].y) / 2
            const bottomDist = height - avgY
            const bottomFade = bottomDist < 120 ? Math.max(0, bottomDist / 120) : 1
            const effectiveAlpha = Math.min(alpha, 1) * bottomFade
            if (effectiveAlpha <= 0.01) continue

            ctx.strokeStyle = `rgba(${RGB_EMERALD}, ${effectiveAlpha})`
            ctx.lineWidth = proximity < REPEL_RADIUS ? 1.2 : 0.5
            ctx.beginPath()
            ctx.moveTo(particles[a].x, particles[a].y)
            ctx.lineTo(particles[b].x, particles[b].y)
            ctx.stroke()
          }
        }
      }
    }

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height)
      const mx = mouseRef.current.x
      const my = mouseRef.current.y

      particles.forEach((p) => {
        if (!reducedMotion) {
          const dx = p.x - mx
          const dy = p.y - my
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < REPEL_RADIUS && dist > 0) {
            const force = (REPEL_RADIUS - dist) / REPEL_RADIUS
            p.vx += (dx / dist) * force * REPEL_STRENGTH * 0.06
            p.vy += (dy / dist) * force * REPEL_STRENGTH * 0.06
          }

          p.vx += (p.baseVx - p.vx) * 0.04
          p.vy += (p.baseVy - p.vy) * 0.04

          const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy)
          if (speed > 4) {
            p.vx = (p.vx / speed) * 4
            p.vy = (p.vy / speed) * 4
          }

          p.x += p.vx
          p.y += p.vy

          if (p.x < 0 || p.x > width) p.vx *= -1
          if (p.y < 0 || p.y > height) p.vy *= -1
        }

        const dist = Math.hypot(p.x - mx, p.y - my)
        const nearMouse = !reducedMotion && dist < REPEL_RADIUS
        const particleAlpha = nearMouse ? 1 : 0.7
        const glowRadius = nearMouse ? p.size * 2.5 : p.size

        const bottomDist = height - p.y
        const bottomFade = bottomDist < 120 ? Math.max(0, bottomDist / 120) : 1
        const effectiveParticleAlpha = particleAlpha * bottomFade
        if (effectiveParticleAlpha <= 0.01) return

        if (nearMouse) {
          const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius * 4)
          grd.addColorStop(0, `rgba(${RGB_EMERALD}, ${0.6 * bottomFade})`)
          grd.addColorStop(1, `rgba(${RGB_EMERALD}, 0)`)
          ctx.fillStyle = grd
          ctx.beginPath()
          ctx.arc(p.x, p.y, glowRadius * 4, 0, Math.PI * 2)
          ctx.fill()
        }

        ctx.fillStyle = `rgba(${RGB_EMERALD}, ${effectiveParticleAlpha})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
      })

      connect()
    }

    const tick = () => {
      if (!isVisible || document.hidden || reducedMotion) {
        rafRef.current = 0
        return
      }
      drawFrame()
      rafRef.current = requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (reducedMotion) {
        drawFrame()
        return
      }
      if (!rafRef.current && isVisible && !document.hidden) {
        rafRef.current = requestAnimationFrame(tick)
      }
    }

    const stopLoop = () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = 0
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!isVisible) return
      const rect = canvas.getBoundingClientRect()
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      }
    }

    const handleMouseLeave = () => {
      mouseRef.current = { x: -9999, y: -9999 }
    }

    const handleResize = () => {
      const nextWidth = canvas.parentElement?.clientWidth || window.innerWidth
      const nextHeight = canvas.parentElement?.clientHeight || window.innerHeight
      if (nextWidth === width && Math.abs(nextHeight - height) <= 80) return
      width = canvas.width = nextWidth
      height = canvas.height = nextHeight
      initParticles()
      if (reducedMotion) drawFrame()
    }

    const handleVisibility = () => {
      if (document.hidden) stopLoop()
      else startLoop()
    }

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = Boolean(entry?.isIntersecting)
              if (isVisible) startLoop()
              else stopLoop()
            },
            { threshold: 0.01 },
          )
        : null

    observer?.observe(canvas)
    initParticles()
    startLoop()

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('mouseleave', handleMouseLeave)
    window.addEventListener('resize', handleResize, { passive: true })
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      stopLoop()
      observer?.disconnect()
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseleave', handleMouseLeave)
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none z-0 opacity-60 dark:opacity-75 ${className}`}
    />
  )
}
