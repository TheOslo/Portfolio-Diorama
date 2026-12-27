import { useEffect, useReducer, useRef, useState, type PointerEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { Canvas } from '@react-three/fiber'
import { VSMShadowMap } from 'three'
import '@fontsource-variable/dm-sans'
import './style.css'
import Scene from './Scene'
import { Camera } from './Camera'
import { Tour, touch } from './tour'

const icons = {
  controls: (
    <>
      <path d="M7.5 5.5h9c2.2 0 3.6 1.4 4.2 4l1.2 6c.7 3.6-2.3 4.7-4.5 2.4L15 15.5H9l-2.4 2.4c-2.2 2.3-5.2 1.2-4.5-2.4l1.2-6c.6-2.6 2-4 4.2-4Z" />
      <path d="M6 10.5h4M8 8.5v4M15 11.5h.01M18 9.5h.01" strokeWidth="2" />
    </>
  ),
  fullscreen: <path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" />,
  exit: <path d="M9 4v5H4m11-5v5h5m0 6h-5v5m-6 0v-5H4" />,
  play: (
    <path d="M6 4.8q0-2 1.8-1l12 7.2q1.6 1 0 2l-12 7.2Q6 21.2 6 19.2Z" fill="currentColor" stroke="none" />
  ),
  rotate: (
    <path d="M8 7C4.5 7.6 2 9 2 11c0 2.5 4.5 4.5 10 4.5s10-2 10-4.5c0-2-2.5-3.4-6-4M9 12l3.5 3.5L9 19" />
  ),
  skip: <path d="m5 6 8 6-8 6V6Zm13 0v12" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  reset: <path d="M4 5v5h5M4 10a8.2 8.2 0 1 1 1.3 7" />,
  pause: <path d="M8 5v14m8-14v14" strokeWidth="3" />,
  pin: (
    <>
      <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
}
function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name]}
    </svg>
  )
}
function Stick({ tour }: { tour: Tour }) {
  function move(e: PointerEvent<HTMLDivElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const bounds = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - bounds.left - bounds.width / 2,
      y = e.clientY - bounds.top - bounds.height / 2
    const distance = Math.max(Math.hypot(x, y), 36)
    tour.stick = { x: x / distance, y: y / distance }
    e.currentTarget.style.setProperty('--move', `translate(${tour.stick.x * 36}px,${tour.stick.y * 36}px)`)
    tour.redraw()
  }
  return (
    <div
      className="stick"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        move(e)
      }}
      onPointerMove={move}
      onLostPointerCapture={(e) => {
        tour.stick = { x: 0, y: 0 }
        e.currentTarget.style.removeProperty('--move')
      }}
    />
  )
}
function App() {
  const [tour] = useState(() => new Tour())
  const [, render] = useReducer((n) => n + 1, 0)
  const dialog = useRef<HTMLDialogElement>(null)
  const [loaded, setLoaded] = useState(false)
  const [full, setFull] = useState(false)
  const intro = tour.mode === 'intro',
    approaching = tour.mode === 'approach',
    walking = tour.mode === 'walking',
    inspecting = tour.mode === 'inspecting' || tour.mode === 'returning'
  useEffect(() => {
    tour.onChange = render
    const update = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', update)
    const unbind = loaded ? tour.bind() : () => {}
    return () => {
      document.removeEventListener('fullscreenchange', update)
      unbind()
    }
  }, [tour, loaded])
  return (
    <main className={intro ? 'overview' : tour.mode}>
      <div className="scene">
        <Canvas
          shadows={{ type: VSMShadowMap }}
          dpr={[1, touch ? 1.25 : 1.5]}
          frameloop="demand"
          gl={{ antialias: true, alpha: true }}
          camera={{ near: 0.04, far: 540 }}
          fallback={
            <p className="fallback">
              This walk-through needs WebGL 2. Enable hardware acceleration or try another browser.
            </p>
          }
        >
          <Scene onReady={setLoaded} />
          <Camera tour={tour} />
        </Canvas>
      </div>
      <header inert={approaching}>
        {intro || approaching ? (
          <div className="brand">
            <img src="/house.svg" alt="" />
            Open House
          </div>
        ) : (
          <div className="location glass">
            <Icon name="pin" />
            <span id="location">West walkway</span>
          </div>
        )}
        <div className="actions">
          {!walking && !inspecting && (
            <>
              <button
                className="glass"
                onClick={() => {
                  tour.help = true
                  dialog.current?.showModal()
                }}
              >
                <Icon name="controls" />
                Controls
              </button>
              {document.fullscreenEnabled && (
                <button
                  className="glass circle"
                  aria-label={full ? 'Exit fullscreen' : 'Enter fullscreen'}
                  onClick={() =>
                    full ? document.exitFullscreen() : document.documentElement.requestFullscreen()
                  }
                >
                  <Icon name={full ? 'exit' : 'fullscreen'} />
                </button>
              )}
            </>
          )}
          {inspecting && (
            <button className="glass" onClick={tour.leaveInspection} disabled={tour.mode === 'returning'}>
              <Icon name="close" /> Back to walk
            </button>
          )}
          {walking && (
            <button className="glass" onClick={tour.pause}>
              {touch ? <Icon name="pause" /> : 'Esc'} Pause
            </button>
          )}
        </div>
      </header>
      {intro || approaching ? (
        <div className="intro" inert={approaching}>
          <h1>Creative Developer</h1>
          <p>Welcome to my little corner of the internet.</p>
          <button disabled={!loaded} className="primary explore" onClick={() => tour.explore()}>
            <Icon name="play" />
            {!loaded ? 'Loading island…' : touch ? 'Tap to explore' : 'Click to explore'}
          </button>
        </div>
      ) : null}
      {!walking && !inspecting && (
        <div className="compass" aria-label="North compass">
          <svg viewBox="-32 -32 64 64" fill="currentColor" aria-hidden>
            <circle r="21" fill="none" stroke="currentColor" strokeOpacity=".35" />
            <path d="M0-17 5 6 0 3 -5 6Z" />
            <path d="M0 17 5 6 0 3 -5 6Z" opacity=".35" />
            <text y="-24" textAnchor="middle">
              N
            </text>
          </svg>
        </div>
      )}
      {intro || approaching ? (
        <>
          <span className="rotate-hint">
            <Icon name="rotate" />
            Drag to rotate
          </span>
          <button disabled={!loaded} key="skip" className="corner skip" onClick={() => tour.skip()}>
            Skip intro
            <Icon name="skip" />
          </button>
        </>
      ) : inspecting ? null : walking ? (
        <>
          <span className={tour.canInspect ? 'dot focus-dot' : 'dot'} />
          {tour.canInspect && (
            <button className="inspect primary" onClick={tour.inspect} aria-label="Inspect plate">
              {!touch && <kbd>E</kbd>} Inspect plate
            </button>
          )}
          {touch ? (
            <Stick tour={tour} />
          ) : (
            tour.drag && !tour.canInspect && <span className="guide glass">Drag to look around</span>
          )}
        </>
      ) : (
        <>
          <div className="prompt">
            <button className="primary" onClick={() => tour.start()}>
              <Icon name="controls" />
              {tour.mode === 'paused' ? 'Resume walk' : touch ? 'Tap to look around' : 'Click to look around'}
            </button>
            <span>
              {touch ? 'Use the stick to move · Drag to look' : 'WASD or arrows to move · Mouse to look'}
            </span>
          </div>
          <button key="replay" className="corner glass" onClick={() => tour.replay()}>
            <Icon name="reset" />
            Replay intro
          </button>
        </>
      )}
      <dialog
        ref={dialog}
        onClose={() => {
          tour.help = false
        }}
        aria-labelledby="help"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <div className="help">
          <button className="circle" aria-label="Close controls" onClick={() => dialog.current?.close()}>
            <Icon name="close" />
          </button>
          <h2 id="help">Controls</h2>
          <dl>
            {(touch
              ? [
                  ['Rotate island', 'Drag sideways'],
                  ['Approach', 'Tap to explore'],
                  ['Start walking', 'Tap the scene'],
                  ['Move', 'Left stick'],
                  ['Look around', 'Drag the scene'],
                  ['Inspect plate', 'Tap the prompt'],
                  ['Release controls', 'Pause'],
                ]
              : [
                  ['Rotate island', 'Drag or ← →'],
                  ['Reset view', 'Home'],
                  ['Approach', 'Click or Enter'],
                  ['Skip intro', 'End'],
                  ['Start walking', 'Click or Enter'],
                  ['Move', 'WASD or arrow keys'],
                  ['Look around', 'Mouse or I J K L'],
                  ['Inspect plate', 'Click or E'],
                  ['Back or pause', 'Esc'],
                ]
            ).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p>
            The front door is open. Walk straight through to the bedroom, or turn left for the kitchen and
            right for the lounge.
          </p>
        </div>
      </dialog>
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
