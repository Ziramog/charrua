"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { ArrowRight, ArrowUpRight, Maximize2, Minus, Plus, X } from "lucide-react";
import { parts, products, type Choice } from "@/data/products";
import { Stripes } from "./Marks";

const ConditionerViewer = dynamic(() => import("./acondicionador/ConditionerViewer"), {
  loading: () => (
    <div className="conditioner-loading">
      <Image alt="Cuerpo acondicionador de suelos" src="/editorial/suelo.webp" width={1536} height={1024} unoptimized />
    </div>
  ),
});

type Product = (typeof products)[number];
type Select = { onChoose: (choice: Choice) => void };

function ProductDetail({ item, onChoose }: Select & { item: Product }) {
  const [detail, setDetail] = useState<number | null>(0);
  const closeUp = useRef<HTMLDialogElement>(null);

  const interactive = item.slug === "cuerpo-acondicionador";
  return (
    <article className={interactive ? "product-details with-explorer" : "product-details"}>
      {interactive ? (
        <ConditionerViewer image={item.image} />
      ) : (
        <figure className="studio">
          <div
            className="drawing"
            style={{ aspectRatio: item.aspect, maxWidth: item.aspect === 1 ? "70%" : "93%" }}
          >
            <Image
              src={item.image}
              alt={"Vista conceptual del " + item.name}
              fill
              unoptimized
              className="object-contain"
            />
            {item.points.map((part, i) => (
              <button
                type="button"
                className="marker"
                aria-label={"Detalle de " + part.title}
                aria-pressed={detail === i}
                key={part.title}
                style={{ left: part.x + "%", top: part.y + "%" }}
                onClick={() => setDetail(i)}
              >
                <span>0{i + 1}</span>
              </button>
            ))}
          </div>
          <figcaption className="studio-caption">
            <span>
              <span className="desktop-legend">Vista conceptual</span>
              <span className="mobile-legend" aria-live="polite">
                {detail === null ? "Vista conceptual" : "0" + (detail + 1) + " · " + item.points[detail].title}
              </span>
            </span>
            <button
              type="button"
              onClick={() => closeUp.current?.showModal()}
              aria-label="Ampliar vista"
              aria-haspopup="dialog"
            >
              <Maximize2 size={18} />
            </button>
          </figcaption>
        </figure>
      )}
      <div className="details">
        <div className="product-tag">
          <span />
          {item.tag}
        </div>
        <h3>{item.name}</h3>
        <p>{item.description}</p>
        <div className="callouts">
          {item.points.map((part, i) => (
            <div key={part.title} className="part">
              <button
                type="button"
                aria-expanded={detail === i}
                aria-controls={"part-" + i}
                onClick={() => setDetail(detail === i ? null : i)}
              >
                <span>0{i + 1}</span>
                {part.title}
                {detail === i ? <Minus size={17} /> : <Plus size={17} />}
              </button>
              <div className="part-info" id={"part-" + i} aria-hidden={detail !== i}>
                <p>{part.body}</p>
              </div>
            </div>
          ))}
        </div>
        <a className="btn primary" href="#cotizador" onClick={() => onChoose(item.slug)}>
          Cotizar este implemento <ArrowRight size={18} />
        </a>
      </div>
      {!interactive && (
        <dialog
          ref={closeUp}
          className="zoom"
          aria-label={item.name}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeUp.current?.close();
          }}
        >
          <div>
            <button
              aria-label="Cerrar ampliación"
              className="close-zoom"
              onClick={() => closeUp.current?.close()}
            >
              <X />
            </button>
            <Image src={item.image} width={1200} height={1200 / item.aspect} alt={item.name} unoptimized />
            <p>{item.name} · Vista conceptual</p>
          </div>
        </dialog>
      )}
    </article>
  );
}

export default function ProductShowcase({ onChoose }: Select) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const syncProduct = () => {
      const index = products.findIndex((p) => window.location.hash === "#" + p.slug);
      if (index >= 0) setActive(index);
    };
    syncProduct();
    window.addEventListener("hashchange", syncProduct);
    return () => window.removeEventListener("hashchange", syncProduct);
  }, []);

  return (
    <>
      <section id="productos" className="wrap relative section-pad">
        {products.map((p) => (
          <span key={p.slug} id={p.slug} className="absolute top-0" />
        ))}
        <div className="catalog-head">
          <div>
            <p className="kicker">
              <Stripes /> Línea de siembra
            </p>
            <h2 className="title">Implementos</h2>
          </div>
          <div className="switcher" role="group" aria-label="Elegí un implemento para explorar">
            {products.map((item, i) => (
              <button
                key={item.slug}
                aria-pressed={active === i}
                onClick={() => {
                  setActive(i);
                  window.history.replaceState(null, "", "#" + item.slug);
                }}
              >
                {item.short}
                {item.slug === "cuerpo-acondicionador" && <span className="explorer-label">3D</span>}
              </button>
            ))}
          </div>
        </div>
        <ProductDetail key={active} item={products[active]} onChoose={onChoose} />
      </section>

      <section id="repuestos">
        <div className="support-visual">
          <Image
            src="/editorial/fabrica.webp"
            alt="Aplicación de la marca Charrúa sobre el chasis"
            fill
            unoptimized
          />
        </div>
        <div className="wrap">
          <div className="support-text">
            <p className="kicker">
              <Stripes /> {parts.tag}
            </p>
            <h2 className="title">{parts.name}</h2>
            <p>{parts.description}</p>
            <a href="#cotizador" className="inline-link" onClick={() => onChoose(parts.slug)}>
              Consultar repuestos <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
