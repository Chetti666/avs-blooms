'use client'

import { useEffect, useRef } from 'react'
import { asset } from '@/lib/asset'

type Box = { top: number; bottom: number; height: number }

type Layer = {
  element: HTMLElement
  amount: number
  scene: number
  photo: HTMLElement | null
  photoTravel: number
  offset: number
  center: number
  halfHeight: number
}

type Sheet = { image: HTMLImageElement; ready: boolean }

type Geometry = {
  journey: Box
  scenes: Box[]
  themes: { bottom: number; theme: string }[]
  route: Box | null
  height: number
  viewport: number
  themeProbe: number
}

export function Journey() {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    return initJourney(root)
  }, [])

  return (
    <div className="journey" data-theme="dark" ref={rootRef}>
      <button className="motion-opt-in" type="button" hidden>
        Activar movimiento
      </button>
      <div className="journey-film" aria-hidden="true">
        <div className="hero-media">
          <canvas id="film-frames" width={640} height={360} aria-hidden="true" />
        </div>
        <div className="shade shade-intro" />
        <div className="shade shade-detail" />
      </div>

      <div className="journey-scenes">
        <section
          className="scene scene-intro"
          id="inicio"
          aria-labelledby="hero-title"
        >
          <div className="scene-stage">
            <div className="shell scene-content hero-copy">
              <p className="eyebrow" data-parallax="28">
                <i /> Flores de exportación · Chile
              </p>
              <h1 id="hero-title" data-parallax="58">
                De Chile
                <br />
                <em>al mundo.</em>
              </h1>
              <div data-parallax="86">
                <p className="hero-description">
                  Flores y follajes que nacen entre montañas.
                </p>
                <a className="button button-hero" href="#coleccion">
                  Explorar colección <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
            <a className="scroll-cue" href="#recorrido">
              <span className="scroll-track" aria-hidden="true" /> Recorre el
              campo <span className="arrow-down" aria-hidden="true">↓</span>
            </a>
          </div>
        </section>

        <section
          className="scene scene-detail"
          id="recorrido"
          aria-labelledby="field-title"
        >
          <div className="scene-stage">
            <div className="shell scene-content detail-copy">
              <div className="detail-inner">
                <p className="eyebrow" data-parallax="24">
                  <i /> En el campo
                </p>
                <h2 id="field-title" data-parallax="59">
                  Entre montañas,
                  <br />
                  <em>todo florece.</em>
                </h2>
                <p className="hero-description" data-parallax="85">
                  De las hileras del cultivo a los pétalos de una peonía.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function initJourney(root: HTMLElement) {
  const backdrop = root.querySelector<HTMLElement>('.journey-film')
  const canvas = root.querySelector<HTMLCanvasElement>('#film-frames')
  const context = canvas?.getContext('2d', { alpha: false }) ?? null
  const motionButton = root.querySelector<HTMLButtonElement>('.motion-opt-in')
  const compact = matchMedia('(max-width: 760px), (max-width: 1200px) and (pointer: coarse)')
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const route = document.querySelector<HTMLElement>('[data-route]')
  const header = document.querySelector<HTMLElement>('.site-header')
  const scenes = [...root.querySelectorAll<HTMLElement>('.scene')]
  const themes = [...document.querySelectorAll<HTMLElement>('[data-theme]')]
  const layers: Layer[] = [...document.querySelectorAll<HTMLElement>('[data-parallax]')].map(
    (element) => {
      const sceneElement = element.closest<HTMLElement>('.scene')
      return {
        element,
        amount: Number(element.dataset.parallax),
        scene: sceneElement ? scenes.indexOf(sceneElement) : -1,
        photo: element.querySelector<HTMLElement>('[data-photo]'),
        photoTravel: element.closest('[data-panorama]') ? 105 : 68,
        offset: 0,
        center: 0,
        halfHeight: 0,
      }
    },
  )

  const framesPerSheet = 18
  const frameCount = 172
  const lastSheet = Math.floor((frameCount - 1) / framesPerSheet)
  const sheets = new Map<number, Sheet>()
  const appliedStyles = new WeakMap<HTMLElement, Map<string, string>>()
  let profile: 'amplio' | 'vertical' | undefined
  let paintedFrame = -1
  let animationFrame = 0
  let geometryDirty = true
  let geometry: Geometry | null = null
  let motionEnabled = false
  let motionOverride = false

  function clamp(value: number, min = 0, max = 1) {
    return Math.min(max, Math.max(min, value))
  }

  function smoothstep(value: number) {
    const t = clamp(value)
    return t * t * (3 - 2 * t)
  }

  function style(element: HTMLElement | null, name: string, value: string) {
    if (!element) return
    let applied = appliedStyles.get(element)
    if (!applied) {
      applied = new Map()
      appliedStyles.set(element, applied)
    }
    if (applied.get(name) === value) return
    element.style.setProperty(name, value)
    applied.set(name, value)
  }

  function loadSheet(index: number, priority: 'high' | 'low') {
    if (!profile || index < 0 || index > lastSheet) return
    const existing = sheets.get(index)
    if (existing) return existing
    const image = new Image()
    const sheet: Sheet = { image, ready: false }
    sheets.set(index, sheet)
    image.decoding = 'async'
    image.setAttribute('fetchpriority', priority)
    image.src = asset(`pelicula-${profile}-${index}.webp`)

    image
      .decode()
      .then(() => {
        if (sheets.get(index) !== sheet) return
        sheet.ready = true
        scheduleRender()
      })
      .catch(() => {
        // Keep the last frame (or the static poster) if a sheet cannot be decoded.
      })
    return sheet
  }

  function drawFrame(progress: number) {
    if (!canvas || !context) return
    const wanted = Math.round(progress * (frameCount - 1))
    const index = Math.floor(wanted / framesPerSheet)
    // Warm the sheets on either side without holding the entire sequence decoded.
    loadSheet(index, 'high')
    loadSheet(index + 1, 'low')
    loadSheet(index - 1, 'low')

    let closest = paintedFrame
    let distance = Infinity
    for (const [number, sheet] of sheets) {
      if (Math.abs(number - index) > 2) {
        sheets.delete(number)
        continue
      }
      if (!sheet.ready) continue
      const candidate = clamp(
        wanted,
        number * framesPerSheet,
        Math.min(frameCount - 1, (number + 1) * framesPerSheet - 1),
      )
      if (Math.abs(wanted - candidate) < distance) {
        closest = candidate
        distance = Math.abs(wanted - candidate)
      }
    }
    if (closest === paintedFrame) return
    const sheet = sheets.get(Math.floor(closest / framesPerSheet))
    if (!sheet) return
    const local = closest % framesPerSheet
    const { width, height } = canvas
    context.drawImage(
      sheet.image,
      (local % 3) * width,
      Math.floor(local / 3) * height,
      width,
      height,
      0,
      0,
      width,
      height,
    )
    if (paintedFrame < 0) canvas.classList.add('is-ready')
    paintedFrame = closest
  }

  function bounds(element: Element, scroll: number): Box {
    const rect = element.getBoundingClientRect()
    return { top: rect.top + scroll, bottom: rect.bottom + scroll, height: rect.height }
  }

  function measure(scroll: number) {
    geometryDirty = false
    geometry = {
      journey: bounds(root, scroll),
      scenes: scenes.map((scene) => bounds(scene, scroll)),
      themes: themes.map((section) => ({
        bottom: bounds(section, scroll).bottom,
        theme: section.dataset.theme ?? '',
      })),
      route: route ? bounds(route, scroll) : null,
      height: window.innerHeight,
      viewport: backdrop?.clientHeight ?? 0,
      themeProbe: (header?.offsetHeight ?? 0) + 2,
    }

    for (const layer of layers) {
      const rect = bounds(layer.element, scroll)
      layer.center = rect.top - layer.offset + rect.height / 2
      layer.halfHeight = rect.height / 2
    }
  }

  function render() {
    animationFrame = 0
    const scroll = window.scrollY
    if (geometryDirty || !geometry) measure(scroll)
    if (!geometry) return
    const { height, viewport } = geometry
    const active = geometry.themes.find((section) => section.bottom > scroll + geometry!.themeProbe)
    header?.classList.toggle('is-light', active?.theme === 'light')
    if (!motionEnabled) return

    const story = geometry.journey
    if (scroll + height > story.top && scroll < story.bottom) {
      const progress = clamp((scroll - story.top) / Math.max(1, story.height - viewport))
      const detail = geometry.scenes[1]
      if (detail) {
        style(
          backdrop,
          '--detail',
          smoothstep((0.8 * viewport + scroll - detail.top) / (0.66 * viewport)).toFixed(3),
        )
      }
      style(backdrop, '--progress', progress.toFixed(3))
      drawFrame(progress)

      for (const [index, scene] of scenes.entries()) {
        const box = geometry.scenes[index]
        if (!box) continue
        const entering = smoothstep((viewport * 0.91 + scroll - box.top) / (viewport * 0.33))
        const leaving = smoothstep(
          (box.bottom - scroll - viewport * 0.21) / (viewport * 0.43),
        )
        style(scene, '--copy-alpha', Math.min(entering, leaving).toFixed(3))
      }
    }

    const lowerScale = compact.matches ? 0.45 : 1
    for (const layer of layers) {
      const { element, scene, amount, photo, photoTravel, center, halfHeight } = layer
      const box = scene >= 0 ? geometry.scenes[scene] : undefined
      const margin = Math.abs(amount) + 60
      if (
        box
          ? box.bottom < scroll || box.top > scroll + height
          : center + halfHeight + margin < scroll ||
            center - halfHeight - margin > scroll + height
      ) {
        continue
      }

      const relative = clamp((center - scroll - height / 2) / height, -0.7, 0.7)
      const sceneTravel = box ? clamp((scroll - box.top) / Math.max(1, viewport)) : 0
      layer.offset = box ? -amount * sceneTravel * 0.55 : -amount * relative * lowerScale
      style(element, '--offset', `${layer.offset.toFixed(1)}px`)
      if (photo) {
        style(photo, '--photo-offset', `${(relative * photoTravel * lowerScale).toFixed(1)}px`)
      }
    }

    if (geometry.route) {
      const routeBox = geometry.route
      style(
        route,
        '--route-progress',
        smoothstep(
          (height * 0.9 + scroll - routeBox.top) / (routeBox.height * 0.73),
        ).toFixed(3),
      )
    }
  }

  function scheduleRender() {
    if (!animationFrame) animationFrame = requestAnimationFrame(render)
  }

  function scheduleMeasure() {
    geometryDirty = true
    scheduleRender()
  }

  function updateMotion() {
    motionEnabled = Boolean(context) && (!reducedMotion.matches || motionOverride)
    document.documentElement.classList.toggle('motion', motionEnabled)
    if (motionButton) {
      motionButton.hidden = !context || !reducedMotion.matches || motionOverride
    }

    const nextProfile = compact.matches ? 'vertical' : 'amplio'
    if (nextProfile !== profile) {
      profile = nextProfile
      sheets.clear()
      paintedFrame = -1
      if (canvas) {
        canvas.classList.remove('is-ready')
        canvas.width = compact.matches ? 288 : 640
        canvas.height = compact.matches ? 324 : 360
      }
    }
    scheduleMeasure()
  }

  function onMotionClick() {
    motionOverride = true
    updateMotion()
    root.querySelector<HTMLElement>('#inicio .button-hero')?.focus({ preventScroll: true })
  }

  function onReducedMotionChange() {
    motionOverride = false
    updateMotion()
  }

  window.addEventListener('scroll', scheduleRender, { passive: true })
  window.addEventListener('resize', scheduleMeasure, { passive: true })
  window.addEventListener('pageshow', scheduleMeasure)
  const observer = new ResizeObserver(scheduleMeasure)
  observer.observe(document.body)
  reducedMotion.addEventListener('change', onReducedMotionChange)
  compact.addEventListener('change', updateMotion)
  motionButton?.addEventListener('click', onMotionClick)
  updateMotion()

  return () => {
    window.removeEventListener('scroll', scheduleRender)
    window.removeEventListener('resize', scheduleMeasure)
    window.removeEventListener('pageshow', scheduleMeasure)
    observer.disconnect()
    reducedMotion.removeEventListener('change', onReducedMotionChange)
    compact.removeEventListener('change', updateMotion)
    motionButton?.removeEventListener('click', onMotionClick)
    if (animationFrame) cancelAnimationFrame(animationFrame)
    document.documentElement.classList.remove('motion')
  }
}
