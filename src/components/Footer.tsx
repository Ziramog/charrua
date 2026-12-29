import Image from "next/image";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { site } from "@/config/site";
import PrototypeBanner from "./PrototypeBanner";

export default function Footer() {
  return (
    <footer id="contacto">
      <div className="wrap footer-layout">
        <div>
          <Image src="/charrua.svg" width={320} height={82} alt={site.name} className="hidden lg:block" />
          <Image src="/Compacta-blanca.svg" width={224} height={47} alt={site.name} className="lg:hidden" />
        </div>
        <address>
          <strong>Planta industrial</strong>
          {site.address}
        </address>
        <div className="contact">
          <strong>Contacto comercial</strong>
          <a href={"mailto:" + site.email}>
            {site.email} <ArrowUpRight size={16} />
          </a>
          <a href="#cotizador">
            Solicitar cotización <ArrowUpRight size={16} />
          </a>
        </div>
        <a href="#inicio" className="return" aria-label="Volver al inicio">
          <ArrowUp size={20} />
        </a>
      </div>
      <PrototypeBanner />
    </footer>
  );
}
