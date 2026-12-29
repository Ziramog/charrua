"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import HeroVideo from "@/components/HeroVideo";
import AuthorityBar from "@/components/AuthorityBar";
import ProductShowcase from "@/components/ProductShowcase";
import QuickQuoter from "@/components/QuickQuoter";
import CoverageAndExpo from "@/components/CoverageAndExpo";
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
    </>
  );
}
