import Image from "next/image";
import { ArrowUpRight, MapPin } from "lucide-react";
import { whatsappUrl } from "@/config/site";
import { Stripes } from "./Marks";

export default function CoverageAndExpo() {
  return (
    <section id="cobertura">
      <div className="coverage">
        <Image src="/editorial/cobertura.webp" alt="" fill unoptimized className="object-cover" />
        <div className="wrap">
          <div className="coverage-copy">
            <p className="kicker">
              <Stripes /> Cobertura nacional
            </p>
            <h2 className="title">
              De Río Tercero
              <br />a todo el país.
            </h2>
            <p>
              Te conectamos con el concesionario de tu zona. Si no hay un representante cerca, te atendemos y
              despachamos tu pedido desde fábrica.
            </p>
            <a
              className="inline-link"
              href={whatsappUrl(
                "Hola Charrúa, quiero consultar por el concesionario más cercano a mi localidad.",
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              Consultar por mi zona <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </div>
      <article className="wrap expo">
        <div className="dates">
          <strong>09–12</strong>
          <span>
            Marzo
            <br />
            2027
          </span>
        </div>
        <div>
          <h2>Nos vemos en Expoagro 2027</h2>
          <span className="flex items-center gap-2">
            <MapPin size={16} />
            San Nicolás, Buenos Aires
          </span>
        </div>
        <a
          className="btn"
          href={whatsappUrl("Hola Charrúa, quiero coordinar una reunión técnica en Expoagro 2027.")}
          target="_blank"
          rel="noopener noreferrer"
        >
          Coordinar reunión <ArrowUpRight size={18} />
        </a>
      </article>
    </section>
  );
}
