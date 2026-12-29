"use client";

import { useRef, useState } from "react";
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

function ProductDetail({
  item,
  index,
  onChoose,
}: Select & { item: Product; index: number }) {
  const [detail, setDetail] = useState<number | null>(index === 0 ? 0 : null);
  const closeUp = useRef<HTMLDialogElement>(null);

  const interactive = item.slug === "cuerpo-acondicionador";
  const reversed = index % 2 === 1;
  const classes = [
    "product-details",
    interactive && "with-explorer",
    reversed && "is-reversed",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article id={item.slug} className={classes}>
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
          {interactive && <b className="explorer-label">3D</b>}
        </div>
        <h3>{item.name}</h3>
        <p>{item.description}</p>
        <div className="callouts">
          {item.points.map((part, i) => {
            const partId = item.slug + "-part-" + i;
            return (
              <div key={part.title} className="part">
                <button
                  type="button"
                  aria-expanded={detail === i}
                  aria-controls={partId}
                  onClick={() => setDetail(detail === i ? null : i)}
                >
                  <span>0{i + 1}</span>
                  {part.title}
                  {detail === i ? <Minus size={17} /> : <Plus size={17} />}
                </button>
                <div className="part-info" id={partId} aria-hidden={detail !== i}>
                  <p>{part.body}</p>
                </div>
              </div>
            );
          })}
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
  return (
    <>
      <section id="productos" className="wrap section-pad">
        <div className="catalog-head">
          <div>
            <p className="kicker">
              <Stripes /> Línea de siembra
            </p>
            <h2 className="title">Implementos</h2>
          </div>
          <p className="catalog-note">
            Dos soluciones para la línea de siembra, adaptables a todas las marcas de sembradoras.
          </p>
        </div>
        <div className="catalog-list">
          {products.map((item, i) => (
            <ProductDetail key={item.slug} item={item} index={i} onChoose={onChoose} />
          ))}
        </div>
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
