"use client"

import { motion } from "motion/react"
import Image from "next/image"

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { KEUNGGULAN_ITEMS } from "@/lib/content/landing"

// Row 1: 2 item (col-span-3), Row 2: 3 item (col-span-2)
const COL_SPAN_BY_INDEX = ["md:col-span-3", "md:col-span-3", "md:col-span-2", "md:col-span-2", "md:col-span-2"]

const card = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export function KeunggulanSection() {
  return (
    <section
      aria-labelledby="keunggulan-heading"
      className="bg-background py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-8 max-w-2xl sm:mb-12">
          <h2
            id="keunggulan-heading"
            className="text-2xl font-bold tracking-tight sm:text-3xl"
          >
            Kenapa pilih Super Kost?
          </h2>
          <p className="text-muted-foreground mt-2 text-sm sm:text-base">
            Platform katalog kost yang memprioritaskan transparansi dan
            kemudahan bagi pencari kost.
          </p>
        </div>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.1 } },
          }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-6"
        >
          {KEUNGGULAN_ITEMS.map((item, idx) => (
            <motion.div
              key={item.title}
              variants={card}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className={COL_SPAN_BY_INDEX[idx]}
            >
              <Card className="h-full overflow-hidden pt-0">
                <div className="relative aspect-3/2 w-full overflow-hidden">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <CardHeader>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
