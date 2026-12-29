import { useState, type FormEvent } from "react";
import Image from "next/image";
import { Check, Copy, Headset, Wrench } from "lucide-react";
import { Stripes, WhatsApp } from "./Marks";
import { brands, options, provinces, type Choice } from "@/data/products";
import { whatsappUrl } from "@/config/site";

type Props = { choice: Choice; onChoose: (choice: Choice) => void };

function Step({ number, children }: { number: string; children: React.ReactNode }) {
  return (
    <legend className="mb-5 flex items-center gap-3 text-lg font-semibold">
      <span className="step">{number}</span>
      {children}
    </legend>
  );
}

export default function QuickQuoter({ choice, onChoose }: Props) {
  const [brand, setBrand] = useState("");
  const [customBrand, setCustomBrand] = useState("");
  const [rows, setRows] = useState("");
  const [province, setProvince] = useState("");
  const [customProvince, setCustomProvince] = useState("");
  const [town, setTown] = useState("");
  const [name, setName] = useState("");
  const [copyStatus, setCopyStatus] = useState("");

  const product = options.find((option) => option.slug === choice)!;
  const machine = brand === "Otra" ? customBrand.trim() : brand;
  const region = province === "Otra" ? customProvince.trim() : province;
  const hasMachine = Boolean(machine && Number.isInteger(Number(rows)) && Number(rows) > 0);
  const hasLocation = Boolean(region && town.trim());
  const count = 1 + Number(hasMachine) + Number(hasLocation);
  const valid = count === 3;
  const equipment = [machine, rows && "(" + rows + (Number(rows) === 1 ? " surco)" : " surcos)")]
    .filter(Boolean)
    .join(" ");
  const location = [town.trim(), region].filter(Boolean).join(", ");
  const message = [
    "Hola Charrúa, quiero pedir cotización desde la web:",
    "• Implemento: " + product.name,
    "• Sembradora: " + (equipment || "Por completar"),
    "• Ubicación: " + (location || "Por completar"),
    name.trim() && "• Nombre: " + name.trim(),
  ]
    .filter(Boolean)
    .join("\n");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
    const analytics = window as Window & { dataLayer?: Record<string, string>[] };
    (analytics.dataLayer ??= []).push({ event: "whatsapp_quote_click", product: choice });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopyStatus("Resumen copiado");
    } catch {
      setCopyStatus("Seleccioná el texto de arriba para copiarlo.");
    }
    window.setTimeout(() => setCopyStatus(""), 4000);
  }

  return (
    <section id="cotizador" className="quote">
      <div className="wrap section-pad">
        <p className="kicker">
          <Stripes /> Cotizador rápido
        </p>
        <h2 className="title">Cotizá tu equipo</h2>
        <form onSubmit={submit} className="quote-layout">
          <div className="grid min-w-0 gap-9">
            <fieldset>
              <Step number="01">¿Qué implemento necesitás?</Step>
              <div className="grid gap-2 sm:grid-cols-2">
                {options.map((option) => (
                  <label key={option.slug} className="option choose">
                    <input
                      type="radio"
                      name="implemento"
                      className="sr-only"
                      value={option.slug}
                      checked={choice === option.slug}
                      onChange={() => onChoose(option.slug)}
                    />
                    <span className="choose-art">
                      {"image" in option ? (
                        <Image src={option.image} alt="" width={64} height={60} unoptimized />
                      ) : option.slug === "repuestos" ? (
                        <Wrench />
                      ) : (
                        <Headset />
                      )}
                    </span>
                    <span>{"short" in option ? option.short : option.name}</span>
                    <span className="radio-mark">
                      {choice === option.slug && <Check size={12} strokeWidth={3} />}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <Step number="02">Datos de tu sembradora</Step>
              <p id="brand-label" className="mb-3 text-sm">
                Marca de sembradora
              </p>
              <div role="radiogroup" aria-labelledby="brand-label" className="flex flex-wrap gap-2">
                {brands.map((item) => (
                  <label key={item} className="option brand">
                    <input
                      type="radio"
                      name="marca"
                      required
                      value={item}
                      className="sr-only"
                      checked={brand === item}
                      onChange={() => setBrand(item)}
                    />
                    {item}
                  </label>
                ))}
              </div>
              <div className="machine-data">
                {brand === "Otra" && (
                  <label>
                    Otra marca
                    <input
                      className="field"
                      required
                      pattern=".*\S.*"
                      maxLength={60}
                      placeholder="Ingresá la marca"
                      value={customBrand}
                      onChange={(e) => setCustomBrand(e.target.value)}
                    />
                  </label>
                )}
                <label>
                  Cantidad de surcos / líneas
                  <input
                    className="field"
                    type="number"
                    inputMode="numeric"
                    min="1"
                    step="1"
                    required
                    placeholder="Ej. 24"
                    value={rows}
                    onChange={(e) => setRows(e.target.value)}
                  />
                </label>
              </div>
            </fieldset>
            <fieldset>
              <Step number="03">Ubicación y envío</Step>
              <div className="delivery">
                <label>
                  Provincia
                  <select
                    className="field"
                    required
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                  >
                    <option value="">Elegí tu provincia</option>
                    {provinces.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
                {province === "Otra" && (
                  <label>
                    Otra provincia
                    <input
                      className="field"
                      required
                      pattern=".*\S.*"
                      maxLength={60}
                      value={customProvince}
                      onChange={(e) => setCustomProvince(e.target.value)}
                    />
                  </label>
                )}
                <label>
                  Localidad
                  <input
                    className="field"
                    placeholder="Ej. Río Tercero"
                    autoComplete="address-level2"
                    required
                    pattern=".*\S.*"
                    maxLength={80}
                    value={town}
                    onChange={(e) => setTown(e.target.value)}
                  />
                </label>
                <label>
                  Nombre (opcional)
                  <input
                    className="field"
                    placeholder="Tu nombre"
                    autoComplete="name"
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
              </div>
            </fieldset>
          </div>
          <aside className="summary">
            <div className="summary-top">
              <h3>Tu consulta</h3>
              <span>{count} de 3</span>
            </div>
            <div className="completion" aria-hidden="true">
              {[true, hasMachine, hasLocation].map((done, i) => (
                <span key={i} data-complete={done} />
              ))}
            </div>
            <p className="preview" aria-live="polite">
              {message}
            </p>
            <button className="btn send" type="submit">
              <WhatsApp size={21} />
              Enviar consulta por WhatsApp
            </button>
            <button type="button" onClick={copy} disabled={!valid} className="btn copy">
              <Copy size={16} />
              Copiar resumen
            </button>
            <p role="status">{copyStatus || "Revisá el mensaje y confirmá el envío en WhatsApp."}</p>
          </aside>
        </form>
      </div>
    </section>
  );
}
