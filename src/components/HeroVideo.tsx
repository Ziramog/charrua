"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, MapPin, Pause, Play, X } from "lucide-react";
import { Stripes } from "./Marks";

const portraitRule = "(max-aspect-ratio: 9/10), (max-width: 699px) and (orientation: portrait)";

function Cover({ suspended }: { suspended: boolean }) {
  const player = useRef<HTMLVideoElement>(null);
  const [running, setRunning] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState<boolean | null>(null);

  useEffect(() => {
    const el = player.current!;
    const portrait = matchMedia(portraitRule);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const network = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let visible = el.getBoundingClientRect().bottom > 0;

    // No pedimos el MP4 antes de conocer el encuadre y las preferencias del dispositivo.
    function sync() {
      const src = portrait.matches ? "/media/lote-movil.mp4?v=6" : "/media/lote.mp4?v=6";
      // El póster ya cambia por CSS si se gira el teléfono con el video en pausa.
      if (el.hasAttribute("src") && el.getAttribute("src") !== src) {
        el.pause();
        el.removeAttribute("src");
        el.load();
        setRunning(false);
        setFailed(false);
      }
      const manualOnly = motion.matches || network?.saveData;
      if ((paused ?? manualOnly) || suspended || !visible || document.hidden) {
        el.pause();
        return;
      }
      if (el.getAttribute("src") !== src) {
        el.src = src;
        el.muted = true;
      }
      void el.play().catch(() => {
        // Si el navegador bloquea autoplay, sigue disponible el botón de reproducción.
        if (el.paused) setRunning(false);
      });
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    portrait.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer.disconnect();
      portrait.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [paused, suspended]);

  const label = running ? "Pausar video de portada" : "Reproducir video de portada";

  return (
    <>
      <div className="cover">
        <picture>
          <source media={portraitRule} srcSet="/media/lote-movil.jpg?v=6" />
          <Image
            src="/media/lote.jpg?v=6"
            alt="Barre-rastrojos Charrúa trabajando en la línea de siembra, ilustración de campaña"
            fill
            fetchPriority="high"
            loading="eager"
            unoptimized
          />
        </picture>
        <video
          ref={player}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          disablePictureInPicture
          tabIndex={-1}
          onPlaying={() => {
            setRunning(true);
            setFailed(false);
          }}
          onPause={() => setRunning(false)}
          onError={() => setFailed(true)}
          hidden={failed}
        />
      </div>
      {!failed && (
        <button
          type="button"
          className="motion-toggle"
          aria-label={label}
          title={label}
          onClick={() => {
            if (running) {
              player.current?.pause();
              setPaused(true);
            } else {
              setPaused(false);
              if (player.current?.src) void player.current.play().catch(() => setRunning(false));
            }
          }}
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
          <MapPin size={16} strokeWidth={1.8} /> Río Tercero, Córdoba
          <span className="hidden sm:inline"> · Argentina</span>
        </span>
        <a className="figure-link" href="#barre-rastrojos" aria-label="Explorar el barre-rastrojos">
          <span className="target-mark" aria-hidden="true" />
          <span className="figure-name">
            Barre-rastrojos <ArrowUpRight size={16} />
          </span>
        </a>
      </div>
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
