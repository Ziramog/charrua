"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import HeroVideo from "@/components/HeroVideo";
import AuthorityBar from "@/components/AuthorityBar";
import ProductShowcase from "@/components/ProductShowcase";
import QuickQuoter from "@/components/QuickQuoter";
import CoverageAndExpo from "@/components/CoverageAndExpo";
import { WhatsApp } from "@/components/Marks";
import { whatsappUrl } from "@/config/site";
import Footer from "@/components/Footer";
import type { Choice } from "@/data/products";

export default function Home() {
  const [choice, setChoice] = useState<Choice>("barre-rastrojos");
  return (
    <>
      <Navbar />
      <main>
        <HeroVideo />
        <AuthorityBar />
        <ProductShowcase onChoose={setChoice} />
        <QuickQuoter choice={choice} onChoose={setChoice} />
        <CoverageAndExpo />
      </main>
      <Footer />
      <a
        className="floating-whatsapp"
        href={whatsappUrl("Hola Charrúa, quisiera más información sobre sus implementos agrícolas.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Consultar a Charrúa por WhatsApp"
        title="Consultar por WhatsApp"
      >
        <WhatsApp size={30} />
      </a>
    </>
  );
}
