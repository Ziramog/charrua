"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { ArrowRight, ArrowUpRight, Minus, Plus } from "lucide-react";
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

function RowCleanerViewer({ image }: { image: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = host.current!;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import("./barre.mjs").then(({ mountRowCleaner }) => {
        if (!cancelled) dispose = mountRowCleaner(node, image);
      }).catch(() => {
        // La foto de fábrica queda disponible si falla la descarga del visor.
        if (!cancelled && node.shadowRoot) node.shadowRoot.innerHTML = "<slot></slot>";
      });
    }, { rootMargin: "560px" });
    observer.observe(node);
    return () => { cancelled = true; observer.disconnect(); dispose?.(); };
  }, [image]);
  return (
    <div ref={host} className="min-w-0">
      <Image src={image} alt="Barre-rastrojos Charrúa" width={550} height={474} unoptimized className="mx-auto" />
    </div>
  );
}

function ProductDetail({
  item,
  index,
  onChoose,
}: Select & { item: Product; index: number }) {
  const [detail, setDetail] = useState<number | null>(index === 0 ? 0 : null);
  const reversed = index % 2 === 1;
  const classes = "product-details with-explorer" + (reversed ? " is-reversed" : "");
  return (
    <article id={item.slug} className={classes}>
      {item.slug === "cuerpo-acondicionador" ? (
        <ConditionerViewer image={item.image} />
      ) : (
        <RowCleanerViewer image={item.image} />
      )}
      <div className="details">
        <div className="product-tag">
          <span />
          {item.tag}
          <b className="explorer-label">3D</b>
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
