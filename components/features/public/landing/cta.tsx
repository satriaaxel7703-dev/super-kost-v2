"use client"

import { motion } from "motion/react"
import Link from "next/link"

import { Button } from "@/components/ui/button"

const CTA_BG = "/images/hero.png"

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export function CtaSection() {
  return (
    <section
      aria-labelledby="cta-heading"
      className="group relative isolate overflow-hidden py-16 sm:py-24"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-20 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
        style={{ backgroundImage: `url(${CTA_BG})` }}
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-black/70"
      />
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.12 } },
        }}
        className="mx-auto max-w-6xl px-4 text-center justify-center items-center flex flex-col"
      >
        <motion.span
          variants={fadeUp}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="inline-block rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur"
        >
          Gratis untukmu
        </motion.span>
        <motion.h2
          id="cta-heading"
          variants={fadeUp}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mt-4 max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl"
        >
          Siap menemukan kost yang tepat?
        </motion.h2>
        <motion.p
          variants={fadeUp}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mt-3 max-w-2xl text-base text-white/85"
        >
          Mulai telusuri kamar yang tersedia sekarang. Tanpa daftar, tanpa
          biaya.
        </motion.p>
        <motion.div
          variants={fadeUp}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mt-8"
        >
          <Button asChild size="lg">
            <Link href="/kamar">Cari Kamar Sekarang</Link>
          </Button>
        </motion.div>
      </motion.div>
    </section>
  )
}
