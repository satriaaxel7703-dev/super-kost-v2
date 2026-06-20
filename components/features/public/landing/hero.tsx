"use client";

import { motion } from "motion/react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

const HERO_BG = "/images/hero.png";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate flex  min-h-[60vh] items-center overflow-hidden bg-cover bg-center py-20 sm:min-h-[70vh] sm:py-28"
      style={{ backgroundImage: `url(${HERO_BG})` }}
    >
      <div className="absolute inset-0 -z-10 bg-black/60" aria-hidden />
      <div className="mx-auto w-full max-w-6xl px-4">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.15 } },
          }}
          className="max-w-2xl m-auto flex flex-col justify-center item-center text-center text-white"
        >
          <motion.h1
            id="hero-heading"
            variants={fadeUp}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl"
          >
            Cari kost impianmu tanpa ribet.
          </motion.h1>
          <motion.p
            variants={fadeUp}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mt-4 text-base text-white/85 sm:text-lg"
          >
            Telusuri kamar dari berbagai kota, bandingkan harga, dan langsung
            hubungi pemilik via WhatsApp — gratis, tanpa perantara.
          </motion.p>
          <motion.div
            variants={fadeUp}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mt-8"
          >
            <Button asChild size="lg">
              <Link href="/kamar">Cari Kamar Sekarang</Link>
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
