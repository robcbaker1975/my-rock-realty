import { useState, useEffect, useRef, useId } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronDown, MapPin, Phone } from "lucide-react";

const LOGO_URL = "/logo-light.png";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Buyers", href: "/buying-a-home-colorado/" },
  { label: "Sellers", href: "/selling-a-home-in-colorado/" },
  { label: "Relocations", href: "/#relocations" },
  { label: "Workshop", href: "/colorado-home-buying-workshop" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

const marketLinks = [
  { label: "Denver", href: "/denver-homes-for-sale/" },
  { label: "Boulder", href: "/boulder-homes-for-sale/" },
  { label: "Colorado Springs", href: "/colorado-springs-co-homes-for-sale" },
  { label: "Fort Collins", href: "/fort-collins-co-homes-for-sale/" },
];

const coloradoSpringsNeighborhoods = [
  { label: "Briargate", href: "/briargate-colorado-springs-real-estate/" },
  { label: "Northgate", href: "/northgate-colorado-springs-real-estate/" },
  { label: "Flying Horse", href: "/flying-horse-colorado-springs-real-estate/" },
  { label: "Cordera", href: "/cordera-colorado-springs-real-estate/" },
  { label: "Wolf Ranch", href: "/wolf-ranch-colorado-springs-real-estate/" },
  { label: "Pine Creek", href: "/pine-creek-colorado-springs-real-estate/" },
  { label: "Banning Lewis Ranch", href: "/banning-lewis-ranch-colorado-springs-real-estate/" },
  { label: "Old Colorado City", href: "/old-colorado-city-colorado-springs-real-estate/" },
  { label: "Old North End", href: "/old-north-end-colorado-springs-real-estate/" },
  { label: "Broadmoor / Cheyenne Mtn", href: "/broadmoor-cheyenne-mountain-colorado-springs-real-estate/" },
  { label: "Mountain Shadows", href: "/mountain-shadows-colorado-springs-real-estate/" },
  { label: "Peregrine", href: "/peregrine-colorado-springs-real-estate/" },
  { label: "Black Forest", href: "/black-forest-co-real-estate/" },
  { label: "Falcon", href: "/falcon-co-real-estate/" },
  { label: "Monument", href: "/monument-co-real-estate/" },
  { label: "Manitou Springs", href: "/manitou-springs-co-real-estate/" },
  { label: "Fountain", href: "/fountain-co-real-estate/" },
  { label: "Palmer Lake", href: "/palmer-lake-co-real-estate/" },
  { label: "Woodland Park", href: "/woodland-park-co-real-estate/" },
  { label: "Peyton", href: "/peyton-co-real-estate/" },
  { label: "Calhan", href: "/calhan-co-real-estate/" },
];

// Secondary links — not part of main consumer funnel
const JOIN_HREF = "/join-us";
const COACHING_HREF = "/real-estate-coaching";

/** Inline Markets dropdown for desktop nav rows */
function MarketsDropdown({ textClass }: { textClass: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = `markets-${useId()}`;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative"
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false); }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) { event.preventDefault(); event.stopPropagation(); trigger.current?.focus(); setOpen(false); }
      }}>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1 px-3 py-2 text-sm font-medium tracking-wide transition-colors rounded hover:text-gold ${textClass}`}
        style={{ fontFamily: "'Outfit', sans-serif" }}
        aria-controls={panelId}
        aria-expanded={open}
      >
        Markets
        <ChevronDown size={14} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <div
            id={panelId}
            hidden={!open}
            className="absolute left-0 top-full mt-1 w-56 bg-charcoal/98 backdrop-blur-md border border-white/10 rounded-lg shadow-xl z-50 py-1.5"
          >
            {marketLinks.map((m) => (
              <a
                key={m.href}
                href={m.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 text-sm text-cream/75 hover:text-gold hover:bg-white/5 transition-colors"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                <MapPin size={12} className="text-gold/60 shrink-0" />
                {m.label}
              </a>
            ))}
            {/* Colorado Springs Neighborhoods subsection */}
            <div className="border-t border-white/10 mt-1 pt-1">
              <p className="px-4 py-1.5 text-xs text-cream/35 uppercase tracking-widest" style={{ fontFamily: "'Outfit', sans-serif" }}>CS Neighborhoods</p>
              <div className="max-h-56 overflow-y-auto">
                {coloradoSpringsNeighborhoods.map((n) => (
                  <a
                    key={n.href}
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-cream/60 hover:text-gold hover:bg-white/5 transition-colors"
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                  >
                    <MapPin size={10} className="text-gold/40 shrink-0" />
                    {n.label}
                  </a>
                ))}
              </div>
            </div>
      </div>
    </div>
  );
}

export default function Navbar({ compact = false }: { compact?: boolean }) {
  const [scrolled, setScrolled] = useState(compact);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [marketsExpanded, setMarketsExpanded] = useState(false);
  const [portalTarget, setPortalTarget] = useState<Element | null>(null);
  const menuDialog = useRef<HTMLDialogElement>(null);

  // Set portal target only on client (document is not available in SSR)
  useEffect(() => { setPortalTarget(document.body); }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(compact || window.scrollY > 60);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [compact]);

  // Native modal handles keyboard focus, Escape and background isolation.
  useEffect(() => {
    const dialog = menuDialog.current;
    if (!dialog) return;
    if (!mobileOpen) {
      if (dialog.open) dialog.close();
      return;
    }
    const prior = document.body.style.overflow;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = prior;
    };
  }, [mobileOpen, portalTarget]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1280px)");
    const closeOnDesktop = () => { if (desktop.matches) setMobileOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);
  
  const handleNavClick = (e: React.MouseEvent, href: string) => {
    // Page routes (start with "/") navigate directly; anchors scroll on-page
    if (href.startsWith("/")) {
      // Let the browser handle normal navigation — do NOT preventDefault
      setMobileOpen(false);
      return;
    }
    e.preventDefault();
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  // Mobile menu rendered via portal to escape backdrop-filter stacking context on <nav>
  // When scrolled=true, <nav> gets backdrop-blur-md which applies backdrop-filter: blur(12px).
  // CSS backdrop-filter creates a new containing block for fixed-position descendants,
  // causing fixed inset-0 children to be clipped to the nav bar bounds instead of the viewport.
  // Portal renders the menu directly into document.body, outside the nav stacking context entirely.
  const mobileMenuPortal = portalTarget ? createPortal(
    <dialog
      ref={menuDialog}
      id="mobile-navigation"
      aria-label="Mobile navigation"
      onCancel={(event) => { event.preventDefault(); setMobileOpen(false); }}
      className="mobile-navigation-dialog m-0 border-0 bg-charcoal text-cream"
    >
          {/* Close button at top */}
          <div className="container flex shrink-0 items-center justify-between pt-4 pb-3">
            <img
              src={LOGO_URL}
              alt="My Rock Realty"
              className="h-16 w-auto"
              width="80"
              height="80"
              decoding="async"
            />
            <button
              onClick={() => setMobileOpen(false)}
              className="p-3 rounded-lg active:bg-white/10 text-cream"
              aria-label="Close menu" autoFocus
            >
              <X size={28} />
            </button>
          </div>

          <div className="container py-4 flex flex-1 flex-col gap-1 min-h-0 overflow-y-auto overscroll-contain mobile-nav-scroll">
            {navLinks.map((link, i) => (
              <motion.a
                key={link.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="px-4 py-4 text-cream/90 hover:text-gold text-lg font-medium transition-colors rounded-lg active:bg-white/5 border-b border-white/5 last:border-0"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                {link.label}
              </motion.a>
            ))}
            {/* Markets — expandable section in mobile */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: navLinks.length * 0.05 }}
              className="border-b border-white/5"
            >
              <button
                onClick={() => setMarketsExpanded((v) => !v)}
                aria-expanded={marketsExpanded}
                aria-controls="mobile-markets"
                className="w-full flex items-center justify-between px-4 py-4 text-cream/90 hover:text-gold text-lg font-medium transition-colors rounded-lg active:bg-white/5"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                Markets
                <ChevronDown size={18} className={`transition-transform duration-200 ${marketsExpanded ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {marketsExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    id="mobile-markets"
                    className="overflow-hidden"
                  >
                    {marketLinks.map((m) => (
                      <a
                        key={m.href}
                        href={m.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 px-8 py-3 text-cream/65 hover:text-gold text-base transition-colors"
                        style={{ fontFamily: "'Outfit', sans-serif" }}
                      >
                        <MapPin size={12} className="text-gold/50 shrink-0" />
                        {m.label}
                      </a>
                    ))}
                    {/* CS Neighborhoods subsection in mobile */}
                    <div className="border-t border-white/10 mt-1 pt-1">
                      <p className="px-8 py-1.5 text-xs text-cream/30 uppercase tracking-widest" style={{ fontFamily: "'Outfit', sans-serif" }}>CS Neighborhoods</p>
                      {coloradoSpringsNeighborhoods.map((n) => (
                        <a
                          key={n.href}
                          href={n.href}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2 px-10 py-2.5 text-cream/50 hover:text-gold text-sm transition-colors"
                          style={{ fontFamily: "'Outfit', sans-serif" }}
                        >
                          <MapPin size={10} className="text-gold/40 shrink-0" />
                          {n.label}
                        </a>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
            {/* Secondary links — subtle in mobile menu */}
            <motion.a
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: (navLinks.length + 1) * 0.05 }}
              href={JOIN_HREF}
              onClick={() => setMobileOpen(false)}
              className="px-4 py-3 text-cream/45 hover:text-gold/80 text-sm font-medium transition-colors rounded-lg active:bg-white/5 border-t border-white/5 mt-1"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Join Our Team
            </motion.a>
            <motion.a
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: (navLinks.length + 2) * 0.05 }}
              href={COACHING_HREF}
              onClick={() => setMobileOpen(false)}
              className="px-4 py-3 text-cream/45 hover:text-gold/80 text-sm font-medium transition-colors rounded-lg active:bg-white/5"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Coaching
            </motion.a>
            <motion.a
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              href="/#contact"
              onClick={(e) => handleNavClick(e, "/#contact")}
              className="mt-4 mx-2 px-6 py-4 bg-gold text-charcoal text-center text-base font-semibold rounded-lg transition-all hover:bg-gold-light active:scale-[0.98]"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Request a Consultation
            </motion.a>
          </div>
    </dialog>,
    portalTarget
  ) : null;

  return (
    <>
      <nav
        aria-label="Main navigation"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-charcoal/95 backdrop-blur-md shadow-lg"
            : compact ? "bg-charcoal/95 backdrop-blur-md shadow-lg" : "bg-charcoal/95 backdrop-blur-md xl:bg-transparent xl:backdrop-blur-none"
        }`}
      >
        {/* === SCROLLED (compact): logo left + nav right === */}
        <div className={`transition-all duration-300 ${scrolled ? "block" : "block xl:hidden"}`}>
          <div className="container flex items-center justify-between h-[68px] md:h-[72px]">
            <a
              href="/"
              onClick={(e) => handleNavClick(e, "/")}
              className="flex items-center shrink-0"
            >
              <img
                src={LOGO_URL}
                alt="My Rock Realty"
                className="h-14 sm:h-16 md:h-[4.5rem] w-auto"
                width="72"
                height="72"
                decoding="async"
              />
            </a>

            {/* Desktop Nav (compact) */}
            <div className="hidden xl:flex items-center gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="px-3 py-2 text-sm font-medium tracking-wide transition-colors rounded text-cream/80 hover:text-gold"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  {link.label}
                </a>
              ))}
              {/* Markets dropdown */}
              <MarketsDropdown textClass="text-cream/80" />
              {/* Secondary links — subtle, non-dominant */}
              <a
                href={JOIN_HREF}
                className="px-3 py-2 text-xs font-medium tracking-wide transition-colors rounded text-cream/65 hover:text-gold/80"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                Join Our Team
              </a>
              <a
                href={COACHING_HREF}
                className="px-3 py-2 text-xs font-medium tracking-wide transition-colors rounded text-cream/65 hover:text-gold/80"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                Coaching
              </a>
              <a
                href="/#contact"
                onClick={(e) => handleNavClick(e, "/#contact")}
                className="ml-3 px-5 py-2.5 bg-gold text-charcoal text-sm font-semibold rounded transition-all hover:bg-gold-light hover:shadow-lg"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                Request a Consultation
              </a>
            </div>

            {/* Mobile consultation and menu */}
            <div className="xl:hidden flex items-center gap-2">
              <a href="tel:+17203636544" className="inline-flex min-h-11 items-center gap-1.5 px-3 rounded-md bg-gold text-charcoal font-semibold text-sm" aria-label="Call My Rock Realty"><Phone size={16} aria-hidden="true" /> Call</a>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="xl:hidden p-3 -mr-2 rounded-lg active:bg-white/10 text-cream"
              aria-label="Open menu" aria-expanded={mobileOpen} aria-controls="mobile-navigation"
            >
              {mobileOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
            </div>
          </div>
        </div>

        {/* === NOT SCROLLED (hero): large centered logo + nav below === */}
        <div className={`transition-all duration-300 ${scrolled ? "hidden" : "hidden xl:block"}`}>
          {/* Row 1: Centered logo (large & prominent) */}
          <div className="container flex items-center justify-center pt-5 pb-3 sm:pt-6 sm:pb-3 relative">
            <a
              href="/"
              onClick={(e) => handleNavClick(e, "/")}
              className="flex items-center"
            >
              <img
                src={LOGO_URL}
                alt="My Rock Realty"
                className="h-[8rem] sm:h-[7.5rem] md:h-[8rem] lg:h-[8.5rem] w-auto drop-shadow-lg"
                width="136"
                height="136"
                fetchPriority="high"
              />
            </a>

          </div>

          {/* Row 2: Desktop nav links centered below logo */}
          <div className="hidden xl:flex items-center justify-center gap-1 pb-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="px-3 py-1.5 text-sm font-medium tracking-wide transition-colors rounded text-white/80 hover:text-gold"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                {link.label}
              </a>
            ))}
            {/* Markets dropdown */}
            <MarketsDropdown textClass="text-white/80" />
            {/* Secondary links — subtle, non-dominant */}
            <a
              href={JOIN_HREF}
              className="px-3 py-1.5 text-xs font-medium tracking-wide transition-colors rounded text-white/60 hover:text-gold/80"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Join Our Team
            </a>
            <a
              href={COACHING_HREF}
              className="px-3 py-1.5 text-xs font-medium tracking-wide transition-colors rounded text-white/60 hover:text-gold/80"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Coaching
            </a>
            <a
              href="/#contact"
              onClick={(e) => handleNavClick(e, "/#contact")}
              className="ml-3 px-5 py-2 bg-gold text-charcoal text-sm font-semibold rounded transition-all hover:bg-gold-light hover:shadow-lg"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Request a Consultation
            </a>
          </div>
        </div>
      </nav>

      {/* Mobile menu rendered via portal — outside nav stacking context */}
      {mobileMenuPortal}
    </>
  );
}
