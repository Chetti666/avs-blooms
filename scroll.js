const journey = document.querySelector('.journey')
const backdrop = document.querySelector('.journey-film')
const film = document.querySelector('#film')
const canvas = document.querySelector('#film-frames')
const frameContext = canvas.getContext('2d', { alpha: false })
const motionButton = document.querySelector('.motion-opt-in')
const handHeld = window.matchMedia('(max-width: 760px), (max-width: 1200px) and (pointer: coarse)')
const blooms = [...document.querySelectorAll('[data-bloom]')]
const route = document.querySelector('[data-route]')
const header = document.querySelector('.site-header')
const scenes = [...document.querySelectorAll('.scene')]
const themes = [...document.querySelectorAll('[data-theme]')]
const layers = [...document.querySelectorAll('[data-parallax]')].map(element => ({
  element,
  amount: Number(element.dataset.parallax),
  scene: element.closest('.scene'),
  photo: element.querySelector('[data-photo]'),
  photoTravel: Number(element.querySelector('[data-photo-travel]')?.dataset.photoTravel) || (element.closest('[data-panorama]') ? 105 : 68),
  offset: 0
}))
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const frameDuration = 1 / 48
let animationFrame = null
let previousTime = null
let filmProgress = null
let filmTarget = 0
let motionEnabled = false
let motionOverride = false
let displayedFrame = -1

// Mobile uses contact sheets so reverse scrubbing works without video seeking.
const framesPerSheet = 24
const frameCount = 172
const sheets = new Map()

function loadSheet(index) {
  if (sheets.has(index)) return sheets.get(index)
  const sheet = { image: new Image(), ready: false }
  sheets.set(index, sheet)
  sheet.image.onload = () => {
    sheet.ready = true
    scheduleRender()
  }
  sheet.image.src = `movil-${index}.jpg`
  return sheet
}

function drawMobileFrame(progress) {
  if (!frameContext) return
  const frame = Math.round(progress * (frameCount - 1))
  if (frame === displayedFrame) return
  const sheetIndex = Math.floor(frame / framesPerSheet)
  const sheet = loadSheet(sheetIndex)
  if (!sheet.ready) return
  const local = frame % framesPerSheet
  const { width, height } = canvas
  frameContext.drawImage(sheet.image, local % 6 * width, Math.floor(local / 6) * height,
    width, height, 0, 0, width, height)
  displayedFrame = frame
  canvas.classList.add('is-ready')

  if (local >= framesPerSheet / 2 && (sheetIndex + 1) * framesPerSheet < frameCount) {
    loadSheet(sheetIndex + 1)
  } else if (local < framesPerSheet / 2 && sheetIndex > 0) {
    loadSheet(sheetIndex - 1)
  }
}

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

function smoothstep(value) {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

function seekFilm() {
  if (!motionEnabled || (handHeld.matches && frameContext) || film.error || film.seeking || !Number.isFinite(film.duration)) return
  if (Math.abs(film.currentTime - filmTarget) >= frameDuration / 2) {
    film.currentTime = filmTarget
  }
}

function render(time) {
  const delta = previousTime === null ? 16 : clamp(time - previousTime, 1, 48)
  previousTime = time
  animationFrame = null
  const height = window.innerHeight
  const themeProbe = header.offsetHeight + 2
  const active = themes.find(section => section.getBoundingClientRect().bottom > themeProbe)
  header.classList.toggle('is-light', active?.dataset.theme === 'light')
  if (!motionEnabled) return

  const journeyBounds = journey.getBoundingClientRect()
  const viewport = backdrop.offsetHeight
  const travel = Math.max(1, journeyBounds.height - viewport)
  const scrollProgress = clamp(-journeyBounds.top / travel)
  filmProgress ??= scrollProgress
  const remaining = scrollProgress - filmProgress

  // Follow the scrollbar with a short ease, regardless of direction or refresh rate.
  filmProgress = Math.abs(remaining) < .00065
    ? scrollProgress
    : filmProgress + remaining * (1 - Math.exp(-delta / 78))

  const sceneBounds = new Map(scenes.map(scene => [scene, scene.getBoundingClientRect()]))
  const detail = sceneBounds.get(scenes[1])
  const detailWeight = smoothstep((.8 * viewport - detail.top) / (.66 * viewport))
  backdrop.style.setProperty('--detail', detailWeight.toFixed(3))
  backdrop.style.setProperty('--progress', scrollProgress.toFixed(4))
  backdrop.style.setProperty('--film-y', `${6 - scrollProgress * 12}px`)

  for (const [scene, bounds] of sceneBounds) {
    const entering = smoothstep((viewport * .91 - bounds.top) / (viewport * .33))
    const leaving = smoothstep((bounds.bottom - viewport * .21) / (viewport * .43))
    scene.style.setProperty('--copy-alpha', Math.min(entering, leaving).toFixed(3))
  }

  if (handHeld.matches && frameContext) {
    drawMobileFrame(filmProgress)
  } else if (Number.isFinite(film.duration)) {
    const end = Math.max(0, film.duration - frameDuration * 1.5)
    filmTarget = Math.round(filmProgress * end / frameDuration) * frameDuration
    seekFilm()
    if (film.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) film.classList.add('is-ready')
  }

  const lowerScale = handHeld.matches ? .55 : 1
  for (const layer of layers) {
    const { element, scene, amount, photo, photoTravel, offset } = layer
    const rect = element.getBoundingClientRect()
    const center = rect.top - offset + rect.height / 2
    const relative = clamp((center - height / 2) / height, -.7, .7)
    const sceneTravel = scene ? clamp(-sceneBounds.get(scene).top / viewport) : 0
    layer.offset = scene ? -amount * (sceneTravel * .59 + relative * .26) : -amount * relative * lowerScale
    element.style.setProperty('--offset', `${layer.offset.toFixed(2)}px`)
    if (photo) photo.style.setProperty('--photo-offset', `${(relative * photoTravel * lowerScale).toFixed(2)}px`)
  }

  for (const [index, bloom] of blooms.entries()) {
    const rect = bloom.getBoundingClientRect()
    const unfold = smoothstep((height * .97 - rect.top) / (height * .72))
    const direction = index % 2 ? 1 : -1
    bloom.style.setProperty('--ink-scale', (.64 + unfold * .37).toFixed(3))
    bloom.style.setProperty('--ink-rotate', `${((1 - unfold) * 19 * direction).toFixed(2)}deg`)
    bloom.style.setProperty('--wash-scale', (.93 + unfold * .11).toFixed(3))
    bloom.style.setProperty('--droplet-offset', `${((1 - unfold) * 27).toFixed(2)}px`)
  }

  const routeBounds = route.getBoundingClientRect()
  route.style.setProperty('--route-progress', smoothstep((height * .9 - routeBounds.top) / (routeBounds.height * .73)).toFixed(3))

  if (filmProgress !== scrollProgress && journeyBounds.bottom > 0) scheduleRender()
  else previousTime = null
}

function scheduleRender() {
  if (animationFrame === null) animationFrame = requestAnimationFrame(render)
}

function updateMotion() {
  motionEnabled = !reducedMotion.matches || motionOverride
  const useSheets = handHeld.matches && Boolean(frameContext)
  document.documentElement.classList.toggle('motion', motionEnabled)
  document.documentElement.classList.toggle('mobile-film', useSheets)
  motionButton.hidden = !reducedMotion.matches || motionOverride
  filmProgress = null
  if (motionEnabled && !useSheets && !film.hasAttribute('src')) {
    film.preload = 'auto'
    film.src = film.dataset.src
  }
  scheduleRender()
}

window.addEventListener('scroll', scheduleRender, { passive: true })
window.addEventListener('resize', scheduleRender)
window.addEventListener('pageshow', scheduleRender)
reducedMotion.addEventListener('change', () => {
  motionOverride = false
  updateMotion()
})
handHeld.addEventListener('change', updateMotion)
motionButton.addEventListener('click', () => {
  motionOverride = true
  updateMotion()
  document.querySelector('#inicio .button-hero').focus({ preventScroll: true })
})
film.addEventListener('loadeddata', scheduleRender)
film.addEventListener('seeked', seekFilm)
film.addEventListener('error', () => film.classList.remove('is-ready'))
updateMotion()
