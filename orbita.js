(() => {
  const gallery = document.querySelector('.specimen-carousel')
  const stage = gallery.querySelector('.specimen-stage')
  const dialog = gallery.querySelector('.specimen-dialog')
  const motionButton = gallery.querySelector('.specimen-motion')
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const remoteArchive = 'https://d2ol7oe51mr4n9.cloudfront.net/user_3CRjGbNYCbo0FnzvcJi4b4SKOeS/ca739fbe-c9ae-43ee-aab3-f369e036b018.zip'
  // Byte ranges of the individually compressed meshes in the stored ZIP.
  const archiveRanges = {"peonia":[75,461603],"girasol":[461680,712821],"protea":[712897,1111553],"ranunculo":[1111632,2137546],"hortensia":[2137625,2671936],"leucadendro":[2672017,2899524]}
  let fullArchive = null
  let paused = false
  let ready = false
  let renderer = null
  let visible = false
  let frame = 0
  let lastFrame = 0
  let seconds = 0
  let pending = 0
  let onScreen = []
  const views = [...stage.querySelectorAll('.specimen')].map(slide => ({
    slide, art: slide.querySelector('.specimen-art'),
    name: slide.querySelector('img').getAttribute('src').replace('-3d.webp', ''),
    state: 'idle', model: null, canvas: null
  }))

  function createRenderer() {
    const canvas = document.createElement('canvas')
    canvas.width = 330
    canvas.height = 480
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true })
    if (!gl) return null

    const program = gl.createProgram()
    const vertex = gl.createShader(gl.VERTEX_SHADER)
    gl.shaderSource(vertex, `
      attribute vec3 aPosition;
      attribute vec3 aNormal;
      attribute vec2 aTexCoord;
      uniform float uAngle;
      uniform float uTime;
      uniform vec2 uScale;
      varying vec2 vUV;
      varying vec3 vNormal;
      vec3 turn(vec3 p) {
        float c = cos(uAngle);
        float s = sin(uAngle);
        return vec3(c*p.x + s*p.z, p.y, c*p.z - s*p.x);
      }
      void main() {
        vec3 position = aPosition;
        float h = clamp(position.y + .5, 0., 1.);
        position.x += h*h*(.021*sin(uTime*1.7-h*2.2)+.008*sin(uTime*2.6+position.x*7.));
        position.z += h*h*.016*sin(uTime*1.35-h*2.8);
        vec3 rotated = turn(position);
        gl_Position = vec4(rotated.x*uScale.x, rotated.y*uScale.y, -.55*rotated.z, 1.);
        vNormal = turn(aNormal);
        vUV = aTexCoord;
      }
    `)
    const fragment = gl.createShader(gl.FRAGMENT_SHADER)
    gl.shaderSource(fragment, `
      precision mediump float;
      uniform sampler2D uAlbedo;
      varying vec2 vUV;
      varying vec3 vNormal;
      void main() {
        vec4 color = texture2D(uAlbedo, vUV);
        if (color.a < .24) discard;
        vec3 normal = normalize(vNormal + vec3(0., .0001, 0.));
        if (!gl_FrontFacing) normal = -normal;
        float light = .83 + .22*max(dot(normal, vec3(-.34,.57,.75)), 0.);
        gl_FragColor = vec4(color.rgb * light * color.a, color.a);
      }
    `)
    gl.compileShader(vertex)
    gl.compileShader(fragment)
    if (!gl.getShaderParameter(vertex, gl.COMPILE_STATUS) || !gl.getShaderParameter(fragment, gl.COMPILE_STATUS)) return null
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
    gl.deleteShader(vertex)
    gl.deleteShader(fragment)
    gl.useProgram(program)
    gl.enable(gl.DEPTH_TEST)
    gl.clearColor(0, 0, 0, 0)
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault()
      for (const view of views) view.art.classList.remove('has-model')
      renderer = null
      motionButton.hidden = true
      synchronize()
    })
    return {
      canvas, gl,
      normal: gl.getAttribLocation(program, 'aNormal'),
      position: gl.getAttribLocation(program, 'aPosition'),
      uv: gl.getAttribLocation(program, 'aTexCoord'),
      angle: gl.getUniformLocation(program, 'uAngle'),
      time: gl.getUniformLocation(program, 'uTime'),
      scale: gl.getUniformLocation(program, 'uScale')
    }
  }

  async function modelBytes(name) {
    const range = archiveRanges[name]
    if (!range) {
      const response = await fetch(`orbita-${name}.bin`)
      if (!response.ok) throw new Error('Modelo no disponible')
      return response.arrayBuffer()
    }
    const [start, end] = range
    if (!fullArchive) {
      const response = await fetch(remoteArchive, { headers: { Range: `bytes=${start}-${end}` } })
      if (response.status === 206) return response.arrayBuffer()
      if (!response.ok) throw new Error('Modelo no disponible')
      fullArchive = response.arrayBuffer()
    }
    return (await fullArchive).slice(start, end+1)
  }

  async function loadModel(name, graphics) {
    const packed = await modelBytes(name)
    const unpacked = new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
    const bytes = await new Response(unpacked).arrayBuffer()
    const info = new DataView(bytes)
    const vertices = info.getUint32(0, true)
    const count = info.getUint32(4, true)
    const scale = info.getFloat32(8, true)
    const indexOffset = 12 + vertices * 16
    const textureOffset = indexOffset + count * 2
    if (!vertices || !count || textureOffset >= bytes.byteLength || !(scale > 0)) throw new Error('Modelo inválido')
    const bitmap = await createImageBitmap(new Blob([bytes.slice(textureOffset)], { type: 'image/webp' }))
    const { gl } = graphics
    if (gl.isContextLost()) {
      bitmap.close()
      throw new Error('Contexto gráfico perdido')
    }
    const vertex = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, vertex)
    gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(bytes, 12, vertices * 16), gl.STATIC_DRAW)
    const indices = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(bytes, indexOffset, count), gl.STATIC_DRAW)
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    bitmap.close()
    return { vertex, indices, texture, count, scale }
  }

  function draw(view, angle, phase) {
    const { gl, canvas } = renderer
    const { model } = view
    // Side flowers use a smaller viewport within the shared WebGL surface.
    const width = view.slide.hasAttribute('data-active') ? 330 : 209
    const height = width === 330 ? 480 : 304
    gl.viewport(0, 0, width, height)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.bindBuffer(gl.ARRAY_BUFFER, model.vertex)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, model.indices)
    gl.enableVertexAttribArray(renderer.position)
    gl.enableVertexAttribArray(renderer.normal)
    gl.enableVertexAttribArray(renderer.uv)
    gl.vertexAttribPointer(renderer.position, 3, gl.SHORT, true, 16, 0)
    gl.vertexAttribPointer(renderer.normal, 3, gl.BYTE, true, 16, 6)
    gl.vertexAttribPointer(renderer.uv, 2, gl.UNSIGNED_SHORT, true, 16, 10)
    gl.bindTexture(gl.TEXTURE_2D, model.texture)
    gl.uniform1f(renderer.angle, angle)
    gl.uniform1f(renderer.time, phase)
    gl.uniform2f(renderer.scale, model.scale / (330 / 480), model.scale)
    gl.drawElements(gl.TRIANGLES, model.count, gl.UNSIGNED_SHORT, 0)

    const target = view.canvas
    if (target.width !== width || target.height !== height) {
      target.width = width
      target.height = height
    }
    view.context.clearRect(0, 0, width, height)
    view.context.drawImage(canvas, 0, canvas.height - height, width, height, 0, 0, width, height)
    view.art.classList.add('has-model')
    motionButton.hidden = false
  }

  function activeViews() {
    const active = views.findIndex(item => item.slide.hasAttribute('data-active'))
    const small = matchMedia('(max-width: 700px)').matches
    return views.map((view, index) => ({
      view, distance: Math.min(Math.abs(index-active), views.length-Math.abs(index-active))
    })).filter(item => item.distance <= (small ? 1 : 2)).sort((a, b) => a.distance - b.distance)
  }

  function prepare(view) {
    view.state = 'loading'
    pending += 1
    loadModel(view.name, renderer).then(model => {
      view.model = model
      const canvas = document.createElement('canvas')
      canvas.className = 'specimen-orbit'
      canvas.setAttribute('aria-hidden', 'true')
      view.context = canvas.getContext('2d')
      if (!view.context) {
        view.state = 'failed'
        return
      }
      view.canvas = canvas
      view.art.append(canvas)
      view.state = 'ready'
    }).catch(() => {
      view.state = 'failed'
    }).finally(() => {
      pending -= 1
      synchronize()
    })
  }

  function tick(now) {
    frame = 0
    if (!canAnimate()) return
    if (!lastFrame || now - lastFrame >= 30) {
      seconds += lastFrame ? Math.min(.05, (now - lastFrame) / 1000) : 0
      lastFrame = now
      for (const {view, distance} of onScreen) {
        if (view.state === 'ready') draw(view, seconds * .22 + distance * .12, seconds + views.indexOf(view) * .8)
      }
    }
    frame = requestAnimationFrame(tick)
  }

  function canAnimate() {
    return ready && visible && renderer && !document.hidden && !dialog.open && !reducedMotion.matches && !paused
  }

  function synchronize() {
    if (ready && visible && !renderer && !reducedMotion.matches && !attempted) {
      attempted = true
      if ('DecompressionStream' in window && 'createImageBitmap' in window) renderer = createRenderer()
    }
    if (!canAnimate()) {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      lastFrame = 0
      return
    }

    onScreen = activeViews()
    for (const {view} of onScreen) {
      if (pending < 2 && view.state === 'idle') prepare(view)
    }
    if (!frame && onScreen.some(({view}) => view.state === 'ready')) frame = requestAnimationFrame(tick)
  }

  let attempted = false
  if (!('IntersectionObserver' in window)) return
  ready = true
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    synchronize()
  }).observe(stage)
  const observer = new MutationObserver(synchronize)
  for (const view of views) observer.observe(view.slide, { attributes: true, attributeFilter: ['data-active'] })
  observer.observe(dialog, { attributes: true, attributeFilter: ['open'] })
  reducedMotion.addEventListener('change', () => {
    motionButton.hidden = true
    for (const view of views) view.art.classList.remove('has-model')
    synchronize()
  })
  motionButton.addEventListener('click', () => {
    paused = !paused
    motionButton.textContent = paused ? 'Reanudar movimiento' : 'Pausar movimiento'
    synchronize()
  })
  document.addEventListener('visibilitychange', synchronize)
  window.addEventListener('resize', synchronize, { passive: true })
})()

