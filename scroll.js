const journey = document.querySelector('.journey')
const backdrop = document.querySelector('.journey-film')
const canvas = document.querySelector('#film-frames')
const context = canvas.getContext('2d', { alpha: false })
const motionButton = document.querySelector('.motion-opt-in')
const compact = matchMedia('(max-width: 760px), (max-width: 1200px) and (pointer: coarse)')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const route = document.querySelector('[data-route]')
const header = document.querySelector('.site-header')
const scenes = [...document.querySelectorAll('.scene')]
const themes = [...document.querySelectorAll('[data-theme]')]
const layers = [...document.querySelectorAll('[data-parallax]')].map(element => ({
  element,
  amount: Number(element.dataset.parallax),
  scene: scenes.indexOf(element.closest('.scene')),
  photo: element.querySelector('[data-photo]'),
  photoTravel: element.closest('[data-panorama]') ? 105 : 68,
  offset: 0
}))

const framesPerSheet = 18
const frameCount = 172
const lastSheet = Math.floor((frameCount - 1) / framesPerSheet)
const sheets = new Map()
const appliedStyles = new WeakMap()
let profile
let paintedFrame = -1
let animationFrame = 0
let geometryDirty = true
let geometry
let motionEnabled = false
let motionOverride = false

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

function smoothstep(value) {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

function style(element, name, value) {
  let applied = appliedStyles.get(element)
  if (!applied) {
    applied = new Map()
    appliedStyles.set(element, applied)
  }
  if (applied.get(name) === value) return
  element.style.setProperty(name, value)
  applied.set(name, value)
}

function loadSheet(index, priority) {
  if (index < 0 || index > lastSheet) return
  let sheet = sheets.get(index)
  if (sheet) return sheet
  const image = new Image()
  sheet = { image, ready: false }
  sheets.set(index, sheet)
  image.decoding = 'async'
  image.fetchPriority = priority
  image.src = `pelicula-${profile}-${index}.webp`

  image.decode().then(() => {
    if (sheets.get(index) !== sheet) return
    sheet.ready = true
    scheduleRender()
  }).catch(() => {
    // Keep the last frame (or the static poster) if a sheet cannot be decoded.
  })
  return sheet
}

function drawFrame(progress) {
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
    const candidate = clamp(wanted, number * framesPerSheet, Math.min(frameCount - 1, (number + 1) * framesPerSheet - 1))
    if (Math.abs(wanted - candidate) < distance) {
      closest = candidate
      distance = Math.abs(wanted - candidate)
    }
  }
  if (closest === paintedFrame) return
  const sheet = sheets.get(Math.floor(closest / framesPerSheet))
  const local = closest % framesPerSheet
  const { width, height } = canvas
  context.drawImage(sheet.image, local % 3 * width, Math.floor(local / 3) * height,
    width, height, 0, 0, width, height)
  if (paintedFrame < 0) canvas.classList.add('is-ready')
  paintedFrame = closest
}

function bounds(element, scroll) {
  const rect = element.getBoundingClientRect()
  return { top: rect.top + scroll, bottom: rect.bottom + scroll, height: rect.height }
}

function measure(scroll) {
  geometryDirty = false
  geometry = {
    journey: bounds(journey, scroll),
    scenes: scenes.map(scene => bounds(scene, scroll)),
    themes: themes.map(section => ({ bottom: bounds(section, scroll).bottom, theme: section.dataset.theme })),
    route: bounds(route, scroll),
    height: window.innerHeight,
    viewport: backdrop.clientHeight,
    themeProbe: header.offsetHeight + 2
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
  if (geometryDirty) measure(scroll)
  const { height, viewport } = geometry
  const active = geometry.themes.find(section => section.bottom > scroll + geometry.themeProbe)
  header.classList.toggle('is-light', active?.theme === 'light')
  if (!motionEnabled) return

  const story = geometry.journey
  if (scroll + height > story.top && scroll < story.bottom) {
    const progress = clamp((scroll - story.top) / Math.max(1, story.height - viewport))
    const detail = geometry.scenes[1]
    style(backdrop, '--detail', smoothstep((.8 * viewport + scroll - detail.top) / (.66 * viewport)).toFixed(3))
    style(backdrop, '--progress', progress.toFixed(3))
    drawFrame(progress)

    for (const [index, scene] of scenes.entries()) {
      const box = geometry.scenes[index]
      const entering = smoothstep((viewport * .91 + scroll - box.top) / (viewport * .33))
      const leaving = smoothstep((box.bottom - scroll - viewport * .21) / (viewport * .43))
      style(scene, '--copy-alpha', Math.min(entering, leaving).toFixed(3))
    }
  }

  const lowerScale = compact.matches ? .45 : 1
  for (const layer of layers) {
    const { element, scene, amount, photo, photoTravel, center, halfHeight } = layer
    const box = geometry.scenes[scene]
    const margin = Math.abs(amount) + 60
    if (box ? (box.bottom < scroll || box.top > scroll + height) :
      (center + halfHeight + margin < scroll || center - halfHeight - margin > scroll + height)) continue

    const relative = clamp((center - scroll - height / 2) / height, -.7, .7)
    const sceneTravel = box ? clamp((scroll - box.top) / Math.max(1, viewport)) : 0
    layer.offset = box ? -amount * sceneTravel * .55 : -amount * relative * lowerScale
    style(element, '--offset', `${layer.offset.toFixed(1)}px`)
    if (photo) style(photo, '--photo-offset', `${(relative * photoTravel * lowerScale).toFixed(1)}px`)
  }

  const routeBox = geometry.route
  style(route, '--route-progress', smoothstep((height * .9 + scroll - routeBox.top) / (routeBox.height * .73)).toFixed(3))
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
  motionButton.hidden = !context || !reducedMotion.matches || motionOverride

  const nextProfile = compact.matches ? 'vertical' : 'amplio'
  if (nextProfile !== profile) {
    profile = nextProfile
    sheets.clear()
    paintedFrame = -1
    canvas.classList.remove('is-ready')
    canvas.width = compact.matches ? 288 : 640
    canvas.height = compact.matches ? 324 : 360
  }
  scheduleMeasure()
}

window.addEventListener('scroll', scheduleRender, { passive: true })
window.addEventListener('resize', scheduleMeasure, { passive: true })
window.addEventListener('pageshow', scheduleMeasure)
new ResizeObserver(scheduleMeasure).observe(document.body)
reducedMotion.addEventListener('change', () => {
  motionOverride = false
  updateMotion()
})
compact.addEventListener('change', updateMotion)
motionButton.addEventListener('click', () => {
  motionOverride = true
  updateMotion()
  document.querySelector('#inicio .button-hero').focus({ preventScroll: true })
})
updateMotion()

