import { useEffect, useRef } from 'react'
import Lenis from 'lenis'

export let lenis: Lenis | null = null

/** Scroll suave (inercia) en toda la página. */
export function useSmoothScroll() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const l = (lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 }))
    let id = requestAnimationFrame(function raf(t) { l.raf(t); id = requestAnimationFrame(raf) })
    return () => { cancelAnimationFrame(id); l.destroy(); lenis = null }
  }, [])
}

export function irA(selector: string) {
  const el = document.querySelector(selector) as HTMLElement | null
  if (!el) return
  lenis ? lenis.scrollTo(el, { offset: -10, duration: 1.6 }) : el.scrollIntoView({ behavior: 'smooth' })
}

/** Progreso (0..1) de una sección alta con contenido "sticky". Llama a `fn` en cada cuadro de scroll, sin re-render de React. */
export function useProgress<T extends HTMLElement>(fn: (p: number, el: T) => void) {
  const ref = useRef<T>(null)
  const cb = useRef(fn); cb.current = fn
  useEffect(() => {
    const el = ref.current; if (!el) return
    let raf = 0
    const medir = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const total = r.height - innerHeight
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0
      cb.current(p, el)
    }
    const pedir = () => { if (!raf) raf = requestAnimationFrame(medir) }
    medir()
    addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir)
    return () => { removeEventListener('scroll', pedir); removeEventListener('resize', pedir); cancelAnimationFrame(raf) }
  }, [])
  return ref
}

/** Marca con la clase "in" los elementos .rv cuando entran en pantalla. */
export function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.15, rootMargin: '0px 0px -6% 0px' })
    const ver = () => document.querySelectorAll('.rv:not(.in)').forEach((el) => io.observe(el))
    ver()
    const mo = new MutationObserver(ver); mo.observe(document.body, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [])
}
