import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { Check, Headset, Wrench } from "lucide-react";
import { Stripes, WhatsApp } from "./Marks";
import { brands, options, type Choice } from "@/data/products";
import { whatsappUrl } from "@/config/site";

type Props = { choice: Choice; onChoose: (choice: Choice) => void };

const greetings: Record<Choice, string> = {
  "barre-rastrojos": "Hola, quisiera cotizar el barre-rastrojos Charrúa.",
  "cuerpo-acondicionador": "Hola, quisiera cotizar el cuerpo acondicionador de suelos.",
  repuestos: "Hola, quisiera consultar precios de repuestos y kits de adaptación.",
  asesoramiento: "Hola, necesito asesoramiento técnico para mi sembradora.",
};

export default function QuickQuoter({ choice, onChoose }: Props) {
  const [brand, setBrand] = useState("");
  const advice = choice === "asesoramiento";
  const needsMachine = !advice && choice !== "repuestos";

  const formRef = useRef<HTMLFormElement>(null);

  // Mientras se completa el formulario, el acceso flotante taparía los campos.
  useEffect(() => {
    const form = formRef.current!;
    const observer = new IntersectionObserver(([entry]) => {
      form.toggleAttribute("data-in-view", entry.isIntersecting);
    });
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const machine = brand === "Otra" ? String(form.get("otraMarca")).trim() : brand;
    const rows = String(form.get("surcos") || "");
    const location = String(form.get("ubicacion") || "").trim();
    const equipment = [machine, rows && rows + (Number(rows) === 1 ? " surco" : " surcos")]
      .filter(Boolean)
      .join(", ");
    const message = [
      greetings[choice],
      equipment && "Sembradora: " + equipment,
      location && "Ubicación: " + location,
    ].filter(Boolean).join("\n");

    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
    const analytics = window as Window & { dataLayer?: Record<string, string>[] };
    (analytics.dataLayer ??= []).push({ event: "whatsapp_quote_click", product: choice });
  }

  return (
    <section id="cotizador" className="quote">
      <div className="wrap">
        <p className="kicker"><Stripes /> Cotizador rápido</p>
        <h2 className="title">Cotizá tu equipo</h2>
        <form ref={formRef} onSubmit={submit} className="quote-layout">
          <fieldset>
            <legend>¿Qué necesitás?</legend>
            <div className="quote-options">
              {options.map((option) => (
                <label key={option.slug} className="quote-option">
                  <input
                    type="radio"
                    name="implemento"
                    className="sr-only"
                    value={option.slug}
                    checked={choice === option.slug}
                    onChange={() => onChoose(option.slug)}
                  />
                  {"image" in option ? (
                    <Image src={option.image} alt="" width={84} height={66} unoptimized />
                  ) : option.slug === "repuestos" ? (
                    <Wrench size={30} aria-hidden="true" />
                  ) : (
                    <Headset size={30} aria-hidden="true" />
                  )}
                  <span>{"short" in option ? option.short : option.slug === "repuestos" ? "Repuestos y kits" : option.name}</span>
                  <span className="quote-check" aria-hidden="true">
                    {choice === option.slug && <Check size={12} strokeWidth={3} />}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Tu sembradora{!needsMachine && <small> (opcional)</small>}</legend>
            <div className="quote-fields">
              <label>
                Marca
                <select name="marca" required={needsMachine} value={brand} onChange={(e) => setBrand(e.target.value)}>
                  <option value="">Elegí la marca</option>
                  {brands.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label>
                Surcos
                <input name="surcos" type="number" min="1" step="1" inputMode="numeric"
                  required={needsMachine} placeholder="Ej. 24" />
              </label>
              {brand === "Otra" && (
                <label className="quote-wide">
                  Otra marca
                  <input name="otraMarca" required pattern=".*\S.*" maxLength={60} placeholder="Ingresá la marca" />
                </label>
              )}
              <label className="quote-wide">
                Localidad y provincia <small>(opcional)</small>
                <input name="ubicacion" maxLength={120} placeholder="Ej. Río Tercero, Córdoba" />
              </label>
              <button className="btn primary quote-wide send" type="submit">
                <WhatsApp size={21} />
                {advice ? "Consultar por WhatsApp" : "Cotizar por WhatsApp"}
              </button>
            </div>
          </fieldset>
        </form>
      </div>
    </section>
  );
}
