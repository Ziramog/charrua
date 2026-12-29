"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { products } from "@/data/products";
import { WhatsApp } from "./Marks";

const links = [
  ["repuestos", "Repuestos"],
  ["cobertura", "Cobertura"],
  ["contacto", "Contacto"],
];

export default function Navbar() {
  const [open, setOpen] = useState<"mobile" | "products" | null>(null);
  const header = useRef<HTMLElement>(null);
  const close = () => setOpen(null);
  useEffect(() => {
    const outside = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener("pointerdown", outside);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", close);
    };
  }, []);

  return (
    <header
      className="topbar"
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
      <div className="wrap flex h-full items-center justify-between">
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
          <a href="#cotizador" onClick={close} className="btn primary nav-cta">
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
            className="grid h-11 w-8 place-items-center min-[1120px]:hidden"
            onClick={() => setOpen(open === "mobile" ? null : "mobile")}
          >
            {open === "mobile" ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <nav
        id="mobile-menu"
        aria-label="Navegación móvil"
        hidden={open !== "mobile"}
        className="min-[1120px]:hidden"
      >
        {[["productos", "Implementos"], ...links, ["cotizador", "Cotizador"]].map(([id, label]) => (
          <a key={id} href={"#" + id} onClick={close}>
            {label} <ArrowUpRight size={18} />
          </a>
        ))}
      </nav>
    </header>
  );
}
