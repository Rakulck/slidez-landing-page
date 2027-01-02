"use client";

import { useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, ChevronDown } from "lucide-react";
import { faqs } from "@/lib/faq-data";

const INITIAL_COUNT = 5;

/** False in the server HTML and until hydration, true once scripts run. */
const subscribeNever = () => () => {};
const useHydrated = () => useSyncExternalStore(subscribeNever, () => true, () => false);

function FAQItem({
  question,
  answer,
  index,
}: {
  question: string;
  answer: string;
  index: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      data-reveal
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: index * 0.05 }}
      className="border-b border-black/[0.08] last:border-b-0"
    >
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-4 py-5 text-left group"
      >
        <span className="text-base md:text-lg font-medium text-[#0a0a0a] group-hover:text-black/70 transition-colors duration-200">
          {question}
        </span>
        <span className="js-only shrink-0 w-7 h-7 rounded-full border border-black/10 flex items-center justify-center text-black/40 group-hover:border-black/25 group-hover:text-black/60 transition-all duration-200">
          {open ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
        </span>
      </button>

      {/* the accordion needs script, so without it the answer is simply shown */}
      {!open && (
        <p className="nojs-only pb-5 text-[#6b6b6b] text-base md:text-[17px] leading-[26px]">
          {answer}
        </p>
      )}

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-[#6b6b6b] text-base md:text-[17px] leading-[26px]">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function FAQ() {
  const [showAll, setShowAll] = useState(false);
  const hydrated = useHydrated();

  const initial = faqs.slice(0, INITIAL_COUNT);
  const rest    = faqs.slice(INITIAL_COUNT);

  return (
    <section
      id="faq"
      data-nav-theme="light-bg"
      aria-label="Slidez FAQs"
      className="bg-[#ffffff] py-24 px-6 border-t border-black/[0.06]"
    >
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          data-reveal
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="text-center mb-14"
        >
          <p className="type-eyebrow mb-4">
            FAQ
          </p>
          <h2 className="type-display text-4xl md:text-5xl text-[#0a0a0a] leading-[1.06] text-balance">
            Frequently Asked Questions
          </h2>
        </motion.div>

        {/* Accordion */}
        <div>
          {/* Always-visible first 5 */}
          {initial.map((faq, i) => (
            <FAQItem
              key={faq.question}
              question={faq.question}
              answer={faq.answer}
              index={i}
            />
          ))}

          {/* Remaining questions — always in HTML for SEO, animated height for UI */}
          <motion.div
            data-reveal="expand"
            initial={false}
            animate={{ height: showAll ? "auto" : 0, opacity: showAll ? 1 : 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
            aria-hidden={hydrated && !showAll}
          >
            {rest.map((faq, i) => (
              <FAQItem
                key={faq.question}
                question={faq.question}
                answer={faq.answer}
                index={INITIAL_COUNT + i}
              />
            ))}
          </motion.div>
        </div>

        {/* Toggle button */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="js-only mt-8 flex justify-center"
        >
          <button
            onClick={() => setShowAll(!showAll)}
            aria-expanded={showAll}
            aria-controls="faq-extra"
            className="flex items-center gap-2 px-6 py-3 rounded-full border border-black/10 text-[#6b6b6b] text-sm font-medium
              hover:border-black/25 hover:text-black
              hover:scale-[1.04] hover:-translate-y-px
              active:scale-[0.97]
              transition-all duration-200"
          >
            {showAll ? "View Less" : "See More FAQs"}
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-300 ${showAll ? "rotate-180" : ""}`}
            />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
