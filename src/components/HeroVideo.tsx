"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, ChevronDown, MapPin, Pause, Play, X } from "lucide-react";
import { Stripes } from "./Marks";

const portraitRule = "(max-aspect-ratio: 9/10), (max-width: 699px) and (orientation: portrait)";

const mobileFirst = "/media/lote-movil.mp4?v=disco-rojo-1";
const mobileSecond = "/media/sembradora-movil.mp4?v=1";
const landscape = "/media/lote.mp4?v=6";

const clipProps = {
  muted: true,
  playsInline: true,
  preload: "none",
  style: { opacity: 0 },
  "aria-hidden": true,
  disablePictureInPicture: true,
  tabIndex: -1,
} as const;

function Cover({ suspended }: { suspended: boolean }) {
  const first = useRef<HTMLVideoElement>(null);
  const second = useRef<HTMLVideoElement>(null);
  const [running, setRunning] = useState(false);
  const [failed, setFailed] = useState(false);
  const controls = useRef<{ toggle: () => void; suspend: (value: boolean) => void } | null>(null);

  useEffect(() => {
    const main = first.current!;
    const extra = second.current!;
    const clips = [main, extra];
    const portrait = matchMedia(portraitRule);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const network = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let active = main;
    let visible = main.getBoundingClientRect().bottom > 0;
    let paused: boolean | null = null;
    let inDialog = false;
    let disposed = false;

    function canPlay() {
      return !disposed && visible && !document.hidden && !inDialog &&
        !(paused ?? (motion.matches || network?.saveData));
    }

    function play(clip: HTMLVideoElement) {
      active = clip;
      if (!canPlay()) return;
      clip.muted = true;
      void clip.play().catch(() => {
        if (disposed || active !== clip || !canPlay() || !clip.paused) return;
        if (clip === extra) {
          main.loop = true;
          play(main);
        } else {
          setRunning(false);
        }
      });
    }

    function sync() {
      const src = portrait.matches ? mobileFirst : landscape;
      if (main.hasAttribute("src") && main.getAttribute("src") !== src) {
        active = main;
        for (const clip of clips) {
          clip.pause();
          clip.style.opacity = "0";
          clip.removeAttribute("src");
          clip.load();
        }
        setFailed(false);
      }
      if (!canPlay()) {
        active.pause();
        setRunning(false);
        return;
      }
      if (!main.hasAttribute("src")) {
        main.loop = !portrait.matches;
        main.src = src;
      }
      play(active);
    }

    function onPlaying(event: Event) {
      if (event.target !== active || !canPlay()) return;
      // Conservamos el último cuadro hasta que el otro video se esté reproduciendo.
      for (const clip of clips) clip.style.opacity = clip === active ? "1" : "0";
      setRunning(true);
      setFailed(false);
      if (portrait.matches && !extra.hasAttribute("src")) {
        extra.preload = "auto";
        extra.src = mobileSecond;
      }
    }

    function onPaused(event: Event) {
      if (event.target === active && active.paused && !active.ended) setRunning(false);
    }

    function onEnded(event: Event) {
      if (event.target !== active) return;
      play(active === main && !extra.error && portrait.matches ? extra : main);
    }

    function onError(event: Event) {
      if (event.target === extra) {
        main.loop = true;
        if (active === extra) play(main);
      } else {
        setRunning(false);
        setFailed(true);
      }
    }

    controls.current = {
      toggle() {
        paused = !active.paused;
        sync();
      },
      suspend(value) {
        inDialog = value;
        sync();
      },
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(main);
    for (const clip of clips) {
      clip.addEventListener("playing", onPlaying);
      clip.addEventListener("pause", onPaused);
      clip.addEventListener("ended", onEnded);
      clip.addEventListener("error", onError);
    }
    portrait.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      disposed = true;
      controls.current = null;
      observer.disconnect();
      for (const clip of clips) {
        clip.removeEventListener("playing", onPlaying);
        clip.removeEventListener("pause", onPaused);
        clip.removeEventListener("ended", onEnded);
        clip.removeEventListener("error", onError);
        clip.pause();
      }
      portrait.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    controls.current?.suspend(suspended);
  }, [suspended]);

  const label = running ? "Pausar video de portada" : "Reproducir video de portada";

  return (
    <>
      <div className="cover">
        <picture>
          <source media={portraitRule} srcSet="/media/lote-movil.jpg?v=disco-rojo-1" />
          <Image
            src="/media/lote.jpg?v=6"
            alt="Barre-rastrojos Charrúa trabajando en la línea de siembra, ilustración de campaña"
            fill
            fetchPriority="high"
            loading="eager"
            unoptimized
          />
        </picture>
        <video {...clipProps} ref={first} hidden={failed} />
        <video {...clipProps} ref={second} hidden={failed} />
      </div>
      {!failed && (
        <button
          type="button"
          className="motion-toggle"
          aria-label={label}
          title={label}
          onClick={() => controls.current?.toggle()}
        >
          {running ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
        </button>
      )}
    </>
  );
}

export default function HeroVideo() {
  const modal = useRef<HTMLDialogElement>(null);

  const [showFilm, setShowFilm] = useState(false);
  const [failed, setFailed] = useState(false);

  function play() {
    modal.current?.showModal();
    setShowFilm(true);
  }

  return (
    <section id="inicio" aria-labelledby="portada" className="hero">
      <Cover suspended={showFilm} />
      <div className="wrap intro">
        <p className="kicker">
          <Stripes /> Siembra directa de precisión
        </p>
        <h1 id="portada">
          Ingeniería que
          <br />
          <em>rinde en el lote.</em>
        </h1>
        <p className="deck">
          Barre-rastrojos y cuerpos acondicionadores de suelos para todas las marcas de sembradoras.
        </p>
        <div className="hero-links">
          <a href="#productos" className="btn primary">
            Ver implementos <ArrowDown size={19} />
          </a>
          <button type="button" onClick={play} className="watch" aria-haspopup="dialog">
            <span>
              <Play fill="currentColor" size={15} />
            </span>
            Ver en acción
          </button>
        </div>
      </div>
      <div className="wrap bottom-line">
        <span className="origin">
          <MapPin size={16} strokeWidth={1.8} /> <span>Río Tercero<span className="hidden min-[400px]:inline">, Córdoba</span></span>
          <span className="hidden sm:inline"> · Argentina</span>
        </span>
        <a className="figure-link" href="#barre-rastrojos" aria-label="Explorar el barre-rastrojos">
          <span className="target-mark" aria-hidden="true" />
          <span className="figure-name">
            Barre-rastrojos <ArrowUpRight size={16} />
          </span>
        </a>
      </div>
      <a className="scroll-hint" href="#productos" aria-label="Bajar al catálogo de implementos">
        <ChevronDown size={32} strokeWidth={2.2} aria-hidden="true" />
      </a>
      <dialog
        ref={modal}
        aria-label="Barre-rastrojos en acción"
        className="film"
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close();
        }}
        onClose={() => {
          setShowFilm(false);
          setFailed(false);
        }}
      >
        <div className="film-frame">
          <div className="film-tools">
            <span>
              Barre-rastrojos <span className="opacity-60"> / A campo</span>
            </span>
            <button aria-label="Cerrar video" onClick={() => modal.current?.close()}>
              <X />
            </button>
          </div>
          {showFilm && !failed && (
            <video
              autoPlay
              muted
              loop
              playsInline
              controls
              aria-label="El disco desplaza los restos vegetales al avanzar la sembradora"
              src="/media/hero-campo.mp4"
              poster="/media/hero-poster.jpg"
              onError={() => setFailed(true)}
            />
          )}
          {failed && (
            <div className="p-8">
              No se pudo cargar el video.{" "}
              <button className="underline" onClick={() => setFailed(false)}>
                Volver a intentar
              </button>
            </div>
          )}
          <a href="#barre-rastrojos" className="inline-link" onClick={() => modal.current?.close()}>
            Conocé el implemento <ArrowUpRight size={18} />
          </a>
        </div>
      </dialog>
    </section>
  );
}
