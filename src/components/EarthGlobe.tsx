'use client'

import React, { useEffect, useRef } from 'react'
import Image from 'next/image'

type Marker = { latitude: number; longitude: number }

const MAX_MARKERS = 8

const FRAGMENT = `#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform sampler2D uDay;
uniform sampler2D uCloud;
uniform sampler2D uNight;
uniform mat3 uInv;
uniform vec3 uSun;
uniform vec3 uOff[${MAX_MARKERS}];
uniform int uCount;
uniform float uT;
uniform float uShift;
uniform float uScale;
uniform float uPx;
varying vec2 vS;
void main() {
  vec3 rd = normalize(vec3(vS * uScale, -1.0));
  float b = -4.2 * rd.z;
  vec3 cp = rd * b + vec3(0.0, 0.0, 4.2);
  float h = length(cp);
  if (h > 1.3) { gl_FragColor = vec4(0.0); return; }
  float lit = dot(cp / max(h, 0.00001), uSun);
  float up = max(h - 1.0, 0.0);
  float halo = exp(-up * 30.0) * smoothstep(-0.6, 0.45, lit) * 0.9;
  vec3 hc = mix(vec3(0.16, 0.4, 1.0), vec3(0.6, 0.8, 1.0), exp(-up * 80.0));
  float a = clamp((1.0 - h) / uPx + 0.5, 0.0, 1.0);
  float hh = min(h, 0.99999);
  vec3 n = normalize(rd * (b - sqrt(1.0 - hh * hh)) + vec3(0.0, 0.0, 4.2));
  vec3 g = uInv * n;
  float lat = asin(clamp(g.y, -1.0, 1.0));
  float u1 = atan(-g.z, g.x) / 6.2831853 + 0.5;
  float u2 = fract(u1 + 0.5) - 0.5;
  vec2 uv = vec2(fwidth(u1) <= fwidth(u2) + 0.000001 ? u1 : u2, 0.5 - lat / 3.1415927);
  vec3 s = texture2D(uDay, uv).rgb;
  vec3 sm = texture2D(uDay, uv, 1.5).rgb;
  float water = (1.0 - smoothstep(0.05, 0.11, max(sm.r, max(sm.g, sm.b)))) * smoothstep(-0.02, 0.03, sm.b - sm.g + 0.01);
  vec3 alb = mix(pow(s, vec3(2.2)), vec3(0.002, 0.012, 0.045), water * 0.8);
  float ndl = dot(n, uSun);
  float day = smoothstep(-0.1, 0.2, ndl);
  float lam = max(ndl, 0.0);
  vec3 gs = uInv * uSun;
  vec3 tg = gs - g * dot(gs, g);
  vec3 east = normalize(vec3(g.z, 0.0, -g.x) + vec3(0.00001, 0.0, 0.0));
  float clat = max(cos(lat), 0.15);
  vec2 cuv = uv + vec2(uShift, 0.0);
  float cl = smoothstep(0.18, 0.85, texture2D(uCloud, cuv).r);
  vec2 sv = cuv + vec2(dot(tg, east) / (6.2831853 * clat), -dot(tg, cross(g, east)) / 3.1415927) * 0.012;
  float csh = smoothstep(0.18, 0.85, texture2D(uCloud, sv).r);
  vec3 col = alb * lam * 2.1;
  col *= 1.0 - csh * 0.5 * day;
  vec3 V = -rd;
  float nh = max(dot(n, normalize(uSun + V)), 0.0);
  col += vec3(1.0, 0.9, 0.75) * (pow(nh, 90.0) * 0.45 + pow(nh, 20.0) * 0.03) * water * (1.0 - cl) * lam;
  col = mix(col, vec3(lam * 1.9 + 0.006), cl);
  float haze = pow(1.0 - max(dot(n, V), 0.0), 2.6);
  col += vec3(0.08, 0.26, 0.85) * (haze * 0.7 + 0.025) * smoothstep(-0.08, 0.32, ndl);
  col += vec3(1.0, 0.36, 0.08) * exp(-ndl * ndl * 90.0) * 0.035 * (0.4 + haze);
  col += vec3(1.0, 0.7, 0.36) * pow(texture2D(uNight, uv).r, 1.3) * 2.4 * (1.0 - day) * (1.0 - cl * 0.8);
  for (int i = 0; i < ${MAX_MARKERS}; i++) {
    if (i >= uCount) break;
    float d = length(g - uOff[i]);
    float ring = fract(uT * 0.35 + float(i) * 0.33);
    col = mix(col, vec3(1.6, 1.15, 0.5), smoothstep(0.017, 0.011, d));
    col += vec3(1.0, 0.7, 0.3) * smoothstep(0.055, 0.0, d) * 0.25;
    col += vec3(1.0, 0.75, 0.35) * smoothstep(0.004, 0.0, abs(d - 0.012 - ring * 0.05)) * (1.0 - ring) * 0.8;
  }
  col = pow(1.0 - exp(-col * 1.35), vec3(0.4545));
  float ha = clamp(halo, 0.0, 1.0) * (1.0 - a);
  gl_FragColor = vec4(col * a + hc * ha, a + ha);
}`

const geo = (lat: number, lon: number) => {
  const a = (lat * Math.PI) / 180
  const o = (lon * Math.PI) / 180
  return [Math.cos(a) * Math.cos(o), Math.sin(a), -Math.cos(a) * Math.sin(o)]
}

/**
 * The live 3D Earth: NASA day, cloud and night maps on a ray-traced sphere, lit from the upper left,
 * turning slowly, with gold markers at the office locations. The still image shows until the first
 * frame is drawn, and stays when the visitor prefers reduced motion or WebGL is unavailable.
 */
export const EarthGlobe = ({ markers }: { markers: Marker[] }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stillRef = useRef<HTMLDivElement>(null)
  const markerKey = markers.map((m) => `${m.latitude},${m.longitude}`).join(';')

  useEffect(() => {
    const cv = canvasRef.current
    const still = stillRef.current
    const host = cv?.parentElement?.closest('.hero') as HTMLElement | null
    if (!cv || !still) return

    let gl: WebGLRenderingContext | null = null
    try {
      gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true })
    } catch {
      gl = null
    }
    if (!gl || !gl.getExtension('OES_standard_derivatives') || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096) return
    const ctx = gl

    const shader = (type: number, src: string) => {
      const sh = ctx.createShader(type)
      if (!sh) return null
      ctx.shaderSource(sh, src)
      ctx.compileShader(sh)
      if (ctx.getShaderParameter(sh, ctx.COMPILE_STATUS)) return sh
      if (process.env.NODE_ENV !== 'production') console.warn('[EarthGlobe] shader failed:', ctx.getShaderInfoLog(sh))
      return null
    }
    const vs = shader(ctx.VERTEX_SHADER, 'attribute vec2 aP; varying vec2 vS; void main() { vS = aP; gl_Position = vec4(aP, 0.0, 1.0); }')
    const fs = shader(ctx.FRAGMENT_SHADER, FRAGMENT)
    if (!vs || !fs) return
    const pg = ctx.createProgram()
    if (!pg) return
    ctx.attachShader(pg, vs)
    ctx.attachShader(pg, fs)
    ctx.linkProgram(pg)
    if (!ctx.getProgramParameter(pg, ctx.LINK_STATUS)) return
    ctx.useProgram(pg)
    const quad = ctx.createBuffer()
    const textures: WebGLTexture[] = []
    ctx.bindBuffer(ctx.ARRAY_BUFFER, quad)
    ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), ctx.STATIC_DRAW)
    const loc = ctx.getAttribLocation(pg, 'aP')
    ctx.enableVertexAttribArray(loc)
    ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0)
    const U = (name: string) => ctx.getUniformLocation(pg, name)
    const u = { inv: U('uInv'), sun: U('uSun'), t: U('uT'), shift: U('uShift'), scale: U('uScale'), px: U('uPx') }
    const list = markers.slice(0, MAX_MARKERS)
    const pts = new Float32Array(MAX_MARKERS * 3)
    list.forEach((m, i) => pts.set(geo(m.latitude, m.longitude), i * 3))
    ctx.uniform3fv(U('uOff'), pts)
    ctx.uniform1i(U('uCount'), list.length)
    ctx.uniform1i(U('uDay'), 0)
    ctx.uniform1i(U('uCloud'), 1)
    ctx.uniform1i(U('uNight'), 2)
    ctx.pixelStorei(ctx.UNPACK_COLORSPACE_CONVERSION_WEBGL, ctx.NONE)

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let ready = false
    let dead = false
    let raf = 0
    let visible = true
    let age = 0
    let yaw = 0
    let pitch = 0
    let aimY = 0
    let aimP = 0

    const size = () => {
      const px = Math.round(cv.clientWidth * Math.min(2, window.devicePixelRatio || 1))
      if (px > 0 && cv.width !== px) {
        cv.width = px
        cv.height = px
      }
    }
    const draw = () => {
      const D = Math.PI / 180
      const la = 22 * D + pitch
      const lo = (50 - age * 1.1) * D + yaw
      const ro = -14 * D
      const f = [Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)]
      const e = [-Math.sin(lo), 0, -Math.cos(lo)]
      const n = [-Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo)]
      const cr = Math.cos(ro)
      const sr = Math.sin(ro)
      const r0: number[] = []
      const r1: number[] = []
      for (let i = 0; i < 3; i++) {
        r0.push(cr * e[i] - sr * n[i])
        r1.push(sr * e[i] + cr * n[i])
      }
      const sun = [-0.74, 0.39, 0.5]
      const sl = Math.hypot(sun[0], sun[1], sun[2])
      const scale = 1 / Math.sqrt(4.2 * 4.2 - 1) / 0.72
      size()
      ctx.viewport(0, 0, cv.width, cv.height)
      ctx.clearColor(0, 0, 0, 0)
      ctx.clear(ctx.COLOR_BUFFER_BIT)
      ctx.uniformMatrix3fv(u.inv, false, new Float32Array(r0.concat(r1, f)))
      ctx.uniform3f(u.sun, sun[0] / sl, sun[1] / sl, sun[2] / sl)
      ctx.uniform1f(u.t, age)
      ctx.uniform1f(u.shift, age * 0.0004)
      ctx.uniform1f(u.scale, scale)
      ctx.uniform1f(u.px, (2 * scale * 4.2) / Math.max(1, cv.width))
      ctx.drawArrays(ctx.TRIANGLE_STRIP, 0, 4)
    }
    const stop = () => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      still.style.opacity = '1'
      ctx.clearColor(0, 0, 0, 0)
      ctx.clear(ctx.COLOR_BUFFER_BIT)
    }
    const run = () => {
      if (raf || dead || !ready || !visible) return
      let last = 0
      const step = (now: number) => {
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
        last = now
        age += dt
        yaw += (aimY - yaw) * 0.05
        pitch += (aimP - pitch) * 0.05
        draw()
        if (still.style.opacity !== '0') still.style.opacity = '0'
        raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }
    const sync = () => {
      if (dead || !ready) return
      if (reduced.matches) stop()
      else run()
    }

    const onMove = (e: MouseEvent) => {
      if (!host) return
      const r = host.getBoundingClientRect()
      if (!r.width) return
      aimY = ((e.clientX - r.left) / r.width - 0.5) * 0.4
      aimP = ((e.clientY - r.top) / r.height - 0.5) * 0.24
    }
    const onLeave = () => {
      aimY = 0
      aimP = 0
    }
    host?.addEventListener('mousemove', onMove)
    host?.addEventListener('mouseleave', onLeave)
    reduced.addEventListener('change', sync)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) sync()
      else if (raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    })
    io.observe(cv)

    const aniso = ctx.getExtension('EXT_texture_filter_anisotropic')
    const load = (src: string) =>
      new Promise<HTMLImageElement>((ok, no) => {
        const im = new window.Image()
        im.onload = () => ok(im)
        im.onerror = no
        im.src = src
      })
    Promise.all(['/earth/day.jpg', '/earth/clouds.jpg', '/earth/lights.jpg'].map(load))
      .then((imgs) => {
        if (dead) return
        imgs.forEach((im, unit) => {
          const tex = ctx.createTexture()
          if (tex) textures.push(tex)
          ctx.activeTexture(ctx.TEXTURE0 + unit)
          ctx.bindTexture(ctx.TEXTURE_2D, tex)
          ctx.texImage2D(ctx.TEXTURE_2D, 0, ctx.RGB, ctx.RGB, ctx.UNSIGNED_BYTE, im)
          ctx.generateMipmap(ctx.TEXTURE_2D)
          ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MIN_FILTER, ctx.LINEAR_MIPMAP_LINEAR)
          ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MAG_FILTER, ctx.LINEAR)
          ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_S, ctx.REPEAT)
          ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_T, ctx.CLAMP_TO_EDGE)
          if (aniso) ctx.texParameterf(ctx.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, ctx.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
        })
        ready = true
        sync()
      })
      .catch((err) => {
        // Keep the still image.
        if (process.env.NODE_ENV !== 'production') console.warn('[EarthGlobe] textures failed:', err)
      })

    // A lost GPU context (driver reset, too many tabs) falls back to the still image.
    const onLost = (e: Event) => {
      e.preventDefault()
      dead = true
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      still.style.opacity = '1'
    }
    cv.addEventListener('webglcontextlost', onLost)

    return () => {
      dead = true
      if (raf) cancelAnimationFrame(raf)
      io.disconnect()
      host?.removeEventListener('mousemove', onMove)
      host?.removeEventListener('mouseleave', onLeave)
      reduced.removeEventListener('change', sync)
      cv.removeEventListener('webglcontextlost', onLost)
      // Free GPU memory but keep the context: React may mount this canvas again, and a canvas has only one context.
      textures.forEach((t) => ctx.deleteTexture(t))
      ctx.deleteBuffer(quad)
      ctx.deleteProgram(pg)
      ctx.deleteShader(vs)
      ctx.deleteShader(fs)
    }
    // markerKey captures the marker positions; markers itself is a new array on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markerKey])

  return (
    <div className="globe-box">
      <div className="globe-vignette" aria-hidden="true" />
      <div ref={stillRef} className="globe-still" aria-hidden="true">
        <Image src="/earth/still.png" alt="" fill priority sizes="(min-width: 1100px) 720px, 92vw" />
      </div>
      <canvas ref={canvasRef} className="globe-canvas" aria-hidden="true" />
    </div>
  )
}
