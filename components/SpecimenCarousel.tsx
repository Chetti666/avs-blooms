'use client'

import { useEffect, useRef, useState } from 'react'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from 'react'
import { asset } from '@/lib/asset'
import { specimens } from '@/lib/specimens'

const count = specimens.length

function wrap(value: number) {
  return ((value % count) + count) % count
}

function positionOf(number: number) {
  const half = count / 2
  return wrap(number + half) - half
}

export function SpecimenCarousel() {
  const [ready, setReady] = useState(false)
  const [index, setIndex] = useState(0)
  const [status, setStatus] = useState('')
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const trackRef = useRef<HTMLDivElement>(null)
  const pickerRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const flowerRefs = useRef<(HTMLButtonElement | null)[]>([])
  const paintRef = useRef<(drag?: number) => void>(() => {})
  const indexRef = useRef(0)
  const previousIndexRef = useRef(0)
  const suppressClickRef = useRef(false)

  function select(number: number, announce = true) {
    const next = wrap(number)
    setIndex(next)
    if (announce) setStatus(`${specimens[next].name}, ${next + 1} de ${count}`)
  }

  // Reposiciona las tarjetas cada vez que cambia la variedad activa.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const slides = [...track.querySelectorAll<HTMLElement>('.specimen')]

    const paint = (drag = 0) => {
      for (const [number, slide] of slides.entries()) {
        const slot = positionOf(number - index)
        const distance = slot - drag
        const depth = Math.abs(distance)
        slide.style.setProperty('--x', distance.toFixed(3))
        slide.style.setProperty('--depth', depth.toFixed(3))
        slide.style.setProperty('--opacity', Math.max(0, 1 - depth * 0.39).toFixed(3))
        slide.style.setProperty('--stack', String(12 - Math.round(depth * 3)))
        slide.toggleAttribute('data-distant', Math.abs(slot) > 2)
        slide.toggleAttribute('data-active', number === index)
      }
    }
    paintRef.current = paint

    const previous = previousIndexRef.current
    for (const [number, slide] of slides.entries()) {
      const before = positionOf(number - previous)
      const after = positionOf(number - index)
      slide.classList.toggle('no-slide', Math.abs(before - after) > count / 2)
    }

    paint()
    previousIndexRef.current = index
    indexRef.current = index
  }, [index])

  // El carrusel no funciona sin JS: los controles se habilitan tras hidratar.
  useEffect(() => {
    setReady(true)
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
    const canHover = matchMedia('(hover: hover) and (pointer: fine)')
    let gesture: {
      id: number
      startX: number
      startY: number
      dx: number
      horizontal: boolean
    } | null = null
    let pendingDrag = 0
    let dragFrame = 0

    const resetTilt = () => {
      track.style.removeProperty('--tilt-x')
      track.style.removeProperty('--tilt-y')
    }

    const startDrag = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return
      suppressClickRef.current = false
      gesture = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        dx: 0,
        horizontal: false,
      }
    }

    const movePointer = (event: PointerEvent) => {
      if (gesture?.id !== event.pointerId) {
        if (canHover.matches && !reduceMotion.matches) {
          const box = track.getBoundingClientRect()
          track.style.setProperty(
            '--tilt-x',
            `${((event.clientY - box.top) / box.height - 0.5) * -7}deg`,
          )
          track.style.setProperty(
            '--tilt-y',
            `${((event.clientX - box.left) / box.width - 0.5) * 10}deg`,
          )
        }
        return
      }

      const dx = event.clientX - gesture.startX
      const dy = event.clientY - gesture.startY
      if (!gesture.horizontal) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return
        if (Math.abs(dy) > Math.abs(dx)) {
          gesture = null
          return
        }
        gesture.horizontal = true
        track.setPointerCapture(event.pointerId)
        track.classList.add('is-dragging')
        resetTilt()
      }
      gesture.dx = dx
      if (reduceMotion.matches) return
      pendingDrag = Math.max(
        -1.12,
        Math.min(1.12, -dx / Math.min(track.clientWidth * 0.55, 280)),
      )
      if (!dragFrame) {
        dragFrame = requestAnimationFrame(() => {
          dragFrame = 0
          paintRef.current(pendingDrag)
        })
      }
    }

    const endDrag = (event: PointerEvent) => {
      if (gesture?.id !== event.pointerId) return
      const { horizontal, dx } = gesture
      gesture = null
      if (!horizontal) return
      suppressClickRef.current = true
      if (dragFrame) cancelAnimationFrame(dragFrame)
      dragFrame = 0
      track.classList.remove('is-dragging')
      if (event.type === 'pointerup' && Math.abs(dx) >= 35) {
        select(indexRef.current + (dx < 0 ? 1 : -1))
      } else {
        paintRef.current()
      }
    }

    const handleLeave = () => {
      if (gesture && !gesture.horizontal) gesture = null
      resetTilt()
    }

    track.addEventListener('pointerdown', startDrag)
    track.addEventListener('pointermove', movePointer)
    track.addEventListener('pointerup', endDrag)
    track.addEventListener('pointercancel', endDrag)
    track.addEventListener('lostpointercapture', endDrag)
    track.addEventListener('pointerleave', handleLeave)

    return () => {
      track.removeEventListener('pointerdown', startDrag)
      track.removeEventListener('pointermove', movePointer)
      track.removeEventListener('pointerup', endDrag)
      track.removeEventListener('pointercancel', endDrag)
      track.removeEventListener('lostpointercapture', endDrag)
      track.removeEventListener('pointerleave', handleLeave)
      if (dragFrame) cancelAnimationFrame(dragFrame)
    }
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (openIndex === null) {
      if (dialog.open) dialog.close()
      return
    }
    if (!dialog.open) dialog.showModal()
  }, [openIndex])

  function handleDialogClose() {
    setOpenIndex(null)
    flowerRefs.current[indexRef.current]?.focus({ preventScroll: true })
  }

  function handleDialogPointerDown(event: ReactPointerEvent<HTMLDialogElement>) {
    const dialog = dialogRef.current
    if (!dialog || event.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    ) {
      dialog.close()
    }
  }

  function handleFlowerClick(event: ReactMouseEvent<HTMLButtonElement>, number: number) {
    if (suppressClickRef.current && event.detail !== 0) return
    if (number !== index) select(number)
    setOpenIndex(number)
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (dialogRef.current?.open) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const step = event.key === 'ArrowRight' ? 1 : -1
    const next = wrap(index + step)
    select(index + step)
    const target = event.target as Node
    if (pickerRef.current?.contains(target)) {
      pickerRef.current.querySelectorAll<HTMLButtonElement>('button')[next]?.focus()
    } else if (trackRef.current?.contains(target)) {
      flowerRefs.current[next]?.focus({ preventScroll: true })
    }
  }

  const shown = specimens[openIndex ?? 0]

  return (
    <div
      className={`specimen-carousel${ready ? ' is-ready' : ''}`}
      role="region"
      aria-label="Variedades de exportación"
      aria-roledescription="carrusel"
      onKeyDown={handleKeyDown}
    >
      <div
        className="specimen-picker"
        role="group"
        aria-label="Seleccionar variedad"
        hidden={!ready}
        ref={pickerRef}
      >
        {specimens.map((specimen, number) => (
          <button
            key={specimen.name}
            type="button"
            aria-pressed={number === index}
            onClick={() => select(number)}
          >
            {specimen.name}
          </button>
        ))}
      </div>
      <div className="specimen-stage">
        <div className="specimen-track" id="variedades" ref={trackRef}>
          {specimens.map((specimen, number) => (
            <figure
              className="specimen"
              key={specimen.name}
              aria-hidden={number !== index}
            >
              <button
                className="specimen-art"
                type="button"
                aria-haspopup="dialog"
                aria-label={`Ver ficha de ${specimen.name.toLowerCase()}`}
                disabled={!ready}
                tabIndex={number === index ? 0 : -1}
                ref={(node) => {
                  flowerRefs.current[number] = node
                }}
                onClick={(event) => handleFlowerClick(event, number)}
              >
                <img
                  src={asset(specimen.image)}
                  width={440}
                  height={640}
                  alt={specimen.alt}
                  draggable={false}
                  decoding="async"
                />
              </button>
              <figcaption>
                <h3>{specimen.name}</h3>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="specimen-controls" hidden={!ready}>
          <button
            className="specimen-arrow"
            type="button"
            aria-controls="variedades"
            aria-label="Variedad anterior"
            onClick={() => select(index - 1)}
          >
            ←
          </button>
          <button
            className="specimen-arrow"
            type="button"
            aria-controls="variedades"
            aria-label="Variedad siguiente"
            onClick={() => select(index + 1)}
          >
            →
          </button>
        </div>
      </div>
      <p className="specimen-status" aria-live="polite" aria-atomic="true">
        {status}
      </p>
      <p className="specimen-credit">Toca o haz clic en una flor para ver su ficha</p>
      <dialog
        className="specimen-dialog"
        aria-labelledby="ficha-floral-titulo"
        ref={dialogRef}
        onClose={handleDialogClose}
        onPointerDown={handleDialogPointerDown}
      >
        <article className="specimen-sheet">
          <button
            className="specimen-close"
            type="button"
            aria-label="Cerrar ficha"
            onClick={() => dialogRef.current?.close()}
          >
            ×
          </button>
          <img
            className="specimen-sheet-image"
            width={440}
            height={640}
            alt={shown.alt}
            src={asset(shown.image)}
          />
          <div className="specimen-sheet-text">
            <p className="eyebrow">
              <i /> Flores y follajes de exportación
            </p>
            <h2 id="ficha-floral-titulo">{shown.name}</h2>
            <div className="specimen-sheet-body">
              <p className="specimen-description">{shown.description}</p>
              <dl>
                {shown.facts.map((fact) => (
                  <div key={fact.term}>
                    <dt>{fact.term}</dt>
                    <dd>{fact.detail}</dd>
                  </div>
                ))}
              </dl>
              <a href={shown.source.href}>{shown.source.label}</a>
            </div>
            <p className="specimen-regulation">
              Consulta con el importador las exigencias del mercado y valida con
              el SAG el certificado fitosanitario cuando corresponda.{' '}
              <a href="https://www.sag.gob.cl/ambitos-de-accion/aspectos-basicos-para-exportar-productos-agricolas">
                Guía oficial del SAG
              </a>
            </p>
          </div>
        </article>
      </dialog>
    </div>
  )
}
