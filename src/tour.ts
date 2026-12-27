import { gsap } from 'gsap'
import { plateVisible } from './inspection'
import { landing } from './world'
import { approachTiming, overviewYaw, walk } from './navigation'

export type Mode = 'intro' | 'approach' | 'ready' | 'walking' | 'paused' | 'inspecting' | 'returning'
export const touch = matchMedia('(pointer: coarse)').matches
const lookSpeed = { mouse: 0.0014, drag: 0.0032, keyboard: 1.15 }
const keys = [
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowLeft',
  'ArrowDown',
  'ArrowRight',
  'KeyJ',
  'KeyL',
  'KeyI',
  'KeyK',
]
export class Tour {
  mode: Mode = 'intro'
  player = { ...landing }
  progress = { value: 0 }
  focus = { value: 0 }
  canInspect = false
  orbit = overviewYaw
  stride = 0
  stick = { x: 0, y: 0 }
  held = new Set<string>()
  help = false
  drag = false
  redraw = () => {}
  onChange = () => {}
  private timeline = gsap.timeline({
    paused: true,
    onUpdate: () => this.redraw(),
    onComplete: () => this.setMode('ready'),
  })
  private reduced = matchMedia('(prefers-reduced-motion: reduce)')

  setMode(mode: Mode) {
    this.mode = mode
    this.canInspect = false
    this.held.clear()
    this.stick = { x: 0, y: 0 }
    this.onChange()
    this.redraw()
  }
  rotate(angle: number) {
    if (this.mode !== 'intro' || this.help) return
    this.orbit += angle
    this.redraw()
  }
  explore() {
    if (this.mode !== 'intro' || this.help) return
    if (this.reduced.matches) return this.skip()
    this.setMode('approach')
    this.timeline
      .clear()
      .to(this.progress, { value: 1, ...approachTiming(this.orbit) })
      .restart()
  }
  skip() {
    this.timeline.pause().clear()
    this.progress.value = 1
    this.setMode('ready')
  }
  replay() {
    this.player = { ...landing }
    this.stride = 0
    this.orbit = overviewYaw
    this.timeline.pause().clear()
    this.progress.value = 0
    this.setMode('intro')
  }
  inspect = () => {
    if (this.mode !== 'walking' || !this.canInspect) return
    this.setMode('inspecting')
    if (document.pointerLockElement) document.exitPointerLock()
    gsap.to(this.focus, {
      value: 1,
      duration: this.reduced.matches ? 0 : 0.56,
      ease: 'power2.inOut',
      overwrite: true,
      onUpdate: () => this.redraw(),
    })
  }
  leaveInspection = () => {
    if (this.mode !== 'inspecting') return
    this.setMode('returning')
    this.lockMouse()
    gsap.to(this.focus, {
      value: 0,
      duration: this.reduced.matches ? 0 : 0.4 * this.focus.value,
      ease: 'power2.inOut',
      overwrite: true,
      onUpdate: () => this.redraw(),
      onComplete: () => {
        if (this.mode === 'returning') this.setMode('walking')
      },
    })
  }
  start() {
    if (this.mode !== 'ready' && this.mode !== 'paused') return
    this.setMode('walking')
    this.lockMouse()
  }
  private lockMouse() {
    this.drag = touch || !document.body.requestPointerLock
    if (!this.drag) {
      try {
        document.body.requestPointerLock()?.catch(this.useDrag)
      } catch {
        this.useDrag()
      }
    }
  }
  useDrag = () => {
    this.drag = true
    this.onChange()
  }
  pause = () => {
    if (this.mode === 'walking' || this.mode === 'returning') {
      gsap.killTweensOf(this.focus)
      this.focus.value = 0
      this.setMode('paused')
    }
    if (document.pointerLockElement === document.body) document.exitPointerLock()
  }
  look(dx: number, dy: number) {
    this.player.yaw -= dx
    this.player.pitch = gsap.utils.clamp(-1.53, 1.35, this.player.pitch - dy)
    this.redraw()
  }
  update(dt: number, aspect: number) {
    if (this.mode !== 'walking') return
    const down = (...codes: string[]) => Number(codes.some((code) => this.held.has(code)))
    const f = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') - this.stick.y
    const r = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + this.stick.x
    const dx = down('KeyL') - down('KeyJ'),
      dy = down('KeyK') - down('KeyI')
    if (dx || dy) this.look(dx * dt * lookSpeed.keyboard, dy * dt * lookSpeed.keyboard)
    if (f || r) {
      const { x, z } = this.player
      walk(this.player, f, r, dt)
      this.stride += Math.hypot(x - this.player.x, z - this.player.z) * 4.2
      this.redraw()
    }
    const available = plateVisible(this.player, aspect)
    if (available !== this.canInspect) {
      this.canInspect = available
      this.onChange()
    }
  }
  bind() {
    const ctrl = new AbortController()
    const { signal } = ctrl
    const surface = document.querySelector('main')!
    let pointer: number | undefined,
      x = 0,
      y = 0
    window.addEventListener(
      'keydown',
      (e) => {
        if (this.help || e.metaKey || e.ctrlKey || e.altKey) return
        if (this.mode === 'returning') return
        if (this.mode === 'inspecting') {
          if (!e.repeat && ['Escape', 'KeyE'].includes(e.code)) this.leaveInspection()
          return
        }
        if (this.mode === 'walking' && e.code === 'KeyE' && !e.repeat) this.inspect()
        if (this.mode === 'approach') {
          if (e.code === 'Escape' || e.code === 'End') this.skip()
          return
        }
        if (e.code === 'Escape') this.pause()
        if (e.target instanceof HTMLButtonElement && ['Space', 'Enter'].includes(e.code)) return
        if (this.mode === 'intro') {
          if (['Space', 'Enter'].includes(e.code)) {
            e.preventDefault()
            if (!e.repeat) this.explore()
          }
          if (e.code === 'End') this.skip()
          if (e.code === 'ArrowLeft') this.rotate(Math.PI / 18)
          if (e.code === 'ArrowRight') this.rotate(-Math.PI / 18)
          if (e.code === 'Home') this.rotate(overviewYaw - this.orbit)
        } else if (this.mode !== 'walking' && e.code === 'Enter' && !e.repeat) {
          e.preventDefault()
          this.start()
        } else if (this.mode === 'walking' && keys.includes(e.code)) {
          e.preventDefault()
          this.held.add(e.code)
          this.redraw()
        }
      },
      { signal },
    )
    window.addEventListener('keyup', (e) => this.held.delete(e.code), { signal })
    document.addEventListener(
      'pointerlockchange',
      () => {
        if (document.pointerLockElement === document.body) {
          if (this.mode !== 'walking' && this.mode !== 'returning') document.exitPointerLock()
        } else if (!this.drag && this.mode === 'walking') this.pause()
      },
      { signal },
    )
    document.addEventListener('pointerlockerror', this.useDrag, { signal })
    window.addEventListener('blur', this.pause, { signal })
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) this.pause()
      },
      { signal },
    )
    document.addEventListener(
      'mousemove',
      (e) => {
        if (this.mode === 'walking' && document.pointerLockElement === document.body)
          this.look(e.movementX * lookSpeed.mouse, e.movementY * lookSpeed.mouse)
      },
      { signal },
    )
    document.addEventListener(
      'mousedown',
      (event) => {
        if (event.button === 0 && document.pointerLockElement === document.body) this.inspect()
      },
      { signal },
    )
    surface.addEventListener(
      'pointerdown',
      (e) => {
        if (this.help || this.mode === 'approach' || (e.target as Element).closest('button,dialog,.stick'))
          return
        if (this.mode === 'ready' || this.mode === 'paused') {
          this.start()
          return
        }
        if (this.mode === 'walking' && !this.drag) return
        if (this.mode === 'intro' && (!e.isPrimary || e.button !== 0)) return
        pointer = e.pointerId
        x = e.clientX
        y = e.clientY
        surface.setPointerCapture(e.pointerId)
      },
      { signal },
    )
    surface.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerId !== pointer || !['intro', 'walking'].includes(this.mode)) return
        if (this.mode === 'intro') this.rotate(((x - e.clientX) * Math.PI) / Math.min(innerWidth, 800))
        else if (this.mode === 'walking' && this.drag)
          this.look((e.clientX - x) * lookSpeed.drag, (e.clientY - y) * lookSpeed.drag)
        x = e.clientX
        y = e.clientY
      },
      { signal },
    )
    surface.addEventListener(
      'lostpointercapture',
      (e) => {
        if (pointer === e.pointerId) pointer = undefined
      },
      { signal },
    )
    return () => {
      ctrl.abort()
      gsap.killTweensOf(this.focus)
      this.timeline.pause()
    }
  }
}
