"use client"

import { motion } from "motion/react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { FAQ_ITEMS } from "@/lib/content/landing"

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
}

const item = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
}

export function FaqSection() {
  return (
    <section
      aria-labelledby="faq-heading"
      className="bg-background py-12 sm:py-16"
    >
      <div className="mx-auto max-w-3xl px-4">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={container}
        >
          <motion.div variants={item} className="mb-8 sm:mb-12">
            <h2
              id="faq-heading"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              Pertanyaan yang sering ditanyakan
            </h2>
            <p className="text-muted-foreground mt-2 text-sm sm:text-base">
              Belum menemukan jawabannya? Hubungi kami kapan saja.
            </p>
          </motion.div>
          <motion.div variants={item}>
            <Accordion
              type="single"
              collapsible
              defaultValue="item-0"
              className="rounded-2xl border"
            >
              {FAQ_ITEMS.map((faq, idx) => (
                <AccordionItem key={faq.question} value={`item-${idx}`}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent>{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
