import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const HERO_BG = "/media/denver-aerial.jpg";

export default function HeroSection() {

  return (
    <section
      id="hero"
      className="relative bg-cover bg-center bg-no-repeat overflow-hidden"
      style={{
        backgroundImage: `url('${HERO_BG}')`,
      }}
    >
      {/* Dark overlay for text readability */}
      <div className="absolute inset-0 bg-black/40" />

      {/* Gold accent bar — top edge */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gold z-10" />

      {/* Content */}
      <div className="relative container mx-auto w-full max-w-4xl px-6 sm:px-8 pt-28 sm:pt-32 xl:pt-52 pb-14 sm:pb-20 xl:pb-32 z-20">
        {/* Tagline — desktop without dash, mobile with dash */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-5 sm:mb-8"
        >
          {/* Desktop: no dash */}
          <span
            className="hidden sm:block text-gold text-xs sm:text-sm font-semibold tracking-[0.18em] uppercase"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Built on Local Knowledge. Backed by Rock-Solid Guidance.
          </span>
          {/* Mobile: with dash */}
          <div className="flex sm:hidden items-center gap-3">
            <span className="block w-8 h-[2px] bg-gold" />
            <span
              className="text-gold text-xs font-semibold tracking-[0.18em] uppercase"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Built on Local Knowledge. Backed by Rock-Solid Guidance.
            </span>
          </div>
        </motion.div>

        {/* Main Headline — forced 3-line structure on mobile */}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-3xl sm:text-5xl md:text-[3.5rem] font-bold text-white mb-5 sm:mb-7 leading-[1.15] max-w-2xl"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          <span className="block">Colorado</span>
          <span className="block">Real Estate Help</span>
          <span className="block">Clear, Practical &amp; Honest</span>
        </motion.h1>

        <p className="text-base sm:text-xl text-white/90 leading-relaxed mb-6 max-w-2xl">
          Rob Baker helps Colorado buyers, sellers and relocating clients make informed decisions with local market knowledge, strategic planning and strong negotiation.
        </p>

        {/* Primary CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <a
            href="/selling-a-home-in-colorado/#contact-rob"
            className="group inline-flex items-center justify-center gap-3 px-5 py-3.5 sm:px-8 sm:py-4 bg-gold text-charcoal font-bold rounded transition-all hover:bg-gold-light hover:shadow-xl hover:shadow-gold/25 active:scale-[0.98] text-base sm:text-lg"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Get My Home Selling Strategy
            <ArrowRight size={20} className="shrink-0 transition-transform group-hover:translate-x-1" />
          </a>
          <a
            href="/listing-results"
            className="group inline-flex items-center justify-center gap-3 px-5 py-3.5 sm:px-8 sm:py-4 border border-gold/50 text-gold font-semibold rounded transition-all hover:border-gold hover:bg-gold/8 active:scale-[0.98] text-base sm:text-lg"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Start Your Search
            <ArrowRight size={20} className="shrink-0 transition-transform group-hover:translate-x-1" />
          </a>
        </motion.div>
      </div>

      {/* Bottom section divider — gold rule */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gold/20 z-10" />
    </section>
  );
}
