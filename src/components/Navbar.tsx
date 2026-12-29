"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, ChevronDown, MapPin } from "lucide-react";
import { products } from "@/data/products";
import { site } from "@/config/site";
import { Stripes, WhatsApp } from "./Marks";

const links = [
  ["repuestos", "Repuestos"],
  ["cobertura", "Cobertura"],
  ["contacto", "Contacto"],
];

const mobileLinks = [["productos", "Implementos"], ...links, ["cotizador", "Cotizador"]];

export default function Navbar() {
  const [open, setOpen] = useState<"mobile" | "products" | null>(null);
  const header = useRef<HTMLElement>(null);
  const close = () => setOpen(null);
  useEffect(() => {
    const outside = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setOpen(null);
    };
    const onResize = () => {
      // Evita cerrar el menú móvil cuando solo cambia la barra de direcciones al hacer scroll.
      if (window.innerWidth >= 1120) setOpen(null);
      else setOpen((current) => (current === "products" ? null : current));
    };
    window.addEventListener("pointerdown", outside);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    if (open !== "mobile") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <header
      className="topbar"
      data-menu={open === "mobile" ? "open" : "closed"}
      ref={header}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          header.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
          close();
        }
      }}
    >
      <div className="wrap topbar-inner flex h-full items-center justify-between">
        <a
          className="wordmark"
          href="#inicio"
          onClick={close}
          aria-label="Charrúa Implementos Agrícolas, inicio"
        >
          <Image
            src="/Compacta.svg"
            width={224}
            height={47}
            alt="Charrúa"
            className="hidden md:block"
            loading="eager"
          />
          <Image
            src="/Nombre.svg"
            width={150}
            height={23}
            alt="Charrúa"
            className="md:hidden"
            loading="eager"
          />
        </a>
        <nav className="main-links hidden min-[1120px]:flex" aria-label="Navegación principal">
          <div className="relative">
            <button
              className="nav-link flex items-center gap-2"
              aria-controls="products-menu"
              aria-expanded={open === "products"}
              onClick={() => setOpen(open === "products" ? null : "products")}
            >
              Implementos <ChevronDown size={15} />
            </button>
            {open === "products" && (
              <div className="flyout" id="products-menu">
                {products.map((p) => (
                  <a href={"#" + p.slug} onClick={close} key={p.slug}>
                    {p.name} <ArrowUpRight size={16} />
                  </a>
                ))}
              </div>
            )}
          </div>
          {links.map(([id, label]) => (
            <a key={id} className="nav-link" href={"#" + id} onClick={close}>
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3 sm:gap-6">
          <a
            href="#cotizador"
            onClick={close}
            className="btn primary nav-cta"
            tabIndex={open === "mobile" ? -1 : undefined}
            aria-hidden={open === "mobile" || undefined}
          >
            <WhatsApp />
            <span>
              Cotizar<span className="hidden sm:inline"> por WhatsApp</span>
            </span>
          </a>
          <button
            type="button"
            aria-expanded={open === "mobile"}
            aria-controls="mobile-menu"
            aria-label={open === "mobile" ? "Cerrar menú" : "Abrir menú"}
            className="burger-btn min-[1120px]:hidden"
            onClick={() => setOpen(open === "mobile" ? null : "mobile")}
          >
            <span className="burger" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>
      <nav
        id="mobile-menu"
        aria-label="Navegación móvil"
        data-open={open === "mobile"}
        aria-hidden={open !== "mobile"}
        inert={open !== "mobile"}
        className="mobile-overlay min-[1120px]:hidden"
      >
        <div className="wrap mobile-overlay-inner">
          <div className="mobile-nav-body">
            <p className="kicker mobile-kicker">
              <Stripes /> Navegación
            </p>
            <ul className="mobile-links">
              {mobileLinks.map(([id, label], i) => (
                <li key={id} style={{ "--i": i } as React.CSSProperties}>
                  <a href={"#" + id} onClick={close}>
                    <span className="mobile-index">0{i + 1}</span>
                    <span className="mobile-label">{label}</span>
                    <ArrowUpRight size={22} className="mobile-arrow" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="mobile-overlay-foot">
            <a href="#cotizador" onClick={close} className="btn mobile-cta">
              <WhatsApp size={20} />
              Cotizar por WhatsApp
            </a>
            <div className="mobile-meta">
              <span>
                <MapPin size={15} /> Río Tercero, Córdoba
              </span>
              <a href={"mailto:" + site.email}>{site.email}</a>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
