import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type KeyboardEvent } from "react";
import { Box, Maximize2, Minimize2, Minus, Pause, Play, Plus, RotateCcw, X } from "lucide-react";
import { angles, makeRenderer, mount } from "./motor.mjs";
import css from "./viewer.module.css";

// Centros y zonas de interacción según la vista de estudio de 1536 × 1024.
const pieces = [
  { name: "Rodillo", x: 194, y: 786, speed: 1.28, body: "Empareja la superficie de la franja antes de la siembra." },
  { name: "Discos", x: 536, y: 635, speed: 1.09, body: "Los discos ondulados acondicionan la tierra a ambos lados del surco." },
  { name: "Púa", x: 735, y: 568, speed: 0, body: "Trabaja la franja de siembra y conserva la cobertura entre hileras." },
  { name: "Cuchilla", x: 951, y: 480, speed: .99, body: "Corta los restos vegetales y abre el paso para la púa." },
  { name: "Resorte", x: 1212, y: 322, speed: 2.35, body: "Permite que el brazo de la cuchilla acompañe el relieve del terreno." },
  { name: "Barre-rastrojos", x: 1343, y: 515, speed: 1.41, body: "El disco dentado aparta el rastrojo antes del paso de la cuchilla." },
];
const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));
const motionQuery = "(prefers-reduced-motion: reduce)";
const reduced = () => window.matchMedia(motionQuery).matches;
const subscribeReduced = (onChange: () => void) => {
  const mq = window.matchMedia(motionQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
function partAt(event: PointerEvent<HTMLDivElement>) {
  const button = (event.target as Element).closest<HTMLElement>("[data-part]");
  if (button) return Number(button.dataset.part);
  const rect = event.currentTarget.getBoundingClientRect();
  const x = 1536 * (event.clientX - rect.left) / rect.width;
  const y = 1024 * (event.clientY - rect.top) / rect.height;
  const inside = (a: number, b: number, c: number, d: number, k = 0) =>
    ((x - a + k * (y - b)) / c) ** 2 + ((y - b) / d) ** 2 < 1;
  if (inside(1334, 529, 124, 141, .2)) return 5;
  if (x > 1157 && x < 1275 && y > 177 && y < 466) return 4;
  if (y > 369 && y < 823 && Math.abs(x - 720 - Math.max(0, y - 537) * .19) < 46) return 2;
  if (inside(988, 560, 150, 205, .16) || (x > 1005 && x < 1185 && Math.abs(y - 590 + (x - 1004) * .86) < 45)) return 3;
  if (inside(241, 806, 199, 160, -.4)) return 0;
  if (inside(535, 684, 193, 188)) return 1;
  return -1;
}
type Point = { x: number; y: number };
type Drag = Point & { start: Point; id: number; moved: boolean; pointer: number };
const makePose = (id: number) => ({
  yaw: angles[id]?.[0] ?? 0, pitch: angles[id]?.[1] ?? 0, spin: 0, time: 0, x: 0, y: 0,
});

export default function ConditionerViewer({ image }: { image: string }) {
  const root = useRef<HTMLElement>(null);
  const expand = useRef<HTMLButtonElement>(null);
  const original = useRef<HTMLImageElement>(null);
  const assembly = useRef<HTMLCanvasElement>(null);
  const single = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const pose = useRef(makePose(-1));
  const drag = useRef<Drag | null>(null);
  const draw = useRef<ReturnType<typeof mount> | null>(null);
  const render = useRef<ReturnType<typeof makeRenderer> | null>(null);
  const redraw = useRef<() => void>(() => {});
  const theta = useRef(pieces.map(() => 0));
  const [active, setActive] = useState(-1);
  const [hover, setHover] = useState(-1);
  const prefersReduced = useSyncExternalStore(subscribeReduced, reduced, () => true);
  const [motionPref, setMotionPref] = useState<boolean | null>(null);
  const motion = motionPref ?? !prefersReduced;
  const [zoom, setZoom] = useState(100);
  const [large, setLarge] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const current = pieces[active];
  const preview = active < 0 && hover >= 0;
  const action = motion ? "Pausar" : current ? "Giro automático" : "Ver en movimiento";

  useEffect(() => {
    const element = root.current!;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    const sync = () => setLarge(document.fullscreenElement === element);
    document.addEventListener("fullscreenchange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("fullscreenchange", sync);
    };
  }, []);

  useEffect(() => {
    if (!large) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" && !document.fullscreenElement) {
        setLarge(false);
        expand.current?.focus({ preventScroll: true });
      }
      if (event.key !== "Tab") return;
      const buttons = root.current?.querySelectorAll<HTMLElement>("button:not(:disabled),canvas[tabindex='0']");
      if (!buttons?.length) return;
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", key);
    };
  }, [large]);

  useEffect(() => {
    if (!visible || !ready || failed) return;
    const canvas = assembly.current!, model = single.current!;
    const whole = active < 0;
    const animating = motion || (whole && hover >= 0 && !reduced());
    if (whole && !animating) return;
    let request = 0, last = 0;
    const shouldLoop = motion || (whole && hover >= 0 && hover !== 2);
    function schedule() {
      if (!request && !document.hidden) request = requestAnimationFrame(paint);
    }
    function paint(now: number) {
      request = 0;
      if (document.hidden) return;
      if (last && now - last < (whole && motion ? 31 : 21) && shouldLoop) { schedule(); return; }
      const dt = last ? Math.min(.08, (now - last) / 1000) : 0;
      last = now;
      try {
        if (whole) {
          draw.current ??= mount(canvas, original.current!, () => document.createElement("canvas"));
          const enabled = pieces.map((p, index) => {
            const run = (motion || index === hover) && index !== 2;
            if (run) theta.current[index] += dt * p.speed;
            return run;
          });
          draw.current(enabled, theta.current, motion ? -1 : hover, motion ? 0 : 1);
        } else {
          const p = pose.current;
          if (motion) {
            p.time += dt; p.yaw += dt * .42;
            if (active !== 4) p.spin -= dt * pieces[active].speed * .44;
          }
          const compression = active === 4 ? (1 - Math.cos(p.time * 2.26)) * .39 : 0;
          const moving = motion || !!drag.current;
          const n = Math.round(clamp(model.clientWidth * (moving ? 1.45 : 2), 230, moving ? 760 : 1280));
          if (model.width !== n) model.width = model.height = n;
          render.current ??= makeRenderer();
          const pixels = render.current(active, n, p.yaw, p.pitch, p.spin, zoom / 100, compression);
          model.getContext("2d")!.putImageData(new ImageData(pixels, n, n), 0, 0);
        }
      } catch {
        setFailed(true);
        return;
      }
      if (shouldLoop) schedule();
    }
    redraw.current = schedule;
    const resize = new ResizeObserver(schedule);
    resize.observe(frame.current!);
    document.addEventListener("visibilitychange", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(request);
      redraw.current = () => {};
      resize.disconnect();
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [visible, ready, active, motion, hover, zoom, failed]);

  function reset(id = active) {
    drag.current = null;
    pose.current = makePose(id);
    if (sheet.current) sheet.current.style.translate = "";
    setZoom(100); setHover(-1); setMotionPref(null);
    redraw.current();
  }
  function select(id: number, keyboard = false) {
    reset(id);
    setActive(id);
    if (keyboard) requestAnimationFrame(() => {
      if (id >= 0) single.current?.focus({ preventScroll: true });
      else root.current?.querySelector<HTMLElement>('[data-part="' + active + '"]')?.focus({ preventScroll: true });
    });
  }
  async function toggleScreen() {
    if (document.fullscreenElement) { await document.exitFullscreen(); return; }
    if (large) { setLarge(false); return; }
    if (document.fullscreenEnabled && root.current?.requestFullscreen) {
      try { await root.current.requestFullscreen(); return; } catch { /* Usar la vista ampliada de la página. */ }
    }
    setLarge(true);
    expand.current?.focus({ preventScroll: true });
  }
  function magnify(change: number) {
    const value = clamp(zoom + change, 80, current ? 220 : 260);
    setZoom(value);
    if (value <= 100 || change < 0) {
      pose.current.x = pose.current.y = 0;
      if (sheet.current) sheet.current.style.translate = "";
    }
  }
  function down(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary || (event.target as Element).closest("button")) return;
    const start = { x: event.clientX, y: event.clientY };
    drag.current = { ...start, start, id: current ? -1 : partAt(event), pointer: event.pointerId, moved: false };
    if (current) setMotionPref(false);
    if (current || zoom > 100) event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) {
      if (!current && event.pointerType === "mouse") setHover(partAt(event));
      return;
    }
    if (d.pointer !== event.pointerId) return;
    if (Math.hypot(d.start.x - event.clientX, d.start.y - event.clientY) > 6) d.moved = true;
    const dx = event.clientX - d.x, dy = event.clientY - d.y;
    const p = pose.current;
    if (current) {
      const factor = 4 / Math.max(150, single.current!.clientWidth);
      p.yaw += dx * factor; p.pitch = clamp(p.pitch + dy * factor, -1.51, 1.51);
      redraw.current();
    } else if (d.moved && zoom > 100 && sheet.current) {
      const el = sheet.current;
      const max = (zoom - 100) / 200;
      p.x = clamp(p.x + dx, -el.clientWidth * max, el.clientWidth * max);
      p.y = clamp(p.y + dy, -el.clientHeight * max, el.clientHeight * max);
      el.style.translate = p.x + "px " + p.y + "px";
      setHover(-1);
    }
    d.x = event.clientX; d.y = event.clientY;
  }
  function up(event: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.pointer !== event.pointerId) return;
    drag.current = null;
    if (event.type === "pointerup" && !d.moved && d.id >= 0) select(d.id);
    else redraw.current();
  }
  function keys(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && !large && current) { select(-1, true); return; }
    if (event.key === "+" || event.key === "=") magnify(20);
    if (event.key === "-") magnify(-20);
    if (!current || !event.key.startsWith("Arrow")) return;
    event.preventDefault();
    setMotionPref(false);
    const p = pose.current;
    p.yaw += event.key === "ArrowRight" ? .16 : event.key === "ArrowLeft" ? -.16 : 0;
    p.pitch = clamp(p.pitch + (event.key === "ArrowDown" ? .16 : event.key === "ArrowUp" ? -.16 : 0), -1.51, 1.51);
    redraw.current();
  }

  if (failed) return (
    <figure className={css.fallback}>
      <Image src={image} alt="Cuerpo acondicionador de suelos" width={1536} height={1024} unoptimized />
      <figcaption>Vista del conjunto. <a href={image} target="_blank" rel="noreferrer">Ampliar imagen</a></figcaption>
    </figure>
  );

  return (
    <figure ref={root} className={css.viewer} data-large={large} onKeyDown={keys}
      aria-label="Explorador 3D del cuerpo acondicionador de suelos">
      <div className={css.toolbar}>
        {current ? (
          <button type="button" className={css.back} onClick={(e) => select(-1, !e.detail)}>
            <X size={17} /> Ver conjunto
          </button>
        ) : (
          <div className={css.label}><Box size={19} /> <span>Explorá en </span>3D</div>
        )}
        <button type="button" className={css.play} aria-pressed={motion} onClick={() => { setHover(-1); setMotionPref(!motion); }}>
          {motion ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
          <span>{action}</span>
        </button>
        <button type="button" ref={expand} className={css.expand} aria-label={large ? "Cerrar pantalla completa" : "Pantalla completa"} onClick={toggleScreen}>
          {large ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>
      </div>
      <div className={css.frame} ref={frame} data-zoom={zoom > 100} data-detail={!!current}>
        <div ref={sheet} className={css.sheet} hidden={!!current} data-hot={preview} data-play={motion}
          onPointerMove={move} onPointerDown={down} onPointerCancel={up} onPointerUp={up}
          onLostPointerCapture={up}
          onPointerLeave={() => { setHover(-1); if (zoom <= 100) drag.current = null; }}
          style={{ transform: "scale(" + zoom / 100 * (preview && !motion ? 1.036 : 1) + ")" }}>
          <Image src={image} ref={original} width={1536} height={1024} unoptimized loading="eager"
            alt="Vista de estudio del acondicionador" draggable={false} onLoad={() => setReady(true)} />
          <canvas ref={assembly} width={1536} height={1024} className={css.assembly} aria-hidden="true"
            data-on={ready && (motion || preview)} />
          {pieces.map((part, i) => (
            <button type="button" key={part.name} className={css.pin} data-part={i} data-active={hover === i}
              aria-label={"Ver " + part.name.toLowerCase() + " en 3D"}
              style={{ left: part.x / 15.36 + "%", top: part.y / 10.24 + "%", scale: String(100 / zoom) }}
              onClick={(e) => select(i, !e.detail)} onFocus={(e) => { if (e.target.matches(":focus-visible")) setHover(i); }}
              onBlur={() => setHover(-1)}>
              <span><Plus size={17} strokeWidth={2.6} /></span>
            </button>
          ))}
        </div>
        <div className={css.modelView} hidden={!current}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}>
          <canvas ref={single} className={css.model} width={560} height={560} tabIndex={current ? 0 : -1}
            aria-label={current?.name + " en 3D. Arrastrá o usá las flechas para girar."} role="img" />
        </div>
      </div>
      <div className={css.controls}>
        <span className={css.hint}>
          {current ? "Arrastrá para girar" : preview ? pieces[hover].name : motion ? "Conjunto en movimiento" :
            <><span>Pasá el mouse o hacé clic en una pieza</span><span>Tocá una pieza</span></>}
        </span>
        <div className={css.zoom}>
          <button type="button" aria-label="Alejar" disabled={zoom <= 80} onClick={() => magnify(-20)}><Minus size={17} /></button>
          <output aria-label="Zoom">{zoom}%</output>
          <button type="button" aria-label="Acercar" disabled={zoom >= (current ? 220 : 260)} onClick={() => magnify(20)}><Plus size={17} /></button>
        </div>
        <button type="button" className={css.reset} aria-label="Restablecer vista" onClick={() => reset()}><RotateCcw size={16} /></button>
      </div>
      <figcaption aria-live="polite" className={css.caption} hidden={!current}>
        {current && <><strong>{current.name}</strong> {current.body}</>}
      </figcaption>
      <div className={css.parts} role="group" aria-label="Elegí una pieza">
        {pieces.map((part, i) => (
          <button key={part.name} type="button" aria-pressed={i === active} data-hot={hover === i}
            aria-label={part.name + ", vista 3D"}
            onPointerEnter={e => { if (e.pointerType === "mouse" && !current) setHover(i); }}
            onPointerLeave={() => setHover(-1)} onFocus={() => { if (!current) setHover(i); }} onBlur={() => setHover(-1)}
            onClick={e => select(i === active ? -1 : i, !e.detail)}>
            <Image src={"/explorador/" + i + ".webp"} alt="" width={130} height={130} unoptimized draggable={false} />
            <span>{part.name}</span>
          </button>
        ))}
      </div>
    </figure>
  );
}
