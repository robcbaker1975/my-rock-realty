/**
 * prerender-all.mjs — Consolidated prerender runner.
 *
 * Replaces 96 sequential individual prerender scripts with a single Vite SSR build
 * that compiles all 96 entry-server files in one pass, then renders and writes each
 * output in the same Node.js process.
 *
 * Before: 96 × `vite build` calls (one per route) — 16–48 min estimated build time
 * After:  1 × `vite build` call with 96 inputs — materially reduced build time
 *
 * Coverage: All 96 routes from the original build command are preserved.
 * Output: Same files written to dist/prerendered/ and server/prerendered/ as before.
 * SEO: All per-route SEO injection blocks preserved exactly.
 *
 * DO NOT add new routes here directly. Add a new entry-server-*.tsx file and
 * add the entry to the input map and route block below, then update package.json.
 */
import { build } from "vite";
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { buildSeoHeadBlock, injectSeoHead, BASE_SCHEMAS, buildBreadcrumbSchema, OG_IMAGE_DEFAULT, OG_IMAGE_MILITARY } from "./seo-inject.mjs";
import { SEO_METADATA_MAP } from "./seo-metadata-map.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

async function prerenderAll() {
  console.log("[prerender-all] Starting consolidated SSR build for 96 routes...");

  // STEP 1: Single Vite SSR build with all 96 entry-server files as inputs
  await build({
    root: resolve(ROOT, "client"),
    configFile: resolve(ROOT, "vite.config.ts"),
    build: {
      ssr: true,
      outDir: resolve(ROOT, "dist/server"),
      emptyOutDir: false,
      rollupOptions: {
        input: {
  "entry-server-denver": resolve(ROOT, "client/src/entry-server-denver.tsx"),
  "entry-server-colorado-springs": resolve(ROOT, "client/src/entry-server-colorado-springs.tsx"),
  "entry-server-boulder": resolve(ROOT, "client/src/entry-server-boulder.tsx"),
  "entry-server-black-forest": resolve(ROOT, "client/src/entry-server-black-forest.tsx"),
  "entry-server-peyton": resolve(ROOT, "client/src/entry-server-peyton.tsx"),
  "entry-server-palmer-lake": resolve(ROOT, "client/src/entry-server-palmer-lake.tsx"),
  "entry-server-parker": resolve(ROOT, "client/src/entry-server-parker.tsx"),
  "entry-server-highlands-ranch": resolve(ROOT, "client/src/entry-server-highlands-ranch.tsx"),
  "entry-server-castle-rock": resolve(ROOT, "client/src/entry-server-castle-rock.tsx"),
  "entry-server-littleton": resolve(ROOT, "client/src/entry-server-littleton.tsx"),
  "entry-server-arvada": resolve(ROOT, "client/src/entry-server-arvada.tsx"),
  "entry-server-fort-collins": resolve(ROOT, "client/src/entry-server-fort-collins.tsx"),
  "entry-server-loveland": resolve(ROOT, "client/src/entry-server-loveland.tsx"),
  "entry-server-windsor": resolve(ROOT, "client/src/entry-server-windsor.tsx"),
  "entry-server-johnstown": resolve(ROOT, "client/src/entry-server-johnstown.tsx"),
  "entry-server-greeley": resolve(ROOT, "client/src/entry-server-greeley.tsx"),
  "entry-server-douglas": resolve(ROOT, "client/src/entry-server-douglas.tsx"),
  "entry-server-castle-pines": resolve(ROOT, "client/src/entry-server-castle-pines.tsx"),
  "entry-server-centennial": resolve(ROOT, "client/src/entry-server-centennial.tsx"),
  "entry-server-lone-tree": resolve(ROOT, "client/src/entry-server-lone-tree.tsx"),
  "entry-server-westminster": resolve(ROOT, "client/src/entry-server-westminster.tsx"),
  "entry-server-monument": resolve(ROOT, "client/src/entry-server-monument.tsx"),
  "entry-server-falcon": resolve(ROOT, "client/src/entry-server-falcon.tsx"),
  "entry-server-fountain": resolve(ROOT, "client/src/entry-server-fountain.tsx"),
  "entry-server-woodland-park": resolve(ROOT, "client/src/entry-server-woodland-park.tsx"),
  "entry-server-manitou-springs": resolve(ROOT, "client/src/entry-server-manitou-springs.tsx"),
  "entry-server-briargate": resolve(ROOT, "client/src/entry-server-briargate.tsx"),
  "entry-server-northgate": resolve(ROOT, "client/src/entry-server-northgate.tsx"),
  "entry-server-flying-horse": resolve(ROOT, "client/src/entry-server-flying-horse.tsx"),
  "entry-server-cordera": resolve(ROOT, "client/src/entry-server-cordera.tsx"),
  "entry-server-pine-creek": resolve(ROOT, "client/src/entry-server-pine-creek.tsx"),
  "entry-server-mountain-shadows": resolve(ROOT, "client/src/entry-server-mountain-shadows.tsx"),
  "entry-server-peregrine": resolve(ROOT, "client/src/entry-server-peregrine.tsx"),
  "entry-server-old-colorado-city": resolve(ROOT, "client/src/entry-server-old-colorado-city.tsx"),
  "entry-server-old-north-end": resolve(ROOT, "client/src/entry-server-old-north-end.tsx"),
  "entry-server-broadmoor-cheyenne-mountain": resolve(ROOT, "client/src/entry-server-broadmoor-cheyenne-mountain.tsx"),
  "entry-server-wash-park": resolve(ROOT, "client/src/entry-server-wash-park.tsx"),
  "entry-server-cherry-creek": resolve(ROOT, "client/src/entry-server-cherry-creek.tsx"),
  "entry-server-lohi": resolve(ROOT, "client/src/entry-server-lohi.tsx"),
  "entry-server-rino": resolve(ROOT, "client/src/entry-server-rino.tsx"),
  "entry-server-central-park": resolve(ROOT, "client/src/entry-server-central-park.tsx"),
  "entry-server-adams-co": resolve(ROOT, "client/src/entry-server-adams-co.tsx"),
  "entry-server-commerce-city": resolve(ROOT, "client/src/entry-server-commerce-city.tsx"),
  "entry-server-brighton-co": resolve(ROOT, "client/src/entry-server-brighton-co.tsx"),
  "entry-server-thornton-co": resolve(ROOT, "client/src/entry-server-thornton-co.tsx"),
  "entry-server-northglenn-co": resolve(ROOT, "client/src/entry-server-northglenn-co.tsx"),
  "entry-server-buying-a-home-in-denver": resolve(ROOT, "client/src/entry-server-buying-a-home-in-denver.tsx"),
  "entry-server-first-time-home-buyer-denver": resolve(ROOT, "client/src/entry-server-first-time-home-buyer-denver.tsx"),
  "entry-server-denver-home-buying-process": resolve(ROOT, "client/src/entry-server-denver-home-buying-process.tsx"),
  "entry-server-cost-of-living-in-denver-colorado": resolve(ROOT, "client/src/entry-server-cost-of-living-in-denver-colorado.tsx"),
  "entry-server-relocating-to-denver-colorado": resolve(ROOT, "client/src/entry-server-relocating-to-denver-colorado.tsx"),
  "entry-server-fort-collins-homes": resolve(ROOT, "client/src/entry-server-fort-collins-homes.tsx"),
  "entry-server-greeley-homes": resolve(ROOT, "client/src/entry-server-greeley-homes.tsx"),
  "entry-server-evans-co": resolve(ROOT, "client/src/entry-server-evans-co.tsx"),
  "entry-server-platteville-co": resolve(ROOT, "client/src/entry-server-platteville-co.tsx"),
  "entry-server-lasalle-co": resolve(ROOT, "client/src/entry-server-lasalle-co.tsx"),
  "entry-server-sloan-lake": resolve(ROOT, "client/src/entry-server-sloan-lake.tsx"),
  "entry-server-jefferson-co": resolve(ROOT, "client/src/entry-server-jefferson-co.tsx"),
  "entry-server-golden": resolve(ROOT, "client/src/entry-server-golden.tsx"),
  "entry-server-lakewood": resolve(ROOT, "client/src/entry-server-lakewood.tsx"),
  "entry-server-morrison": resolve(ROOT, "client/src/entry-server-morrison.tsx"),
  "entry-server-military-relocation": resolve(ROOT, "client/src/entry-server-military-relocation.tsx"),
  "entry-server-pcs-colorado": resolve(ROOT, "client/src/entry-server-pcs-colorado.tsx"),
  "entry-server-fort-carson": resolve(ROOT, "client/src/entry-server-fort-carson.tsx"),
  "entry-server-peterson-space-force-base": resolve(ROOT, "client/src/entry-server-peterson-space-force-base.tsx"),
  "entry-server-schriever-space-force-base": resolve(ROOT, "client/src/entry-server-schriever-space-force-base.tsx"),
  "entry-server-va-home-loans-colorado": resolve(ROOT, "client/src/entry-server-va-home-loans-colorado.tsx"),
  "entry-server-buckley-space-force-base": resolve(ROOT, "client/src/entry-server-buckley-space-force-base.tsx"),
  "entry-server-us-air-force-academy": resolve(ROOT, "client/src/entry-server-us-air-force-academy.tsx"),
  "entry-server-military-spouses-buying-colorado": resolve(ROOT, "client/src/entry-server-military-spouses-buying-colorado.tsx"),
  "entry-server-veterans-buying-colorado": resolve(ROOT, "client/src/entry-server-veterans-buying-colorado.tsx"),
  "entry-server-pcs-timeline-checklist": resolve(ROOT, "client/src/entry-server-pcs-timeline-checklist.tsx"),
  "entry-server-temporary-housing-colorado-springs": resolve(ROOT, "client/src/entry-server-temporary-housing-colorado-springs.tsx"),
  "entry-server-remote-home-tours": resolve(ROOT, "client/src/entry-server-remote-home-tours.tsx"),
  "entry-server-buying-remotely": resolve(ROOT, "client/src/entry-server-buying-remotely.tsx"),
  "entry-server-pcs-relocation-tour-support": resolve(ROOT, "client/src/entry-server-pcs-relocation-tour-support.tsx"),
  "entry-server-best-communities-near-fort-carson": resolve(ROOT, "client/src/entry-server-best-communities-near-fort-carson.tsx"),
  "entry-server-best-communities-near-peterson-space-force-base": resolve(ROOT, "client/src/entry-server-best-communities-near-peterson-space-force-base.tsx"),
  "entry-server-best-communities-near-schriever-space-force-base": resolve(ROOT, "client/src/entry-server-best-communities-near-schriever-space-force-base.tsx"),
  "entry-server-best-communities-near-buckley-space-force-base": resolve(ROOT, "client/src/entry-server-best-communities-near-buckley-space-force-base.tsx"),
  "entry-server-moving-to-colorado-springs": resolve(ROOT, "client/src/entry-server-moving-to-colorado-springs.tsx"),
  "entry-server-widefield-co-homes-for-sale": resolve(ROOT, "client/src/entry-server-widefield-co-homes-for-sale.tsx"),
  "entry-server-banning-lewis-ranch": resolve(ROOT, "client/src/entry-server-banning-lewis-ranch.tsx"),
  "entry-server-calhan": resolve(ROOT, "client/src/entry-server-calhan.tsx"),
  "entry-server-boulder-homes": resolve(ROOT, "client/src/entry-server-boulder-homes.tsx"),
  "entry-server-university-hill": resolve(ROOT, "client/src/entry-server-university-hill.tsx"),
  "entry-server-longmont": resolve(ROOT, "client/src/entry-server-longmont.tsx"),
  "entry-server-lafayette": resolve(ROOT, "client/src/entry-server-lafayette.tsx"),
  "entry-server-niwot": resolve(ROOT, "client/src/entry-server-niwot.tsx"),
  "entry-server-niwot-co-real-estate": resolve(ROOT, "client/src/entry-server-niwot-co-real-estate.tsx"),
  "entry-server-gunbarrel-co-real-estate": resolve(ROOT, "client/src/entry-server-gunbarrel-co-real-estate.tsx"),
  "entry-server-table-mesa-south-boulder-real-estate": resolve(ROOT, "client/src/entry-server-table-mesa-south-boulder-real-estate.tsx"),
  "entry-server-north-boulder-nobo-real-estate": resolve(ROOT, "client/src/entry-server-north-boulder-nobo-real-estate.tsx"),
  "entry-server-newlands-boulder-real-estate": resolve(ROOT, "client/src/entry-server-newlands-boulder-real-estate.tsx"),
  "entry-server-mapleton-hill-boulder-real-estate": resolve(ROOT, "client/src/entry-server-mapleton-hill-boulder-real-estate.tsx"),
  "entry-server-louisville-co-homes-for-sale": resolve(ROOT, "client/src/entry-server-louisville-co-homes-for-sale.tsx"),
  "entry-server-superior-co-homes-for-sale": resolve(ROOT, "client/src/entry-server-superior-co-homes-for-sale.tsx"),
  "entry-server-lyons-co-homes-for-sale": resolve(ROOT, "client/src/entry-server-lyons-co-homes-for-sale.tsx"),
  "entry-server-windsor-co-real-estate": resolve(ROOT, "client/src/entry-server-windsor-co-real-estate.tsx"),
  "entry-server-timnath-co-real-estate": resolve(ROOT, "client/src/entry-server-timnath-co-real-estate.tsx"),
  "entry-server-loveland-co-real-estate": resolve(ROOT, "client/src/entry-server-loveland-co-real-estate.tsx"),
  "entry-server-wellington-co-real-estate": resolve(ROOT, "client/src/entry-server-wellington-co-real-estate.tsx"),
  "entry-server-old-town-fort-collins-real-estate": resolve(ROOT, "client/src/entry-server-old-town-fort-collins-real-estate.tsx"),
  "entry-server-midtown-fort-collins-real-estate": resolve(ROOT, "client/src/entry-server-midtown-fort-collins-real-estate.tsx"),
  "entry-server-harmony-fort-collins-real-estate": resolve(ROOT, "client/src/entry-server-harmony-fort-collins-real-estate.tsx"),
  "entry-server-denver-condos": resolve(ROOT, "client/src/entry-server-denver-condos.tsx"),
  "entry-server-denver-townhomes": resolve(ROOT, "client/src/entry-server-denver-townhomes.tsx"),
  "entry-server-denver-luxury": resolve(ROOT, "client/src/entry-server-denver-luxury.tsx"),
  "entry-server-denver-new-construction": resolve(ROOT, "client/src/entry-server-denver-new-construction.tsx"),
  "entry-server-adams-county-vs-jefferson-county": resolve(ROOT, "client/src/entry-server-adams-county-vs-jefferson-county.tsx"),
  "entry-server-douglas-county-vs-weld-county": resolve(ROOT, "client/src/entry-server-douglas-county-vs-weld-county.tsx"),
  "entry-server-boulder-vs-fort-collins": resolve(ROOT, "client/src/entry-server-boulder-vs-fort-collins.tsx"),
  "entry-server-denver-market-report-2025": resolve(ROOT, "client/src/entry-server-denver-market-report-2025.tsx"),
  "entry-server-denver-vs-colorado-springs": resolve(ROOT, "client/src/entry-server-denver-vs-colorado-springs.tsx"),
  "entry-server-platt-park": resolve(ROOT, "client/src/entry-server-platt-park.tsx"),
  "entry-server-highland": resolve(ROOT, "client/src/entry-server-highland.tsx"),
  "entry-server-home": resolve(ROOT, "client/src/entry-server-home.tsx"),
  "entry-server-buying-in-lohi-denver": resolve(ROOT, "client/src/entry-server-buying-in-lohi-denver.tsx"),
  "entry-server-wolf-ranch": resolve(ROOT, "client/src/entry-server-wolf-ranch.tsx"),
  "entry-server-interquest": resolve(ROOT, "client/src/entry-server-interquest.tsx"),
  "entry-server-buying-a-home-colorado": resolve(ROOT, "client/src/entry-server-buying-a-home-colorado.tsx"),
  "entry-server-selling-a-home-colorado": resolve(ROOT, "client/src/entry-server-selling-a-home-colorado.tsx"),
  "entry-server-needs-wants-dreams": resolve(ROOT, "client/src/entry-server-needs-wants-dreams.tsx"),
  "entry-server-workshop-resources": resolve(ROOT, "client/src/entry-server-workshop-resources.tsx"),
  "entry-server-workshop-draft": resolve(ROOT, "client/src/entry-server-workshop-draft.tsx"),
        },
        output: {
          format: "esm",
          entryFileNames: "[name].js",
        },
      },
    },
    css: {},
    logLevel: "warn",
  });

  console.log("[prerender-all] SSR build complete. Rendering all 112 routes...");

  // STEP 2: Read the client shell (built by vite build step before this script runs)
  const shellPath = resolve(ROOT, "dist/public/index.html");
  if (!existsSync(shellPath)) {
    throw new Error("[prerender-all] dist/public/index.html not found. Run vite build first.");
  }
  const shell = readFileSync(shellPath, "utf-8");
  const PLACEHOLDER = '<div id="root"></div>';
  if (!shell.includes(PLACEHOLDER)) {
    throw new Error("[prerender-all] Placeholder not found in dist/public/index.html.");
  }

  // Output directories
  const distPrerenderedDir = resolve(ROOT, "dist/prerendered");
  const serverPrerenderedDir = resolve(ROOT, "server/prerendered");
  // Aliases used by embedded SEO blocks from older scripts
  const distOutputDir = distPrerenderedDir;
  mkdirSync(distPrerenderedDir, { recursive: true });
  mkdirSync(serverPrerenderedDir, { recursive: true });

  // STEP 3: Render and write each route
  // --- denver ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-denver.js"));
    const html = ssrMod.renderDenverHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_denver = SEO_METADATA_MAP["denver-homes-for-sale"];
    const _seoBlock_denver = buildSeoHeadBlock({
      title: _seoMeta_denver.title,
      description: _seoMeta_denver.description,
      canonical: _seoMeta_denver.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_denver.breadcrumbs), _seoMeta_denver.faqSchema],
      slug: "denver-homes-for-sale",
    });
    const _injectedHtml_denver = injectSeoHead(prerenderedShell, _seoBlock_denver, _seoMeta_denver.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "denver-homes-for-sale.html"), _injectedHtml_denver, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "denver-homes-for-sale.html"), _injectedHtml_denver, "utf-8");
    const written_denver = readFileSync(resolve(serverPrerenderedDir, "denver-homes-for-sale.html"), "utf-8");
    if (written_denver.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for denver");
    console.log("[prerender-all] Done: denver");
  }

  // --- colorado-springs ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-colorado-springs.js"));
    const html = ssrMod.renderColoradoSpringsCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const distOutputPath = resolve(distOutputDir, "colorado-springs-co-homes-for-sale.html"); // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Colorado Springs CO Homes for Sale | Area Guide',
        description: 'Explore Colorado Springs CO homes for sale and see how Colorado Springs compares with Black Forest, Monument, and Palmer Lake for buyers narrowing their move.',
        canonical: 'https://myrockhomes.com/colorado-springs-co-homes-for-sale',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Colorado Springs, CO Homes for Sale', item: 'https://myrockhomes.com/colorado-springs-co-homes-for-sale' },
          ]),
          { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            { "@type": "Question", "name": "What types of homes can buyers find in Colorado Springs?", "acceptedAnswer": { "@type": "Answer", "text": "Buyers can find condos, townhomes, newer single-family homes, older homes in more established areas, and properties with more land. What fits best usually depends on budget, area, and how much upkeep or updating you are comfortable with." } },
            { "@type": "Question", "name": "Is Colorado Springs a good place to buy a home?", "acceptedAnswer": { "@type": "Answer", "text": "For a lot of buyers, yes. But it usually works best when the search is built around budget, area fit, commute, and home style instead of just whatever listings appear first." } },
            { "@type": "Question", "name": "Should I rent before buying in Colorado Springs?", "acceptedAnswer": { "@type": "Answer", "text": "Sometimes. If you already know the map and feel clear on where you want to be, buying first can make sense. If you are still figuring out area fit or timing, rental tour support can be a better first step." } },
            { "@type": "Question", "name": "Is Colorado Springs a good market for military buyers?", "acceptedAnswer": { "@type": "Answer", "text": "Often, yes. Installation access, commute, and timing shape a lot of buying decisions here, especially for buyers connected to Fort Carson, Peterson, Schriever, or the Air Force Academy." } },
            { "@type": "Question", "name": "What should I do before touring homes in Colorado Springs?", "acceptedAnswer": { "@type": "Answer", "text": "Get clear on your budget, financing, preferred part of town, and the type of home you actually want. If you are still learning the area, read the Moving to Colorado Springs page first." } }
          ] },
        ],
        slug: 'colorado-springs-co-homes-for-sale',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/colorado-springs-co-homes-for-sale');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(distOutputPath, _injectedHtml, "utf-8");
      console.log(`[prerender-colorado-springs] Prerendered file written to: ${distOutputPath}`);

      // Step 5b: Also write to server/prerendered/ (committed to git, primary path for Render)
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      const srcOutputPath = resolve(srcOutputDir, "colorado-springs-co-homes-for-sale.html");
      mkdirSync(srcOutputDir, { recursive: true });
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_colorado_springs = readFileSync(resolve(serverPrerenderedDir, "colorado-springs-co-homes-for-sale.html"), "utf-8");
    if (written_colorado_springs.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for colorado-springs");
    console.log("[prerender-all] Done: colorado-springs");
  }

  // --- boulder ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-boulder.js"));
    const html = ssrMod.renderBoulderCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_boulder = SEO_METADATA_MAP["boulder-co-homes-for-sale"];
    const _seoBlock_boulder = buildSeoHeadBlock({
      title: _seoMeta_boulder.title,
      description: _seoMeta_boulder.description,
      canonical: _seoMeta_boulder.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_boulder.breadcrumbs), _seoMeta_boulder.faqSchema],
      slug: "boulder-co-homes-for-sale",
    });
    const _injectedHtml_boulder = injectSeoHead(prerenderedShell, _seoBlock_boulder, _seoMeta_boulder.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "boulder-co-homes-for-sale.html"), _injectedHtml_boulder, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "boulder-co-homes-for-sale.html"), _injectedHtml_boulder, "utf-8");
    const written_boulder = readFileSync(resolve(serverPrerenderedDir, "boulder-co-homes-for-sale.html"), "utf-8");
    if (written_boulder.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for boulder");
    console.log("[prerender-all] Done: boulder");
  }

  // --- black-forest ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-black-forest.js"));
    const html = ssrMod.renderBlackForestCoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_black_forest = SEO_METADATA_MAP["black-forest-co-real-estate"];
    const _seoBlock_black_forest = buildSeoHeadBlock({
      title: _seoMeta_black_forest.title,
      description: _seoMeta_black_forest.description,
      canonical: _seoMeta_black_forest.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_black_forest.breadcrumbs), _seoMeta_black_forest.faqSchema],
      slug: "black-forest-co-real-estate",
    });
    const _injectedHtml_black_forest = injectSeoHead(prerenderedShell, _seoBlock_black_forest, _seoMeta_black_forest.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "black-forest-co-real-estate.html"), _injectedHtml_black_forest, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "black-forest-co-real-estate.html"), _injectedHtml_black_forest, "utf-8");
    const written_black_forest = readFileSync(resolve(serverPrerenderedDir, "black-forest-co-real-estate.html"), "utf-8");
    if (written_black_forest.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for black-forest");
    console.log("[prerender-all] Done: black-forest");
  }

  // --- peyton ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-peyton.js"));
    const html = ssrMod.renderPeytonCoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_peyton = SEO_METADATA_MAP["peyton-co-real-estate"];
    const _seoBlock_peyton = buildSeoHeadBlock({
      title: _seoMeta_peyton.title,
      description: _seoMeta_peyton.description,
      canonical: _seoMeta_peyton.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_peyton.breadcrumbs), _seoMeta_peyton.faqSchema],
      slug: "peyton-co-real-estate",
    });
    const _injectedHtml_peyton = injectSeoHead(prerenderedShell, _seoBlock_peyton, _seoMeta_peyton.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "peyton-co-real-estate.html"), _injectedHtml_peyton, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "peyton-co-real-estate.html"), _injectedHtml_peyton, "utf-8");
    const written_peyton = readFileSync(resolve(serverPrerenderedDir, "peyton-co-real-estate.html"), "utf-8");
    if (written_peyton.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for peyton");
    console.log("[prerender-all] Done: peyton");
  }

  // --- palmer-lake ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-palmer-lake.js"));
    const html = ssrMod.renderPalmerLakeCoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_palmer_lake = SEO_METADATA_MAP["palmer-lake-co-real-estate"];
    const _seoBlock_palmer_lake = buildSeoHeadBlock({
      title: _seoMeta_palmer_lake.title,
      description: _seoMeta_palmer_lake.description,
      canonical: _seoMeta_palmer_lake.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_palmer_lake.breadcrumbs), _seoMeta_palmer_lake.faqSchema],
      slug: "palmer-lake-co-real-estate",
    });
    const _injectedHtml_palmer_lake = injectSeoHead(prerenderedShell, _seoBlock_palmer_lake, _seoMeta_palmer_lake.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "palmer-lake-co-real-estate.html"), _injectedHtml_palmer_lake, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "palmer-lake-co-real-estate.html"), _injectedHtml_palmer_lake, "utf-8");
    const written_palmer_lake = readFileSync(resolve(serverPrerenderedDir, "palmer-lake-co-real-estate.html"), "utf-8");
    if (written_palmer_lake.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for palmer-lake");
    console.log("[prerender-all] Done: palmer-lake");
  }

  // --- parker ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-parker.js"));
    const html = ssrMod.renderParkerCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_parker = SEO_METADATA_MAP["parker-co-homes-for-sale"];
    const _seoBlock_parker = buildSeoHeadBlock({
      title: _seoMeta_parker.title,
      description: _seoMeta_parker.description,
      canonical: _seoMeta_parker.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_parker.breadcrumbs), _seoMeta_parker.faqSchema],
      slug: "parker-co-homes-for-sale",
    });
    const _injectedHtml_parker = injectSeoHead(prerenderedShell, _seoBlock_parker, _seoMeta_parker.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "parker-co-homes-for-sale.html"), _injectedHtml_parker, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "parker-co-homes-for-sale.html"), _injectedHtml_parker, "utf-8");
    const written_parker = readFileSync(resolve(serverPrerenderedDir, "parker-co-homes-for-sale.html"), "utf-8");
    if (written_parker.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for parker");
    console.log("[prerender-all] Done: parker");
  }

  // --- highlands-ranch ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-highlands-ranch.js"));
    const html = ssrMod.renderHighlandsRanchCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_highlands_ranch = SEO_METADATA_MAP["highlands-ranch-co-homes-for-sale"];
    const _seoBlock_highlands_ranch = buildSeoHeadBlock({
      title: _seoMeta_highlands_ranch.title,
      description: _seoMeta_highlands_ranch.description,
      canonical: _seoMeta_highlands_ranch.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_highlands_ranch.breadcrumbs), _seoMeta_highlands_ranch.faqSchema],
      slug: "highlands-ranch-co-homes-for-sale",
    });
    const _injectedHtml_highlands_ranch = injectSeoHead(prerenderedShell, _seoBlock_highlands_ranch, _seoMeta_highlands_ranch.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "highlands-ranch-co-homes-for-sale.html"), _injectedHtml_highlands_ranch, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "highlands-ranch-co-homes-for-sale.html"), _injectedHtml_highlands_ranch, "utf-8");
    const written_highlands_ranch = readFileSync(resolve(serverPrerenderedDir, "highlands-ranch-co-homes-for-sale.html"), "utf-8");
    if (written_highlands_ranch.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for highlands-ranch");
    console.log("[prerender-all] Done: highlands-ranch");
  }

  // --- castle-rock ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-castle-rock.js"));
    const html = ssrMod.renderCastleRockCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_castle_rock = SEO_METADATA_MAP["castle-rock-co-homes-for-sale"];
    const _seoBlock_castle_rock = buildSeoHeadBlock({
      title: _seoMeta_castle_rock.title,
      description: _seoMeta_castle_rock.description,
      canonical: _seoMeta_castle_rock.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_castle_rock.breadcrumbs), _seoMeta_castle_rock.faqSchema],
      slug: "castle-rock-co-homes-for-sale",
    });
    const _injectedHtml_castle_rock = injectSeoHead(prerenderedShell, _seoBlock_castle_rock, _seoMeta_castle_rock.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "castle-rock-co-homes-for-sale.html"), _injectedHtml_castle_rock, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "castle-rock-co-homes-for-sale.html"), _injectedHtml_castle_rock, "utf-8");
    const written_castle_rock = readFileSync(resolve(serverPrerenderedDir, "castle-rock-co-homes-for-sale.html"), "utf-8");
    if (written_castle_rock.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for castle-rock");
    console.log("[prerender-all] Done: castle-rock");
  }

  // --- littleton ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-littleton.js"));
    const html = ssrMod.renderLittletonCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_littleton = SEO_METADATA_MAP["littleton-co-homes-for-sale"];
    const _seoBlock_littleton = buildSeoHeadBlock({
      title: _seoMeta_littleton.title,
      description: _seoMeta_littleton.description,
      canonical: _seoMeta_littleton.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_littleton.breadcrumbs), _seoMeta_littleton.faqSchema],
      slug: "littleton-co-homes-for-sale",
    });
    const _injectedHtml_littleton = injectSeoHead(prerenderedShell, _seoBlock_littleton, _seoMeta_littleton.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "littleton-co-homes-for-sale.html"), _injectedHtml_littleton, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "littleton-co-homes-for-sale.html"), _injectedHtml_littleton, "utf-8");
    const written_littleton = readFileSync(resolve(serverPrerenderedDir, "littleton-co-homes-for-sale.html"), "utf-8");
    if (written_littleton.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for littleton");
    console.log("[prerender-all] Done: littleton");
  }

  // --- arvada ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-arvada.js"));
    const html = ssrMod.renderArvadaCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_arvada = SEO_METADATA_MAP["arvada-co-homes-for-sale"];
    const _seoBlock_arvada = buildSeoHeadBlock({
      title: _seoMeta_arvada.title,
      description: _seoMeta_arvada.description,
      canonical: _seoMeta_arvada.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_arvada.breadcrumbs), _seoMeta_arvada.faqSchema],
      slug: "arvada-co-homes-for-sale",
    });
    const _injectedHtml_arvada = injectSeoHead(prerenderedShell, _seoBlock_arvada, _seoMeta_arvada.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "arvada-co-homes-for-sale.html"), _injectedHtml_arvada, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "arvada-co-homes-for-sale.html"), _injectedHtml_arvada, "utf-8");
    const written_arvada = readFileSync(resolve(serverPrerenderedDir, "arvada-co-homes-for-sale.html"), "utf-8");
    if (written_arvada.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for arvada");
    console.log("[prerender-all] Done: arvada");
  }

  // --- fort-collins ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-fort-collins.js"));
    const html = ssrMod.renderFortCollinsCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_fort_collins = SEO_METADATA_MAP["fort-collins-co-homes-for-sale"];
    const _seoBlock_fort_collins = buildSeoHeadBlock({
      title: _seoMeta_fort_collins.title,
      description: _seoMeta_fort_collins.description,
      canonical: _seoMeta_fort_collins.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_fort_collins.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why do buyers keep Fort Collins in the search once they start driving it?","acceptedAnswer":{"@type":"Answer","text":"Because Fort Collins usually feels more real in person than it does online. Buyers start noticing the older center, the main corridors, the CSU background influence, and the fact that the city has more internal range than some nearby alternatives."}},{"@type":"Question","name":"What kind of buyer usually chooses Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who wants a city with more identity, more internal variation, and a stronger sense of place than a simpler nearby path offers."}},{"@type":"Question","name":"What kind of buyer usually moves on from Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who wants a tighter lane, a newer-growth path, a smaller-town feel, or a different city fit."}},{"@type":"Question","name":"Is Fort Collins mostly a college-town decision?","acceptedAnswer":{"@type":"Answer","text":"Usually no. CSU shapes part of the city's feel, but Fort Collins usually reads as a broader city decision than that."}},{"@type":"Question","name":"When does Windsor make more sense than Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants the broader area, but a town-based path feels cleaner and easier to commit to."}},{"@type":"Question","name":"When does Timnath make more sense than Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"When newer-growth simplicity matters more than city range or established feel."}},{"@type":"Question","name":"When does Loveland make more sense than Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"When the real choice is between two city identities and Fort Collins no longer feels like the clearest fit."}},{"@type":"Question","name":"When does Wellington make more sense than Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"When a smaller-town direction sounds better than a broader city search."}},{"@type":"Question","name":"Should I narrow down neighborhoods inside Fort Collins before deciding on Fort Collins itself?","acceptedAnswer":{"@type":"Answer","text":"Usually no. The cleaner move is to decide on the city first, then narrow down inside it."}},{"@type":"Question","name":"Is this page trying to say Fort Collins is better than the nearby options?","acceptedAnswer":{"@type":"Answer","text":"No. It is here to help you figure out whether Fort Collins fits you better."}}]}],
      slug: "fort-collins-co-homes-for-sale",
    });
    const _injectedHtml_fort_collins = injectSeoHead(prerenderedShell, _seoBlock_fort_collins, _seoMeta_fort_collins.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "fort-collins-co-homes-for-sale.html"), _injectedHtml_fort_collins, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "fort-collins-co-homes-for-sale.html"), _injectedHtml_fort_collins, "utf-8");
    const written_fort_collins = readFileSync(resolve(serverPrerenderedDir, "fort-collins-co-homes-for-sale.html"), "utf-8");
    if (written_fort_collins.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for fort-collins");
    console.log("[prerender-all] Done: fort-collins");
  }

  // --- loveland ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-loveland.js"));
    const html = ssrMod.renderLovelandCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_loveland = SEO_METADATA_MAP["loveland-co-homes-for-sale"];
    const _seoBlock_loveland = buildSeoHeadBlock({
      title: _seoMeta_loveland.title,
      description: _seoMeta_loveland.description,
      canonical: _seoMeta_loveland.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_loveland.breadcrumbs), _seoMeta_loveland.faqSchema],
      slug: "loveland-co-homes-for-sale",
    });
    const _injectedHtml_loveland = injectSeoHead(prerenderedShell, _seoBlock_loveland, _seoMeta_loveland.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "loveland-co-homes-for-sale.html"), _injectedHtml_loveland, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "loveland-co-homes-for-sale.html"), _injectedHtml_loveland, "utf-8");
    const written_loveland = readFileSync(resolve(serverPrerenderedDir, "loveland-co-homes-for-sale.html"), "utf-8");
    if (written_loveland.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for loveland");
    console.log("[prerender-all] Done: loveland");
  }

  // --- windsor ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-windsor.js"));
    const html = ssrMod.renderWindsorCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_windsor = SEO_METADATA_MAP["windsor-co-homes-for-sale"];
    const _seoBlock_windsor = buildSeoHeadBlock({
      title: _seoMeta_windsor.title,
      description: _seoMeta_windsor.description,
      canonical: _seoMeta_windsor.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_windsor.breadcrumbs), _seoMeta_windsor.faqSchema],
      slug: "windsor-co-homes-for-sale",
    });
    const _injectedHtml_windsor = injectSeoHead(prerenderedShell, _seoBlock_windsor, _seoMeta_windsor.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "windsor-co-homes-for-sale.html"), _injectedHtml_windsor, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "windsor-co-homes-for-sale.html"), _injectedHtml_windsor, "utf-8");
    const written_windsor = readFileSync(resolve(serverPrerenderedDir, "windsor-co-homes-for-sale.html"), "utf-8");
    if (written_windsor.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for windsor");
    console.log("[prerender-all] Done: windsor");
  }

  // --- johnstown ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-johnstown.js"));
    const html = ssrMod.renderJohnstownCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_johnstown = SEO_METADATA_MAP["johnstown-co-homes-for-sale"];
    const _seoBlock_johnstown = buildSeoHeadBlock({
      title: _seoMeta_johnstown.title,
      description: _seoMeta_johnstown.description,
      canonical: _seoMeta_johnstown.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_johnstown.breadcrumbs), _seoMeta_johnstown.faqSchema],
      slug: "johnstown-co-homes-for-sale",
    });
    const _injectedHtml_johnstown = injectSeoHead(prerenderedShell, _seoBlock_johnstown, _seoMeta_johnstown.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "johnstown-co-homes-for-sale.html"), _injectedHtml_johnstown, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "johnstown-co-homes-for-sale.html"), _injectedHtml_johnstown, "utf-8");
    const written_johnstown = readFileSync(resolve(serverPrerenderedDir, "johnstown-co-homes-for-sale.html"), "utf-8");
    if (written_johnstown.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for johnstown");
    console.log("[prerender-all] Done: johnstown");
  }

  // --- greeley ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-greeley.js"));
    const html = ssrMod.renderGreeleyCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_greeley = SEO_METADATA_MAP["greeley-co-homes-for-sale"];
    const _seoBlock_greeley = buildSeoHeadBlock({
      title: _seoMeta_greeley.title,
      description: _seoMeta_greeley.description,
      canonical: _seoMeta_greeley.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_greeley.breadcrumbs), _seoMeta_greeley.faqSchema],
      slug: "greeley-co-homes-for-sale",
    });
    const _injectedHtml_greeley = injectSeoHead(prerenderedShell, _seoBlock_greeley, _seoMeta_greeley.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "greeley-co-homes-for-sale.html"), _injectedHtml_greeley, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "greeley-co-homes-for-sale.html"), _injectedHtml_greeley, "utf-8");
    const written_greeley = readFileSync(resolve(serverPrerenderedDir, "greeley-co-homes-for-sale.html"), "utf-8");
    if (written_greeley.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for greeley");
    console.log("[prerender-all] Done: greeley");
  }

  // --- douglas ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-douglas.js"));
    const html = ssrMod.renderDouglasCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_douglas = SEO_METADATA_MAP["douglas-co-homes-for-sale"];
    const _seoBlock_douglas = buildSeoHeadBlock({
      title: _seoMeta_douglas.title,
      description: _seoMeta_douglas.description,
      canonical: _seoMeta_douglas.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_douglas.breadcrumbs), _seoMeta_douglas.faqSchema],
      slug: "douglas-co-homes-for-sale",
    });
    const _injectedHtml_douglas = injectSeoHead(prerenderedShell, _seoBlock_douglas, _seoMeta_douglas.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "douglas-co-homes-for-sale.html"), _injectedHtml_douglas, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "douglas-co-homes-for-sale.html"), _injectedHtml_douglas, "utf-8");
    const written_douglas = readFileSync(resolve(serverPrerenderedDir, "douglas-co-homes-for-sale.html"), "utf-8");
    if (written_douglas.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for douglas");
    console.log("[prerender-all] Done: douglas");
  }

  // --- castle-pines ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-castle-pines.js"));
    const html = ssrMod.renderCastlePinesCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_castle_pines = SEO_METADATA_MAP["castle-pines-co-homes-for-sale"];
    const _seoBlock_castle_pines = buildSeoHeadBlock({
      title: _seoMeta_castle_pines.title,
      description: _seoMeta_castle_pines.description,
      canonical: _seoMeta_castle_pines.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_castle_pines.breadcrumbs), _seoMeta_castle_pines.faqSchema],
      slug: "castle-pines-co-homes-for-sale",
    });
    const _injectedHtml_castle_pines = injectSeoHead(prerenderedShell, _seoBlock_castle_pines, _seoMeta_castle_pines.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "castle-pines-co-homes-for-sale.html"), _injectedHtml_castle_pines, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "castle-pines-co-homes-for-sale.html"), _injectedHtml_castle_pines, "utf-8");
    const written_castle_pines = readFileSync(resolve(serverPrerenderedDir, "castle-pines-co-homes-for-sale.html"), "utf-8");
    if (written_castle_pines.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for castle-pines");
    console.log("[prerender-all] Done: castle-pines");
  }

  // --- centennial ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-centennial.js"));
    const html = ssrMod.renderCentennialCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_centennial = SEO_METADATA_MAP["centennial-co-homes-for-sale"];
    const _seoBlock_centennial = buildSeoHeadBlock({
      title: _seoMeta_centennial.title,
      description: _seoMeta_centennial.description,
      canonical: _seoMeta_centennial.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_centennial.breadcrumbs), _seoMeta_centennial.faqSchema],
      slug: "centennial-co-homes-for-sale",
    });
    const _injectedHtml_centennial = injectSeoHead(prerenderedShell, _seoBlock_centennial, _seoMeta_centennial.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "centennial-co-homes-for-sale.html"), _injectedHtml_centennial, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "centennial-co-homes-for-sale.html"), _injectedHtml_centennial, "utf-8");
    const written_centennial = readFileSync(resolve(serverPrerenderedDir, "centennial-co-homes-for-sale.html"), "utf-8");
    if (written_centennial.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for centennial");
    console.log("[prerender-all] Done: centennial");
  }

  // --- lone-tree ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-lone-tree.js"));
    const html = ssrMod.renderLoneTreeCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_lone_tree = SEO_METADATA_MAP["lone-tree-co-homes-for-sale"];
    const _seoBlock_lone_tree = buildSeoHeadBlock({
      title: _seoMeta_lone_tree.title,
      description: _seoMeta_lone_tree.description,
      canonical: _seoMeta_lone_tree.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_lone_tree.breadcrumbs), _seoMeta_lone_tree.faqSchema],
      slug: "lone-tree-co-homes-for-sale",
    });
    const _injectedHtml_lone_tree = injectSeoHead(prerenderedShell, _seoBlock_lone_tree, _seoMeta_lone_tree.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "lone-tree-co-homes-for-sale.html"), _injectedHtml_lone_tree, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "lone-tree-co-homes-for-sale.html"), _injectedHtml_lone_tree, "utf-8");
    const written_lone_tree = readFileSync(resolve(serverPrerenderedDir, "lone-tree-co-homes-for-sale.html"), "utf-8");
    if (written_lone_tree.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for lone-tree");
    console.log("[prerender-all] Done: lone-tree");
  }

  // --- westminster ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-westminster.js"));
    const html = ssrMod.renderWestminsterCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_westminster = SEO_METADATA_MAP["westminster-co-homes-for-sale"];
    const _seoBlock_westminster = buildSeoHeadBlock({
      title: _seoMeta_westminster.title,
      description: _seoMeta_westminster.description,
      canonical: _seoMeta_westminster.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_westminster.breadcrumbs), _seoMeta_westminster.faqSchema],
      slug: "westminster-co-homes-for-sale",
    });
    const _injectedHtml_westminster = injectSeoHead(prerenderedShell, _seoBlock_westminster, _seoMeta_westminster.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "westminster-co-homes-for-sale.html"), _injectedHtml_westminster, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "westminster-co-homes-for-sale.html"), _injectedHtml_westminster, "utf-8");
    const written_westminster = readFileSync(resolve(serverPrerenderedDir, "westminster-co-homes-for-sale.html"), "utf-8");
    if (written_westminster.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for westminster");
    console.log("[prerender-all] Done: westminster");
  }

  // --- monument ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-monument.js"));
    const html = ssrMod.renderMonumentCoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_monument = SEO_METADATA_MAP["monument-co-real-estate"];
    const _seoBlock_monument = buildSeoHeadBlock({
      title: _seoMeta_monument.title,
      description: _seoMeta_monument.description,
      canonical: _seoMeta_monument.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_monument.breadcrumbs), _seoMeta_monument.faqSchema],
      slug: "monument-co-real-estate",
    });
    const _injectedHtml_monument = injectSeoHead(prerenderedShell, _seoBlock_monument, _seoMeta_monument.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "monument-co-real-estate.html"), _injectedHtml_monument, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "monument-co-real-estate.html"), _injectedHtml_monument, "utf-8");
    const written_monument = readFileSync(resolve(serverPrerenderedDir, "monument-co-real-estate.html"), "utf-8");
    if (written_monument.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for monument");
    console.log("[prerender-all] Done: monument");
  }

  // --- falcon ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-falcon.js"));
    const html = ssrMod.renderFalconCoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: "Living in Falcon, Colorado: Real Estate, Tradeoffs, and What It's Like",
        description: "Thinking about living in Falcon, Colorado? Learn what Falcon is actually like, who it fits, the real tradeoffs, and how it compares with Banning Lewis Ranch, Meridian Ranch, and Briargate.",
        canonical: 'https://myrockhomes.com/falcon-co-real-estate/',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              { "@type": "Question", "name": "What do buyers usually notice once they actually start driving Falcon?", "acceptedAnswer": { "@type": "Answer", "text": "Most buyers start seeing pretty quickly that Falcon feels more spread out and more varied than they expected. It usually gets easier to understand in person than it does online." } },
              { "@type": "Question", "name": "What makes Falcon different from Banning Lewis Ranch?", "acceptedAnswer": { "@type": "Answer", "text": "Banning Lewis Ranch usually feels more like a neighborhood decision. Falcon usually feels more like a broader area decision with more range in how it lives." } },
              { "@type": "Question", "name": "What kind of buyer usually ends up choosing Falcon?", "acceptedAnswer": { "@type": "Answer", "text": "Usually it is someone who wants more room, is okay being farther out, and wants the east-side trade to stay in play." } },
              { "@type": "Question", "name": "Who usually moves on from Falcon?", "acceptedAnswer": { "@type": "Answer", "text": "Usually it is a buyer who wants the city to feel closer, wants the easiest all-around setup, or already knows the extra driving sounds like a downside." } },
              { "@type": "Question", "name": "Is Falcon rural or suburban?", "acceptedAnswer": { "@type": "Answer", "text": "Both, depending on where you are looking. That is part of why the area works for some buyers and not for others." } },
              { "@type": "Question", "name": "Is Falcon mostly Meridian Ranch?", "acceptedAnswer": { "@type": "Answer", "text": "No. Meridian Ranch is one important part of the Falcon conversation, but Falcon is broader than Meridian Ranch." } },
              { "@type": "Question", "name": "How does Falcon compare with Briargate?", "acceptedAnswer": { "@type": "Answer", "text": "Briargate usually makes more sense when someone wants broad north-side convenience. Falcon usually makes more sense when someone wants more room and is willing to be farther out for it." } },
              { "@type": "Question", "name": "Is Falcon a good relocation area?", "acceptedAnswer": { "@type": "Answer", "text": "Usually yes, if the buyer already knows they are open to the east side and wants more room than they are likely to find in a lot of the city." } },
              { "@type": "Question", "name": "What are the biggest tradeoffs that come with Falcon?", "acceptedAnswer": { "@type": "Answer", "text": "Usually more driving, less central convenience, and the need to get more specific about which part of Falcon actually fits you." } },
              { "@type": "Question", "name": "Why does Falcon keep coming up for buyers who want more space?", "acceptedAnswer": { "@type": "Answer", "text": "Because it solves that problem well. It gives buyers more room and a broader east-side range than they usually get in the city itself." } }
            ]
          },
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: "Living in Falcon, CO: Real Estate, Tradeoffs, and What It's Like", item: 'https://myrockhomes.com/falcon-co-real-estate/' },
          ]),
        ],
        slug: 'falcon-co-real-estate',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/falcon-co-real-estate/');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(resolve(distOutputDir, "falcon-co-real-estate.html"), _injectedHtml, "utf-8");
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      mkdirSync(srcOutputDir, { recursive: true });
      const srcOutputPath = resolve(srcOutputDir, "falcon-co-real-estate.html");
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_falcon = readFileSync(resolve(serverPrerenderedDir, "falcon-co-real-estate.html"), "utf-8");
    if (written_falcon.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for falcon");
    console.log("[prerender-all] Done: falcon");
  }

  // --- fountain ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-fountain.js"));
    const html = ssrMod.renderFountainCoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_fountain = SEO_METADATA_MAP["fountain-co-real-estate"];
    const _seoBlock_fountain = buildSeoHeadBlock({
      title: _seoMeta_fountain.title,
      description: _seoMeta_fountain.description,
      canonical: _seoMeta_fountain.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_fountain.breadcrumbs), _seoMeta_fountain.faqSchema],
      slug: "fountain-co-real-estate",
    });
    const _injectedHtml_fountain = injectSeoHead(prerenderedShell, _seoBlock_fountain, _seoMeta_fountain.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "fountain-co-real-estate.html"), _injectedHtml_fountain, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "fountain-co-real-estate.html"), _injectedHtml_fountain, "utf-8");
    const written_fountain = readFileSync(resolve(serverPrerenderedDir, "fountain-co-real-estate.html"), "utf-8");
    if (written_fountain.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for fountain");
    console.log("[prerender-all] Done: fountain");
  }

  // --- woodland-park ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-woodland-park.js"));
    const html = ssrMod.renderWoodlandParkCoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_woodland_park = SEO_METADATA_MAP["woodland-park-co-real-estate"];
    const _seoBlock_woodland_park = buildSeoHeadBlock({
      title: _seoMeta_woodland_park.title,
      description: _seoMeta_woodland_park.description,
      canonical: _seoMeta_woodland_park.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_woodland_park.breadcrumbs), _seoMeta_woodland_park.faqSchema],
      slug: "woodland-park-co-real-estate",
    });
    const _injectedHtml_woodland_park = injectSeoHead(prerenderedShell, _seoBlock_woodland_park, _seoMeta_woodland_park.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "woodland-park-co-real-estate.html"), _injectedHtml_woodland_park, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "woodland-park-co-real-estate.html"), _injectedHtml_woodland_park, "utf-8");
    const written_woodland_park = readFileSync(resolve(serverPrerenderedDir, "woodland-park-co-real-estate.html"), "utf-8");
    if (written_woodland_park.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for woodland-park");
    console.log("[prerender-all] Done: woodland-park");
  }

  // --- manitou-springs ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-manitou-springs.js"));
    const html = ssrMod.renderManitouSpringsCoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Manitou Springs, CO Real Estate | Living in Manitou Springs | My Rock Realty',
        description: 'Manitou Springs offers one of the most distinct, town-like, mountain-edge living options near Colorado Springs. Here is what the search usually looks like.',
        canonical: 'https://myrockhomes.com/manitou-springs-co-real-estate/',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Manitou Springs, CO Real Estate', item: 'https://myrockhomes.com/manitou-springs-co-real-estate/' },
          ]),
        ,
          { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            { "@type": "Question", "name": "Is Manitou Springs more like a neighborhood or more like its own town?", "acceptedAnswer": { "@type": "Answer", "text": "More like its own town. That is one of the clearest reasons it stays in the conversation." } },
            { "@type": "Question", "name": "Is Manitou Springs walkable?", "acceptedAnswer": { "@type": "Answer", "text": "Compared with much of the broader Colorado Springs area, yes. Walkability and a compact town pattern are part of the appeal, even though that also comes with tradeoffs like tighter streets and a busier visitor rhythm." } },
            { "@type": "Question", "name": "What makes Manitou Springs distinct?", "acceptedAnswer": { "@type": "Answer", "text": "The clearest difference is that it offers one of the most town-like, character-driven, mountain-edge living options near Colorado Springs." } },
            { "@type": "Question", "name": "Is Manitou Springs a good fit for buyers who want older homes?", "acceptedAnswer": { "@type": "Answer", "text": "Often, yes. That is one of the main reasons it comes up." } }
          ] }],
        slug: 'manitou-springs-co-real-estate',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/manitou-springs-co-real-estate/');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(resolve(distOutputDir, "manitou-springs-co-real-estate.html"), _injectedHtml, "utf-8");
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      mkdirSync(srcOutputDir, { recursive: true });
      const srcOutputPath = resolve(srcOutputDir, "manitou-springs-co-real-estate.html");
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_manitou_springs = readFileSync(resolve(serverPrerenderedDir, "manitou-springs-co-real-estate.html"), "utf-8");
    if (written_manitou_springs.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for manitou-springs");
    console.log("[prerender-all] Done: manitou-springs");
  }

  // --- briargate ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-briargate.js"));
    const html = ssrMod.renderBriargateColoradoSpringsRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: "Living in Briargate, Colorado Springs: Real Estate, Tradeoffs, and What It's Like",
        description: 'Thinking about living in Briargate, Colorado Springs? Learn what Briargate is actually like, who it fits, the real tradeoffs, and how it compares with Northgate, Flying Horse, and Banning Lewis Ranch.',
        canonical: 'https://myrockhomes.com/briargate-colorado-springs-real-estate/',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              { "@type": "Question", "name": "Why do buyers keep Briargate in the search once they start touring homes?", "acceptedAnswer": { "@type": "Answer", "text": "A lot of buyers keep Briargate in the search once they actually start driving it because it usually feels easier to understand in person than it does online. Once you are in Briargate Colorado Springs, things like John Venezia Park, the Promenade Shops at Briargate, Memorial Hospital North, and the bigger north-side roads help people get a feel for how everyday life would work. For a lot of buyers, that starts to matter more than they expected." } },
              { "@type": "Question", "name": "What makes living in Briargate different from living in Northgate?", "acceptedAnswer": { "@type": "Answer", "text": "Living in Briargate usually feels easier if you want more shopping, restaurants, parks, and normal weekly convenience close by. Northgate usually makes more sense if being farther north, being closer to I-25, and being closer to the Air Force Academy matter more. A lot of buyers think Briargate and Northgate are going to feel pretty similar at first, but once they drive both, that usually changes pretty quickly." } },
              { "@type": "Question", "name": "When does Briargate make more sense than Cordera?", "acceptedAnswer": { "@type": "Answer", "text": "Briargate usually starts making more sense than Cordera when a buyer wants something that feels more established and a little more lived in. Cordera usually feels a little newer and a little more planned from the start. Briargate often fits better when someone wants the north side to feel practical and settled instead of newer and more polished." } },
              { "@type": "Question", "name": "How is Briargate different from Flying Horse?", "acceptedAnswer": { "@type": "Answer", "text": "Briargate usually feels more practical, while Flying Horse usually feels more like buyers are choosing it because they want Flying Horse specifically. A lot of buyers looking at Briargate Colorado Springs are really trying to find an area that works well for everyday life. Buyers looking at Flying Horse are often also looking for a stronger neighborhood identity." } },
              { "@type": "Question", "name": "What kind of buyer usually ends up choosing Briargate?", "acceptedAnswer": { "@type": "Answer", "text": "Usually it is a buyer who wants the north side to feel established, convenient, and easier to live in day to day. A lot of the time they want parks, trails, shopping, restaurants, grocery stores, and an area that is not hard to get a feel for once they start driving it. They may not need the quietest area or the most unique area. They usually want an area that works well in real life." } },
              { "@type": "Question", "name": "What kind of buyer usually moves on from Briargate?", "acceptedAnswer": { "@type": "Answer", "text": "Usually it is someone who wants to be closer to the mountains, wants more west-side character, wants something quieter and farther north, or wants a neighborhood with a stronger identity. Some buyers also move on if they want a part of Colorado Springs that feels more unique from one area to the next. Briargate usually stays strongest for buyers who want practicality and convenience." } },
              { "@type": "Question", "name": "Is Briargate more about convenience or character?", "acceptedAnswer": { "@type": "Answer", "text": "Briargate is usually more about convenience than character. That is not a bad thing. For a lot of buyers, that is exactly why it works. Living in Briargate usually means having parks, trails, shopping, grocery stores, restaurants, and places like the Promenade Shops or Chapel Hills close enough to be part of normal life, and that tends to matter more once the search gets real." } },
              { "@type": "Question", "name": "Is Briargate a good fit if I want to stay near the Air Force Academy?", "acceptedAnswer": { "@type": "Answer", "text": "It can be. A lot of buyers looking at homes for sale in Briargate are also trying to stay in a part of town that works for north-side driving and Academy access. If being as far north as possible matters more, Northgate may make more sense. If you want a little more shopping, convenience, and a more established feel while still staying on the north side, Briargate often stays in a strong middle spot." } },
              { "@type": "Question", "name": "What starts to matter about Briargate once the search gets real?", "acceptedAnswer": { "@type": "Answer", "text": "Once the search gets real, a lot of buyers realize Briargate is less about making a big impression and more about how easy it is to live there. Things like John Venezia Park, Cottonwood Creek Park, shopping at the Promenade Shops, nearby healthcare, and the road layout all start mattering more once people picture normal life instead of just looking at listing photos. That is one reason homes for sale in Briargate keep getting attention from serious buyers." } },
              { "@type": "Question", "name": "Why do homes for sale in Briargate keep coming up for north-side buyers?", "acceptedAnswer": { "@type": "Answer", "text": "Homes for sale in Briargate keep coming up because Briargate usually checks a lot of boxes at once. It is established, practical, easier to understand than some other areas, and covers a lot of day to day needs. For buyers trying to narrow down the north side of Colorado Springs, Briargate often stays in the search because it makes everyday life feel simpler." } }
            ]
          },
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: "Living in Briargate, Colorado Springs: Real Estate, Tradeoffs, and What It's Like", item: 'https://myrockhomes.com/briargate-colorado-springs-real-estate/' },
          ]),
        ],
        slug: 'briargate-colorado-springs-real-estate',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/briargate-colorado-springs-real-estate/');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(resolve(distOutputDir, "briargate-colorado-springs-real-estate.html"), _injectedHtml, "utf-8");
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      mkdirSync(srcOutputDir, { recursive: true });
      const srcOutputPath = resolve(srcOutputDir, "briargate-colorado-springs-real-estate.html");
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_briargate = readFileSync(resolve(serverPrerenderedDir, "briargate-colorado-springs-real-estate.html"), "utf-8");
    if (written_briargate.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for briargate");
    console.log("[prerender-all] Done: briargate");
  }

  // --- northgate ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-northgate.js"));
    const html = ssrMod.renderNorthgateColoradoSpringsRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: "Living in Northgate, Colorado Springs: Real Estate, Tradeoffs, and What It's Like",
        description: "Thinking about living in Northgate, Colorado Springs? Learn what Northgate is actually like, who it fits, the real tradeoffs, and how it compares with Briargate, Flying Horse, and Interquest.",
        canonical: 'https://myrockhomes.com/northgate-colorado-springs-real-estate/',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "What do buyers usually notice once they actually start driving Northgate?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Most buyers start seeing pretty quickly that Northgate is really about being farther north, being closer to I-25, and being closer to the Air Force Academy side of town. It usually gets easier to understand in person than it does online. That is why some buyers keep it in the search once they tour it, and others realize pretty quickly it is not the right fit."
                }
              },
              {
                "@type": "Question",
                "name": "What makes Northgate different from Briargate?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Briargate is usually the easier all-around north-side choice. It tends to be better for shopping, errands, restaurants, parks, and the normal week-to-week things people use all the time. Northgate is usually more about where it sits. It makes more sense for buyers who want to be farther north, closer to I-25, and closer to the Air Force Academy. In a lot of spots, it can also feel quieter than Briargate."
                }
              },
              {
                "@type": "Question",
                "name": "What kind of buyer usually ends up choosing Northgate?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Usually it is someone who already knows the north end matters and is not just saying that loosely. They may want easier I-25 access. They may want to stay closer to the Air Force Academy side of town. They may want a location that works better for certain drives. They may also be okay giving up some nearby shopping and convenience if the map works better for the way they live."
                }
              },
              {
                "@type": "Question",
                "name": "Who usually decides Northgate is not the right fit?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Usually it is a buyer who wants the easiest all-around north-side option, more nearby shopping and restaurants, or a more established neighborhood feel. Some buyers also move on when they realize they do not really need to be that far north. Others start with Northgate because they like the idea of it, then realize Briargate or Flying Horse fits them better once they compare them side by side."
                }
              },
              {
                "@type": "Question",
                "name": "Is Northgate a good fit for military or Air Force Academy-connected buyers?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "A lot of the time, yes. One of the biggest reasons Northgate stays in the search is that it is close to the Air Force Academy side of town and close to I-25. That is a big part of why this area keeps coming up for buyers who want that side of town to be easier."
                }
              },
              {
                "@type": "Question",
                "name": "Is Northgate a good area for relocation buyers?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Usually yes, especially if they already know they want the north side. Northgate is one of those areas that gets easier once you drive it. The value is usually pretty clear: farther north, easier I-25 access, closer to the Academy, and a location that works well for some routines. The main mistake relocation buyers make is assuming all north-side areas feel basically the same. They usually do not."
                }
              },
              {
                "@type": "Question",
                "name": "How is Northgate different from Flying Horse?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Flying Horse usually feels more like a neighborhood people choose because they want Flying Horse specifically. It has a stronger neighborhood identity. Northgate usually feels more like buyers choose it because it is in the right part of town for them. If someone wants a more defined neighborhood identity, Flying Horse may make more sense. If someone cares more about being farther north, staying close to I-25, and being close to the Academy side, Northgate may fit better."
                }
              },
              {
                "@type": "Question",
                "name": "Is Northgate the same thing as Interquest?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "No. They are related, but they are not the same thing. Interquest is usually about shopping, restaurants, and convenience on that side of town. Northgate is more about where you would actually live. People bring them up together all the time, but they are not talking about the same thing."
                }
              },
              {
                "@type": "Question",
                "name": "What are the biggest tradeoffs that come with buying in Northgate?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "The biggest tradeoff is usually convenience versus location. Northgate often gives buyers a better north-end position, easier I-25 access, and better proximity to the Air Force Academy. What buyers often give up is some of the nearby shopping, restaurant, and everyday convenience that Briargate does better. Some parts of Northgate can also feel less established."
                }
              },
              {
                "@type": "Question",
                "name": "Why do homes for sale in Northgate keep coming up for north-side buyers?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Because Northgate solves a pretty specific problem well. It gives buyers a farther-north option that is close to I-25 and close to the Air Force Academy side of town, and in a lot of places it can feel quieter than some other north-side areas. That is why it stays relevant."
                }
              }
            ]
          },
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: "Living in Northgate, Colorado Springs: Real Estate, Tradeoffs, and What It's Like", item: 'https://myrockhomes.com/northgate-colorado-springs-real-estate/' },
          ]),
        ],
        slug: 'northgate-colorado-springs-real-estate',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/northgate-colorado-springs-real-estate/');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(resolve(distOutputDir, "northgate-colorado-springs-real-estate.html"), _injectedHtml, "utf-8");
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      mkdirSync(srcOutputDir, { recursive: true });
      const srcOutputPath = resolve(srcOutputDir, "northgate-colorado-springs-real-estate.html");
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_northgate = readFileSync(resolve(serverPrerenderedDir, "northgate-colorado-springs-real-estate.html"), "utf-8");
    if (written_northgate.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for northgate");
    console.log("[prerender-all] Done: northgate");
  }

  // --- flying-horse ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-flying-horse.js"));
    const html = ssrMod.renderFlyingHorseColoradoSpringsRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: "Living in Flying Horse, Colorado Springs: Real Estate, Tradeoffs, and What It's Like",
        description: "Thinking about living in Flying Horse, Colorado Springs? Learn what Flying Horse is actually like, who it fits, the real tradeoffs, and how it compares with Briargate, Northgate, and Cordera.",
        canonical: 'https://myrockhomes.com/flying-horse-colorado-springs-real-estate/',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "Why do buyers choose Flying Horse instead of just choosing the north side broadly?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Because Flying Horse is usually a more specific community choice. Buyers often want Flying Horse in particular, not just any north-side option."
                }
              },
              {
                "@type": "Question",
                "name": "What makes Flying Horse different from Briargate?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Briargate is usually the easier all-around north-side choice. Flying Horse is usually the more specific name-neighborhood choice."
                }
              },
              {
                "@type": "Question",
                "name": "What kind of buyer usually ends up choosing Flying Horse?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Usually it is a buyer who wants the neighborhood identity to matter and wants the community itself to carry more of the decision."
                }
              },
              {
                "@type": "Question",
                "name": "Who usually moves on from Flying Horse?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Usually it is a buyer who realizes they care more about convenience, location, or a broader all-around setup than about the specific neighborhood identity."
                }
              },
              {
                "@type": "Question",
                "name": "Is Flying Horse mostly about golf?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Not only that, but the golf-and-club side of the conversation is a real part of why people talk about it differently from nearby areas."
                }
              },
              {
                "@type": "Question",
                "name": "Is Flying Horse better than Northgate?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Not across the board. Northgate usually makes more sense for buyers who care more about farther-north location and access. Flying Horse usually makes more sense for buyers who care more about community identity."
                }
              },
              {
                "@type": "Question",
                "name": "Is Flying Horse better than Cordera?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "It depends on what matters to you. Flying Horse usually wins on stronger identity. Cordera usually fits better when a buyer wants a cleaner planned-community feel without the same identity layer."
                }
              },
              {
                "@type": "Question",
                "name": "Is Flying Horse a good relocation area?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "It can be, but it works best when the relocation buyer already knows they want a more specific neighborhood choice rather than just a convenient north-side option."
                }
              },
              {
                "@type": "Question",
                "name": "What are the main downsides of Flying Horse?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "The biggest downside is that the strong community identity can feel unnecessary if that is not important to you. In that case, other nearby areas may make more sense."
                }
              },
              {
                "@type": "Question",
                "name": "Why does Flying Horse keep coming up in north-side searches?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Because it gives buyers a very specific kind of north-side option, and for the right buyer that specificity matters."
                }
              }
            ]
          },
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: "Living in Flying Horse, Colorado Springs: Real Estate, Tradeoffs, and What It's Like", item: 'https://myrockhomes.com/flying-horse-colorado-springs-real-estate/' },
          ]),
        ],
        slug: 'flying-horse-colorado-springs-real-estate',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/flying-horse-colorado-springs-real-estate/');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(resolve(distOutputDir, "flying-horse-colorado-springs-real-estate.html"), _injectedHtml, "utf-8");
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      mkdirSync(srcOutputDir, { recursive: true });
      const srcOutputPath = resolve(srcOutputDir, "flying-horse-colorado-springs-real-estate.html");
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_flying_horse = readFileSync(resolve(serverPrerenderedDir, "flying-horse-colorado-springs-real-estate.html"), "utf-8");
    if (written_flying_horse.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for flying-horse");
    console.log("[prerender-all] Done: flying-horse");
  }

  // --- cordera ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-cordera.js"));
    const html = ssrMod.renderCorderaColoradoSpringsRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: "Living in Cordera, Colorado Springs: Real Estate, Tradeoffs, and What It's Like",
        description: "Thinking about living in Cordera, Colorado Springs? Learn what Cordera is actually like, who it fits, the real tradeoffs, and how it compares with Briargate, Flying Horse, and Pine Creek.",
        canonical: 'https://myrockhomes.com/cordera-colorado-springs-real-estate/',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "What do buyers usually notice once they actually start driving Cordera?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Most buyers start seeing pretty quickly that Cordera feels more organized, more cohesive, and more intentional than a lot of nearby north-side options. It usually gets easier to understand in person than it does online. That is why some buyers keep it in the search once they tour it, and others realize pretty quickly it is not the right fit."
                }
              },
              {
                "@type": "Question",
                "name": "What makes Cordera different from Briargate?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Briargate is usually the broader all-around north-side choice. Cordera usually feels more like a specific planned-community decision. If you want more neighborhood structure and a newer organized feel, Cordera often gets stronger."
                }
              },
              {
                "@type": "Question",
                "name": "What kind of buyer usually ends up choosing Cordera?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Usually it is someone who wants the north side to feel easy, newer, and well organized. They often care about amenities, trails, parks, and a neighborhood that feels pretty straightforward once they drive it."
                }
              },
              {
                "@type": "Question",
                "name": "Who usually moves on from Cordera?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Usually it is a buyer who wants a more established neighborhood feel, less structure, more variation, or just does not want the planned-community part to matter that much."
                }
              },
              {
                "@type": "Question",
                "name": "Does Cordera feel newer than Briargate?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Usually yes. That is part of the appeal. It tends to feel more planned and newer, while Briargate usually feels broader and more established."
                }
              },
              {
                "@type": "Question",
                "name": "Is Cordera too planned for some buyers?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Yes. For some buyers, that is exactly why it works. For others, it feels a little too controlled or a little too polished. That usually becomes clear pretty quickly once they drive it."
                }
              },
              {
                "@type": "Question",
                "name": "How does Cordera compare with Pine Creek?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Cordera usually leans more into neighborhood structure, amenities, and a cleaner planned-community feel. Pine Creek can fit better for buyers who want a different north-side feel."
                }
              },
              {
                "@type": "Question",
                "name": "How does Cordera compare with Flying Horse?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Cordera usually feels more like an organized amenity-driven neighborhood choice. Flying Horse usually feels more like a stronger name-neighborhood choice where identity matters more."
                }
              },
              {
                "@type": "Question",
                "name": "Is Cordera good for relocation buyers?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Usually yes. It is one of the easier north-side areas to understand because the value is pretty clear once you see it: newer, organized, and easy to use."
                }
              },
              {
                "@type": "Question",
                "name": "Why does Cordera keep coming up for north-side buyers?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Because it solves a specific problem well. It gives buyers a north-side neighborhood that feels newer, planned, and easy to understand."
                }
              }
            ]
          },
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: "Living in Cordera, Colorado Springs: Real Estate, Tradeoffs, and What It's Like", item: 'https://myrockhomes.com/cordera-colorado-springs-real-estate/' },
          ]),
        ],
        slug: 'cordera-colorado-springs-real-estate',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/cordera-colorado-springs-real-estate/');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(resolve(distOutputDir, "cordera-colorado-springs-real-estate.html"), _injectedHtml, "utf-8");
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      mkdirSync(srcOutputDir, { recursive: true });
      const srcOutputPath = resolve(srcOutputDir, "cordera-colorado-springs-real-estate.html");
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_cordera = readFileSync(resolve(serverPrerenderedDir, "cordera-colorado-springs-real-estate.html"), "utf-8");
    if (written_cordera.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for cordera");
    console.log("[prerender-all] Done: cordera");
  }

  // --- pine-creek ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-pine-creek.js"));
    const html = ssrMod.renderPineCreekColoradoSpringsRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: "Living in Pine Creek, Colorado Springs: Real Estate, Tradeoffs, and What It's Like",
        description: 'Thinking about living in Pine Creek, Colorado Springs? Learn what Pine Creek is actually like, who it fits, the real tradeoffs, and how it compares with Briargate, Cordera, and Flying Horse.',
        canonical: 'https://myrockhomes.com/pine-creek-colorado-springs-real-estate/',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              { "@type": "Question", "name": "What do buyers usually notice once they actually start driving Pine Creek?", "acceptedAnswer": { "@type": "Answer", "text": "Most buyers start seeing pretty quickly that Pine Creek feels more polished and more established than a lot of nearby north-side options. It usually gets easier to understand in person than it does online. That is why some buyers keep it in the search once they tour it, and others realize pretty quickly it is not the right fit." } },
              { "@type": "Question", "name": "How is Pine Creek different from Briargate?", "acceptedAnswer": { "@type": "Answer", "text": "Briargate is usually the broader all-around north-side choice. Pine Creek usually feels more like a specific neighborhood choice inside that larger area. It tends to feel a little more polished and a little more settled." } },
              { "@type": "Question", "name": "What kind of buyer usually ends up choosing Pine Creek?", "acceptedAnswer": { "@type": "Answer", "text": "Usually it is someone who wants the north side to feel established, polished, and residential, and likes the idea of the golf-course influence being part of the neighborhood feel." } },
              { "@type": "Question", "name": "Who usually moves on from Pine Creek?", "acceptedAnswer": { "@type": "Answer", "text": "Usually it is a buyer who wants the newest planned-community setup, the broadest easiest north-side option, or the strongest neighborhood identity." } },
              { "@type": "Question", "name": "Does Pine Creek feel more established than Cordera?", "acceptedAnswer": { "@type": "Answer", "text": "Usually yes. Cordera usually feels newer and more planned. Pine Creek usually feels more settled and a little less built around that newer planned-community setup." } },
              { "@type": "Question", "name": "Is Pine Creek mostly about golf?", "acceptedAnswer": { "@type": "Answer", "text": "Not only that, but the golf-course setting is a real part of how buyers experience it. It is part of what gives the area its feel." } },
              { "@type": "Question", "name": "How does Pine Creek compare with Flying Horse?", "acceptedAnswer": { "@type": "Answer", "text": "Flying Horse usually makes more sense when the neighborhood identity itself matters more. Pine Creek usually makes more sense when a buyer wants something polished and specific without leaning as hard into that identity piece." } },
              { "@type": "Question", "name": "Is Pine Creek a good relocation area?", "acceptedAnswer": { "@type": "Answer", "text": "Usually yes, especially for buyers who already know they want the north side and want something that feels more established and more neighborhood-specific than some nearby options." } },
              { "@type": "Question", "name": "What are the biggest tradeoffs that come with Pine Creek?", "acceptedAnswer": { "@type": "Answer", "text": "The biggest tradeoff is usually specificity. Pine Creek can be a great fit, but it is not the broadest answer. Buyers often choose it because they like the more polished, established feel. If that part does not matter, another area may make more sense." } },
              { "@type": "Question", "name": "Why does Pine Creek keep coming up for north-side buyers?", "acceptedAnswer": { "@type": "Answer", "text": "Because it solves a specific problem well. It gives buyers a north-side neighborhood that feels polished, established, and more distinct than just picking the broadest default." } }
            ]
          },
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: "Living in Pine Creek, Colorado Springs: Real Estate, Tradeoffs, and What It's Like", item: 'https://myrockhomes.com/pine-creek-colorado-springs-real-estate/' },
          ]),
        ],
        slug: 'pine-creek-colorado-springs-real-estate',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/pine-creek-colorado-springs-real-estate/');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(resolve(distOutputDir, "pine-creek-colorado-springs-real-estate.html"), _injectedHtml, "utf-8");
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      mkdirSync(srcOutputDir, { recursive: true });
      const srcOutputPath = resolve(srcOutputDir, "pine-creek-colorado-springs-real-estate.html");
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_pine_creek = readFileSync(resolve(serverPrerenderedDir, "pine-creek-colorado-springs-real-estate.html"), "utf-8");
    if (written_pine_creek.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for pine-creek");
    console.log("[prerender-all] Done: pine-creek");
  }

  // --- mountain-shadows ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-mountain-shadows.js"));
    const html = ssrMod.renderMountainShadowsColoradoSpringsRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: "Living in Mountain Shadows, Colorado Springs: Real Estate, Tradeoffs, and What It's Like",
        description: 'Thinking about living in Mountain Shadows, Colorado Springs? Learn what Mountain Shadows is actually like, who it fits, the real tradeoffs, and how it compares with other westside neighborhoods.',
        canonical: 'https://myrockhomes.com/mountain-shadows-colorado-springs-real-estate/',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: "Living in Mountain Shadows, Colorado Springs: Real Estate, Tradeoffs, and What It's Like", item: 'https://myrockhomes.com/mountain-shadows-colorado-springs-real-estate/' },
          ]),
        ,
          { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            { "@type": "Question", "name": "Is Mountain Shadows more like Peregrine or more like a traditional suburban neighborhood?", "acceptedAnswer": { "@type": "Answer", "text": "Usually it sits between those two. It is more scenery-driven and less standard-suburban than many neighborhood searches, but generally less tucked away than Peregrine." } },
            { "@type": "Question", "name": "What makes Mountain Shadows distinct?", "acceptedAnswer": { "@type": "Answer", "text": "The clearest difference is that it offers one of the more scenic, setting-first, west-side neighborhood searches in Colorado Springs, with views and west-side terrain doing a lot of the work." } },
            { "@type": "Question", "name": "Is Mountain Shadows a good fit for buyers who want west-side views?", "acceptedAnswer": { "@type": "Answer", "text": "Often, yes. That is one of the main reasons it comes up." } },
            { "@type": "Question", "name": "Does Mountain Shadows feel easy to live in day to day?", "acceptedAnswer": { "@type": "Answer", "text": "For the right buyer, yes. The appeal usually comes less from a tightly planned system and more from the fact that the neighborhood setting feels rewarding once you are there." } }
          ] }],
        slug: 'mountain-shadows-colorado-springs-real-estate',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/mountain-shadows-colorado-springs-real-estate/');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(resolve(distOutputDir, "mountain-shadows-colorado-springs-real-estate.html"), _injectedHtml, "utf-8");
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      mkdirSync(srcOutputDir, { recursive: true });
      const srcOutputPath = resolve(srcOutputDir, "mountain-shadows-colorado-springs-real-estate.html");
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_mountain_shadows = readFileSync(resolve(serverPrerenderedDir, "mountain-shadows-colorado-springs-real-estate.html"), "utf-8");
    if (written_mountain_shadows.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for mountain-shadows");
    console.log("[prerender-all] Done: mountain-shadows");
  }

  // --- peregrine ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-peregrine.js"));
    const html = ssrMod.renderPeregrineColoradoSpringsRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: "Living in Peregrine, Colorado Springs: Real Estate, Tradeoffs, and What It's Like",
        description: 'Thinking about living in Peregrine, Colorado Springs? Learn what Peregrine is actually like, who it fits, the real tradeoffs, and how it compares with Flying Horse and Broadmoor.',
        canonical: 'https://myrockhomes.com/peregrine-colorado-springs-real-estate/',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: "Living in Peregrine, Colorado Springs: Real Estate, Tradeoffs, and What It's Like", item: 'https://myrockhomes.com/peregrine-colorado-springs-real-estate/' },
          ]),
        ,
          { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            { "@type": "Question", "name": "Is Peregrine more like Mountain Shadows or more like a traditional suburban neighborhood?", "acceptedAnswer": { "@type": "Answer", "text": "Usually it sits between those two, but closer to the setting-driven side. It is more foothills-oriented and less standard-suburban than many neighborhood searches, and generally more tucked away than Mountain Shadows." } },
            { "@type": "Question", "name": "What makes Peregrine distinct?", "acceptedAnswer": { "@type": "Answer", "text": "The clearest difference is that it offers one of the more secluded, foothills-first neighborhood searches in Colorado Springs, with open-space adjacency and neighborhood setting doing a lot of the work." } },
            { "@type": "Question", "name": "Is Peregrine a good fit for buyers who want foothills access and privacy?", "acceptedAnswer": { "@type": "Answer", "text": "Often, yes. That is one of the main reasons it comes up." } },
            { "@type": "Question", "name": "Does Peregrine feel easy to live in day to day?", "acceptedAnswer": { "@type": "Answer", "text": "For the right buyer, yes. The appeal usually comes less from a tightly planned system and more from the fact that the neighborhood setting feels rewarding once you are there." } }
          ] }],
        slug: 'peregrine-colorado-springs-real-estate',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/peregrine-colorado-springs-real-estate/');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(resolve(distOutputDir, "peregrine-colorado-springs-real-estate.html"), _injectedHtml, "utf-8");
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      mkdirSync(srcOutputDir, { recursive: true });
      const srcOutputPath = resolve(srcOutputDir, "peregrine-colorado-springs-real-estate.html");
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_peregrine = readFileSync(resolve(serverPrerenderedDir, "peregrine-colorado-springs-real-estate.html"), "utf-8");
    if (written_peregrine.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for peregrine");
    console.log("[prerender-all] Done: peregrine");
  }

  // --- old-colorado-city ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-old-colorado-city.js"));
    const html = ssrMod.renderOldColoradoCityColoradoSpringsRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Old Colorado City, Colorado Springs Real Estate | My Rock Realty',
        description: 'Old Colorado City offers one of the more established, walkable, character-driven neighborhood searches in Colorado Springs. Here is what the search usually looks like.',
        canonical: 'https://myrockhomes.com/old-colorado-city-colorado-springs-real-estate/',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Old Colorado City, Colorado Springs Real Estate', item: 'https://myrockhomes.com/old-colorado-city-colorado-springs-real-estate/' },
          ]),
        ,
          { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            { "@type": "Question", "name": "Is Old Colorado City more like a neighborhood or more like a separate town?", "acceptedAnswer": { "@type": "Answer", "text": "It is still a Colorado Springs neighborhood decision, but it tends to feel more distinct than a lot of other neighborhoods because the area has a visible center and a stronger westside identity." } },
            { "@type": "Question", "name": "Is Old Colorado City walkable?", "acceptedAnswer": { "@type": "Answer", "text": "Compared with a lot of Colorado Springs, yes. That is one of the reasons it stays in the conversation. The area is well known for its walkable blocks, local shops, and restaurants." } },
            { "@type": "Question", "name": "What makes Old Colorado City distinct?", "acceptedAnswer": { "@type": "Answer", "text": "The clearest difference is that it offers one of the more established, walkable, character-driven neighborhood searches in Colorado Springs." } },
            { "@type": "Question", "name": "Is Old Colorado City a good fit for buyers who want older homes?", "acceptedAnswer": { "@type": "Answer", "text": "Often, yes. That is one of the main reasons it comes up." } }
          ] }],
        slug: 'old-colorado-city-colorado-springs-real-estate',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/old-colorado-city-colorado-springs-real-estate/');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(resolve(distOutputDir, "old-colorado-city-colorado-springs-real-estate.html"), _injectedHtml, "utf-8");
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      mkdirSync(srcOutputDir, { recursive: true });
      const srcOutputPath = resolve(srcOutputDir, "old-colorado-city-colorado-springs-real-estate.html");
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_old_colorado_city = readFileSync(resolve(serverPrerenderedDir, "old-colorado-city-colorado-springs-real-estate.html"), "utf-8");
    if (written_old_colorado_city.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for old-colorado-city");
    console.log("[prerender-all] Done: old-colorado-city");
  }

  // --- old-north-end ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-old-north-end.js"));
    const html = ssrMod.renderOldNorthEndColoradoSpringsRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Old North End, Colorado Springs Real Estate | My Rock Realty',
        description: 'Old North End offers one of the more historic, residential, and architecturally distinctive neighborhood searches in Colorado Springs. Here is what the search usually looks like.',
        canonical: 'https://myrockhomes.com/old-north-end-colorado-springs-real-estate/',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Old North End, Colorado Springs Real Estate', item: 'https://myrockhomes.com/old-north-end-colorado-springs-real-estate/' },
          ]),
        ,
          { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            { "@type": "Question", "name": "Is Old North End more like a neighborhood or more like a historic district?", "acceptedAnswer": { "@type": "Answer", "text": "It is a neighborhood decision, but it also carries a strong historic-district identity. That is part of what makes it feel more distinct than many other central Colorado Springs areas." } },
            { "@type": "Question", "name": "Is Old North End walkable?", "acceptedAnswer": { "@type": "Answer", "text": "Compared with a lot of Colorado Springs, yes, though it is usually more residential in feel than Old Colorado City." } },
            { "@type": "Question", "name": "What makes Old North End distinct?", "acceptedAnswer": { "@type": "Answer", "text": "The clearest difference is that it offers one of the more historic, residential, and architecturally distinctive neighborhood searches in Colorado Springs." } },
            { "@type": "Question", "name": "Is Old North End a good fit for buyers who want older homes?", "acceptedAnswer": { "@type": "Answer", "text": "Often, yes. That is one of the main reasons it comes up." } }
          ] }],
        slug: 'old-north-end-colorado-springs-real-estate',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/old-north-end-colorado-springs-real-estate/');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(resolve(distOutputDir, "old-north-end-colorado-springs-real-estate.html"), _injectedHtml, "utf-8");
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      mkdirSync(srcOutputDir, { recursive: true });
      const srcOutputPath = resolve(srcOutputDir, "old-north-end-colorado-springs-real-estate.html");
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_old_north_end = readFileSync(resolve(serverPrerenderedDir, "old-north-end-colorado-springs-real-estate.html"), "utf-8");
    if (written_old_north_end.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for old-north-end");
    console.log("[prerender-all] Done: old-north-end");
  }

  // --- broadmoor-cheyenne-mountain ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-broadmoor-cheyenne-mountain.js"));
    const html = ssrMod.renderBroadmoorCheyenneMountainColoradoSpringsRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Broadmoor / Cheyenne Mountain, Colorado Springs Real Estate | My Rock Realty',
        description: 'Broadmoor / Cheyenne Mountain offers one of the more established, scenic, and polished neighborhood searches in Colorado Springs. Here is what the search usually looks like.',
        canonical: 'https://myrockhomes.com/broadmoor-cheyenne-mountain-colorado-springs-real-estate/',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Broadmoor / Cheyenne Mountain, Colorado Springs Real Estate', item: 'https://myrockhomes.com/broadmoor-cheyenne-mountain-colorado-springs-real-estate/' },
          ]),
        ,
          { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            { "@type": "Question", "name": "Is Broadmoor / Cheyenne Mountain more like a neighborhood or more like a well-known area of town?", "acceptedAnswer": { "@type": "Answer", "text": "It is still a neighborhood/community decision, but it carries a stronger identity than many other parts of Colorado Springs because the area is so tied to the south side and to the setting around it." } },
            { "@type": "Question", "name": "Is Broadmoor / Cheyenne Mountain walkable?", "acceptedAnswer": { "@type": "Answer", "text": "Usually less so in the main-street sense than Old Colorado City. The appeal here is more about residential setting, established streets, and mountain proximity than commercial walkability." } },
            { "@type": "Question", "name": "What makes Broadmoor / Cheyenne Mountain distinct?", "acceptedAnswer": { "@type": "Answer", "text": "The clearest difference is that it offers one of the more established, scenic, and polished neighborhood searches in Colorado Springs." } },
            { "@type": "Question", "name": "Is Broadmoor / Cheyenne Mountain a good fit for buyers who want established homes?", "acceptedAnswer": { "@type": "Answer", "text": "Often, yes. That is one of the main reasons it comes up." } }
          ] }],
        slug: 'broadmoor-cheyenne-mountain-colorado-springs-real-estate',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/broadmoor-cheyenne-mountain-colorado-springs-real-estate/');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(resolve(distOutputDir, "broadmoor-cheyenne-mountain-colorado-springs-real-estate.html"), _injectedHtml, "utf-8");
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      mkdirSync(srcOutputDir, { recursive: true });
      const srcOutputPath = resolve(srcOutputDir, "broadmoor-cheyenne-mountain-colorado-springs-real-estate.html");
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_broadmoor_cheyenne_mountain = readFileSync(resolve(serverPrerenderedDir, "broadmoor-cheyenne-mountain-colorado-springs-real-estate.html"), "utf-8");
    if (written_broadmoor_cheyenne_mountain.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for broadmoor-cheyenne-mountain");
    console.log("[prerender-all] Done: broadmoor-cheyenne-mountain");
  }

  // --- wash-park ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-wash-park.js"));
    const html = ssrMod.renderWashParkDenverHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_wash_park = SEO_METADATA_MAP["wash-park-denver-homes-for-sale"];
    const _seoBlock_wash_park = buildSeoHeadBlock({
      title: _seoMeta_wash_park.title,
      description: _seoMeta_wash_park.description,
      canonical: _seoMeta_wash_park.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_wash_park.breadcrumbs), _seoMeta_wash_park.faqSchema],
      slug: "wash-park-denver-homes-for-sale",
    });
    const _injectedHtml_wash_park = injectSeoHead(prerenderedShell, _seoBlock_wash_park, _seoMeta_wash_park.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "wash-park-denver-homes-for-sale.html"), _injectedHtml_wash_park, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "wash-park-denver-homes-for-sale.html"), _injectedHtml_wash_park, "utf-8");
    const written_wash_park = readFileSync(resolve(serverPrerenderedDir, "wash-park-denver-homes-for-sale.html"), "utf-8");
    if (written_wash_park.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for wash-park");
    console.log("[prerender-all] Done: wash-park");
  }

  // --- cherry-creek ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-cherry-creek.js"));
    const html = ssrMod.renderCherryCreekDenverHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_cherry_creek = SEO_METADATA_MAP["cherry-creek-denver-homes-for-sale"];
    const _seoBlock_cherry_creek = buildSeoHeadBlock({
      title: _seoMeta_cherry_creek.title,
      description: _seoMeta_cherry_creek.description,
      canonical: _seoMeta_cherry_creek.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_cherry_creek.breadcrumbs), _seoMeta_cherry_creek.faqSchema],
      slug: "cherry-creek-denver-homes-for-sale",
    });
    const _injectedHtml_cherry_creek = injectSeoHead(prerenderedShell, _seoBlock_cherry_creek, _seoMeta_cherry_creek.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "cherry-creek-denver-homes-for-sale.html"), _injectedHtml_cherry_creek, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "cherry-creek-denver-homes-for-sale.html"), _injectedHtml_cherry_creek, "utf-8");
    const written_cherry_creek = readFileSync(resolve(serverPrerenderedDir, "cherry-creek-denver-homes-for-sale.html"), "utf-8");
    if (written_cherry_creek.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for cherry-creek");
    console.log("[prerender-all] Done: cherry-creek");
  }

  // --- lohi ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-lohi.js"));
    const html = ssrMod.renderLohiDenverHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_lohi = SEO_METADATA_MAP["lohi-denver-homes-for-sale"];
    const _seoBlock_lohi = buildSeoHeadBlock({
      title: _seoMeta_lohi.title,
      description: _seoMeta_lohi.description,
      canonical: _seoMeta_lohi.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_lohi.breadcrumbs), _seoMeta_lohi.faqSchema],
      slug: "lohi-denver-homes-for-sale",
    });
    const _injectedHtml_lohi = injectSeoHead(prerenderedShell, _seoBlock_lohi, _seoMeta_lohi.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "lohi-denver-homes-for-sale.html"), _injectedHtml_lohi, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "lohi-denver-homes-for-sale.html"), _injectedHtml_lohi, "utf-8");
    const written_lohi = readFileSync(resolve(serverPrerenderedDir, "lohi-denver-homes-for-sale.html"), "utf-8");
    if (written_lohi.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for lohi");
    console.log("[prerender-all] Done: lohi");
  }

  // --- rino ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-rino.js"));
    const html = ssrMod.renderRinoDenverHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_rino = SEO_METADATA_MAP["rino-denver-homes-for-sale"];
    const _seoBlock_rino = buildSeoHeadBlock({
      title: _seoMeta_rino.title,
      description: _seoMeta_rino.description,
      canonical: _seoMeta_rino.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_rino.breadcrumbs), _seoMeta_rino.faqSchema],
      slug: "rino-denver-homes-for-sale",
    });
    const _injectedHtml_rino = injectSeoHead(prerenderedShell, _seoBlock_rino, _seoMeta_rino.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "rino-denver-homes-for-sale.html"), _injectedHtml_rino, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "rino-denver-homes-for-sale.html"), _injectedHtml_rino, "utf-8");
    const written_rino = readFileSync(resolve(serverPrerenderedDir, "rino-denver-homes-for-sale.html"), "utf-8");
    if (written_rino.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for rino");
    console.log("[prerender-all] Done: rino");
  }

  // --- central-park ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-central-park.js"));
    const html = ssrMod.renderCentralParkDenverHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_central_park = SEO_METADATA_MAP["central-park-denver-homes-for-sale"];
    const _seoBlock_central_park = buildSeoHeadBlock({
      title: _seoMeta_central_park.title,
      description: _seoMeta_central_park.description,
      canonical: _seoMeta_central_park.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_central_park.breadcrumbs), _seoMeta_central_park.faqSchema],
      slug: "central-park-denver-homes-for-sale",
    });
    const _injectedHtml_central_park = injectSeoHead(prerenderedShell, _seoBlock_central_park, _seoMeta_central_park.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "central-park-denver-homes-for-sale.html"), _injectedHtml_central_park, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "central-park-denver-homes-for-sale.html"), _injectedHtml_central_park, "utf-8");
    const written_central_park = readFileSync(resolve(serverPrerenderedDir, "central-park-denver-homes-for-sale.html"), "utf-8");
    if (written_central_park.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for central-park");
    console.log("[prerender-all] Done: central-park");
  }

  // --- adams-co ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-adams-co.js"));
    const html = ssrMod.renderAdamsCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_adams_co = SEO_METADATA_MAP["adams-co-homes-for-sale"];
    const _seoBlock_adams_co = buildSeoHeadBlock({
      title: _seoMeta_adams_co.title,
      description: _seoMeta_adams_co.description,
      canonical: _seoMeta_adams_co.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_adams_co.breadcrumbs), _seoMeta_adams_co.faqSchema],
      slug: "adams-co-homes-for-sale",
    });
    const _injectedHtml_adams_co = injectSeoHead(prerenderedShell, _seoBlock_adams_co, _seoMeta_adams_co.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "adams-co-homes-for-sale.html"), _injectedHtml_adams_co, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "adams-co-homes-for-sale.html"), _injectedHtml_adams_co, "utf-8");
    const written_adams_co = readFileSync(resolve(serverPrerenderedDir, "adams-co-homes-for-sale.html"), "utf-8");
    if (written_adams_co.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for adams-co");
    console.log("[prerender-all] Done: adams-co");
  }

  // --- commerce-city ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-commerce-city.js"));
    const html = ssrMod.renderCommerceCityHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_commerce_city = SEO_METADATA_MAP["commerce-city-homes-for-sale"];
    const _seoBlock_commerce_city = buildSeoHeadBlock({
      title: _seoMeta_commerce_city.title,
      description: _seoMeta_commerce_city.description,
      canonical: _seoMeta_commerce_city.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_commerce_city.breadcrumbs), _seoMeta_commerce_city.faqSchema],
      slug: "commerce-city-homes-for-sale",
    });
    const _injectedHtml_commerce_city = injectSeoHead(prerenderedShell, _seoBlock_commerce_city, _seoMeta_commerce_city.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "commerce-city-homes-for-sale.html"), _injectedHtml_commerce_city, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "commerce-city-homes-for-sale.html"), _injectedHtml_commerce_city, "utf-8");
    const written_commerce_city = readFileSync(resolve(serverPrerenderedDir, "commerce-city-homes-for-sale.html"), "utf-8");
    if (written_commerce_city.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for commerce-city");
    console.log("[prerender-all] Done: commerce-city");
  }

  // --- brighton-co ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-brighton-co.js"));
    const html = ssrMod.renderBrightonCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_brighton_co = SEO_METADATA_MAP["brighton-co-homes-for-sale"];
    const _seoBlock_brighton_co = buildSeoHeadBlock({
      title: _seoMeta_brighton_co.title,
      description: _seoMeta_brighton_co.description,
      canonical: _seoMeta_brighton_co.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_brighton_co.breadcrumbs), _seoMeta_brighton_co.faqSchema],
      slug: "brighton-co-homes-for-sale",
    });
    const _injectedHtml_brighton_co = injectSeoHead(prerenderedShell, _seoBlock_brighton_co, _seoMeta_brighton_co.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "brighton-co-homes-for-sale.html"), _injectedHtml_brighton_co, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "brighton-co-homes-for-sale.html"), _injectedHtml_brighton_co, "utf-8");
    const written_brighton_co = readFileSync(resolve(serverPrerenderedDir, "brighton-co-homes-for-sale.html"), "utf-8");
    if (written_brighton_co.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for brighton-co");
    console.log("[prerender-all] Done: brighton-co");
  }

  // --- thornton-co ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-thornton-co.js"));
    const html = ssrMod.renderThorntonCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_thornton_co = SEO_METADATA_MAP["thornton-co-homes-for-sale"];
    const _seoBlock_thornton_co = buildSeoHeadBlock({
      title: _seoMeta_thornton_co.title,
      description: _seoMeta_thornton_co.description,
      canonical: _seoMeta_thornton_co.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_thornton_co.breadcrumbs), _seoMeta_thornton_co.faqSchema],
      slug: "thornton-co-homes-for-sale",
    });
    const _injectedHtml_thornton_co = injectSeoHead(prerenderedShell, _seoBlock_thornton_co, _seoMeta_thornton_co.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "thornton-co-homes-for-sale.html"), _injectedHtml_thornton_co, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "thornton-co-homes-for-sale.html"), _injectedHtml_thornton_co, "utf-8");
    const written_thornton_co = readFileSync(resolve(serverPrerenderedDir, "thornton-co-homes-for-sale.html"), "utf-8");
    if (written_thornton_co.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for thornton-co");
    console.log("[prerender-all] Done: thornton-co");
  }

  // --- northglenn-co ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-northglenn-co.js"));
    const html = ssrMod.renderNorthglennCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_northglenn_co = SEO_METADATA_MAP["northglenn-co-homes-for-sale"];
    const _seoBlock_northglenn_co = buildSeoHeadBlock({
      title: _seoMeta_northglenn_co.title,
      description: _seoMeta_northglenn_co.description,
      canonical: _seoMeta_northglenn_co.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_northglenn_co.breadcrumbs), _seoMeta_northglenn_co.faqSchema],
      slug: "northglenn-co-homes-for-sale",
    });
    const _injectedHtml_northglenn_co = injectSeoHead(prerenderedShell, _seoBlock_northglenn_co, _seoMeta_northglenn_co.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "northglenn-co-homes-for-sale.html"), _injectedHtml_northglenn_co, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "northglenn-co-homes-for-sale.html"), _injectedHtml_northglenn_co, "utf-8");
    const written_northglenn_co = readFileSync(resolve(serverPrerenderedDir, "northglenn-co-homes-for-sale.html"), "utf-8");
    if (written_northglenn_co.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for northglenn-co");
    console.log("[prerender-all] Done: northglenn-co");
  }

  // --- buying-a-home-in-denver ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-buying-a-home-in-denver.js"));
    const html = ssrMod.renderBuyingAHomeInDenver();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_buying_a_home_in_denver = SEO_METADATA_MAP["buying-a-home-in-denver"];
    const _seoBlock_buying_a_home_in_denver = buildSeoHeadBlock({
      title: _seoMeta_buying_a_home_in_denver.title,
      description: _seoMeta_buying_a_home_in_denver.description,
      canonical: _seoMeta_buying_a_home_in_denver.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_buying_a_home_in_denver.breadcrumbs), _seoMeta_buying_a_home_in_denver.faqSchema],
      slug: "buying-a-home-in-denver",
    });
    const _injectedHtml_buying_a_home_in_denver = injectSeoHead(prerenderedShell, _seoBlock_buying_a_home_in_denver, _seoMeta_buying_a_home_in_denver.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "buying-a-home-in-denver.html"), _injectedHtml_buying_a_home_in_denver, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "buying-a-home-in-denver.html"), _injectedHtml_buying_a_home_in_denver, "utf-8");
    const written_buying_a_home_in_denver = readFileSync(resolve(serverPrerenderedDir, "buying-a-home-in-denver.html"), "utf-8");
    if (written_buying_a_home_in_denver.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for buying-a-home-in-denver");
    console.log("[prerender-all] Done: buying-a-home-in-denver");
  }

  // --- first-time-home-buyer-denver ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-first-time-home-buyer-denver.js"));
    const html = ssrMod.renderFirstTimeHomeBuyerDenver();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_first_time_home_buyer_denver = SEO_METADATA_MAP["first-time-home-buyer-denver"];
    const _seoBlock_first_time_home_buyer_denver = buildSeoHeadBlock({
      title: _seoMeta_first_time_home_buyer_denver.title,
      description: _seoMeta_first_time_home_buyer_denver.description,
      canonical: _seoMeta_first_time_home_buyer_denver.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_first_time_home_buyer_denver.breadcrumbs), _seoMeta_first_time_home_buyer_denver.faqSchema],
      slug: "first-time-home-buyer-denver",
    });
    const _injectedHtml_first_time_home_buyer_denver = injectSeoHead(prerenderedShell, _seoBlock_first_time_home_buyer_denver, _seoMeta_first_time_home_buyer_denver.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "first-time-home-buyer-denver.html"), _injectedHtml_first_time_home_buyer_denver, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "first-time-home-buyer-denver.html"), _injectedHtml_first_time_home_buyer_denver, "utf-8");
    const written_first_time_home_buyer_denver = readFileSync(resolve(serverPrerenderedDir, "first-time-home-buyer-denver.html"), "utf-8");
    if (written_first_time_home_buyer_denver.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for first-time-home-buyer-denver");
    console.log("[prerender-all] Done: first-time-home-buyer-denver");
  }

  // --- denver-home-buying-process ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-denver-home-buying-process.js"));
    const html = ssrMod.renderDenverHomeBuyingProcess();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_denver_home_buying_process = SEO_METADATA_MAP["denver-home-buying-process"];
    const _seoBlock_denver_home_buying_process = buildSeoHeadBlock({
      title: _seoMeta_denver_home_buying_process.title,
      description: _seoMeta_denver_home_buying_process.description,
      canonical: _seoMeta_denver_home_buying_process.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_denver_home_buying_process.breadcrumbs), _seoMeta_denver_home_buying_process.faqSchema],
      slug: "denver-home-buying-process",
    });
    const _injectedHtml_denver_home_buying_process = injectSeoHead(prerenderedShell, _seoBlock_denver_home_buying_process, _seoMeta_denver_home_buying_process.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "denver-home-buying-process.html"), _injectedHtml_denver_home_buying_process, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "denver-home-buying-process.html"), _injectedHtml_denver_home_buying_process, "utf-8");
    const written_denver_home_buying_process = readFileSync(resolve(serverPrerenderedDir, "denver-home-buying-process.html"), "utf-8");
    if (written_denver_home_buying_process.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for denver-home-buying-process");
    console.log("[prerender-all] Done: denver-home-buying-process");
  }

  // --- cost-of-living-in-denver-colorado ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-cost-of-living-in-denver-colorado.js"));
    const html = ssrMod.renderCostOfLivingInDenverColorado();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_cost_of_living_in_denver_colorado = SEO_METADATA_MAP["cost-of-living-in-denver-colorado"];
    const _seoBlock_cost_of_living_in_denver_colorado = buildSeoHeadBlock({
      title: _seoMeta_cost_of_living_in_denver_colorado.title,
      description: _seoMeta_cost_of_living_in_denver_colorado.description,
      canonical: _seoMeta_cost_of_living_in_denver_colorado.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_cost_of_living_in_denver_colorado.breadcrumbs), _seoMeta_cost_of_living_in_denver_colorado.faqSchema],
      slug: "cost-of-living-in-denver-colorado",
    });
    const _injectedHtml_cost_of_living_in_denver_colorado = injectSeoHead(prerenderedShell, _seoBlock_cost_of_living_in_denver_colorado, _seoMeta_cost_of_living_in_denver_colorado.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "cost-of-living-in-denver-colorado.html"), _injectedHtml_cost_of_living_in_denver_colorado, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "cost-of-living-in-denver-colorado.html"), _injectedHtml_cost_of_living_in_denver_colorado, "utf-8");
    const written_cost_of_living_in_denver_colorado = readFileSync(resolve(serverPrerenderedDir, "cost-of-living-in-denver-colorado.html"), "utf-8");
    if (written_cost_of_living_in_denver_colorado.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for cost-of-living-in-denver-colorado");
    console.log("[prerender-all] Done: cost-of-living-in-denver-colorado");
  }

  // --- relocating-to-denver-colorado ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-relocating-to-denver-colorado.js"));
    const html = ssrMod.renderRelocatingToDenverColorado();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_relocating_to_denver_colorado = SEO_METADATA_MAP["relocating-to-denver-colorado"];
    const _seoBlock_relocating_to_denver_colorado = buildSeoHeadBlock({
      title: _seoMeta_relocating_to_denver_colorado.title,
      description: _seoMeta_relocating_to_denver_colorado.description,
      canonical: _seoMeta_relocating_to_denver_colorado.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_relocating_to_denver_colorado.breadcrumbs), _seoMeta_relocating_to_denver_colorado.faqSchema],
      slug: "relocating-to-denver-colorado",
    });
    const _injectedHtml_relocating_to_denver_colorado = injectSeoHead(prerenderedShell, _seoBlock_relocating_to_denver_colorado, _seoMeta_relocating_to_denver_colorado.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "relocating-to-denver-colorado.html"), _injectedHtml_relocating_to_denver_colorado, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "relocating-to-denver-colorado.html"), _injectedHtml_relocating_to_denver_colorado, "utf-8");
    const written_relocating_to_denver_colorado = readFileSync(resolve(serverPrerenderedDir, "relocating-to-denver-colorado.html"), "utf-8");
    if (written_relocating_to_denver_colorado.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for relocating-to-denver-colorado");
    console.log("[prerender-all] Done: relocating-to-denver-colorado");
  }

  // --- fort-collins-homes ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-fort-collins-homes.js"));
    const html = ssrMod.renderFortCollinsHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_fort_collins_homes = SEO_METADATA_MAP["fort-collins-homes-for-sale"];
    const _seoBlock_fort_collins_homes = buildSeoHeadBlock({
      title: _seoMeta_fort_collins_homes.title,
      description: _seoMeta_fort_collins_homes.description,
      canonical: _seoMeta_fort_collins_homes.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_fort_collins_homes.breadcrumbs), _seoMeta_fort_collins_homes.faqSchema],
      slug: "fort-collins-homes-for-sale",
    });
    const _injectedHtml_fort_collins_homes = injectSeoHead(prerenderedShell, _seoBlock_fort_collins_homes, _seoMeta_fort_collins_homes.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "fort-collins-homes-for-sale.html"), _injectedHtml_fort_collins_homes, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "fort-collins-homes-for-sale.html"), _injectedHtml_fort_collins_homes, "utf-8");
    const written_fort_collins_homes = readFileSync(resolve(serverPrerenderedDir, "fort-collins-homes-for-sale.html"), "utf-8");
    if (written_fort_collins_homes.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for fort-collins-homes");
    console.log("[prerender-all] Done: fort-collins-homes");
  }

  // --- greeley-homes ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-greeley-homes.js"));
    const html = ssrMod.renderGreeleyHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_greeley_homes = SEO_METADATA_MAP["greeley-homes-for-sale"];
    const _seoBlock_greeley_homes = buildSeoHeadBlock({
      title: _seoMeta_greeley_homes.title,
      description: _seoMeta_greeley_homes.description,
      canonical: _seoMeta_greeley_homes.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_greeley_homes.breadcrumbs), _seoMeta_greeley_homes.faqSchema],
      slug: "greeley-homes-for-sale",
    });
    const _injectedHtml_greeley_homes = injectSeoHead(prerenderedShell, _seoBlock_greeley_homes, _seoMeta_greeley_homes.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "greeley-homes-for-sale.html"), _injectedHtml_greeley_homes, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "greeley-homes-for-sale.html"), _injectedHtml_greeley_homes, "utf-8");
    const written_greeley_homes = readFileSync(resolve(serverPrerenderedDir, "greeley-homes-for-sale.html"), "utf-8");
    if (written_greeley_homes.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for greeley-homes");
    console.log("[prerender-all] Done: greeley-homes");
  }

  // --- evans-co ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-evans-co.js"));
    const html = ssrMod.renderEvansCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_evans_co = SEO_METADATA_MAP["evans-co-homes-for-sale"];
    const _seoBlock_evans_co = buildSeoHeadBlock({
      title: _seoMeta_evans_co.title,
      description: _seoMeta_evans_co.description,
      canonical: _seoMeta_evans_co.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_evans_co.breadcrumbs), _seoMeta_evans_co.faqSchema],
      slug: "evans-co-homes-for-sale",
    });
    const _injectedHtml_evans_co = injectSeoHead(prerenderedShell, _seoBlock_evans_co, _seoMeta_evans_co.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "evans-co-homes-for-sale.html"), _injectedHtml_evans_co, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "evans-co-homes-for-sale.html"), _injectedHtml_evans_co, "utf-8");
    const written_evans_co = readFileSync(resolve(serverPrerenderedDir, "evans-co-homes-for-sale.html"), "utf-8");
    if (written_evans_co.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for evans-co");
    console.log("[prerender-all] Done: evans-co");
  }

  // --- platteville-co ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-platteville-co.js"));
    const html = ssrMod.renderPlattevilleCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_platteville_co = SEO_METADATA_MAP["platteville-co-homes-for-sale"];
    const _seoBlock_platteville_co = buildSeoHeadBlock({
      title: _seoMeta_platteville_co.title,
      description: _seoMeta_platteville_co.description,
      canonical: _seoMeta_platteville_co.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_platteville_co.breadcrumbs), _seoMeta_platteville_co.faqSchema],
      slug: "platteville-co-homes-for-sale",
    });
    const _injectedHtml_platteville_co = injectSeoHead(prerenderedShell, _seoBlock_platteville_co, _seoMeta_platteville_co.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "platteville-co-homes-for-sale.html"), _injectedHtml_platteville_co, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "platteville-co-homes-for-sale.html"), _injectedHtml_platteville_co, "utf-8");
    const written_platteville_co = readFileSync(resolve(serverPrerenderedDir, "platteville-co-homes-for-sale.html"), "utf-8");
    if (written_platteville_co.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for platteville-co");
    console.log("[prerender-all] Done: platteville-co");
  }

  // --- lasalle-co ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-lasalle-co.js"));
    const html = ssrMod.renderLaSalleCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_lasalle_co = SEO_METADATA_MAP["lasalle-co-homes-for-sale"];
    const _seoBlock_lasalle_co = buildSeoHeadBlock({
      title: _seoMeta_lasalle_co.title,
      description: _seoMeta_lasalle_co.description,
      canonical: _seoMeta_lasalle_co.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_lasalle_co.breadcrumbs), _seoMeta_lasalle_co.faqSchema],
      slug: "lasalle-co-homes-for-sale",
    });
    const _injectedHtml_lasalle_co = injectSeoHead(prerenderedShell, _seoBlock_lasalle_co, _seoMeta_lasalle_co.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "lasalle-co-homes-for-sale.html"), _injectedHtml_lasalle_co, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "lasalle-co-homes-for-sale.html"), _injectedHtml_lasalle_co, "utf-8");
    const written_lasalle_co = readFileSync(resolve(serverPrerenderedDir, "lasalle-co-homes-for-sale.html"), "utf-8");
    if (written_lasalle_co.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for lasalle-co");
    console.log("[prerender-all] Done: lasalle-co");
  }

  // --- sloan-lake ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-sloan-lake.js"));
    const html = ssrMod.renderSloanLakeDenverHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_sloan_lake = SEO_METADATA_MAP["sloan-lake-denver-homes-for-sale"];
    const _seoBlock_sloan_lake = buildSeoHeadBlock({
      title: _seoMeta_sloan_lake.title,
      description: _seoMeta_sloan_lake.description,
      canonical: _seoMeta_sloan_lake.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_sloan_lake.breadcrumbs), _seoMeta_sloan_lake.faqSchema],
      slug: "sloan-lake-denver-homes-for-sale",
    });
    const _injectedHtml_sloan_lake = injectSeoHead(prerenderedShell, _seoBlock_sloan_lake, _seoMeta_sloan_lake.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "sloan-lake-denver-homes-for-sale.html"), _injectedHtml_sloan_lake, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "sloan-lake-denver-homes-for-sale.html"), _injectedHtml_sloan_lake, "utf-8");
    const written_sloan_lake = readFileSync(resolve(serverPrerenderedDir, "sloan-lake-denver-homes-for-sale.html"), "utf-8");
    if (written_sloan_lake.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for sloan-lake");
    console.log("[prerender-all] Done: sloan-lake");
  }

  // --- jefferson-co ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-jefferson-co.js"));
    const html = ssrMod.renderJeffersonCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_jefferson_co = SEO_METADATA_MAP["jefferson-co-homes-for-sale"];
    const _seoBlock_jefferson_co = buildSeoHeadBlock({
      title: _seoMeta_jefferson_co.title,
      description: _seoMeta_jefferson_co.description,
      canonical: _seoMeta_jefferson_co.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_jefferson_co.breadcrumbs), _seoMeta_jefferson_co.faqSchema],
      slug: "jefferson-co-homes-for-sale",
    });
    const _injectedHtml_jefferson_co = injectSeoHead(prerenderedShell, _seoBlock_jefferson_co, _seoMeta_jefferson_co.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "jefferson-co-homes-for-sale.html"), _injectedHtml_jefferson_co, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "jefferson-co-homes-for-sale.html"), _injectedHtml_jefferson_co, "utf-8");
    const written_jefferson_co = readFileSync(resolve(serverPrerenderedDir, "jefferson-co-homes-for-sale.html"), "utf-8");
    if (written_jefferson_co.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for jefferson-co");
    console.log("[prerender-all] Done: jefferson-co");
  }

  // --- golden ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-golden.js"));
    const html = ssrMod.renderGoldenHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_golden = SEO_METADATA_MAP["golden-homes-for-sale"];
    const _seoBlock_golden = buildSeoHeadBlock({
      title: _seoMeta_golden.title,
      description: _seoMeta_golden.description,
      canonical: _seoMeta_golden.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_golden.breadcrumbs), _seoMeta_golden.faqSchema],
      slug: "golden-homes-for-sale",
    });
    const _injectedHtml_golden = injectSeoHead(prerenderedShell, _seoBlock_golden, _seoMeta_golden.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "golden-homes-for-sale.html"), _injectedHtml_golden, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "golden-homes-for-sale.html"), _injectedHtml_golden, "utf-8");
    const written_golden = readFileSync(resolve(serverPrerenderedDir, "golden-homes-for-sale.html"), "utf-8");
    if (written_golden.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for golden");
    console.log("[prerender-all] Done: golden");
  }

  // --- lakewood ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-lakewood.js"));
    const html = ssrMod.renderLakewoodCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_lakewood = SEO_METADATA_MAP["lakewood-co-homes-for-sale"];
    const _seoBlock_lakewood = buildSeoHeadBlock({
      title: _seoMeta_lakewood.title,
      description: _seoMeta_lakewood.description,
      canonical: _seoMeta_lakewood.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_lakewood.breadcrumbs), _seoMeta_lakewood.faqSchema],
      slug: "lakewood-co-homes-for-sale",
    });
    const _injectedHtml_lakewood = injectSeoHead(prerenderedShell, _seoBlock_lakewood, _seoMeta_lakewood.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "lakewood-co-homes-for-sale.html"), _injectedHtml_lakewood, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "lakewood-co-homes-for-sale.html"), _injectedHtml_lakewood, "utf-8");
    const written_lakewood = readFileSync(resolve(serverPrerenderedDir, "lakewood-co-homes-for-sale.html"), "utf-8");
    if (written_lakewood.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for lakewood");
    console.log("[prerender-all] Done: lakewood");
  }

  // --- morrison ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-morrison.js"));
    const html = ssrMod.renderMorrisonCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_morrison = SEO_METADATA_MAP["morrison-co-homes-for-sale"];
    const _seoBlock_morrison = buildSeoHeadBlock({
      title: _seoMeta_morrison.title,
      description: _seoMeta_morrison.description,
      canonical: _seoMeta_morrison.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_morrison.breadcrumbs), _seoMeta_morrison.faqSchema],
      slug: "morrison-co-homes-for-sale",
    });
    const _injectedHtml_morrison = injectSeoHead(prerenderedShell, _seoBlock_morrison, _seoMeta_morrison.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "morrison-co-homes-for-sale.html"), _injectedHtml_morrison, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "morrison-co-homes-for-sale.html"), _injectedHtml_morrison, "utf-8");
    const written_morrison = readFileSync(resolve(serverPrerenderedDir, "morrison-co-homes-for-sale.html"), "utf-8");
    if (written_morrison.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for morrison");
    console.log("[prerender-all] Done: morrison");
  }

  // --- military-relocation ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-military-relocation.js"));
    const html = ssrMod.renderMilitaryRelocation();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell; // alias for SEO block compatibility
    const serverOutputPath = resolve(serverPrerenderedDir, "military-relocation.html"); // alias for SEO block compatibility
    const serverOut = resolve(serverPrerenderedDir, "military-relocation.html"); // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Military & PCS Relocation in Colorado | My Rock Realty',
        description: 'Colorado real estate support for active duty, veterans, military spouses, and PCS buyers. VA homebuying guidance, base-specific relocation resources, and community orientation.',
        canonical: 'https://myrockhomes.com/military-relocation/',
        ogImage: OG_IMAGE_MILITARY,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Military & PCS Relocation in Colorado', item: 'https://myrockhomes.com/military-relocation/' },
          ]),
        ,
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "Can Rob help military buyers who are not yet in Colorado?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Rob regularly works with buyers who are planning a PCS move to Colorado from out of state. He can provide market orientation, neighborhood guidance, and support for buyers navigating the process remotely."}}, {"@type": "Question", "name": "Does Rob specialize in VA home loans?", "acceptedAnswer": {"@type": "Answer", "text": "Rob provides educational guidance on VA homebuying and works with buyers using VA financing. For specific VA loan questions, buyers should work directly with a VA-approved lender."}}, {"@type": "Question", "name": "What Colorado areas does Rob cover for military and PCS buyers?", "acceptedAnswer": {"@type": "Answer", "text": "Rob covers the Denver metro area, Colorado Springs, Fort Collins, and surrounding communities. Many military buyers are relocating near Colorado"}}, {"@type": "Question", "name": "How does PCS timing affect the homebuying process in Colorado?", "acceptedAnswer": {"@type": "Answer", "text": "PCS timelines can compress the homebuying process significantly. Rob helps military buyers understand how to plan their search, what to prioritize given their timeline, and how to navigate the Colorado market efficiently."}}, {"@type": "Question", "name": "Should military buyers rent or buy when PCS-ing to Colorado?", "acceptedAnswer": {"@type": "Answer", "text": "The rent-vs-buy decision depends on tour length, market conditions, personal financial goals, and how long the buyer expects to stay. Rob can help military buyers think through the relevant factors for their specific situation."}}]}],
        slug: 'military-relocation',
      });
      const _injectedHtml = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/military-relocation/');

      writeFileSync(serverOutputPath, _injectedHtml, "utf-8");
      console.log(`[prerender-military-relocation] Written to ${serverOutputPath} (${finalHtml.length} bytes)`);
      const distPrerenderedDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distPrerenderedDir, { recursive: true });
      const distOutputPath = resolve(distPrerenderedDir, "military-relocation.html");
      writeFileSync(distOutputPath, _injectedHtml, "utf-8");
    const written_military_relocation = readFileSync(resolve(serverPrerenderedDir, "military-relocation.html"), "utf-8");
    if (written_military_relocation.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for military-relocation");
    console.log("[prerender-all] Done: military-relocation");
  }

  // --- pcs-colorado ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-pcs-colorado.js"));
    const html = ssrMod.renderPcsColorado();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell; // alias for SEO block compatibility
    const serverOutputPath = resolve(serverPrerenderedDir, "pcs-colorado.html"); // alias for SEO block compatibility
    const serverOut = resolve(serverPrerenderedDir, "pcs-colorado.html"); // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'PCS to Colorado: Military Homebuying Guide | My Rock Realty',
        description: 'Practical guidance for military buyers PCS-ing to Colorado. Covers PCS timing, rent vs. buy decisions, VA loan use, and Colorado-specific housing context.',
        canonical: 'https://myrockhomes.com/military-relocation/pcs-colorado/',
        ogImage: OG_IMAGE_MILITARY,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'PCS to Colorado: Military Homebuying Guide', item: 'https://myrockhomes.com/military-relocation/pcs-colorado/' },
          ]),
        ,
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "How far in advance should military buyers start planning a PCS move to Colorado?", "acceptedAnswer": {"@type": "Answer", "text": "Starting 3\u20136 months before your report date gives buyers more time to research neighborhoods, understand the market, and make a more deliberate decision. Buyers with shorter timelines can still navigate the process \u2014 it just requires more focused prioritization."}}, {"@type": "Question", "name": "Should I rent or buy when PCS-ing to Colorado?", "acceptedAnswer": {"@type": "Answer", "text": "There"}}, {"@type": "Question", "name": "Can I buy a home in Colorado before I arrive?", "acceptedAnswer": {"@type": "Answer", "text": "It"}}, {"@type": "Question", "name": "What Colorado markets are most common for military PCS buyers?", "acceptedAnswer": {"@type": "Answer", "text": "Many PCS buyers focus on the Denver metro area, Colorado Springs (near Fort Carson and Schriever/Peterson), and Fort Collins (near Buckley and other Northern Colorado installations). The right market depends on your assignment location, commute tolerance, and lifestyle preferences."}}, {"@type": "Question", "name": "How does BAH affect homebuying decisions for military buyers in Colorado?", "acceptedAnswer": {"@type": "Answer", "text": "BAH rates vary by rank and duty station. Understanding your BAH rate helps frame a realistic budget. Rob can help you think through how your BAH fits within Colorado"}}, {"@type": "Question", "name": "What should PCS buyers prioritize when searching in an unfamiliar Colorado market?", "acceptedAnswer": {"@type": "Answer", "text": "Location relative to your duty station, commute patterns, neighborhood character, school districts (if relevant), and resale potential are all worth evaluating. Rob can help you narrow down which areas fit your priorities before you start touring."}}]}],
        slug: 'pcs-colorado',
      });
      const _injectedHtml = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/military-relocation/pcs-colorado/');

      writeFileSync(serverOutputPath, _injectedHtml, "utf-8");
      console.log(`[prerender-pcs-colorado] Written to ${serverOutputPath} (${finalHtml.length} bytes)`);
      const distPrerenderedDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distPrerenderedDir, { recursive: true });
      const distOutputPath = resolve(distPrerenderedDir, "pcs-colorado.html");
      writeFileSync(distOutputPath, _injectedHtml, "utf-8");
    const written_pcs_colorado = readFileSync(resolve(serverPrerenderedDir, "pcs-colorado.html"), "utf-8");
    if (written_pcs_colorado.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for pcs-colorado");
    console.log("[prerender-all] Done: pcs-colorado");
  }

  // --- fort-carson ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-fort-carson.js"));
    const html = ssrMod.renderFortCarson();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell; // alias for SEO block compatibility
    const serverOutputPath = resolve(serverPrerenderedDir, "fort-carson.html"); // alias for SEO block compatibility
    const serverOut = resolve(serverPrerenderedDir, "fort-carson.html"); // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Fort Carson Relocation Guide | Colorado Springs Real Estate | My Rock Realty',
        description: 'Practical relocation guidance for buyers moving to Fort Carson and the Colorado Springs area. PCS planning, VA loan context, and neighborhood orientation.',
        canonical: 'https://myrockhomes.com/military-relocation/fort-carson/',
        ogImage: OG_IMAGE_MILITARY,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Fort Carson Relocation Guide', item: 'https://myrockhomes.com/military-relocation/fort-carson/' },
          ]),
        ,
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "What communities do buyers relocating to Fort Carson typically consider?", "acceptedAnswer": {"@type": "Answer", "text": "Buyers relocating to Fort Carson most commonly look at Colorado Springs neighborhoods and surrounding communities including Fountain, Security-Widefield, Pueblo West, and Peyton. The right fit depends on commute preferences, school priorities, and budget."}}, {"@type": "Question", "name": "How far in advance should I start my home search before a Fort Carson PCS?", "acceptedAnswer": {"@type": "Answer", "text": "Starting 3\u20136 months before your report date gives you the most flexibility. Colorado Springs is a competitive market, and having time to understand neighborhoods, get pre-approved, and make informed decisions reduces stress significantly."}}, {"@type": "Question", "name": "Can Rob help me buy a home near Fort Carson if I", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Rob works with buyers who are planning a PCS move from out of state. He can provide market orientation, neighborhood guidance, and support for buyers navigating the process remotely before they arrive."}}, {"@type": "Question", "name": "Is the Colorado Springs market competitive for buyers?", "acceptedAnswer": {"@type": "Answer", "text": "Colorado Springs has been an active market, particularly in price ranges common for military buyers. Understanding current inventory, pricing trends, and neighborhood dynamics before you start searching helps you move efficiently when the right home appears."}}, {"@type": "Question", "name": "Does Rob work with VA financing?", "acceptedAnswer": {"@type": "Answer", "text": "Rob provides educational guidance on VA homebuying and works with buyers using VA financing. For specific VA loan questions, buyers should work directly with a VA-approved lender."}}]}],
        slug: 'fort-carson',
      });
      const _injectedHtml = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/military-relocation/fort-carson/');

      writeFileSync(serverOutputPath, _injectedHtml, "utf-8");
      console.log(`[prerender-fort-carson] Written to ${serverOutputPath} (${finalHtml.length} bytes)`);
      const distPrerenderedDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distPrerenderedDir, { recursive: true });
      const distOutputPath = resolve(distPrerenderedDir, "fort-carson.html");
      writeFileSync(distOutputPath, _injectedHtml, "utf-8");
    const written_fort_carson = readFileSync(resolve(serverPrerenderedDir, "fort-carson.html"), "utf-8");
    if (written_fort_carson.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for fort-carson");
    console.log("[prerender-all] Done: fort-carson");
  }

  // --- peterson-space-force-base ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-peterson-space-force-base.js"));
    const html = ssrMod.renderPetersonSpaceForceBase();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell; // alias for SEO block compatibility
    const serverOutputPath = resolve(serverPrerenderedDir, "peterson-space-force-base.html"); // alias for SEO block compatibility
    const serverOut = resolve(serverPrerenderedDir, "peterson-space-force-base.html"); // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Peterson Space Force Base Relocation Guide | Colorado Springs Real Estate | My Rock Realty',
        description: 'Practical relocation guidance for buyers moving to Peterson Space Force Base and the Colorado Springs area. PCS planning, VA loan context, and neighborhood orientation.',
        canonical: 'https://myrockhomes.com/military-relocation/peterson-space-force-base/',
        ogImage: OG_IMAGE_MILITARY,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Peterson Space Force Base Relocation Guide', item: 'https://myrockhomes.com/military-relocation/peterson-space-force-base/' },
          ]),
        ,
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "What communities do buyers relocating to Peterson Space Force Base typically consider?", "acceptedAnswer": {"@type": "Answer", "text": "Peterson Space Force Base is located on the east side of Colorado Springs. Buyers commonly look at east Colorado Springs neighborhoods, Falcon, Peyton, and Schriever-adjacent communities. The right fit depends on commute preferences, school priorities, and budget."}}, {"@type": "Question", "name": "Is Peterson Space Force Base close to Schriever Space Force Base?", "acceptedAnswer": {"@type": "Answer", "text": "Peterson Space Force Base and Schriever Space Force Base are both in the Colorado Springs area. Some buyers assigned to one installation consider communities that provide reasonable access to both, depending on their situation."}}, {"@type": "Question", "name": "Can Rob help me buy near Peterson Space Force Base if I", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Rob works with buyers planning a PCS move from out of state. He can provide market orientation, neighborhood guidance, and support for buyers navigating the process remotely before they arrive."}}, {"@type": "Question", "name": "How competitive is the Colorado Springs market for buyers?", "acceptedAnswer": {"@type": "Answer", "text": "Colorado Springs has been an active market, particularly in price ranges common for military buyers. Understanding current inventory, pricing trends, and neighborhood dynamics before you start searching helps you move efficiently when the right home appears."}}, {"@type": "Question", "name": "Does Rob work with VA financing?", "acceptedAnswer": {"@type": "Answer", "text": "Rob provides educational guidance on VA homebuying and works with buyers using VA financing. For specific VA loan questions, buyers should work directly with a VA-approved lender."}}]}],
        slug: 'peterson-space-force-base',
      });
      const _injectedHtml = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/military-relocation/peterson-space-force-base/');

      writeFileSync(serverOutputPath, _injectedHtml, "utf-8");
      console.log(`[prerender-peterson-space-force-base] Written to ${serverOutputPath} (${finalHtml.length} bytes)`);
      const distPrerenderedDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distPrerenderedDir, { recursive: true });
      const distOutputPath = resolve(distPrerenderedDir, "peterson-space-force-base.html");
      writeFileSync(distOutputPath, _injectedHtml, "utf-8");
    const written_peterson_space_force_base = readFileSync(resolve(serverPrerenderedDir, "peterson-space-force-base.html"), "utf-8");
    if (written_peterson_space_force_base.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for peterson-space-force-base");
    console.log("[prerender-all] Done: peterson-space-force-base");
  }

  // --- schriever-space-force-base ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-schriever-space-force-base.js"));
    const html = ssrMod.renderSchrieverSpaceForceBase();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell; // alias for SEO block compatibility
    const serverOutputPath = resolve(serverPrerenderedDir, "schriever-space-force-base.html"); // alias for SEO block compatibility
    const serverOut = resolve(serverPrerenderedDir, "schriever-space-force-base.html"); // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Schriever Space Force Base Relocation Guide | Colorado Springs Real Estate | My Rock Realty',
        description: 'Practical relocation guidance for buyers moving to Schriever Space Force Base and the Colorado Springs area. PCS planning, VA loan context, and community orientation.',
        canonical: 'https://myrockhomes.com/military-relocation/schriever-space-force-base/',
        ogImage: OG_IMAGE_MILITARY,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Schriever Space Force Base Relocation Guide', item: 'https://myrockhomes.com/military-relocation/schriever-space-force-base/' },
          ]),
        ,
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "Where do most buyers relocating to Schriever Space Force Base look for homes?", "acceptedAnswer": {"@type": "Answer", "text": "Schriever Space Force Base is located east of Colorado Springs. Buyers commonly look at Falcon, Peyton, and east Colorado Springs neighborhoods for shorter commutes. Some buyers also consider central Colorado Springs for more amenities despite the longer drive."}}, {"@type": "Question", "name": "Is Schriever Space Force Base far from Colorado Springs?", "acceptedAnswer": {"@type": "Answer", "text": "Schriever Space Force Base is approximately 10\u201315 miles east of Colorado Springs. Commute times vary depending on where in the city you live and traffic conditions. Buyers often prioritize east-side communities to keep commutes manageable."}}, {"@type": "Question", "name": "Can Rob help me buy near Schriever Space Force Base if I", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Rob works with buyers planning a PCS move from out of state. He can provide market orientation, neighborhood guidance, and support for buyers navigating the process remotely before they arrive."}}, {"@type": "Question", "name": "How competitive is the market in communities near Schriever Space Force Base?", "acceptedAnswer": {"@type": "Answer", "text": "Falcon and east Colorado Springs have seen strong demand, particularly for newer construction. Understanding current inventory and pricing before you start searching helps you move efficiently when the right home appears."}}, {"@type": "Question", "name": "Does Rob work with VA financing?", "acceptedAnswer": {"@type": "Answer", "text": "Rob provides educational guidance on VA homebuying and works with buyers using VA financing. For specific VA loan questions, buyers should work directly with a VA-approved lender."}}]}],
        slug: 'schriever-space-force-base',
      });
      const _injectedHtml = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/military-relocation/schriever-space-force-base/');

      writeFileSync(serverOutputPath, _injectedHtml, "utf-8");
      console.log(`[prerender-schriever-space-force-base] Written to ${serverOutputPath} (${finalHtml.length} bytes)`);
      const distPrerenderedDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distPrerenderedDir, { recursive: true });
      const distOutputPath = resolve(distPrerenderedDir, "schriever-space-force-base.html");
      writeFileSync(distOutputPath, _injectedHtml, "utf-8");
    const written_schriever_space_force_base = readFileSync(resolve(serverPrerenderedDir, "schriever-space-force-base.html"), "utf-8");
    if (written_schriever_space_force_base.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for schriever-space-force-base");
    console.log("[prerender-all] Done: schriever-space-force-base");
  }

  // --- va-home-loans-colorado ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-va-home-loans-colorado.js"));
    const html = ssrMod.renderVaHomeLoansColorado();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const ARTIFACT = "va-home-loans-colorado.html"; // alias for SEO block compatibility
    const appHtml = html; // alias for SEO block compatibility
    const htmlRaw = prerenderedShell; // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
    const _seoBlock = buildSeoHeadBlock({
      title: 'VA Home Loans in Colorado: Educational Guide | My Rock Realty',
      description: 'Educational overview of VA home loan benefits for eligible veterans and active-duty buyers in Colorado. Covers key concepts, the homebuying process, and common questions. Not financial advice.',
      canonical: 'https://myrockhomes.com/military-relocation/va-home-loans-colorado/',
      slug: 'military-relocation/va-home-loans-colorado',
      ogImage: OG_IMAGE_MILITARY,
      schemas: [
        ...BASE_SCHEMAS,
        buildBreadcrumbSchema([
          { name: 'Home', url: 'https://myrockhomes.com/' },
          { name: 'Military Relocation', url: 'https://myrockhomes.com/military-relocation/' },
          { name: 'VA Home Loans Colorado', url: 'https://myrockhomes.com/military-relocation/va-home-loans-colorado/' },
        ]),
      ,
        {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "What is a VA home loan?", "acceptedAnswer": {"@type": "Answer", "text": "A VA home loan is a mortgage benefit available to eligible veterans, active-duty service members, and surviving spouses. The loan is issued by private lenders and partially guaranteed by the U.S. Department of Veterans Affairs. This guarantee allows lenders to offer more favorable terms to eligible borrowers. For specific eligibility and loan details, work with a VA-approved lender."}}, {"@type": "Question", "name": "Does a VA loan require a down payment in Colorado?", "acceptedAnswer": {"@type": "Answer", "text": "In many cases, eligible VA borrowers can purchase a home with no down payment. The specifics depend on the borrower"}}, {"@type": "Question", "name": "Is there a VA loan limit in Colorado?", "acceptedAnswer": {"@type": "Answer", "text": "VA loan limits were removed for eligible borrowers with full entitlement under the Blue Water Navy Vietnam Veterans Act of 2019. Borrowers with reduced entitlement may still have limits. A VA-approved lender can clarify what applies based on your entitlement status."}}, {"@type": "Question", "name": "What is the VA funding fee?", "acceptedAnswer": {"@type": "Answer", "text": "The VA funding fee is a one-time fee paid to the VA to help sustain the loan program. The amount varies based on the type of service, down payment amount, and whether it"}}, {"@type": "Question", "name": "Can a VA loan be used to buy a home in Colorado Springs or the Denver metro?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. VA loans can be used to purchase eligible properties throughout Colorado, including Colorado Springs, the Denver metro, Fort Collins, and other markets. The property must meet VA minimum property requirements, which a VA-approved lender and appraiser will assess."}}, {"@type": "Question", "name": "Does Rob originate VA loans?", "acceptedAnswer": {"@type": "Answer", "text": "No. Rob is a real estate broker, not a lender. He provides educational guidance on VA homebuying and works with buyers using VA financing. For VA loan origination, pre-approval, and financing specifics, buyers should work directly with a VA-approved lender."}}, {"@type": "Question", "name": "How does the VA homebuying process differ from a conventional purchase?", "acceptedAnswer": {"@type": "Answer", "text": "The VA homebuying process is similar to a conventional purchase in most respects, with a few key differences: VA appraisals assess both value and minimum property requirements, the funding fee replaces private mortgage insurance (PMI), and some sellers may be less familiar with VA offers. Rob can help buyers navigate these nuances in the Colorado market."}}]}],
    });
    const _injectedHtml = injectSeoHead(htmlRaw, _seoBlock, 'https://myrockhomes.com/military-relocation/va-home-loans-colorado/');

    console.log(`[prerender-va-home-loans-colorado] Rendered HTML length: ${appHtml.length} chars`);

    const prerenderedDir = resolve(ROOT, "server/prerendered");
    mkdirSync(prerenderedDir, { recursive: true });
    writeFileSync(resolve(prerenderedDir, ARTIFACT), _injectedHtml);
    // Also write to dist/prerendered
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "va-home-loans-colorado.html"), _injectedHtml, "utf-8");
    const written_va_home_loans_colorado = readFileSync(resolve(serverPrerenderedDir, "va-home-loans-colorado.html"), "utf-8");
    if (written_va_home_loans_colorado.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for va-home-loans-colorado");
    console.log("[prerender-all] Done: va-home-loans-colorado");
  }

  // --- buckley-space-force-base ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-buckley-space-force-base.js"));
    const html = ssrMod.renderBuckleySpaceForceBase();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_buckley_space_force_base = SEO_METADATA_MAP["buckley-space-force-base"];
    const _seoBlock_buckley_space_force_base = buildSeoHeadBlock({
      title: _seoMeta_buckley_space_force_base.title,
      description: _seoMeta_buckley_space_force_base.description,
      canonical: _seoMeta_buckley_space_force_base.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_buckley_space_force_base.breadcrumbs), _seoMeta_buckley_space_force_base.faqSchema],
      slug: "buckley-space-force-base",
    });
    const _injectedHtml_buckley_space_force_base = injectSeoHead(prerenderedShell, _seoBlock_buckley_space_force_base, _seoMeta_buckley_space_force_base.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "buckley-space-force-base.html"), _injectedHtml_buckley_space_force_base, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "buckley-space-force-base.html"), _injectedHtml_buckley_space_force_base, "utf-8");
    const written_buckley_space_force_base = readFileSync(resolve(serverPrerenderedDir, "buckley-space-force-base.html"), "utf-8");
    if (written_buckley_space_force_base.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for buckley-space-force-base");
    console.log("[prerender-all] Done: buckley-space-force-base");
  }

  // --- us-air-force-academy ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-us-air-force-academy.js"));
    const html = ssrMod.renderUsAirForceAcademy();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const prerenderedDir = serverPrerenderedDir; // alias for SEO block compatibility
    const ARTIFACT = "us-air-force-academy.html"; // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
    const _seoBlock = buildSeoHeadBlock({
      title: 'USAFA Relocation Guide | Colorado Springs Real Estate | My Rock Realty',
      description: 'Practical relocation guidance for buyers moving to the US Air Force Academy and the Colorado Springs area. PCS planning, VA loan context, and neighborhood orientation.',
      canonical: 'https://myrockhomes.com/military-relocation/us-air-force-academy/',
      ogImage: OG_IMAGE_MILITARY,
      schemas: [
        ...BASE_SCHEMAS,
        buildBreadcrumbSchema([
          { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
          { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
          { "@type": "ListItem", position: 3, name: 'USAFA Relocation Guide', item: 'https://myrockhomes.com/military-relocation/us-air-force-academy/' },
        ]),
      ,
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "What communities do buyers relocating to US Air Force Academy typically consider?", "acceptedAnswer": {"@type": "Answer", "text": "US Air Force Academy is located north of Colorado Springs near Monument and the Air Force Academy. Buyers commonly look at Monument, Black Forest, north Colorado Springs, and communities along the I-25 corridor. The right fit depends on commute preferences, school priorities, and budget."}}, {"@type": "Question", "name": "Is US Air Force Academy close to Colorado Springs?", "acceptedAnswer": {"@type": "Answer", "text": "US Air Force Academy is located on the northern edge of Colorado Springs, near Monument. Buyers assigned to the Academy often look at communities in north Colorado Springs and Monument for shorter commutes, as well as central Colorado Springs for more amenities."}}, {"@type": "Question", "name": "Can Rob help me buy near US Air Force Academy if I", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Rob works with buyers planning a PCS move from out of state. He can provide market orientation, neighborhood guidance, and support for buyers navigating the process remotely before they arrive."}}, {"@type": "Question", "name": "How competitive is the market in communities near US Air Force Academy?", "acceptedAnswer": {"@type": "Answer", "text": "The Monument and north Colorado Springs areas have been active markets with consistent demand. Understanding current inventory, pricing trends, and neighborhood dynamics before you start searching helps you move efficiently when the right home appears."}}, {"@type": "Question", "name": "Does Rob work with VA financing?", "acceptedAnswer": {"@type": "Answer", "text": "Rob provides educational guidance on VA homebuying and works with buyers using VA financing. For specific VA loan questions, buyers should work directly with a VA-approved lender."}}]}],
      slug: 'us-air-force-academy',
    });
    const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/military-relocation/us-air-force-academy/');
    writeFileSync(resolve(prerenderedDir, ARTIFACT), _injectedHtml);
    // Also write to dist/prerendered
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "us-air-force-academy.html"), _injectedHtml, "utf-8");
    const written_us_air_force_academy = readFileSync(resolve(serverPrerenderedDir, "us-air-force-academy.html"), "utf-8");
    if (written_us_air_force_academy.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for us-air-force-academy");
    console.log("[prerender-all] Done: us-air-force-academy");
  }

  // --- military-spouses-buying-colorado ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-military-spouses-buying-colorado.js"));
    const html = ssrMod.renderMilitarySpousesBuyingColorado();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const prerenderedDir = serverPrerenderedDir; // alias for SEO block compatibility
    const ARTIFACT = "military-spouses-buying-colorado.html"; // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
    const _seoBlock = buildSeoHeadBlock({
      title: 'Military Spouses Buying a Home in Colorado | My Rock Realty',
      description: 'Practical homebuying guidance for military spouses navigating PCS moves, deployment timelines, and Colorado real estate decisions.',
      canonical: 'https://myrockhomes.com/military-relocation/military-spouses-buying-colorado/',
      ogImage: OG_IMAGE_MILITARY,
      schemas: [
        ...BASE_SCHEMAS,
        buildBreadcrumbSchema([
          { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
          { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
          { "@type": "ListItem", position: 3, name: 'Military Spouses Buying a Home in Colorado', item: 'https://myrockhomes.com/military-relocation/military-spouses-buying-colorado/' },
        ]),
      ,
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "Can a military spouse buy a home without the service member present?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Military spouses often manage the homebuying process independently, especially when a service member is deployed or on orders. Rob works with buyers navigating this situation and can provide remote support, video walkthroughs, and guidance for buyers who need to move efficiently on their own timeline."}}, {"@type": "Question", "name": "How does deployment timing affect the homebuying process?", "acceptedAnswer": {"@type": "Answer", "text": "Deployment timing adds a layer of complexity to homebuying decisions. Some families choose to buy before a deployment to establish stability; others prefer to wait until the service member returns. Rob can help you think through the relevant timing factors for your specific situation without pressure."}}, {"@type": "Question", "name": "What should military spouses know about the Colorado market before starting a search?", "acceptedAnswer": {"@type": "Answer", "text": "Colorado"}}, {"@type": "Question", "name": "Does Rob work with VA financing for military spouse buyers?", "acceptedAnswer": {"@type": "Answer", "text": "Rob provides educational guidance on VA homebuying and works with buyers using VA financing. For specific VA loan questions, buyers should work directly with a VA-approved lender. Eligible surviving spouses may also qualify for VA loan benefits."}}, {"@type": "Question", "name": "What if we", "acceptedAnswer": {"@type": "Answer", "text": "Tour length uncertainty is one of the most common concerns for military families considering a purchase. Rob can help you think through the rent-vs-buy decision based on your expected timeline, Colorado market conditions, and personal financial goals \u2014 without pushing you toward a decision that doesn"}}]}],
      slug: 'military-spouses-buying-colorado',
    });
    const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/military-relocation/military-spouses-buying-colorado/');
    writeFileSync(resolve(prerenderedDir, ARTIFACT), _injectedHtml);
    // Also write to dist/prerendered
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "military-spouses-buying-colorado.html"), _injectedHtml, "utf-8");
    const written_military_spouses_buying_colorado = readFileSync(resolve(serverPrerenderedDir, "military-spouses-buying-colorado.html"), "utf-8");
    if (written_military_spouses_buying_colorado.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for military-spouses-buying-colorado");
    console.log("[prerender-all] Done: military-spouses-buying-colorado");
  }

  // --- veterans-buying-colorado ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-veterans-buying-colorado.js"));
    const html = ssrMod.renderVeteransBuyingColorado();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const ARTIFACT = "veterans-buying-colorado.html"; // alias for SEO block compatibility
    const appHtml = html; // alias for SEO block compatibility
    const htmlRaw = prerenderedShell; // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
    const _seoBlock = buildSeoHeadBlock({
      title: 'Veterans Buying a Home in Colorado | My Rock Realty',
      description: 'Educational homebuying guidance for veterans considering a Colorado purchase. VA loan context, market orientation, and buyer-focused support across Colorado Springs and the Denver metro.',
      canonical: 'https://myrockhomes.com/military-relocation/veterans-buying-colorado/',
      slug: 'military-relocation/veterans-buying-colorado',
      ogImage: OG_IMAGE_MILITARY,
      schemas: [
        ...BASE_SCHEMAS,
        buildBreadcrumbSchema([
          { name: 'Home', url: 'https://myrockhomes.com/' },
          { name: 'Military Relocation', url: 'https://myrockhomes.com/military-relocation/' },
          { name: 'Veterans Buying Colorado', url: 'https://myrockhomes.com/military-relocation/veterans-buying-colorado/' },
        ]),
      ,
        {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "Can veterans use VA loan benefits to buy in Colorado?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Eligible veterans can use VA loan benefits to purchase a primary residence in Colorado. VA financing offers meaningful advantages including no down payment requirement and no private mortgage insurance. For specific eligibility and loan questions, veterans should work directly with a VA-approved lender."}}, {"@type": "Question", "name": "What Colorado markets do veterans most commonly consider?", "acceptedAnswer": {"@type": "Answer", "text": "Colorado"}}, {"@type": "Question", "name": "Is the Colorado market competitive for buyers using VA financing?", "acceptedAnswer": {"@type": "Answer", "text": "Colorado"}}, {"@type": "Question", "name": "What should veterans know about the Colorado homebuying process?", "acceptedAnswer": {"@type": "Answer", "text": "The Colorado homebuying process follows standard real estate practices, with some nuances around VA appraisals and property condition requirements. Getting pre-approved, understanding current market conditions, and working with an agent familiar with VA transactions helps the process run smoothly."}}, {"@type": "Question", "name": "Does Rob work specifically with veteran buyers?", "acceptedAnswer": {"@type": "Answer", "text": "Rob works with all buyer types, including veterans using VA financing. He provides educational guidance on the VA homebuying process and can connect buyers with VA-approved lenders. His focus is on helping buyers make informed, confident decisions \u2014 not on pushing a transaction."}}]}],
    });
    const _injectedHtml = injectSeoHead(htmlRaw, _seoBlock, 'https://myrockhomes.com/military-relocation/veterans-buying-colorado/');
    console.log(`[prerender-veterans-buying-colorado] Rendered HTML length: ${appHtml.length} chars`);
    const prerenderedDir = resolve(ROOT, "server/prerendered");
    mkdirSync(prerenderedDir, { recursive: true });
    writeFileSync(resolve(prerenderedDir, ARTIFACT), _injectedHtml);
    // Also write to dist/prerendered
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "veterans-buying-colorado.html"), _injectedHtml, "utf-8");
    const written_veterans_buying_colorado = readFileSync(resolve(serverPrerenderedDir, "veterans-buying-colorado.html"), "utf-8");
    if (written_veterans_buying_colorado.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for veterans-buying-colorado");
    console.log("[prerender-all] Done: veterans-buying-colorado");
  }

  // --- pcs-timeline-checklist ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-pcs-timeline-checklist.js"));
    const html = ssrMod.renderPcsTimelineChecklist();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell; // alias for SEO block compatibility
    const serverOut = resolve(serverPrerenderedDir, "pcs-timeline-checklist.html"); // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'PCS Timeline Checklist for Colorado | My Rock Realty',
        description: 'A practical PCS homebuying checklist for military buyers relocating to Colorado. Phase-by-phase planning from orders to closing.',
        canonical: 'https://myrockhomes.com/military-relocation/pcs-timeline-checklist/',
        ogImage: OG_IMAGE_MILITARY,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'PCS Timeline Checklist for Colorado', item: 'https://myrockhomes.com/military-relocation/pcs-timeline-checklist/' },
          ]),
        ,
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "How far in advance should I start planning a PCS home purchase?", "acceptedAnswer": {"@type": "Answer", "text": "Starting 3\u20136 months before your report date gives you the most flexibility. This allows time to get pre-approved, understand the local market, identify neighborhoods, and make a confident offer without being rushed. In competitive markets like Colorado Springs and Denver, earlier preparation consistently leads to better outcomes."}}, {"@type": "Question", "name": "What should I do first when I receive PCS orders to Colorado?", "acceptedAnswer": {"@type": "Answer", "text": "The most useful first steps are getting pre-approved for financing, starting your market research for the area near your installation, and connecting with a local agent who understands military timelines. These three steps give you a clear picture of what"}}, {"@type": "Question", "name": "Can I start the homebuying process before my orders are finalized?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Many military buyers begin their market research and pre-approval process before orders are officially finalized. This puts you in a much stronger position to move quickly once orders come through. Rob can help you get oriented to the Colorado market even before you have a firm report date."}}, {"@type": "Question", "name": "What happens if my timeline compresses and I have less time than expected?", "acceptedAnswer": {"@type": "Answer", "text": "Compressed timelines are common in military homebuying. Having your financing in order, knowing your target neighborhoods, and working with an agent who understands military urgency significantly reduces the stress of a compressed search. Rob is experienced working with buyers on tight timelines."}}, {"@type": "Question", "name": "Should I rent first or try to buy on arrival?", "acceptedAnswer": {"@type": "Answer", "text": "The rent-vs-buy decision depends on your tour length, financial situation, current market conditions, and how much time you have before your report date. Some buyers prefer to rent temporarily while they get oriented; others are ready to buy immediately. Rob can help you think through the relevant factors for your specific situation."}}]}],
        slug: 'pcs-timeline-checklist',
      });
      const _injectedHtml = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/military-relocation/pcs-timeline-checklist/');

      writeFileSync(serverOut, _injectedHtml, "utf-8");
      console.log(`[prerender-pcs-timeline-checklist] Written to ${serverOut} (${finalHtml.length} bytes)`);
      const distDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distDir, { recursive: true });
      const distOut = resolve(distDir, "pcs-timeline-checklist.html");
      writeFileSync(distOut, _injectedHtml, "utf-8");
    const written_pcs_timeline_checklist = readFileSync(resolve(serverPrerenderedDir, "pcs-timeline-checklist.html"), "utf-8");
    if (written_pcs_timeline_checklist.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for pcs-timeline-checklist");
    console.log("[prerender-all] Done: pcs-timeline-checklist");
  }

  // --- temporary-housing-colorado-springs ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-temporary-housing-colorado-springs.js"));
    const html = ssrMod.renderTemporaryHousingColoradoSprings();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell; // alias for SEO block compatibility
    const serverOut = resolve(serverPrerenderedDir, "temporary-housing-colorado-springs.html"); // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Temporary Housing During PCS — Colorado Springs | My Rock Realty',
        description: 'Practical guidance on temporary housing timing, rent-vs-buy decisions, and relocation planning for military buyers arriving in Colorado Springs.',
        canonical: 'https://myrockhomes.com/military-relocation/temporary-housing-colorado-springs/',
        ogImage: OG_IMAGE_MILITARY,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Temporary Housing During PCS — Colorado Springs', item: 'https://myrockhomes.com/military-relocation/temporary-housing-colorado-springs/' },
          ]),
        ,
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "What temporary housing options are available near Colorado Springs military installations?", "acceptedAnswer": {"@type": "Answer", "text": "Colorado Springs has a range of short-term housing options including extended-stay hotels, furnished apartment rentals, and short-term lease arrangements. On-post lodging through the installation is also an option for eligible service members. Availability and pricing vary by season and demand, so planning ahead is advisable."}}, {"@type": "Question", "name": "How long should I plan for temporary housing before buying?", "acceptedAnswer": {"@type": "Answer", "text": "The right temporary housing duration depends on your homebuying timeline, current market conditions, and how quickly you can get under contract. Some buyers close within 30\u201360 days of arriving; others need 90 days or more. Having a realistic timeline conversation with your agent before you arrive helps set expectations."}}, {"@type": "Question", "name": "Should I rent temporarily or try to buy before arriving in Colorado Springs?", "acceptedAnswer": {"@type": "Answer", "text": "Both approaches have merit depending on your situation. Buying before arrival requires strong remote decision-making support and confidence in your target neighborhood. Renting temporarily gives you time to get oriented before committing. Rob can help you think through which approach makes more sense given your timeline and priorities."}}, {"@type": "Question", "name": "Can temporary housing costs affect my homebuying budget?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Extended temporary housing costs \u2014 especially in furnished rentals \u2014 can add up quickly and affect your overall relocation budget. Understanding the likely duration of your temporary stay and factoring it into your financial planning is an important part of PCS preparation."}}, {"@type": "Question", "name": "Does Rob help with finding temporary housing?", "acceptedAnswer": {"@type": "Answer", "text": "Rob"}}]}],
        slug: 'temporary-housing-colorado-springs',
      });
      const _injectedHtml = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/military-relocation/temporary-housing-colorado-springs/');

      writeFileSync(serverOut, _injectedHtml, "utf-8");
      console.log(`[prerender-temporary-housing-colorado-springs] Written to ${serverOut} (${finalHtml.length} bytes)`);
      const distDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distDir, { recursive: true });
      const distOut = resolve(distDir, "temporary-housing-colorado-springs.html");
      writeFileSync(distOut, _injectedHtml, "utf-8");
    const written_temporary_housing_colorado_springs = readFileSync(resolve(serverPrerenderedDir, "temporary-housing-colorado-springs.html"), "utf-8");
    if (written_temporary_housing_colorado_springs.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for temporary-housing-colorado-springs");
    console.log("[prerender-all] Done: temporary-housing-colorado-springs");
  }

  // --- remote-home-tours ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-remote-home-tours.js"));
    const html = ssrMod.renderRemoteHomeTours();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell; // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Remote Home Tours for Military & PCS Buyers | My Rock Realty',
        description: "Remote home touring support for military and PCS buyers relocating to Colorado Springs and the Denver metro. Recorded video tours, live virtual tours, and in-person tour blocks for buyers who aren't yet local.",
        canonical: 'https://myrockhomes.com/military-relocation/remote-home-tours/',
        slug: 'military-relocation/remote-home-tours',
        ogImage: OG_IMAGE_MILITARY,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { name: 'Home', url: 'https://myrockhomes.com/' },
            { name: 'Military Relocation', url: 'https://myrockhomes.com/military-relocation/' },
            { name: 'Remote Home Tours', url: 'https://myrockhomes.com/military-relocation/remote-home-tours/' },
          ]),
        ,
        {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "Who is remote home touring designed for?", "acceptedAnswer": {"@type": "Answer", "text": "Remote home touring is designed primarily for military and PCS buyers who are not yet local to Colorado Springs or the Denver metro. If you"}}, {"@type": "Question", "name": "How does a live virtual tour work?", "acceptedAnswer": {"@type": "Answer", "text": "A live virtual tour is a real-time video walkthrough of a property conducted by Rob while you participate remotely via video call. You can ask questions, request specific views, and get Rob"}}, {"@type": "Question", "name": "What is a recorded video tour?", "acceptedAnswer": {"@type": "Answer", "text": "A recorded video tour is a detailed walkthrough of a property captured on video and delivered to you for review at your convenience. Rob narrates the tour with observations relevant to your priorities \u2014 condition, layout, neighborhood context, and anything that would be hard to assess from listing photos alone."}}, {"@type": "Question", "name": "What are in-person tour blocks?", "acceptedAnswer": {"@type": "Answer", "text": "An in-person tour block is a scheduled session where Rob tours multiple properties on your behalf in a single outing, documenting each with video and notes. This format is efficient for buyers who want to evaluate several options in a compressed timeframe without being present."}}, {"@type": "Question", "name": "Can I make an offer on a home I", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Military buyers regularly make offers on homes they haven"}}, {"@type": "Question", "name": "How do I get started with remote home touring?", "acceptedAnswer": {"@type": "Answer", "text": "The best starting point is a conversation with Rob about your timeline, target neighborhoods, and what you need to feel confident making a decision remotely. From there, he can explain which format makes the most sense for your situation and what to expect from the process."}}]}],
      });
      const finalHtmlSeo = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/military-relocation/remote-home-tours/');
      const serverDir = resolve(ROOT, "server/prerendered");
      mkdirSync(serverDir, { recursive: true });
      const serverOut = resolve(serverDir, "remote-home-tours.html");
      writeFileSync(serverOut, finalHtmlSeo, "utf-8");
      console.log(`[prerender-remote-home-tours] Written to ${serverOut} (${finalHtml.length} bytes)`);
      const distDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distDir, { recursive: true });
      const distOut = resolve(distDir, "remote-home-tours.html");
      writeFileSync(distOut, finalHtmlSeo, "utf-8");
    const written_remote_home_tours = readFileSync(resolve(serverPrerenderedDir, "remote-home-tours.html"), "utf-8");
    if (written_remote_home_tours.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for remote-home-tours");
    console.log("[prerender-all] Done: remote-home-tours");
  }
  // --- buying-remotely ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-buying-remotely.js"));
    const html = ssrMod.renderBuyingRemotely();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell;
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Buying a Home Remotely | Colorado Remote Home Buying Support | My Rock Realty',
        description: "Remote home buying support for military and PCS buyers relocating to Colorado Springs and the Denver metro. Recorded video tours, live virtual tours, and in-person tour blocks for buyers who aren't yet local.",
        canonical: 'https://myrockhomes.com/military-relocation/buying-remotely/',
        slug: 'military-relocation/buying-remotely',
        ogImage: OG_IMAGE_MILITARY,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { name: 'Home', url: 'https://myrockhomes.com/' },
            { name: 'Military Relocation', url: 'https://myrockhomes.com/military-relocation/' },
            { name: 'Buying Remotely', url: 'https://myrockhomes.com/military-relocation/buying-remotely/' },
          ]),
        ],
      });
      const finalHtmlSeo = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/military-relocation/buying-remotely/');
      const serverDir = resolve(ROOT, "server/prerendered");
      mkdirSync(serverDir, { recursive: true });
      const serverOut = resolve(serverDir, "buying-remotely.html");
      writeFileSync(serverOut, finalHtmlSeo, "utf-8");
      console.log(`[prerender-buying-remotely] Written to ${serverOut} (${finalHtml.length} bytes)`);
      const distDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distDir, { recursive: true });
      const distOut = resolve(distDir, "buying-remotely.html");
      writeFileSync(distOut, finalHtmlSeo, "utf-8");
    const written_buying_remotely = readFileSync(resolve(serverPrerenderedDir, "buying-remotely.html"), "utf-8");
    if (written_buying_remotely.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for buying-remotely");
    console.log("[prerender-all] Done: buying-remotely");
  }

  // --- pcs-relocation-tour-support ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-pcs-relocation-tour-support.js"));
    const html = ssrMod.renderPcsRelocationTourSupport();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell; // alias for SEO block compatibility
    const serverOut = resolve(serverPrerenderedDir, "pcs-relocation-tour-support.html"); // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'PCS Relocation Tour Support | Military Housing Guidance | My Rock Realty',
        description: 'PCS families relocating to Colorado Springs or Denver can evaluate housing before they arrive. Structured remote and in-person tour support for military buyers.',
        canonical: 'https://myrockhomes.com/military-relocation/pcs-relocation-tour-support/',
        ogImage: OG_IMAGE_MILITARY,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'PCS Relocation Tour Support', item: 'https://myrockhomes.com/military-relocation/pcs-relocation-tour-support/' },
          ]),
        ,
          { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            { "@type": "Question", "name": "What exactly happens during a tour session?", "acceptedAnswer": { "@type": "Answer", "text": "Each tour is a structured showing session — in-person property access and guided walkthrough where available, or a 15–30 minute virtual or recorded tour support session where in-person access is not available. Rob provides neighborhood context, market guidance, and practical relocation considerations to help you evaluate each property." } },
            { "@type": "Question", "name": "Can I use tours for both rental properties and homes for purchase?", "acceptedAnswer": { "@type": "Answer", "text": "Yes. Tour support is available for PCS families evaluating rental options, homes for purchase, or both. The goal is to help you make a well-informed housing decision before you arrive — regardless of whether you plan to rent or buy." } },
            { "@type": "Question", "name": "What areas does this service cover?", "acceptedAnswer": { "@type": "Answer", "text": "Tour support is available within a 25-mile radius of downtown Denver and a 25-mile radius of downtown Colorado Springs — covering Fort Carson, Peterson Space Force Base, Schriever Space Force Base, the U.S. Air Force Academy, and Buckley Space Force Base. Properties outside the standard service area may be available by custom quote." } },
            { "@type": "Question", "name": "Does this service include representation or lease negotiation?", "acceptedAnswer": { "@type": "Answer", "text": "No. This is a tour support and guidance service only. It does not create a tenant representation relationship, buyer representation relationship, agency relationship, or any brokerage relationship. Lease negotiation, application assistance, and approval guarantees are not included. You remain unrepresented unless you sign a separate written agreement with My Rock Realty." } },
            { "@type": "Question", "name": "How do I schedule tours after purchasing a package?", "acceptedAnswer": { "@type": "Answer", "text": "After purchasing, you'll coordinate directly with Rob to schedule your showing sessions. Rob makes reasonable efforts to accommodate requests within 5–7 business days. Scheduling is flexible within your package validity period." } },
            { "@type": "Question", "name": "What is the cancellation policy?", "acceptedAnswer": { "@type": "Answer", "text": "Same-day cancellations (less than 24 hours' notice) forfeit that day's showings and 3 showing credits. Arrival more than 15 minutes late without notice may result in forfeiture of that day's showings at My Rock Realty's discretion. Access delays or last-minute cancellations outside My Rock Realty's control restore the showing credit and may be rescheduled." } },
            { "@type": "Question", "name": "What if I find a home before using all my showing days?", "acceptedAnswer": { "@type": "Answer", "text": "If you find the right home before using all your showing days, that's a good outcome — the service did its job. Unused showing days and credits expire at the end of your package validity period and do not carry over." } },
            { "@type": "Question", "name": "Can I transfer my package to another family?", "acceptedAnswer": { "@type": "Answer", "text": "No. Tour packages are non-transferable and not shareable. Attempted transfer or sharing will result in immediate forfeiture of remaining days and showing credits." } },
            { "@type": "Question", "name": "What is the future home purchase credit?", "acceptedAnswer": { "@type": "Answer", "text": "If you later enter into a separate written buyer representation agreement with My Rock Realty and successfully close on a home purchase through us within 60 months of your tour service purchase, your paid tour fee may be credited in full at closing, where permitted and as outlined in the separate written agreement, subject to brokerage policy, applicable law, lender approval, and successful closing." } }
          ] }],
        slug: 'pcs-relocation-tour-support',
      });
      const _injectedHtml = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/military-relocation/pcs-relocation-tour-support/');

      writeFileSync(serverOut, _injectedHtml, "utf-8");
      console.log(`[prerender-pcs-relocation-tour-support] Written to ${serverOut} (${finalHtml.length} bytes)`);
      const distDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distDir, { recursive: true });
      const distOut = resolve(distDir, "pcs-relocation-tour-support.html");
      writeFileSync(distOut, _injectedHtml, "utf-8");
    const written_pcs_relocation_tour_support = readFileSync(resolve(serverPrerenderedDir, "pcs-relocation-tour-support.html"), "utf-8");
    if (written_pcs_relocation_tour_support.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for pcs-relocation-tour-support");
    console.log("[prerender-all] Done: pcs-relocation-tour-support");
  }

  // --- best-communities-near-fort-carson ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-best-communities-near-fort-carson.js"));
    const html = ssrMod.renderBestCommunitiesNearFortCarson();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell; // alias for SEO block compatibility
    const serverOut = resolve(serverPrerenderedDir, "best-communities-near-fort-carson.html"); // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Best Communities Near Fort Carson | Military Relocation | My Rock Realty',
        description: 'Community orientation for military and PCS buyers relocating near Fort Carson in Colorado Springs. Practical neighborhood comparisons and housing context.',
        canonical: 'https://myrockhomes.com/military-relocation/best-communities-near-fort-carson/',
        ogImage: OG_IMAGE_MILITARY,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Best Communities Near Fort Carson', item: 'https://myrockhomes.com/military-relocation/best-communities-near-fort-carson/' },
          ]),
        ,
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "What areas are closest to Fort Carson", "acceptedAnswer": {"@type": "Answer", "text": "The south side of Colorado Springs \u2014 including areas like Security-Widefield, Fountain, and parts of Pueblo West \u2014 offers some of the shortest drive times to Fort Carson"}}, {"@type": "Question", "name": "Is Fountain a reasonable option for Fort Carson buyers?", "acceptedAnswer": {"@type": "Answer", "text": "Fountain is one of the most commonly considered areas for Fort Carson buyers because of its proximity to the installation and its generally lower price points compared to central Colorado Springs. Tradeoffs include fewer walkable amenities and a more suburban character. It works well for buyers who prioritize access and budget over proximity to downtown Colorado Springs."}}, {"@type": "Question", "name": "What about buying in Colorado Springs proper near Fort Carson?", "acceptedAnswer": {"@type": "Answer", "text": "Parts of Colorado Springs \u2014 particularly the southwest and south-central areas \u2014 offer reasonable access to Fort Carson while providing more urban amenities, established neighborhoods, and a wider range of price points. Commute times from these areas vary depending on traffic and specific location."}}, {"@type": "Question", "name": "How does Pueblo West compare as an option?", "acceptedAnswer": {"@type": "Answer", "text": "Pueblo West offers lower price points and more land per dollar than Colorado Springs, but it involves a longer commute to Fort Carson. It tends to appeal to buyers who are prioritizing space, acreage, or budget over gate proximity. It"}}, {"@type": "Question", "name": "Should I buy near Fort Carson or rent first?", "acceptedAnswer": {"@type": "Answer", "text": "That depends on your timeline, how well you know the area, and your personal situation. Many buyers who are unfamiliar with Colorado Springs benefit from renting briefly to understand which neighborhoods feel right before committing to a purchase. Rob can help you think through the tradeoffs based on your specific orders and timeline."}}]}],
        slug: 'best-communities-near-fort-carson',
      });
      const _injectedHtml = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/military-relocation/best-communities-near-fort-carson/');

      writeFileSync(serverOut, _injectedHtml, "utf-8");
      console.log(`[prerender-best-communities-near-fort-carson] Written to ${serverOut} (${finalHtml.length} bytes)`);
      const distDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distDir, { recursive: true });
      const distOut = resolve(distDir, "best-communities-near-fort-carson.html");
      writeFileSync(distOut, _injectedHtml, "utf-8");
    const written_best_communities_near_fort_carson = readFileSync(resolve(serverPrerenderedDir, "best-communities-near-fort-carson.html"), "utf-8");
    if (written_best_communities_near_fort_carson.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for best-communities-near-fort-carson");
    console.log("[prerender-all] Done: best-communities-near-fort-carson");
  }

  // --- best-communities-near-peterson-space-force-base ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-best-communities-near-peterson-space-force-base.js"));
    const html = ssrMod.renderBestCommunitiesNearPetersonSpaceForceBase();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell; // alias for SEO block compatibility
    const serverOut = resolve(serverPrerenderedDir, "best-communities-near-peterson-space-force-base.html"); // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Best Communities Near Peterson Space Force Base | Military Relocation | My Rock Realty',
        description: 'Community orientation for military and PCS buyers relocating near Peterson Space Force Base in Colorado Springs. Practical neighborhood comparisons and housing context.',
        canonical: 'https://myrockhomes.com/military-relocation/best-communities-near-peterson-space-force-base/',
        ogImage: OG_IMAGE_MILITARY,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Best Communities Near Peterson Space Force Base', item: 'https://myrockhomes.com/military-relocation/best-communities-near-peterson-space-force-base/' },
          ]),
        ,
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "What areas are closest to Peterson Space Force Base?", "acceptedAnswer": {"@type": "Answer", "text": "Peterson SFB sits on the east side of Colorado Springs near the Colorado Springs Airport. The areas with the shortest drive times include Falcon, Peyton, and parts of east Colorado Springs. Buyers focused on gate proximity typically start their search in these corridors."}}, {"@type": "Question", "name": "Is Falcon a good option for Peterson buyers?", "acceptedAnswer": {"@type": "Answer", "text": "Falcon is one of the most commonly considered areas for Peterson buyers. It offers newer construction, more land per dollar than central Colorado Springs, and reasonable access to the east side of the installation. The tradeoff is a more rural character with fewer walkable amenities and a longer drive to downtown Colorado Springs."}}, {"@type": "Question", "name": "What about buying in central or north Colorado Springs?", "acceptedAnswer": {"@type": "Answer", "text": "Central and north Colorado Springs offer more urban amenities, established neighborhoods, and a wider range of price points \u2014 but commute times to Peterson from these areas are longer than from the east side. Some buyers accept a longer commute in exchange for proximity to schools, shopping, and the broader Colorado Springs community."}}, {"@type": "Question", "name": "How does Peyton compare as an option?", "acceptedAnswer": {"@type": "Answer", "text": "Peyton is farther east than Falcon and offers more rural acreage-style properties at lower price points. It appeals to buyers who want land and space and are willing to accept a longer commute. It"}}, {"@type": "Question", "name": "Should I buy near Peterson or rent first?", "acceptedAnswer": {"@type": "Answer", "text": "That depends on your timeline, how well you know the Colorado Springs area, and your personal situation. Buyers unfamiliar with the east-side communities often benefit from renting briefly to understand which areas feel right before purchasing. Rob can help you think through the tradeoffs based on your specific orders and timeline."}}]}],
        slug: 'best-communities-near-peterson-space-force-base',
      });
      const _injectedHtml = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/military-relocation/best-communities-near-peterson-space-force-base/');

      writeFileSync(serverOut, _injectedHtml, "utf-8");
      console.log(`[prerender-best-communities-near-peterson-space-force-base] Written to ${serverOut} (${finalHtml.length} bytes)`);
      const distDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distDir, { recursive: true });
      const distOut = resolve(distDir, "best-communities-near-peterson-space-force-base.html");
      writeFileSync(distOut, _injectedHtml, "utf-8");
    const written_best_communities_near_peterson_space_force_base = readFileSync(resolve(serverPrerenderedDir, "best-communities-near-peterson-space-force-base.html"), "utf-8");
    if (written_best_communities_near_peterson_space_force_base.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for best-communities-near-peterson-space-force-base");
    console.log("[prerender-all] Done: best-communities-near-peterson-space-force-base");
  }

  // --- best-communities-near-schriever-space-force-base ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-best-communities-near-schriever-space-force-base.js"));
    const html = ssrMod.renderBestCommunitiesNearSchrieverSpaceForceBase();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell; // alias for SEO block compatibility
    const serverOut = resolve(serverPrerenderedDir, "best-communities-near-schriever-space-force-base.html"); // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Best Communities Near Schriever Space Force Base | Military Relocation | My Rock Realty',
        description: 'Community orientation for military and PCS buyers relocating near Schriever Space Force Base east of Colorado Springs. Practical neighborhood comparisons and housing context.',
        canonical: 'https://myrockhomes.com/military-relocation/best-communities-near-schriever-space-force-base/',
        ogImage: OG_IMAGE_MILITARY,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Best Communities Near Schriever Space Force Base', item: 'https://myrockhomes.com/military-relocation/best-communities-near-schriever-space-force-base/' },
          ]),
        ,
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "Where is Schriever Space Force Base located?", "acceptedAnswer": {"@type": "Answer", "text": "Schriever SFB is located roughly 10 miles east of Colorado Springs, off Highway 94. Its location farther from the city center than Peterson or Fort Carson means buyers typically weigh commute distance more carefully when choosing where to live."}}, {"@type": "Question", "name": "What areas offer the shortest commute to Schriever?", "acceptedAnswer": {"@type": "Answer", "text": "Falcon and Peyton are the closest residential areas to Schriever SFB. Both offer more land per dollar than central Colorado Springs, with newer construction in some parts of Falcon. Buyers focused on gate proximity often start their search in these areas."}}, {"@type": "Question", "name": "Is Falcon a good option for Schriever buyers?", "acceptedAnswer": {"@type": "Answer", "text": "Falcon is one of the most commonly considered areas for Schriever buyers because of its proximity and newer construction options. Tradeoffs include a more rural character and fewer walkable amenities compared to central Colorado Springs. It works well for buyers who prioritize access and space over urban convenience."}}, {"@type": "Question", "name": "What about buying in Colorado Springs proper?", "acceptedAnswer": {"@type": "Answer", "text": "Buying in central or east Colorado Springs means a longer daily commute to Schriever than Falcon or Peyton, but it provides access to more established neighborhoods, schools, and amenities. Some buyers accept the longer drive in exchange for the broader Colorado Springs lifestyle."}}, {"@type": "Question", "name": "Should I buy near Schriever or rent first?", "acceptedAnswer": {"@type": "Answer", "text": "Given Schriever"}}]}],
        slug: 'best-communities-near-schriever-space-force-base',
      });
      const _injectedHtml = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/military-relocation/best-communities-near-schriever-space-force-base/');

      writeFileSync(serverOut, _injectedHtml, "utf-8");
      console.log(`[prerender-best-communities-near-schriever-space-force-base] Written to ${serverOut} (${finalHtml.length} bytes)`);
      const distDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distDir, { recursive: true });
      const distOut = resolve(distDir, "best-communities-near-schriever-space-force-base.html");
      writeFileSync(distOut, _injectedHtml, "utf-8");
    const written_best_communities_near_schriever_space_force_base = readFileSync(resolve(serverPrerenderedDir, "best-communities-near-schriever-space-force-base.html"), "utf-8");
    if (written_best_communities_near_schriever_space_force_base.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for best-communities-near-schriever-space-force-base");
    console.log("[prerender-all] Done: best-communities-near-schriever-space-force-base");
  }

  // --- best-communities-near-buckley-space-force-base ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-best-communities-near-buckley-space-force-base.js"));
    const html = ssrMod.renderBestCommunitiesNearBuckleySpaceForceBase();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell; // alias for SEO block compatibility
    const serverOut = resolve(serverPrerenderedDir, "best-communities-near-buckley-space-force-base.html"); // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Best Communities Near Buckley Space Force Base | Military Relocation | My Rock Realty',
        description: 'Community orientation for military and PCS buyers relocating near Buckley Space Force Base in Aurora, CO. Practical neighborhood comparisons and housing context.',
        canonical: 'https://myrockhomes.com/military-relocation/best-communities-near-buckley-space-force-base/',
        ogImage: OG_IMAGE_MILITARY,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Best Communities Near Buckley Space Force Base', item: 'https://myrockhomes.com/military-relocation/best-communities-near-buckley-space-force-base/' },
          ]),
        ,
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "Where is Buckley Space Force Base located?", "acceptedAnswer": {"@type": "Answer", "text": "Buckley SFB is located in Aurora, Colorado \u2014 on the east side of the Denver metro area. Its location within Aurora means buyers have access to a wide range of established neighborhoods, with commute options that vary significantly depending on where in the metro you choose to live."}}, {"@type": "Question", "name": "What areas are closest to Buckley SFB?", "acceptedAnswer": {"@type": "Answer", "text": "Aurora itself offers the shortest commutes to Buckley, with many established neighborhoods within a reasonable drive of the installation. Parts of Aurora near the base corridor are among the most commonly considered areas for Buckley buyers."}}, {"@type": "Question", "name": "Is Aurora a good place to buy for Buckley buyers?", "acceptedAnswer": {"@type": "Answer", "text": "Aurora is a large and diverse city with a wide range of neighborhoods, price points, and housing types. Some areas of Aurora offer very short commutes to Buckley and are well-established residential communities. Buyers should research specific neighborhoods rather than treating Aurora as a single uniform area."}}, {"@type": "Question", "name": "What about buying in Denver or other metro areas?", "acceptedAnswer": {"@type": "Answer", "text": "Denver and other parts of the metro \u2014 including Centennial, Parker, or Highlands Ranch \u2014 are within commuting range of Buckley but involve longer drives than Aurora. Some buyers choose these areas for school considerations, lifestyle preferences, or specific neighborhood character, accepting a longer commute in exchange."}}, {"@type": "Question", "name": "Should I buy near Buckley or rent first?", "acceptedAnswer": {"@type": "Answer", "text": "The Denver metro is large and varied. Buyers unfamiliar with the area often benefit from renting briefly to understand which neighborhoods feel right before committing to a purchase. Rob can help you think through the tradeoffs based on your specific orders, timeline, and priorities."}}]}],
        slug: 'best-communities-near-buckley-space-force-base',
      });
      const _injectedHtml = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/military-relocation/best-communities-near-buckley-space-force-base/');

      writeFileSync(serverOut, _injectedHtml, "utf-8");
      console.log(`[prerender-best-communities-near-buckley-space-force-base] Written to ${serverOut} (${finalHtml.length} bytes)`);
      const distDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distDir, { recursive: true });
      const distOut = resolve(distDir, "best-communities-near-buckley-space-force-base.html");
      writeFileSync(distOut, _injectedHtml, "utf-8");
    const written_best_communities_near_buckley_space_force_base = readFileSync(resolve(serverPrerenderedDir, "best-communities-near-buckley-space-force-base.html"), "utf-8");
    if (written_best_communities_near_buckley_space_force_base.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for best-communities-near-buckley-space-force-base");
    console.log("[prerender-all] Done: best-communities-near-buckley-space-force-base");
  }

  // --- moving-to-colorado-springs ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-moving-to-colorado-springs.js"));
    const html = ssrMod.renderMovingToColoradoSprings();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell; // alias for SEO block compatibility
    const serverOut = resolve(serverPrerenderedDir, "moving-to-colorado-springs.html"); // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Moving to Colorado Springs: Neighborhoods, Costs, and Tradeoffs',
        description: 'Thinking about moving to Colorado Springs? Learn what to know about costs, different neighborhoods, and the real tradeoffs before you decide.',
        canonical: 'https://myrockhomes.com/moving-to-colorado-springs/',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Moving to Colorado Springs: Neighborhoods, Costs, and Tradeoffs', item: 'https://myrockhomes.com/moving-to-colorado-springs/' },
          ]),
        ,
          { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            { "@type": "Question", "name": "Is Colorado Springs a good place to live?", "acceptedAnswer": { "@type": "Answer", "text": "For a lot of people, yes. Colorado Springs appeals to buyers who want mountain access, more breathing room, and a pace that usually feels easier than Denver. But whether it feels like a good fit really depends on your budget, commute, and which part of town makes the most sense for your day-to-day life." } },
            { "@type": "Question", "name": "Is Colorado Springs cheaper than Denver?", "acceptedAnswer": { "@type": "Answer", "text": "In many cases, yes. But that only tells part of the story. Colorado Springs can feel more manageable than Denver, especially if you're coming from a higher-priced market. But once you start narrowing down neighborhoods, condition, home style, and commute, the budget question gets more real." } },
            { "@type": "Question", "name": "Do you need a car in Colorado Springs?", "acceptedAnswer": { "@type": "Answer", "text": "In most cases, yes. Colorado Springs is a driving-oriented city, and daily routine matters a lot here. Where you live can make a big difference in how easy the city feels once work, errands, school, and normal life all start stacking together." } },
            { "@type": "Question", "name": "Should I rent before buying in Colorado Springs?", "acceptedAnswer": { "@type": "Answer", "text": "Sometimes, yes. If you already know the city, understand the map, and feel clear on where you want to be, buying first can make a lot of sense. But if you're still figuring out commute, neighborhoods, or how you want everyday life to work, renting first can help you avoid buying in the wrong area." } },
            { "@type": "Question", "name": "Do different neighborhoods in Colorado Springs really feel that different?", "acceptedAnswer": { "@type": "Answer", "text": "Yes, they usually do. That's one of the things people tend to underestimate. Some areas feel more established. Some feel newer. Some make day-to-day driving easier. Some offer more space or privacy. The right fit usually depends less on the best neighborhood and more on which part of town works best for your routine." } },
            { "@type": "Question", "name": "Should I also look outside Colorado Springs?", "acceptedAnswer": { "@type": "Answer", "text": "Sometimes, yes. A lot of buyers start in Colorado Springs, then widen the search once they get clearer on what matters most. Communities like Manitou Springs, Monument, Palmer Lake, Falcon, Peyton, Fountain, Black Forest, Woodland Park, and Calhan can all make sense depending on commute, space, setting, and the kind of day-to-day feel you want." } },
            { "@type": "Question", "name": "Is Colorado Springs too spread out?", "acceptedAnswer": { "@type": "Answer", "text": "That depends on what you're used to and how often you need to cross town. Some buyers find Colorado Springs easier to handle than Denver. Others are surprised by how much daily life depends on where they land. A home can look great online, but if it adds too much driving to your week, the city can feel bigger than expected pretty quickly." } },
            { "@type": "Question", "name": "Is Colorado Springs a good market for military moves?", "acceptedAnswer": { "@type": "Answer", "text": "Often, yes. Colorado Springs has enough military influence that it shapes a lot of local search decisions, especially when commute, timeline, and access matter. For buyers connected to Fort Carson, Peterson, Schriever, or the Air Force Academy, practicality often ends up driving the search more than the original picture they had in mind." } }
          ] }],
        slug: 'moving-to-colorado-springs',
      });
      const _injectedHtml = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/moving-to-colorado-springs/');

      writeFileSync(serverOut, _injectedHtml, "utf-8");
      console.log(`[prerender-moving-to-colorado-springs] Written to ${serverOut} (${finalHtml.length} bytes)`);
      const distDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distDir, { recursive: true });
      const distOut = resolve(distDir, "moving-to-colorado-springs.html");
      writeFileSync(distOut, _injectedHtml, "utf-8");
    const written_moving_to_colorado_springs = readFileSync(resolve(serverPrerenderedDir, "moving-to-colorado-springs.html"), "utf-8");
    if (written_moving_to_colorado_springs.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for moving-to-colorado-springs");
    console.log("[prerender-all] Done: moving-to-colorado-springs");
  }

  // --- widefield-co-homes-for-sale ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-widefield-co-homes-for-sale.js"));
    const html = ssrMod.renderWidefieldCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    const finalHtml = prerenderedShell; // alias for SEO block compatibility
    const serverOut = resolve(serverPrerenderedDir, "widefield-co-homes-for-sale.html"); // alias for SEO block compatibility
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Widefield CO Homes for Sale | Widefield Colorado Real Estate',
        description: 'Explore Widefield CO homes for sale, neighborhood character, housing styles, suburban appeal, and helpful context for buyers considering the Widefield area near Colorado Springs.',
        canonical: 'https://myrockhomes.com/widefield-co-homes-for-sale',
        ogImage: OG_IMAGE_DEFAULT,
      schemas: [
        ...BASE_SCHEMAS,
        buildBreadcrumbSchema([
          { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
          { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
          { "@type": "ListItem", position: 3, name: "Widefield CO Homes for Sale", item: 'https://myrockhomes.com/widefield-co-homes-for-sale' },
        ]),
      ,
          { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            { "@type": "Question", "name": "What is Widefield known for in the Colorado Springs area?", "acceptedAnswer": { "@type": "Answer", "text": "Widefield is known for its suburban character, residential neighborhoods, and position south of Colorado Springs. It offers a suburban setting with access to Colorado Springs amenities and a range of housing options." } },
            { "@type": "Question", "name": "What types of homes can buyers find in Widefield?", "acceptedAnswer": { "@type": "Answer", "text": "Buyers may find a mix of single-family homes, residential developments, and other housing options across various price points depending on the neighborhood and area." } },
            { "@type": "Question", "name": "Why do buyers consider Widefield when searching near Colorado Springs?", "acceptedAnswer": { "@type": "Answer", "text": "Buyers often consider Widefield for its suburban character, residential neighborhoods, and its position within the broader Colorado Springs housing market at various price points." } },
            { "@type": "Question", "name": "Is Widefield a good fit for buyers who want a suburban setting near Colorado Springs?", "acceptedAnswer": { "@type": "Answer", "text": "Widefield can be a strong fit for buyers who want a suburban environment with residential neighborhoods and proximity to Colorado Springs. Buyers should research specific neighborhoods and properties to determine the best match for their needs." } },
            { "@type": "Question", "name": "What should buyers pay attention to when considering homes in Widefield?", "acceptedAnswer": { "@type": "Answer", "text": "Buyers should pay attention to neighborhood differences, home condition, proximity to Colorado Springs amenities, and how individual properties compare within the area. Buyers should independently research schools, crime data, and other community factors important to them." } }
          ] }],
      slug: 'widefield-co-homes-for-sale',
      });
      const _injectedHtml = injectSeoHead(finalHtml, _seoBlock, 'https://myrockhomes.com/widefield-co-homes-for-sale');
      writeFileSync(serverOut, _injectedHtml, "utf-8");
      console.log(`[prerender-widefield-co-homes-for-sale] Written to ${serverOut} (${finalHtml.length} bytes)`);
      const distDir = resolve(ROOT, "dist/prerendered");
      mkdirSync(distDir, { recursive: true });
      const distOut = resolve(distDir, "widefield-co-homes-for-sale.html");
      writeFileSync(distOut, _injectedHtml, "utf-8");
    const written_widefield_co_homes_for_sale = readFileSync(resolve(serverPrerenderedDir, "widefield-co-homes-for-sale.html"), "utf-8");
    if (written_widefield_co_homes_for_sale.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for widefield-co-homes-for-sale");
    console.log("[prerender-all] Done: widefield-co-homes-for-sale");
  }

  // --- banning-lewis-ranch ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-banning-lewis-ranch.js"));
    const html = ssrMod.renderBanningLewisRanchColoradoSpringsRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: "Living in Banning Lewis Ranch, Colorado Springs: Real Estate, Tradeoffs, and What It's Like",
        description: "Thinking about living in Banning Lewis Ranch, Colorado Springs? Learn what Banning Lewis Ranch is actually like, who it fits, the real tradeoffs, and how it compares with Briargate, Cordera, and Falcon.",
        canonical: 'https://myrockhomes.com/banning-lewis-ranch-colorado-springs-real-estate/',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "Why do buyers keep Banning Lewis Ranch in the search once they tour it?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Because it usually feels more substantial in person. Buyers notice pretty quickly that it is a big planned community with real amenities, not just newer houses in a random east-side pocket."
                }
              },
              {
                "@type": "Question",
                "name": "What makes Banning Lewis Ranch different from Cordera?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Cordera usually feels more north-side and tighter. Banning Lewis Ranch usually feels larger, farther east, and more built around scale."
                }
              },
              {
                "@type": "Question",
                "name": "What kind of buyer usually ends up choosing Banning Lewis Ranch?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Usually it is a buyer who wants newer homes, a large planned-community setup, and enough amenities to make the east-side trade feel worth it."
                }
              },
              {
                "@type": "Question",
                "name": "Who usually moves on from Banning Lewis Ranch?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Usually it is someone who wants a more established feel, wants to stay more squarely in the north-side conversation, or already knows the east-side location feels like too much of a compromise."
                }
              },
              {
                "@type": "Question",
                "name": "Does Banning Lewis Ranch feel far out?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "For some buyers, yes. That is one of the main tradeoffs. The question is whether the neighborhood itself gives you enough back to make that feel worth it."
                }
              },
              {
                "@type": "Question",
                "name": "How does Banning Lewis Ranch compare with Briargate?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Briargate is usually the broader all-around north-side choice. Banning Lewis Ranch is usually the larger east-side planned-community choice."
                }
              },
              {
                "@type": "Question",
                "name": "How does Banning Lewis Ranch compare with Falcon?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Falcon usually comes up as part of the broader east-side conversation. Banning Lewis Ranch usually gets stronger when the buyer wants the planned-community amenities and neighborhood structure to do more of the work."
                }
              },
              {
                "@type": "Question",
                "name": "What are the main advantages of Banning Lewis Ranch?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Usually newer homes, more neighborhood amenities, and a larger planned-community environment that gives buyers a lot to work with."
                }
              },
              {
                "@type": "Question",
                "name": "What are the main downsides of Banning Lewis Ranch?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Usually the east-side location and the fact that the neighborhood works best when the planned-community setup is a real plus for you."
                }
              },
              {
                "@type": "Question",
                "name": "Why does Banning Lewis Ranch keep coming up in newer-home searches?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Because it solves that newer planned-community problem well. For the right buyer, it gives a lot of neighborhood in exchange for being farther east."
                }
              }
            ]
          },
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: "Living in Banning Lewis Ranch, Colorado Springs: Real Estate, Tradeoffs, and What It's Like", item: 'https://myrockhomes.com/banning-lewis-ranch-colorado-springs-real-estate/' },
          ]),
        ],
        slug: 'banning-lewis-ranch-colorado-springs-real-estate',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/banning-lewis-ranch-colorado-springs-real-estate/');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(resolve(distOutputDir, "banning-lewis-ranch-colorado-springs-real-estate.html"), _injectedHtml, "utf-8");
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      mkdirSync(srcOutputDir, { recursive: true });
      const srcOutputPath = resolve(srcOutputDir, "banning-lewis-ranch-colorado-springs-real-estate.html");
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_banning_lewis_ranch = readFileSync(resolve(serverPrerenderedDir, "banning-lewis-ranch-colorado-springs-real-estate.html"), "utf-8");
    if (written_banning_lewis_ranch.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for banning-lewis-ranch");
    console.log("[prerender-all] Done: banning-lewis-ranch");
  }

  // --- calhan ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-calhan.js"));
    const html = ssrMod.renderCalhanCoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: "Living in Calhan, CO: Real Estate, Tradeoffs, and What It's Like | MyRockHomes.com",
        description: 'Calhan usually stays in the conversation because it gives buyers a version of the move that can feel more open, more rural, and more affordable than most of Colorado Springs proper.',
        canonical: 'https://myrockhomes.com/calhan-co-real-estate/',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: "Living in Calhan, CO: Real Estate, Tradeoffs, and What It's Like", item: 'https://myrockhomes.com/calhan-co-real-estate/' },
          ]),
        ,
          { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            { "@type": "Question", "name": "Is Calhan more like Peyton or more like a truly rural move?", "acceptedAnswer": { "@type": "Answer", "text": "Usually it leans more rural. Peyton can still feel more connected to the broader suburban edge of Colorado Springs. Calhan usually feels like more of a true step out onto the plains." } },
            { "@type": "Question", "name": "Is Calhan part of Colorado Springs?", "acceptedAnswer": { "@type": "Answer", "text": "No. It is its own town in El Paso County, though it often comes up in the broader Colorado Springs housing conversation. Calhan identifies itself as a separate statutory town along U.S. 24." } },
            { "@type": "Question", "name": "What makes Calhan distinct?", "acceptedAnswer": { "@type": "Answer", "text": "The clearest difference is that it gives buyers one of the more rural, land-first, lower-density moves in the broader Colorado Springs orbit, with a much stronger eastern-plains feel." } },
            { "@type": "Question", "name": "Is Calhan a good fit for buyers who want more land?", "acceptedAnswer": { "@type": "Answer", "text": "Often, yes. That is one of the main reasons it comes up. Current listing platforms keep surfacing Calhan as a sizable inventory pocket with a lot of acreage-oriented housing stock, including many 40-acre listings." } }
          ] }],
        slug: 'calhan-co-real-estate',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/calhan-co-real-estate/');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(resolve(distOutputDir, "calhan-co-real-estate.html"), _injectedHtml, "utf-8");
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      mkdirSync(srcOutputDir, { recursive: true });
      const srcOutputPath = resolve(srcOutputDir, "calhan-co-real-estate.html");
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_calhan = readFileSync(resolve(serverPrerenderedDir, "calhan-co-real-estate.html"), "utf-8");
    if (written_calhan.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for calhan");
    console.log("[prerender-all] Done: calhan");
  }

  // --- boulder-homes ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-boulder-homes.js"));
    const html = ssrMod.renderBoulderHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_boulder_homes = SEO_METADATA_MAP["boulder-homes-for-sale"];
    const _seoBlock_boulder_homes = buildSeoHeadBlock({
      title: _seoMeta_boulder_homes.title,
      description: _seoMeta_boulder_homes.description,
      canonical: _seoMeta_boulder_homes.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why does Boulder stay in the search even when it gets harder?","acceptedAnswer":{"@type":"Answer","text":"Because for the right buyer, Boulder feels distinct enough that it keeps earning a second look even when easier options exist."}},{"@type":"Question","name":"Is Boulder mostly a house search or a location search?","acceptedAnswer":{"@type":"Answer","text":"Usually a location search. In Boulder, the area decision often matters just as much as the house itself."}},{"@type":"Question","name":"Does Boulder fit every buyer in this part of the market?","acceptedAnswer":{"@type":"Answer","text":"No. Some buyers end up liking nearby options better once they compare daily life, flexibility, and how much they need Boulder specifically."}},{"@type":"Question","name":"When does University Hill / CU Boulder become its own conversation?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants to understand campus-adjacent living, central Boulder energy, or how that part of the city feels compared with Boulder more broadly."}},{"@type":"Question","name":"When does Lafayette start to look better?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants the region but starts questioning whether Boulder itself is worth the tighter tradeoffs."}},{"@type":"Question","name":"When does Longmont start to make more sense?","acceptedAnswer":{"@type":"Answer","text":"Usually when someone wants more room to work with and a different balance of pace, space, and flexibility."}},{"@type":"Question","name":"Is Boulder worth studying even if it may not be the final answer?","acceptedAnswer":{"@type":"Answer","text":"Yes. Boulder often helps buyers clarify what matters most, even if they end up choosing somewhere else nearby."}},{"@type":"Question","name":"Should I rent first in Boulder?","acceptedAnswer":{"@type":"Answer","text":"Sometimes. Renting first can be the cleaner move if you still need to learn the city before making a long-term purchase."}},{"@type":"Question","name":"What do buyers usually get wrong about Boulder at the start?","acceptedAnswer":{"@type":"Answer","text":"They often assume liking the idea of Boulder means they should buy there, when the better question is whether Boulder actually fits the way they want to live."}},{"@type":"Question","name":"What should I compare next if Boulder stays on the list?","acceptedAnswer":{"@type":"Answer","text":"Start with University Hill / CU Boulder, Lafayette, and Longmont. Those are the cleanest next comparisons once Boulder feels relevant but not automatic."}}]}, buildBreadcrumbSchema(_seoMeta_boulder_homes.breadcrumbs)],
      slug: "boulder-homes-for-sale",
    });
    const _injectedHtml_boulder_homes = injectSeoHead(prerenderedShell, _seoBlock_boulder_homes, _seoMeta_boulder_homes.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "boulder-homes-for-sale.html"), _injectedHtml_boulder_homes, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "boulder-homes-for-sale.html"), _injectedHtml_boulder_homes, "utf-8");
    const written_boulder_homes = readFileSync(resolve(serverPrerenderedDir, "boulder-homes-for-sale.html"), "utf-8");
    if (written_boulder_homes.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for boulder-homes");
    console.log("[prerender-all] Done: boulder-homes");
  }
  // --- university-hill ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-university-hill.js"));
    const html = ssrMod.renderUniversityHillCuBoulderRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_university_hill = SEO_METADATA_MAP["university-hill-cu-boulder-real-estate"];
    const _seoBlock_university_hill = buildSeoHeadBlock({
      title: _seoMeta_university_hill.title,
      description: _seoMeta_university_hill.description,
      canonical: _seoMeta_university_hill.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Is University Hill the same thing as Boulder generally?","acceptedAnswer":{"@type":"Answer","text":"No. It is part of Boulder, but it usually feels more specific, more central, and more influenced by its proximity to CU Boulder."}},{"@type":"Question","name":"Who usually likes this area most?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who want a more immediate Boulder feel, stronger centrality, and more comfort with a university-adjacent environment."}},{"@type":"Question","name":"Who usually moves away from this area?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who still want Boulder, but want a quieter, more buffered, or less central version of it."}},{"@type":"Question","name":"Does living near CU Boulder automatically make this a student-only conversation?","acceptedAnswer":{"@type":"Answer","text":"No. The more useful question is whether this version of Boulder fits the way you want to live."}},{"@type":"Question","name":"When does this area make more sense than Boulder generally?","acceptedAnswer":{"@type":"Answer","text":"When a buyer already knows they want a more specific, central, and university-adjacent part of Boulder."}},{"@type":"Question","name":"When does Boulder generally make more sense than University Hill?","acceptedAnswer":{"@type":"Answer","text":"When someone still needs to answer the broader city-level fit question before narrowing into a more specific area."}},{"@type":"Question","name":"When does Lafayette start to look stronger?","acceptedAnswer":{"@type":"Answer","text":"Usually when a buyer wants the region but starts feeling like this part of Boulder may be more active or more specific than they want."}},{"@type":"Question","name":"When does Longmont start to look stronger?","acceptedAnswer":{"@type":"Answer","text":"Usually when flexibility, room to work with, and a less narrowed location start mattering more."}},{"@type":"Question","name":"Should I rent first before buying here?","acceptedAnswer":{"@type":"Answer","text":"Sometimes, yes. Renting first can make a lot of sense if you want to understand how this part of Boulder feels before committing long term."}},{"@type":"Question","name":"What is the most useful thing this page should help me figure out?","acceptedAnswer":{"@type":"Answer","text":"Whether you want Boulder generally, or whether you want this more specific version of Boulder on purpose."}}]}, buildBreadcrumbSchema(_seoMeta_university_hill.breadcrumbs)],
      slug: "university-hill-cu-boulder-real-estate",
    });
    const _injectedHtml_university_hill = injectSeoHead(prerenderedShell, _seoBlock_university_hill, _seoMeta_university_hill.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "university-hill-cu-boulder-real-estate.html"), _injectedHtml_university_hill, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "university-hill-cu-boulder-real-estate.html"), _injectedHtml_university_hill, "utf-8");
    const written_university_hill = readFileSync(resolve(serverPrerenderedDir, "university-hill-cu-boulder-real-estate.html"), "utf-8");
    if (written_university_hill.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for university-hill");
    console.log("[prerender-all] Done: university-hill");
  }
  // --- longmont ----
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-longmont.js"));
    const html = ssrMod.renderLongmontCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_longmont = SEO_METADATA_MAP["longmont-co-homes-for-sale"];
    const _seoBlock_longmont = buildSeoHeadBlock({
      title: _seoMeta_longmont.title,
      description: _seoMeta_longmont.description,
      canonical: _seoMeta_longmont.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why does Longmont stay in the conversation for Boulder-area buyers?","acceptedAnswer":{"@type":"Answer","text":"Because it often gives buyers a broader, more flexible answer without pulling them out of this part of the region."}},{"@type":"Question","name":"Is Longmont just what buyers choose when Boulder does not work?","acceptedAnswer":{"@type":"Answer","text":"No. For the right buyer, Longmont is not a fallback. It is the better-fit answer because it gives the move more room to come together."}},{"@type":"Question","name":"Who usually likes Longmont most?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who want more flexibility, a broader practical answer, and less pressure around choosing one exact place."}},{"@type":"Question","name":"Who usually moves away from Longmont?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who realize they still want Boulder specifically, or want the steadier regional balance that Lafayette provides."}},{"@type":"Question","name":"When does Longmont make more sense than Boulder?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants this part of the region, but does not want the whole move to depend on Boulder itself."}},{"@type":"Question","name":"When does Boulder still make more sense than Longmont?","acceptedAnswer":{"@type":"Answer","text":"When the buyer cares enough about Boulder specifically that a broader practical answer will still feel too open-ended."}},{"@type":"Question","name":"When does Lafayette make more sense than Longmont?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer still wants to stay more tightly tied to the Boulder-area orbit, but wants a steadier answer than Boulder."}},{"@type":"Question","name":"When does University Hill / CU Boulder make more sense than Longmont?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants a more specific, central, campus-adjacent version of Boulder instead of a broader practical alternative."}},{"@type":"Question","name":"Should I rent first in Longmont before buying?","acceptedAnswer":{"@type":"Answer","text":"Sometimes, yes. Renting first can make sense if you are still figuring out whether Longmont is your long-term answer or just the page that helps the search open up."}},{"@type":"Question","name":"What is this page really supposed to help me figure out?","acceptedAnswer":{"@type":"Answer","text":"Whether you want the move to stay narrowly tied to Boulder, or whether a broader answer actually fits you better."}}]}, buildBreadcrumbSchema(_seoMeta_longmont.breadcrumbs)],
      slug: "longmont-co-homes-for-sale",
    });
    const _injectedHtml_longmont = injectSeoHead(prerenderedShell, _seoBlock_longmont, _seoMeta_longmont.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "longmont-co-homes-for-sale.html"), _injectedHtml_longmont, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "longmont-co-homes-for-sale.html"), _injectedHtml_longmont, "utf-8");
    const written_longmont = readFileSync(resolve(serverPrerenderedDir, "longmont-co-homes-for-sale.html"), "utf-8");
    if (written_longmont.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for longmont");
    console.log("[prerender-all] Done: longmont");
  }

  // --- lafayette ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-lafayette.js"));
    const html = ssrMod.renderLafayetteCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_lafayette = SEO_METADATA_MAP["lafayette-co-homes-for-sale"];
    const _seoBlock_lafayette = buildSeoHeadBlock({
      title: _seoMeta_lafayette.title,
      description: _seoMeta_lafayette.description,
      canonical: _seoMeta_lafayette.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why does Lafayette stay in the conversation for Boulder-area buyers?","acceptedAnswer":{"@type":"Answer","text":"Because it often gives buyers a way to stay in this part of the region without forcing the move through Boulder itself."}},{"@type":"Question","name":"Is Lafayette basically just the backup plan to Boulder?","acceptedAnswer":{"@type":"Answer","text":"No. For the right buyer, Lafayette is not the backup plan. It is the better-fit plan."}},{"@type":"Question","name":"Who usually likes Lafayette most?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who want a strong regional location, a steadier day-to-day feel, and less pressure around making the move overly specific."}},{"@type":"Question","name":"Who usually moves away from Lafayette?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who realize they still want Boulder specifically, or want a broader practical alternative that may point them toward Longmont."}},{"@type":"Question","name":"When does Lafayette make more sense than Boulder?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants the region strongly but does not need the move to run through Boulder itself."}},{"@type":"Question","name":"When does Boulder still make more sense than Lafayette?","acceptedAnswer":{"@type":"Answer","text":"When the buyer cares enough about Boulder specifically that a steadier alternative will still feel like the wrong answer."}},{"@type":"Question","name":"When does University Hill / CU Boulder make more sense than Lafayette?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants a more central, more immediate, more campus-adjacent version of Boulder."}},{"@type":"Question","name":"When does Longmont make more sense than Lafayette?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants more room to work with and a broader practical alternative."}},{"@type":"Question","name":"Should I rent first in Lafayette before buying?","acceptedAnswer":{"@type":"Answer","text":"Sometimes, yes. Renting first can make sense if you are still sorting out whether Lafayette is your answer or just your clearest comparison point."}},{"@type":"Question","name":"What is this page really supposed to help me figure out?","acceptedAnswer":{"@type":"Answer","text":"Whether you want Boulder specifically, or whether you want this part of the region to work well in real life."}}]}, buildBreadcrumbSchema(_seoMeta_lafayette.breadcrumbs)],
      slug: "lafayette-co-homes-for-sale",
    });
    const _injectedHtml_lafayette = injectSeoHead(prerenderedShell, _seoBlock_lafayette, _seoMeta_lafayette.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "lafayette-co-homes-for-sale.html"), _injectedHtml_lafayette, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "lafayette-co-homes-for-sale.html"), _injectedHtml_lafayette, "utf-8");
    const written_lafayette = readFileSync(resolve(serverPrerenderedDir, "lafayette-co-homes-for-sale.html"), "utf-8");
    if (written_lafayette.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for lafayette");
    console.log("[prerender-all] Done: lafayette");
  }

  // --- niwot ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-niwot.js"));
    const html = ssrMod.renderNiwotCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_niwot = SEO_METADATA_MAP["niwot-co-homes-for-sale"];
    const _seoBlock_niwot = buildSeoHeadBlock({
      title: _seoMeta_niwot.title,
      description: _seoMeta_niwot.description,
      canonical: _seoMeta_niwot.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_niwot.breadcrumbs), _seoMeta_niwot.faqSchema],
      slug: "niwot-co-homes-for-sale",
    });
    const _injectedHtml_niwot = injectSeoHead(prerenderedShell, _seoBlock_niwot, _seoMeta_niwot.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "niwot-co-homes-for-sale.html"), _injectedHtml_niwot, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "niwot-co-homes-for-sale.html"), _injectedHtml_niwot, "utf-8");
    const written_niwot = readFileSync(resolve(serverPrerenderedDir, "niwot-co-homes-for-sale.html"), "utf-8");
    if (written_niwot.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for niwot");
    console.log("[prerender-all] Done: niwot");
  }

  // --- niwot-co-real-estate ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-niwot-co-real-estate.js"));
    const html = ssrMod.renderNiwotCoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_niwot_co_real_estate = SEO_METADATA_MAP["niwot-co-real-estate"];
    const _seoBlock_niwot_co_real_estate = buildSeoHeadBlock({
      title: _seoMeta_niwot_co_real_estate.title,
      description: _seoMeta_niwot_co_real_estate.description,
      canonical: _seoMeta_niwot_co_real_estate.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_niwot_co_real_estate.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why does Niwot stay in the conversation for Boulder-area buyers?","acceptedAnswer":{"@type":"Answer","text":"Because it often gives buyers a more distinct and more settled answer without forcing the move through Boulder itself."}},{"@type":"Question","name":"Is Niwot just what buyers choose when they do not get Boulder?","acceptedAnswer":{"@type":"Answer","text":"No. For the right buyer, Niwot is not a fallback. It is the better-fit answer because it gives the move a stronger sense of place without making it more central than they want."}},{"@type":"Question","name":"Who usually likes Niwot most?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who want Boulder-area relevance, a more distinct community feel, and a move that feels more intentionally chosen."}},{"@type":"Question","name":"Who usually moves away from Niwot?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who realize they still want Boulder specifically, or want a different comparison path like Gunbarrel, Lafayette, or Longmont."}},{"@type":"Question","name":"When does Niwot make more sense than Boulder?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants this part of the region strongly, but does not need the move to depend on Boulder itself."}},{"@type":"Question","name":"When does Boulder still make more sense than Niwot?","acceptedAnswer":{"@type":"Answer","text":"When the buyer cares enough about Boulder specifically that a more settled nearby answer will still feel like the wrong fit."}},{"@type":"Question","name":"When does Gunbarrel make more sense than Niwot?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants Boulder-area access without needing the decision to feel as distinct or as specifically chosen."}},{"@type":"Question","name":"When does Lafayette make more sense than Niwot?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants a steadier regional answer and less emphasis on choosing one particular sense of place."}},{"@type":"Question","name":"When does Longmont make more sense than Niwot?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants to open the search wider and give the move more room to come together differently."}},{"@type":"Question","name":"What is this page really supposed to help me figure out?","acceptedAnswer":{"@type":"Answer","text":"Whether you want the answer to feel more settled, more distinct, and more intentionally chosen than some of the other Boulder-area paths."}}]}],
      slug: "niwot-co-real-estate",
    });
    const _injectedHtml_niwot_co_real_estate = injectSeoHead(prerenderedShell, _seoBlock_niwot_co_real_estate, _seoMeta_niwot_co_real_estate.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "niwot-co-real-estate.html"), _injectedHtml_niwot_co_real_estate, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "niwot-co-real-estate.html"), _injectedHtml_niwot_co_real_estate, "utf-8");
    const written_niwot_co_real_estate = readFileSync(resolve(serverPrerenderedDir, "niwot-co-real-estate.html"), "utf-8");
    if (written_niwot_co_real_estate.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for niwot-co-real-estate");
    console.log("[prerender-all] Done: niwot-co-real-estate");
  }

  // --- gunbarrel-co-real-estate ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-gunbarrel-co-real-estate.js"));
    const html = ssrMod.renderGunbarrelCoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_gunbarrel = SEO_METADATA_MAP["gunbarrel-co-real-estate"];
    const _seoBlock_gunbarrel = buildSeoHeadBlock({
      title: _seoMeta_gunbarrel.title,
      description: _seoMeta_gunbarrel.description,
      canonical: _seoMeta_gunbarrel.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_gunbarrel.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why does Niwot stay in the conversation for Boulder-area buyers?","acceptedAnswer":{"@type":"Answer","text":"Because it often gives buyers a more distinct and more settled answer without forcing the move through Boulder itself."}},{"@type":"Question","name":"Is Niwot just what buyers choose when they do not get Boulder?","acceptedAnswer":{"@type":"Answer","text":"No. For the right buyer, Niwot is not a fallback. It is the better-fit answer because it gives the move a stronger sense of place without making it more central than they want."}},{"@type":"Question","name":"Who usually likes Niwot most?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who want Boulder-area relevance, a more distinct community feel, and a move that feels more intentionally chosen."}},{"@type":"Question","name":"Who usually moves away from Niwot?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who realize they still want Boulder specifically, or want a different comparison path like Gunbarrel, Lafayette, or Longmont."}},{"@type":"Question","name":"When does Niwot make more sense than Boulder?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants this part of the region strongly, but does not need the move to depend on Boulder itself."}},{"@type":"Question","name":"When does Boulder still make more sense than Niwot?","acceptedAnswer":{"@type":"Answer","text":"When the buyer cares enough about Boulder specifically that a more settled nearby answer will still feel like the wrong fit."}},{"@type":"Question","name":"When does Gunbarrel make more sense than Niwot?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants Boulder-area access without needing the decision to feel as distinct or as specifically chosen."}},{"@type":"Question","name":"When does Lafayette make more sense than Niwot?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants a steadier regional answer and less emphasis on choosing one particular sense of place."}},{"@type":"Question","name":"When does Longmont make more sense than Niwot?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants to open the search wider and give the move more room to come together differently."}},{"@type":"Question","name":"What is this page really supposed to help me figure out?","acceptedAnswer":{"@type":"Answer","text":"Whether you want the answer to feel more settled, more distinct, and more intentionally chosen than some of the other Boulder-area paths."}}]}],
      slug: "gunbarrel-co-real-estate",
    });
    const _injectedHtml_gunbarrel = injectSeoHead(prerenderedShell, _seoBlock_gunbarrel, _seoMeta_gunbarrel.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "gunbarrel-co-real-estate.html"), _injectedHtml_gunbarrel, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "gunbarrel-co-real-estate.html"), _injectedHtml_gunbarrel, "utf-8");
    const written_gunbarrel = readFileSync(resolve(serverPrerenderedDir, "gunbarrel-co-real-estate.html"), "utf-8");
    if (written_gunbarrel.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for gunbarrel-co-real-estate");
    console.log("[prerender-all] Done: gunbarrel-co-real-estate");
  }

  // --- table-mesa-south-boulder-real-estate ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-table-mesa-south-boulder-real-estate.js"));
    const html = ssrMod.renderTableMesaSouthBoulderRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_table_mesa = SEO_METADATA_MAP["table-mesa-south-boulder-real-estate"];
    const _seoBlock_table_mesa = buildSeoHeadBlock({
      title: _seoMeta_table_mesa.title,
      description: _seoMeta_table_mesa.description,
      canonical: _seoMeta_table_mesa.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_table_mesa.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why does Gunbarrel stay in the conversation for Boulder-area buyers?","acceptedAnswer":{"@type":"Answer","text":"Because it often gives buyers a way to stay closely connected to Boulder without forcing the move through Boulder itself."}},{"@type":"Question","name":"Is Gunbarrel just what buyers choose when they do not get Boulder?","acceptedAnswer":{"@type":"Answer","text":"No. For the right buyer, Gunbarrel is not a fallback. It is a better-fit answer because it keeps Boulder relevant without making the decision more exact than it needs to be."}},{"@type":"Question","name":"Who usually likes Gunbarrel most?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who want Boulder-area access, a more relaxed day-to-day feel, and less pressure around choosing the most identity-driven version of the move."}},{"@type":"Question","name":"Who usually moves away from Gunbarrel?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who realize they still want Boulder specifically, or want a different comparison path like Lafayette or Longmont."}},{"@type":"Question","name":"When does Gunbarrel make more sense than Boulder?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants Boulder in the picture, but no longer needs the move to depend on Boulder itself."}},{"@type":"Question","name":"When does Boulder still make more sense than Gunbarrel?","acceptedAnswer":{"@type":"Answer","text":"When the buyer cares enough about Boulder specifically that a more relaxed nearby answer will still feel like the wrong fit."}},{"@type":"Question","name":"When does University Hill / CU Boulder make more sense than Gunbarrel?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants a more immediate, more central, more campus-adjacent version of the Boulder decision."}},{"@type":"Question","name":"When does Lafayette make more sense than Gunbarrel?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants a steadier regional answer and does not need Boulder staying as directly in the foreground."}},{"@type":"Question","name":"When does Longmont make more sense than Gunbarrel?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants to open the search wider and give the move more room to come together differently."}},{"@type":"Question","name":"What is this page really supposed to help me figure out?","acceptedAnswer":{"@type":"Answer","text":"Whether you want Boulder close by and clearly in the picture, or whether you want either a sharper Boulder decision or a broader alternative altogether."}}]}],
      slug: "table-mesa-south-boulder-real-estate",
    });
    const _injectedHtml_table_mesa = injectSeoHead(prerenderedShell, _seoBlock_table_mesa, _seoMeta_table_mesa.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "table-mesa-south-boulder-real-estate.html"), _injectedHtml_table_mesa, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "table-mesa-south-boulder-real-estate.html"), _injectedHtml_table_mesa, "utf-8");
    const written_table_mesa = readFileSync(resolve(serverPrerenderedDir, "table-mesa-south-boulder-real-estate.html"), "utf-8");
    if (written_table_mesa.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for table-mesa-south-boulder-real-estate");
    console.log("[prerender-all] Done: table-mesa-south-boulder-real-estate");
  }

  // --- north-boulder-nobo-real-estate ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-north-boulder-nobo-real-estate.js"));
    const html = ssrMod.renderNorthBoulderNoBoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_north_boulder = SEO_METADATA_MAP["north-boulder-nobo-real-estate"];
    const _seoBlock_north_boulder = buildSeoHeadBlock({
      title: _seoMeta_north_boulder.title,
      description: _seoMeta_north_boulder.description,
      canonical: _seoMeta_north_boulder.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_north_boulder.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why does Table Mesa / South Boulder stay in the conversation for Boulder buyers?","acceptedAnswer":{"@type":"Answer","text":"Because it often gives buyers a more settled version of Boulder without taking Boulder itself off the table."}},{"@type":"Question","name":"Is this basically just a quieter part of Boulder?","acceptedAnswer":{"@type":"Answer","text":"Not exactly. It is better understood as a more specific Boulder choice that tends to feel less immediate and less campus-adjacent than some other paths."}},{"@type":"Question","name":"Who usually likes this area most?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who want Boulder specifically, but want it to feel calmer, more settled, and easier to picture long term."}},{"@type":"Question","name":"Who usually moves away from this area?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who realize they either want a more central version of Boulder or a broader regional alternative altogether."}},{"@type":"Question","name":"When does this area make more sense than Boulder generally?","acceptedAnswer":{"@type":"Answer","text":"When the buyer already knows Boulder is still the answer, but needs a more specific submarket choice inside Boulder."}},{"@type":"Question","name":"When does Boulder generally make more sense than this page?","acceptedAnswer":{"@type":"Answer","text":"When the buyer is still at the broader city-level decision and is not ready to narrow into a specific Boulder path yet."}},{"@type":"Question","name":"When does University Hill / CU Boulder make more sense than this page?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants a more central, more immediate, more campus-adjacent version of Boulder."}},{"@type":"Question","name":"When does Gunbarrel make more sense than this page?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants Boulder-area relevance without needing Boulder itself at the center of the decision."}},{"@type":"Question","name":"When does Lafayette make more sense than this page?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants a steadier regional answer and no longer needs Boulder itself to stay at the center of the move."}},{"@type":"Question","name":"What is this page really supposed to help me figure out?","acceptedAnswer":{"@type":"Answer","text":"Whether you want Boulder itself to stay the answer, just in a more settled and less immediate form."}}]}],
      slug: "north-boulder-nobo-real-estate",
    });
    const _injectedHtml_north_boulder = injectSeoHead(prerenderedShell, _seoBlock_north_boulder, _seoMeta_north_boulder.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "north-boulder-nobo-real-estate.html"), _injectedHtml_north_boulder, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "north-boulder-nobo-real-estate.html"), _injectedHtml_north_boulder, "utf-8");
    const written_north_boulder = readFileSync(resolve(serverPrerenderedDir, "north-boulder-nobo-real-estate.html"), "utf-8");
    if (written_north_boulder.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for north-boulder-nobo-real-estate");
    console.log("[prerender-all] Done: north-boulder-nobo-real-estate");
  }

  // --- newlands-boulder-real-estate ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-newlands-boulder-real-estate.js"));
    const html = ssrMod.renderNewlandsBoulderRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_newlands = SEO_METADATA_MAP["newlands-boulder-real-estate"];
    const _seoBlock_newlands = buildSeoHeadBlock({
      title: _seoMeta_newlands.title,
      description: _seoMeta_newlands.description,
      canonical: _seoMeta_newlands.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_newlands.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why does North Boulder / NoBo stay in the conversation for Boulder buyers?","acceptedAnswer":{"@type":"Answer","text":"Because it often gives buyers Boulder itself in a form that feels a little less central and a little less compressed than some of the first comparison paths."}},{"@type":"Question","name":"Is North Boulder basically just Boulder with a different label?","acceptedAnswer":{"@type":"Answer","text":"No. It is better understood as a more specific Boulder choice that tends to feel less immediate than the more central parts of town while still keeping Boulder itself clearly at the center of the move."}},{"@type":"Question","name":"Who usually likes this area most?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who want Boulder specifically, but want it to feel a little less tight, less central, and easier to picture day to day."}},{"@type":"Question","name":"Who usually moves away from this area?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who realize they either want a more central version of Boulder, a more settled version like South Boulder, or a broader regional alternative altogether."}},{"@type":"Question","name":"When does this area make more sense than Boulder generally?","acceptedAnswer":{"@type":"Answer","text":"When the buyer already knows Boulder is still the answer, but needs a more specific submarket choice inside the city."}},{"@type":"Question","name":"When does Boulder generally make more sense than this page?","acceptedAnswer":{"@type":"Answer","text":"When the buyer is still at the broader city-level decision and is not ready to narrow into a specific Boulder path yet."}},{"@type":"Question","name":"When does University Hill / CU Boulder make more sense than this page?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants a more immediate, more central, more campus-adjacent version of Boulder."}},{"@type":"Question","name":"When does Table Mesa / South Boulder make more sense than this page?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer still wants Boulder, but wants it to feel calmer and more settled than this."}},{"@type":"Question","name":"When does Gunbarrel make more sense than this page?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants Boulder-area relevance without needing Boulder itself to stay at the center of the decision."}},{"@type":"Question","name":"What is this page really supposed to help me figure out?","acceptedAnswer":{"@type":"Answer","text":"Whether you want Boulder itself to stay the answer, just in a form that feels a little less central and a little easier to live with day to day."}}]}],
      slug: "newlands-boulder-real-estate",
    });
    const _injectedHtml_newlands = injectSeoHead(prerenderedShell, _seoBlock_newlands, _seoMeta_newlands.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "newlands-boulder-real-estate.html"), _injectedHtml_newlands, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "newlands-boulder-real-estate.html"), _injectedHtml_newlands, "utf-8");
    const written_newlands = readFileSync(resolve(serverPrerenderedDir, "newlands-boulder-real-estate.html"), "utf-8");
    if (written_newlands.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for newlands-boulder-real-estate");
    console.log("[prerender-all] Done: newlands-boulder-real-estate");
  }

  // --- mapleton-hill-boulder-real-estate ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-mapleton-hill-boulder-real-estate.js"));
    const html = ssrMod.renderMapletonHillBoulderRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_mapleton_hill = SEO_METADATA_MAP["mapleton-hill-boulder-real-estate"];
    const _seoBlock_mapleton_hill = buildSeoHeadBlock({
      title: _seoMeta_mapleton_hill.title,
      description: _seoMeta_mapleton_hill.description,
      canonical: _seoMeta_mapleton_hill.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_mapleton_hill.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why does Newlands stay in the conversation for Boulder buyers?","acceptedAnswer":{"@type":"Answer","text":"Because it often gives buyers a more exact, more established, and more intentionally chosen version of Boulder once the broad city decision is no longer enough."}},{"@type":"Question","name":"Is Newlands basically just a higher-end Boulder neighborhood page?","acceptedAnswer":{"@type":"Answer","text":"No. It is better understood as a more specific Boulder decision for buyers who want the neighborhood choice itself to feel more exact and more meaningful."}},{"@type":"Question","name":"Who usually likes Newlands most?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who want Boulder specifically and want the answer to feel more established, more selective, and more intentionally chosen than the broader city search."}},{"@type":"Question","name":"Who usually moves away from Newlands?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who realize they want a broader Boulder answer, a more central one, or a more practical nearby alternative."}},{"@type":"Question","name":"When does Newlands make more sense than Boulder generally?","acceptedAnswer":{"@type":"Answer","text":"When the buyer already knows Boulder is still the answer, but needs a more exact neighborhood decision inside the city."}},{"@type":"Question","name":"When does Boulder generally make more sense than Newlands?","acceptedAnswer":{"@type":"Answer","text":"When the buyer is still at the broader city-level decision and is not ready to narrow into a more selective neighborhood path yet."}},{"@type":"Question","name":"When does North Boulder / NoBo make more sense than Newlands?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer still wants Boulder, but wants the answer to feel a little less exact and a little less tightly defined."}},{"@type":"Question","name":"When does University Hill / CU Boulder make more sense than Newlands?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants a more immediate, more central, more campus-adjacent version of Boulder."}},{"@type":"Question","name":"When does Gunbarrel or Lafayette make more sense than Newlands?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants either Boulder-area relevance without Boulder itself or a steadier nearby-city answer rather than a more exact Boulder neighborhood choice."}},{"@type":"Question","name":"What is this page really supposed to help me figure out?","acceptedAnswer":{"@type":"Answer","text":"Whether you want Boulder itself to stay the answer, but in a more established, more selective, and more intentionally chosen form."}}]}],
      slug: "mapleton-hill-boulder-real-estate",
    });
    const _injectedHtml_mapleton_hill = injectSeoHead(prerenderedShell, _seoBlock_mapleton_hill, _seoMeta_mapleton_hill.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "mapleton-hill-boulder-real-estate.html"), _injectedHtml_mapleton_hill, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "mapleton-hill-boulder-real-estate.html"), _injectedHtml_mapleton_hill, "utf-8");
    const written_mapleton_hill = readFileSync(resolve(serverPrerenderedDir, "mapleton-hill-boulder-real-estate.html"), "utf-8");
    if (written_mapleton_hill.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for mapleton-hill-boulder-real-estate");
    console.log("[prerender-all] Done: mapleton-hill-boulder-real-estate");
  }

  // --- louisville-co-homes-for-sale ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-louisville-co-homes-for-sale.js"));
    const html = ssrMod.renderLouisvilleCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_louisville = SEO_METADATA_MAP["louisville-co-homes-for-sale"];
    const _seoBlock_louisville = buildSeoHeadBlock({
      title: _seoMeta_louisville.title,
      description: _seoMeta_louisville.description,
      canonical: _seoMeta_louisville.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_louisville.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why does Mapleton Hill stay in the conversation for Boulder buyers?","acceptedAnswer":{"@type":"Answer","text":"Because it often gives buyers a more exact, more established, and more intentionally chosen version of Boulder once the broad city decision is no longer enough."}},{"@type":"Question","name":"Is Mapleton Hill basically just a higher-end Boulder neighborhood page?","acceptedAnswer":{"@type":"Answer","text":"No. It is better understood as a more specific Boulder decision for buyers who want the neighborhood choice itself to feel more exact and more meaningful."}},{"@type":"Question","name":"Who usually likes Mapleton Hill most?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who want Boulder specifically and want the answer to feel more established, more selective, and more intentionally chosen than the broader city search."}},{"@type":"Question","name":"Who usually moves away from Mapleton Hill?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who realize they want a broader Boulder answer, a more central one, or a more practical nearby alternative."}},{"@type":"Question","name":"When does Mapleton Hill make more sense than Boulder generally?","acceptedAnswer":{"@type":"Answer","text":"When the buyer already knows Boulder is still the answer, but needs a more exact neighborhood decision inside the city."}},{"@type":"Question","name":"When does Boulder generally make more sense than Mapleton Hill?","acceptedAnswer":{"@type":"Answer","text":"When the buyer is still at the broader city-level decision and is not ready to narrow into a more selective neighborhood path yet."}},{"@type":"Question","name":"When does Newlands make more sense than Mapleton Hill?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer still wants an exact and established Boulder neighborhood choice, but that other exact path fits them a little better."}},{"@type":"Question","name":"When does North Boulder / NoBo make more sense than Mapleton Hill?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer still wants Boulder, but wants the answer to feel a little less exact and a little less tightly defined."}},{"@type":"Question","name":"When does Gunbarrel or Lafayette make more sense than Mapleton Hill?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants either Boulder-area relevance without Boulder itself or a steadier nearby-city answer rather than a more exact Boulder neighborhood choice."}},{"@type":"Question","name":"What is this page really supposed to help me figure out?","acceptedAnswer":{"@type":"Answer","text":"Whether you want Boulder itself to stay the answer, but in a more established, more selective, and more intentionally chosen form."}}]}],
      slug: "louisville-co-homes-for-sale",
    });
    const _injectedHtml_louisville = injectSeoHead(prerenderedShell, _seoBlock_louisville, _seoMeta_louisville.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "louisville-co-homes-for-sale.html"), _injectedHtml_louisville, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "louisville-co-homes-for-sale.html"), _injectedHtml_louisville, "utf-8");
    const written_louisville = readFileSync(resolve(serverPrerenderedDir, "louisville-co-homes-for-sale.html"), "utf-8");
    if (written_louisville.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for louisville-co-homes-for-sale");
    console.log("[prerender-all] Done: louisville-co-homes-for-sale");
  }

  // --- superior-co-homes-for-sale ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-superior-co-homes-for-sale.js"));
    const html = ssrMod.renderSuperiorCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_superior = SEO_METADATA_MAP["superior-co-homes-for-sale"];
    const _seoBlock_superior = buildSeoHeadBlock({
      title: _seoMeta_superior.title,
      description: _seoMeta_superior.description,
      canonical: _seoMeta_superior.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_superior.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why does Louisville stay in the conversation for Boulder-area buyers?","acceptedAnswer":{"@type":"Answer","text":"Because it often gives buyers a nearby-city answer that feels more settled, more self-contained, and more intentionally chosen than some of the other comparison paths."}},{"@type":"Question","name":"Is Louisville basically just Boulder's nearby fallback?","acceptedAnswer":{"@type":"Answer","text":"No. For the right buyer, Louisville is not a fallback. It is a different kind of answer that works because it feels more complete on its own."}},{"@type":"Question","name":"Who usually likes Louisville most?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who want this part of the region, but want the final choice to feel more settled, more polished, and less dependent on Boulder itself."}},{"@type":"Question","name":"Who usually moves away from Louisville?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who realize they either still want Boulder more directly or want a broader, less exact answer like Longmont."}},{"@type":"Question","name":"When does Louisville make more sense than Boulder?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants this part of the region strongly, but no longer needs the move to run through Boulder itself."}},{"@type":"Question","name":"When does Boulder still make more sense than Louisville?","acceptedAnswer":{"@type":"Answer","text":"When the buyer cares enough about Boulder specifically that a nearby-city answer will still feel like the wrong fit."}},{"@type":"Question","name":"When does Lafayette make more sense than Louisville?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants a steadier middle-ground answer and does not need the move to feel quite as settled or self-contained."}},{"@type":"Question","name":"When does Longmont make more sense than Louisville?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants a broader practical answer and more room around the decision."}},{"@type":"Question","name":"When does Superior make more sense than Louisville?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer is still in the nearby-city comparison lane but a different nearby-city fit lines up better once the search gets more specific."}},{"@type":"Question","name":"What is this page really supposed to help me figure out?","acceptedAnswer":{"@type":"Answer","text":"Whether you want this part of the region to feel more settled, more polished, and more self-contained than some of the other Boulder-area paths."}}]}],
      slug: "superior-co-homes-for-sale",
    });
    const _injectedHtml_superior = injectSeoHead(prerenderedShell, _seoBlock_superior, _seoMeta_superior.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "superior-co-homes-for-sale.html"), _injectedHtml_superior, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "superior-co-homes-for-sale.html"), _injectedHtml_superior, "utf-8");
    const written_superior = readFileSync(resolve(serverPrerenderedDir, "superior-co-homes-for-sale.html"), "utf-8");
    if (written_superior.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for superior-co-homes-for-sale");
    console.log("[prerender-all] Done: superior-co-homes-for-sale");
  }

  // --- windsor-co-real-estate ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-windsor-co-real-estate.js"));
    const html = ssrMod.renderWindsorCoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_windsor_fc = SEO_METADATA_MAP["windsor-co-real-estate"];
    const _seoBlock_windsor_fc = buildSeoHeadBlock({
      title: _seoMeta_windsor_fc.title,
      description: _seoMeta_windsor_fc.description,
      canonical: _seoMeta_windsor_fc.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_windsor_fc.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why do buyers keep Windsor in the search once they start driving it?","acceptedAnswer":{"@type":"Answer","text":"Because Windsor usually feels easier to sort out than a broader city search, while still feeling like a real place with a center, a rhythm, and some identity."}},{"@type":"Question","name":"What kind of buyer usually chooses Windsor?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who wants a cleaner town-based path, a place that feels easier to picture in everyday life, and a search that narrows down faster than Fort Collins."}},{"@type":"Question","name":"What kind of buyer usually moves on from Windsor?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who wants more city range, a simpler newer-growth lane, or a different kind of town feel."}},{"@type":"Question","name":"Is Windsor just a simpler version of Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"Usually no. It is a different path. Fort Collins is a broader city decision. Windsor is a cleaner town-based decision with its own center and identity."}},{"@type":"Question","name":"When does Windsor make more sense than Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants the search to narrow down faster and wants a town-centered path instead of a broader city one."}},{"@type":"Question","name":"When does Timnath make more sense than Windsor?","acceptedAnswer":{"@type":"Answer","text":"When newer-growth simplicity matters more than town center, identity, or a more established-feeling town layout."}},{"@type":"Question","name":"When does Loveland make more sense than Windsor?","acceptedAnswer":{"@type":"Answer","text":"When the buyer realizes they still want a city decision rather than a town-based one."}},{"@type":"Question","name":"Is Windsor too growth-driven now?","acceptedAnswer":{"@type":"Answer","text":"For some buyers, maybe. But for a lot of buyers, Windsor still feels more like a town than a growth lane, and that distinction matters."}},{"@type":"Question","name":"Should I look at neighborhoods first or decide on Windsor first?","acceptedAnswer":{"@type":"Answer","text":"Usually decide on Windsor first. The cleaner move is to decide whether the town-based path is right before narrowing down further."}},{"@type":"Question","name":"Is this page trying to say Windsor is better than Fort Collins or Timnath?","acceptedAnswer":{"@type":"Answer","text":"No. It is here to help you figure out whether Windsor fits you better."}}]}],
      slug: "windsor-co-real-estate",
    });
    const _injectedHtml_windsor_fc = injectSeoHead(prerenderedShell, _seoBlock_windsor_fc, _seoMeta_windsor_fc.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "windsor-co-real-estate.html"), _injectedHtml_windsor_fc, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "windsor-co-real-estate.html"), _injectedHtml_windsor_fc, "utf-8");
    const written_windsor_fc = readFileSync(resolve(serverPrerenderedDir, "windsor-co-real-estate.html"), "utf-8");
    if (written_windsor_fc.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for windsor-co-real-estate");
    console.log("[prerender-all] Done: windsor-co-real-estate");
  }
  // --- timnath-co-real-estate ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-timnath-co-real-estate.js"));
    const html = ssrMod.renderTimnathCoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_timnath_fc = SEO_METADATA_MAP["timnath-co-real-estate"];
    const _seoBlock_timnath_fc = buildSeoHeadBlock({
      title: _seoMeta_timnath_fc.title,
      description: _seoMeta_timnath_fc.description,
      canonical: _seoMeta_timnath_fc.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_timnath_fc.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why do buyers keep Timnath in the search once they start driving it?","acceptedAnswer":{"@type":"Answer","text":"Because Timnath usually feels easier to sort out than a broader city search while still keeping access to nearby larger places in play."}},{"@type":"Question","name":"What kind of buyer usually chooses Timnath?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who wants a newer-growth path, a cleaner search, and less internal complexity than Fort Collins."}},{"@type":"Question","name":"What kind of buyer usually moves on from Timnath?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who wants more town identity, more city range, or a place with a more established center."}},{"@type":"Question","name":"Is Timnath just a simpler version of Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"Usually no. It is a different path. Fort Collins is a broader city decision. Timnath is a more streamlined newer-growth decision."}},{"@type":"Question","name":"When does Timnath make more sense than Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants newer-growth simplicity more than city range or internal variation."}},{"@type":"Question","name":"When does Windsor make more sense than Timnath?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants more town identity, a stronger center, and a place that feels less like a growth lane."}},{"@type":"Question","name":"When does Loveland make more sense than Timnath?","acceptedAnswer":{"@type":"Answer","text":"When the buyer realizes they still want a city decision rather than a newer-growth town path."}},{"@type":"Question","name":"Is Timnath still growing fast?","acceptedAnswer":{"@type":"Answer","text":"Yes, and that growth is part of why the place feels like a newer-growth path rather than a broader town or city decision."}},{"@type":"Question","name":"Should I look at neighborhoods first or decide on Timnath first?","acceptedAnswer":{"@type":"Answer","text":"Usually decide on Timnath first. The cleaner move is to decide whether the newer-growth path is right before narrowing down further."}},{"@type":"Question","name":"Is this page trying to say Timnath is better than Fort Collins or Windsor?","acceptedAnswer":{"@type":"Answer","text":"No. It is here to help you figure out whether Timnath fits you better."}}]}],
      slug: "timnath-co-real-estate",
    });
    const _injectedHtml_timnath_fc = injectSeoHead(prerenderedShell, _seoBlock_timnath_fc, _seoMeta_timnath_fc.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "timnath-co-real-estate.html"), _injectedHtml_timnath_fc, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "timnath-co-real-estate.html"), _injectedHtml_timnath_fc, "utf-8");
    const written_timnath_fc = readFileSync(resolve(serverPrerenderedDir, "timnath-co-real-estate.html"), "utf-8");
    if (written_timnath_fc.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for timnath-co-real-estate");
    console.log("[prerender-all] Done: timnath-co-real-estate");
  }
  // --- loveland-co-real-estate ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-loveland-co-real-estate.js"));
    const html = ssrMod.renderLovelandCoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_loveland_fc = SEO_METADATA_MAP["loveland-co-real-estate"];
    const _seoBlock_loveland_fc = buildSeoHeadBlock({
      title: _seoMeta_loveland_fc.title,
      description: _seoMeta_loveland_fc.description,
      canonical: _seoMeta_loveland_fc.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_loveland_fc.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why do buyers keep Loveland in the search once they start driving it?","acceptedAnswer":{"@type":"Answer","text":"Because Loveland usually feels like a real city option without forcing the exact same city decision as Fort Collins."}},{"@type":"Question","name":"What kind of buyer usually chooses Loveland?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who still wants a city, but wants a different city fit than Fort Collins offers."}},{"@type":"Question","name":"What kind of buyer usually moves on from Loveland?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who wants either more city range, a cleaner town-based path, or a newer-growth lane."}},{"@type":"Question","name":"Is Loveland just a fallback if Fort Collins does not work?","acceptedAnswer":{"@type":"Answer","text":"Usually no. It is a different city decision, not a leftover option."}},{"@type":"Question","name":"When does Loveland make more sense than Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"When the buyer still wants a city, but Fort Collins no longer feels like the clearest fit."}},{"@type":"Question","name":"When does Windsor make more sense than Loveland?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants a cleaner town-based path instead of another city decision."}},{"@type":"Question","name":"When does Timnath make more sense than Loveland?","acceptedAnswer":{"@type":"Answer","text":"When newer-growth simplicity matters more than city identity or established feel."}},{"@type":"Question","name":"Is Loveland too similar to Fort Collins to deserve its own page?","acceptedAnswer":{"@type":"Answer","text":"No. The point of this page is that it solves a different buyer decision."}},{"@type":"Question","name":"Should I look at neighborhoods first or decide on Loveland first?","acceptedAnswer":{"@type":"Answer","text":"Usually decide on Loveland first. The cleaner move is to decide whether this city path is right before narrowing down further."}},{"@type":"Question","name":"Is this page trying to say Loveland is better than Fort Collins or Windsor?","acceptedAnswer":{"@type":"Answer","text":"No. It is here to help you figure out whether Loveland fits you better."}}]}],
      slug: "loveland-co-real-estate",
    });
    const _injectedHtml_loveland_fc = injectSeoHead(prerenderedShell, _seoBlock_loveland_fc, _seoMeta_loveland_fc.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "loveland-co-real-estate.html"), _injectedHtml_loveland_fc, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "loveland-co-real-estate.html"), _injectedHtml_loveland_fc, "utf-8");
    const written_loveland_fc = readFileSync(resolve(serverPrerenderedDir, "loveland-co-real-estate.html"), "utf-8");
    if (written_loveland_fc.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for loveland-co-real-estate");
    console.log("[prerender-all] Done: loveland-co-real-estate");
  }
  // --- wellington-co-real-estate ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-wellington-co-real-estate.js"));
    const html = ssrMod.renderWellingtonCoRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_wellington_fc = SEO_METADATA_MAP["wellington-co-real-estate"];
    const _seoBlock_wellington_fc = buildSeoHeadBlock({
      title: _seoMeta_wellington_fc.title,
      description: _seoMeta_wellington_fc.description,
      canonical: _seoMeta_wellington_fc.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_wellington_fc.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why do buyers keep Wellington in the search once they start driving it?","acceptedAnswer":{"@type":"Answer","text":"Because Wellington usually feels smaller, quieter, and easier to sort out than a broader city path."}},{"@type":"Question","name":"What kind of buyer usually chooses Wellington?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who wants a smaller-town decision, less map, and a place that feels easier to settle into."}},{"@type":"Question","name":"What kind of buyer usually moves on from Wellington?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who wants more city range, a stronger town center, or a newer-growth lane."}},{"@type":"Question","name":"Is Wellington just the smaller version of Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"Usually no. It is a different path. Fort Collins is a broader city decision. Wellington is a smaller-town decision."}},{"@type":"Question","name":"When does Wellington make more sense than Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants less city range and a smaller-town feel."}},{"@type":"Question","name":"When does Windsor make more sense than Wellington?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants more activity, a stronger center, and more built-out town feel."}},{"@type":"Question","name":"When does Timnath make more sense than Wellington?","acceptedAnswer":{"@type":"Answer","text":"When newer-growth simplicity matters more than smaller-town feel."}},{"@type":"Question","name":"Is Wellington too limited?","acceptedAnswer":{"@type":"Answer","text":"For some buyers, yes. For others, the smaller scale is exactly why it works."}},{"@type":"Question","name":"Should I look at neighborhoods first or decide on Wellington first?","acceptedAnswer":{"@type":"Answer","text":"Usually decide on Wellington first. The cleaner move is to decide whether the smaller-town path is right before narrowing down further."}},{"@type":"Question","name":"Is this page trying to say Wellington is better than the nearby options?","acceptedAnswer":{"@type":"Answer","text":"No. It is here to help you figure out whether Wellington fits you better."}}]}],
      slug: "wellington-co-real-estate",
    });
    const _injectedHtml_wellington_fc = injectSeoHead(prerenderedShell, _seoBlock_wellington_fc, _seoMeta_wellington_fc.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "wellington-co-real-estate.html"), _injectedHtml_wellington_fc, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "wellington-co-real-estate.html"), _injectedHtml_wellington_fc, "utf-8");
    const written_wellington_fc = readFileSync(resolve(serverPrerenderedDir, "wellington-co-real-estate.html"), "utf-8");
    if (written_wellington_fc.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for wellington-co-real-estate");
    console.log("[prerender-all] Done: wellington-co-real-estate");
  }
  // --- old-town-fort-collins-real-estate ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-old-town-fort-collins-real-estate.js"));
    const html = ssrMod.renderOldTownFortCollinsRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_old_town_fc = SEO_METADATA_MAP["old-town-fort-collins-real-estate"];
    const _seoBlock_old_town_fc = buildSeoHeadBlock({
      title: _seoMeta_old_town_fc.title,
      description: _seoMeta_old_town_fc.description,
      canonical: _seoMeta_old_town_fc.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_old_town_fc.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why do buyers keep Old Town in the search once they start spending time there?","acceptedAnswer":{"@type":"Answer","text":"Because Old Town usually feels like the center of Fort Collins in a way the broader city page cannot fully capture on its own."}},{"@type":"Question","name":"What kind of buyer usually chooses Old Town?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who wants a more central, more established, more rooted version of the Fort Collins decision."}},{"@type":"Question","name":"What kind of buyer usually moves on from Old Town?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who wants easier, newer, quieter, or less of the decision tied to the middle of the city."}},{"@type":"Question","name":"Is Old Town just the best part of Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"Usually no. It is a different fit, not a universal upgrade."}},{"@type":"Question","name":"When does Old Town make more sense than the rest of Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants the center of the city to matter more than having the broadest range of options."}},{"@type":"Question","name":"When do newer parts of Fort Collins make more sense than Old Town?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants a cleaner, more straightforward, or less setting-driven search."}},{"@type":"Question","name":"Is Old Town too specific to deserve its own page?","acceptedAnswer":{"@type":"Answer","text":"No. It is the clearest first internal Fort Collins decision after the city-level hub."}},{"@type":"Question","name":"Should I decide on Fort Collins first or Old Town first?","acceptedAnswer":{"@type":"Answer","text":"Usually decide on Fort Collins first, then use Old Town to sort out whether the central core is actually the part that fits."}},{"@type":"Question","name":"Is Old Town trying to replace the Fort Collins hub?","acceptedAnswer":{"@type":"Answer","text":"No. The Fort Collins hub owns the city-level decision. Old Town owns a more specific internal decision."}},{"@type":"Question","name":"Is this page trying to say Old Town is better than the rest of Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"No. It is here to help you figure out whether Old Town fits you better."}}]}],
      slug: "old-town-fort-collins-real-estate",
    });
    const _injectedHtml_old_town_fc = injectSeoHead(prerenderedShell, _seoBlock_old_town_fc, _seoMeta_old_town_fc.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "old-town-fort-collins-real-estate.html"), _injectedHtml_old_town_fc, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "old-town-fort-collins-real-estate.html"), _injectedHtml_old_town_fc, "utf-8");
    const written_old_town_fc = readFileSync(resolve(serverPrerenderedDir, "old-town-fort-collins-real-estate.html"), "utf-8");
    if (written_old_town_fc.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for old-town-fort-collins-real-estate");
    console.log("[prerender-all] Done: old-town-fort-collins-real-estate");
  }
  // --- midtown-fort-collins-real-estate ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-midtown-fort-collins-real-estate.js"));
    const html = ssrMod.renderMidtownFortCollinsRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_midtown_fc = SEO_METADATA_MAP["midtown-fort-collins-real-estate"];
    const _seoBlock_midtown_fc = buildSeoHeadBlock({
      title: _seoMeta_midtown_fc.title,
      description: _seoMeta_midtown_fc.description,
      canonical: _seoMeta_midtown_fc.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_midtown_fc.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why do buyers keep Midtown in the search once they start driving it?","acceptedAnswer":{"@type":"Answer","text":"Because Midtown usually feels central, connected, and easier to picture in everyday life than the broader city page can capture by itself."}},{"@type":"Question","name":"What kind of buyer usually chooses Midtown?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who wants central Fort Collins to matter, but does not need the decision to be all about the Old Town core."}},{"@type":"Question","name":"What kind of buyer usually moves on from Midtown?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who wants either the stronger historic-core feel of Old Town or a cleaner outside-city path."}},{"@type":"Question","name":"Is Midtown just a less interesting version of Old Town?","acceptedAnswer":{"@type":"Answer","text":"Usually no. It is a different fit. Old Town is more core-driven. Midtown is more about central convenience and everyday usability."}},{"@type":"Question","name":"When does Midtown make more sense than Old Town?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants centrality and access, but not the whole decision tied to the older downtown core."}},{"@type":"Question","name":"When does Harmony or southeast Fort Collins make more sense than Midtown?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants a more access-driven part of Fort Collins and a little less central-city feel."}},{"@type":"Question","name":"Is Midtown too broad to deserve its own page?","acceptedAnswer":{"@type":"Answer","text":"No. Midtown solves a real internal Fort Collins decision that sits between Old Town and the broader city search."}},{"@type":"Question","name":"Should I decide on Fort Collins first or Midtown first?","acceptedAnswer":{"@type":"Answer","text":"Usually decide on Fort Collins first, then use Midtown to figure out whether the more central, more connected part of the city is the part that fits."}},{"@type":"Question","name":"Is Midtown trying to replace the Fort Collins hub?","acceptedAnswer":{"@type":"Answer","text":"No. The Fort Collins hub owns the city-level decision. Midtown owns a more specific internal decision."}},{"@type":"Question","name":"Is this page trying to say Midtown is better than the rest of Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"No. It is here to help you figure out whether Midtown fits you better."}}]}],
      slug: "midtown-fort-collins-real-estate",
    });
    const _injectedHtml_midtown_fc = injectSeoHead(prerenderedShell, _seoBlock_midtown_fc, _seoMeta_midtown_fc.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "midtown-fort-collins-real-estate.html"), _injectedHtml_midtown_fc, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "midtown-fort-collins-real-estate.html"), _injectedHtml_midtown_fc, "utf-8");
    const written_midtown_fc = readFileSync(resolve(serverPrerenderedDir, "midtown-fort-collins-real-estate.html"), "utf-8");
    if (written_midtown_fc.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for midtown-fort-collins-real-estate");
    console.log("[prerender-all] Done: midtown-fort-collins-real-estate");
  }
  // --- harmony-fort-collins-real-estate ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-harmony-fort-collins-real-estate.js"));
    const html = ssrMod.renderHarmonyFortCollinsRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_harmony_fc = SEO_METADATA_MAP["harmony-fort-collins-real-estate"];
    const _seoBlock_harmony_fc = buildSeoHeadBlock({
      title: _seoMeta_harmony_fc.title,
      description: _seoMeta_harmony_fc.description,
      canonical: _seoMeta_harmony_fc.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_harmony_fc.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why do buyers keep the Harmony area in the search once they start driving it?","acceptedAnswer":{"@type":"Answer","text":"Because it usually feels easier to organize around access and everyday movement than the broader city search does."}},{"@type":"Question","name":"What kind of buyer usually chooses the Harmony area?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who wants a more practical, more corridor-driven, less core-centered version of Fort Collins."}},{"@type":"Question","name":"What kind of buyer usually moves on from the Harmony area?","acceptedAnswer":{"@type":"Answer","text":"Usually someone who wants either the stronger central feel of Midtown, the stronger core identity of Old Town, or a cleaner outside-city path."}},{"@type":"Question","name":"Is Harmony just another name for southeast Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"Not really. Harmony works best as a distinct internal decision, not just a compass label."}},{"@type":"Question","name":"When does Harmony make more sense than Midtown?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants more access-driven practicality and a little less central-city feel."}},{"@type":"Question","name":"When does Old Town make more sense than Harmony?","acceptedAnswer":{"@type":"Answer","text":"When the buyer wants the center of Fort Collins itself to matter more than ease of access and everyday convenience."}},{"@type":"Question","name":"Is Harmony too broad to deserve its own page?","acceptedAnswer":{"@type":"Answer","text":"No. It solves a real internal Fort Collins decision that is different from both Midtown and Old Town."}},{"@type":"Question","name":"Should I decide on Fort Collins first or Harmony first?","acceptedAnswer":{"@type":"Answer","text":"Usually decide on Fort Collins first, then use Harmony to sort out whether this more practical subarea is the part that fits."}},{"@type":"Question","name":"Is Harmony trying to replace the Fort Collins hub?","acceptedAnswer":{"@type":"Answer","text":"No. The Fort Collins hub owns the city-level decision. Harmony owns a more specific internal decision."}},{"@type":"Question","name":"Is this page trying to say Harmony is better than the rest of Fort Collins?","acceptedAnswer":{"@type":"Answer","text":"No. It is here to help you figure out whether Harmony fits you better."}}]}],
      slug: "harmony-fort-collins-real-estate",
    });
    const _injectedHtml_harmony_fc = injectSeoHead(prerenderedShell, _seoBlock_harmony_fc, _seoMeta_harmony_fc.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "harmony-fort-collins-real-estate.html"), _injectedHtml_harmony_fc, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "harmony-fort-collins-real-estate.html"), _injectedHtml_harmony_fc, "utf-8");
    const written_harmony_fc = readFileSync(resolve(serverPrerenderedDir, "harmony-fort-collins-real-estate.html"), "utf-8");
    if (written_harmony_fc.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for harmony-fort-collins-real-estate");
    console.log("[prerender-all] Done: harmony-fort-collins-real-estate");
  }
  // --- lyons-co-homes-for-sale ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-lyons-co-homes-for-sale.js"));
    const html = ssrMod.renderLyonsCoHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_lyons = SEO_METADATA_MAP["lyons-co-homes-for-sale"];
    const _seoBlock_lyons = buildSeoHeadBlock({
      title: _seoMeta_lyons.title,
      description: _seoMeta_lyons.description,
      canonical: _seoMeta_lyons.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_lyons.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why does Superior stay in the conversation for Boulder-area buyers?","acceptedAnswer":{"@type":"Answer","text":"Because it often gives buyers a nearby-city answer that feels more polished, more defined, and more self-contained than some of the other comparison paths."}},{"@type":"Question","name":"Is Superior basically just another Boulder-area fallback?","acceptedAnswer":{"@type":"Answer","text":"No. For the right buyer, Superior is not a fallback. It is a different kind of nearby-city answer that works because it feels more complete on its own."}},{"@type":"Question","name":"Who usually likes Superior most?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who want this part of the region, but want the final choice to feel more polished, more clearly shaped, and less dependent on Boulder itself."}},{"@type":"Question","name":"Who usually moves away from Superior?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who realize they either still want Boulder more directly or want a broader, less exact answer like Longmont or Lafayette."}},{"@type":"Question","name":"When does Superior make more sense than Boulder?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants this part of the region strongly, but no longer needs the move to run through Boulder itself."}},{"@type":"Question","name":"When does Boulder still make more sense than Superior?","acceptedAnswer":{"@type":"Answer","text":"When the buyer cares enough about Boulder specifically that a nearby-city answer will still feel like the wrong fit."}},{"@type":"Question","name":"When does Louisville make more sense than Superior?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants a nearby-city answer that feels a little more settled and a little less shaped by polish or structure."}},{"@type":"Question","name":"When does Lafayette make more sense than Superior?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants a steadier middle-ground answer and does not need the move to feel quite as defined."}},{"@type":"Question","name":"When does Longmont make more sense than Superior?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants a broader practical answer and more room around the decision."}},{"@type":"Question","name":"What is this page really supposed to help me figure out?","acceptedAnswer":{"@type":"Answer","text":"Whether you want this part of the region to feel more polished, more self-contained, and more clearly defined than some of the other Boulder-area paths."}}]}],
      slug: "lyons-co-homes-for-sale",
    });
    const _injectedHtml_lyons = injectSeoHead(prerenderedShell, _seoBlock_lyons, _seoMeta_lyons.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "lyons-co-homes-for-sale.html"), _injectedHtml_lyons, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "lyons-co-homes-for-sale.html"), _injectedHtml_lyons, "utf-8");
    const written_lyons = readFileSync(resolve(serverPrerenderedDir, "lyons-co-homes-for-sale.html"), "utf-8");
    if (written_lyons.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for lyons-co-homes-for-sale");
    console.log("[prerender-all] Done: lyons-co-homes-for-sale");
  }

  // --- denver-condos ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-denver-condos.js"));
    const html = ssrMod.renderDenverCondosForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_denver_condos = SEO_METADATA_MAP["denver-condos-for-sale"];
    const _seoBlock_denver_condos = buildSeoHeadBlock({
      title: _seoMeta_denver_condos.title,
      description: _seoMeta_denver_condos.description,
      canonical: _seoMeta_denver_condos.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_denver_condos.breadcrumbs),
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Why does Lyons stay in the conversation for Boulder-area buyers?","acceptedAnswer":{"@type":"Answer","text":"Because it often gives buyers a more distinct and more self-defining answer once the usual Boulder-area paths stop feeling right."}},{"@type":"Question","name":"Is Lyons basically just what buyers choose when Boulder does not work?","acceptedAnswer":{"@type":"Answer","text":"No. For the right buyer, Lyons is not a fallback. It is a different kind of answer that works because it feels less tied to the usual Boulder-area comparison map."}},{"@type":"Question","name":"Who usually likes Lyons most?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who want this part of the region, but want the final choice to feel smaller, more distinct, and more clearly like its own place."}},{"@type":"Question","name":"Who usually moves away from Lyons?","acceptedAnswer":{"@type":"Answer","text":"Usually buyers who realize they either still want Boulder more directly or want a broader, steadier nearby-city answer like Longmont, Louisville, Lafayette, or Superior."}},{"@type":"Question","name":"When does Lyons make more sense than Boulder?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants this part of the region strongly, but no longer needs the move to run through Boulder itself."}},{"@type":"Question","name":"When does Boulder still make more sense than Lyons?","acceptedAnswer":{"@type":"Answer","text":"When the buyer cares enough about Boulder specifically that a more separate answer will still feel like the wrong fit."}},{"@type":"Question","name":"When does Longmont make more sense than Lyons?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants a broader practical answer and more room around the decision."}},{"@type":"Question","name":"When do Louisville or Lafayette make more sense than Lyons?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants a steadier nearby-city answer that still feels more connected to the usual Boulder-area map."}},{"@type":"Question","name":"When does Superior make more sense than Lyons?","acceptedAnswer":{"@type":"Answer","text":"Usually when the buyer wants the answer to feel more polished, more clearly shaped, and less distinct in this way."}},{"@type":"Question","name":"What is this page really supposed to help me figure out?","acceptedAnswer":{"@type":"Answer","text":"Whether you want this part of the region to feel smaller, more distinct, and more self-defining than the usual Boulder-area paths."}}]}],
      slug: "denver-condos-for-sale",
    });
    const _injectedHtml_denver_condos = injectSeoHead(prerenderedShell, _seoBlock_denver_condos, _seoMeta_denver_condos.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "denver-condos-for-sale.html"), _injectedHtml_denver_condos, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "denver-condos-for-sale.html"), _injectedHtml_denver_condos, "utf-8");
    const written_denver_condos = readFileSync(resolve(serverPrerenderedDir, "denver-condos-for-sale.html"), "utf-8");
    if (written_denver_condos.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for denver-condos");
    console.log("[prerender-all] Done: denver-condos");
  }

  // --- denver-townhomes ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-denver-townhomes.js"));
    const html = ssrMod.renderDenverTownhomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_denver_townhomes = SEO_METADATA_MAP["denver-townhomes-for-sale"];
    const _seoBlock_denver_townhomes = buildSeoHeadBlock({
      title: _seoMeta_denver_townhomes.title,
      description: _seoMeta_denver_townhomes.description,
      canonical: _seoMeta_denver_townhomes.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_denver_townhomes.breadcrumbs), _seoMeta_denver_townhomes.faqSchema],
      slug: "denver-townhomes-for-sale",
    });
    const _injectedHtml_denver_townhomes = injectSeoHead(prerenderedShell, _seoBlock_denver_townhomes, _seoMeta_denver_townhomes.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "denver-townhomes-for-sale.html"), _injectedHtml_denver_townhomes, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "denver-townhomes-for-sale.html"), _injectedHtml_denver_townhomes, "utf-8");
    const written_denver_townhomes = readFileSync(resolve(serverPrerenderedDir, "denver-townhomes-for-sale.html"), "utf-8");
    if (written_denver_townhomes.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for denver-townhomes");
    console.log("[prerender-all] Done: denver-townhomes");
  }

  // --- denver-luxury ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-denver-luxury.js"));
    const html = ssrMod.renderDenverLuxuryHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_denver_luxury = SEO_METADATA_MAP["denver-luxury-homes-for-sale"];
    const _seoBlock_denver_luxury = buildSeoHeadBlock({
      title: _seoMeta_denver_luxury.title,
      description: _seoMeta_denver_luxury.description,
      canonical: _seoMeta_denver_luxury.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_denver_luxury.breadcrumbs), _seoMeta_denver_luxury.faqSchema],
      slug: "denver-luxury-homes-for-sale",
    });
    const _injectedHtml_denver_luxury = injectSeoHead(prerenderedShell, _seoBlock_denver_luxury, _seoMeta_denver_luxury.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "denver-luxury-homes-for-sale.html"), _injectedHtml_denver_luxury, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "denver-luxury-homes-for-sale.html"), _injectedHtml_denver_luxury, "utf-8");
    const written_denver_luxury = readFileSync(resolve(serverPrerenderedDir, "denver-luxury-homes-for-sale.html"), "utf-8");
    if (written_denver_luxury.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for denver-luxury");
    console.log("[prerender-all] Done: denver-luxury");
  }

  // --- denver-new-construction ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-denver-new-construction.js"));
    const html = ssrMod.renderDenverNewConstructionHomes();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_denver_new_construction = SEO_METADATA_MAP["denver-new-construction-homes"];
    const _seoBlock_denver_new_construction = buildSeoHeadBlock({
      title: _seoMeta_denver_new_construction.title,
      description: _seoMeta_denver_new_construction.description,
      canonical: _seoMeta_denver_new_construction.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_denver_new_construction.breadcrumbs), _seoMeta_denver_new_construction.faqSchema],
      slug: "denver-new-construction-homes",
    });
    const _injectedHtml_denver_new_construction = injectSeoHead(prerenderedShell, _seoBlock_denver_new_construction, _seoMeta_denver_new_construction.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "denver-new-construction-homes.html"), _injectedHtml_denver_new_construction, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "denver-new-construction-homes.html"), _injectedHtml_denver_new_construction, "utf-8");
    const written_denver_new_construction = readFileSync(resolve(serverPrerenderedDir, "denver-new-construction-homes.html"), "utf-8");
    if (written_denver_new_construction.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for denver-new-construction");
    console.log("[prerender-all] Done: denver-new-construction");
  }

  // --- adams-county-vs-jefferson-county ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-adams-county-vs-jefferson-county.js"));
    const html = ssrMod.renderAdamsCountyVsJeffersonCounty();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_adams_county_vs_jefferson_county = SEO_METADATA_MAP["adams-county-vs-jefferson-county"];
    const _seoBlock_adams_county_vs_jefferson_county = buildSeoHeadBlock({
      title: _seoMeta_adams_county_vs_jefferson_county.title,
      description: _seoMeta_adams_county_vs_jefferson_county.description,
      canonical: _seoMeta_adams_county_vs_jefferson_county.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_adams_county_vs_jefferson_county.breadcrumbs), _seoMeta_adams_county_vs_jefferson_county.faqSchema],
      slug: "adams-county-vs-jefferson-county",
    });
    const _injectedHtml_adams_county_vs_jefferson_county = injectSeoHead(prerenderedShell, _seoBlock_adams_county_vs_jefferson_county, _seoMeta_adams_county_vs_jefferson_county.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "adams-county-vs-jefferson-county.html"), _injectedHtml_adams_county_vs_jefferson_county, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "adams-county-vs-jefferson-county.html"), _injectedHtml_adams_county_vs_jefferson_county, "utf-8");
    const written_adams_county_vs_jefferson_county = readFileSync(resolve(serverPrerenderedDir, "adams-county-vs-jefferson-county.html"), "utf-8");
    if (written_adams_county_vs_jefferson_county.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for adams-county-vs-jefferson-county");
    console.log("[prerender-all] Done: adams-county-vs-jefferson-county");
  }

  // --- douglas-county-vs-weld-county ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-douglas-county-vs-weld-county.js"));
    const html = ssrMod.renderDouglasCountyVsWeldCounty();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_douglas_county_vs_weld_county = SEO_METADATA_MAP["douglas-county-vs-weld-county"];
    const _seoBlock_douglas_county_vs_weld_county = buildSeoHeadBlock({
      title: _seoMeta_douglas_county_vs_weld_county.title,
      description: _seoMeta_douglas_county_vs_weld_county.description,
      canonical: _seoMeta_douglas_county_vs_weld_county.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_douglas_county_vs_weld_county.breadcrumbs), _seoMeta_douglas_county_vs_weld_county.faqSchema],
      slug: "douglas-county-vs-weld-county",
    });
    const _injectedHtml_douglas_county_vs_weld_county = injectSeoHead(prerenderedShell, _seoBlock_douglas_county_vs_weld_county, _seoMeta_douglas_county_vs_weld_county.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "douglas-county-vs-weld-county.html"), _injectedHtml_douglas_county_vs_weld_county, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "douglas-county-vs-weld-county.html"), _injectedHtml_douglas_county_vs_weld_county, "utf-8");
    const written_douglas_county_vs_weld_county = readFileSync(resolve(serverPrerenderedDir, "douglas-county-vs-weld-county.html"), "utf-8");
    if (written_douglas_county_vs_weld_county.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for douglas-county-vs-weld-county");
    console.log("[prerender-all] Done: douglas-county-vs-weld-county");
  }

  // --- boulder-vs-fort-collins ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-boulder-vs-fort-collins.js"));
    const html = ssrMod.renderBoulderVsFortCollins();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_boulder_vs_fort_collins = SEO_METADATA_MAP["boulder-vs-fort-collins"];
    const _seoBlock_boulder_vs_fort_collins = buildSeoHeadBlock({
      title: _seoMeta_boulder_vs_fort_collins.title,
      description: _seoMeta_boulder_vs_fort_collins.description,
      canonical: _seoMeta_boulder_vs_fort_collins.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_boulder_vs_fort_collins.breadcrumbs), _seoMeta_boulder_vs_fort_collins.faqSchema],
      slug: "boulder-vs-fort-collins",
    });
    const _injectedHtml_boulder_vs_fort_collins = injectSeoHead(prerenderedShell, _seoBlock_boulder_vs_fort_collins, _seoMeta_boulder_vs_fort_collins.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "boulder-vs-fort-collins.html"), _injectedHtml_boulder_vs_fort_collins, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "boulder-vs-fort-collins.html"), _injectedHtml_boulder_vs_fort_collins, "utf-8");
    const written_boulder_vs_fort_collins = readFileSync(resolve(serverPrerenderedDir, "boulder-vs-fort-collins.html"), "utf-8");
    if (written_boulder_vs_fort_collins.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for boulder-vs-fort-collins");
    console.log("[prerender-all] Done: boulder-vs-fort-collins");
  }

  // --- denver-market-report-2025 ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-denver-market-report-2025.js"));
    const html = ssrMod.renderDenverMarketReport2025();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_denver_market_report_2025 = SEO_METADATA_MAP["denver-real-estate-market-report-2025"];
    const _seoBlock_denver_market_report_2025 = buildSeoHeadBlock({
      title: _seoMeta_denver_market_report_2025.title,
      description: _seoMeta_denver_market_report_2025.description,
      canonical: _seoMeta_denver_market_report_2025.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_denver_market_report_2025.breadcrumbs)],
      slug: "denver-real-estate-market-report-2025",
    });
    const _injectedHtml_denver_market_report_2025 = injectSeoHead(prerenderedShell, _seoBlock_denver_market_report_2025, _seoMeta_denver_market_report_2025.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "denver-real-estate-market-report-2025.html"), _injectedHtml_denver_market_report_2025, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "denver-real-estate-market-report-2025.html"), _injectedHtml_denver_market_report_2025, "utf-8");
    const written_denver_market_report_2025 = readFileSync(resolve(serverPrerenderedDir, "denver-real-estate-market-report-2025.html"), "utf-8");
    if (written_denver_market_report_2025.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for denver-market-report-2025");
    console.log("[prerender-all] Done: denver-market-report-2025");
  }

  // --- denver-vs-colorado-springs ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-denver-vs-colorado-springs.js"));
    const html = ssrMod.renderDenverVsColoradoSprings();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    // SEO injection
    // === SEO_INJECTED ===
      const _seoBlock = buildSeoHeadBlock({
        title: 'Denver vs Colorado Springs | Colorado City Comparison for Home Buyers',
        description: 'Denver vs Colorado Springs comparison for home buyers. Compare neighborhoods, markets, lifestyle, commute, and cost to decide which Colorado city fits your move.',
        canonical: 'https://myrockhomes.com/denver-vs-colorado-springs',
        ogImage: OG_IMAGE_DEFAULT,
        schemas: [
          ...BASE_SCHEMAS,
          buildBreadcrumbSchema([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
            { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
            { "@type": "ListItem", position: 3, name: 'Denver vs Colorado Springs', item: 'https://myrockhomes.com/denver-vs-colorado-springs' },
          ]),
        ,
          { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            { "@type": "Question", "name": "How do buyers decide between Denver and Colorado Springs?", "acceptedAnswer": { "@type": "Answer", "text": "Buyers often compare Denver and Colorado Springs based on lifestyle, commute needs, housing preferences, budget, and which type of metro environment best fits their goals." } },
            { "@type": "Question", "name": "Is the housing experience the same in Denver and Colorado Springs?", "acceptedAnswer": { "@type": "Answer", "text": "No. The two markets differ in neighborhood patterns, housing types, commute structure, and how buyers evaluate tradeoffs between central areas, suburbs, and community layout." } },
            { "@type": "Question", "name": "Why do some buyers compare Denver and Colorado Springs before moving?", "acceptedAnswer": { "@type": "Answer", "text": "Buyers may compare the two cities to understand differences in pace, market options, lifestyle priorities, and how each location fits work, family, or long-term planning needs." } },
            { "@type": "Question", "name": "What should buyers evaluate besides home price when comparing Denver and Colorado Springs?", "acceptedAnswer": { "@type": "Answer", "text": "Buyers should also evaluate commute patterns, neighborhood fit, total ownership costs, access to amenities, housing stock, and long-term lifestyle preferences." } },
            { "@type": "Question", "name": "Why is local guidance helpful when comparing two Colorado markets?", "acceptedAnswer": { "@type": "Answer", "text": "Local guidance can help buyers understand practical tradeoffs, avoid oversimplified assumptions, and make more informed decisions based on how each market actually fits their needs." } }
          ] }],
        slug: 'denver-vs-colorado-springs',
      });
      const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, 'https://myrockhomes.com/denver-vs-colorado-springs');

      mkdirSync(distOutputDir, { recursive: true });
      writeFileSync(resolve(distOutputDir, "denver-vs-colorado-springs.html"), _injectedHtml, "utf-8");
      const srcOutputDir = resolve(ROOT, "server/prerendered");
      mkdirSync(srcOutputDir, { recursive: true });
      const srcOutputPath = resolve(srcOutputDir, "denver-vs-colorado-springs.html");
      writeFileSync(srcOutputPath, _injectedHtml, "utf-8");
    const written_denver_vs_colorado_springs = readFileSync(resolve(serverPrerenderedDir, "denver-vs-colorado-springs.html"), "utf-8");
    if (written_denver_vs_colorado_springs.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for denver-vs-colorado-springs");
    console.log("[prerender-all] Done: denver-vs-colorado-springs");
  }
  // --- platt-park ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-platt-park.js"));
    const html = ssrMod.renderPlattParkDenverHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_platt_park = SEO_METADATA_MAP["platt-park-denver-homes-for-sale"];
    const _seoBlock_platt_park = buildSeoHeadBlock({
      title: _seoMeta_platt_park.title,
      description: _seoMeta_platt_park.description,
      canonical: _seoMeta_platt_park.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_platt_park.breadcrumbs), _seoMeta_platt_park.faqSchema],
      slug: "platt-park-denver-homes-for-sale",
    });
    const _injectedHtml_platt_park = injectSeoHead(prerenderedShell, _seoBlock_platt_park, _seoMeta_platt_park.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "platt-park-denver-homes-for-sale.html"), _injectedHtml_platt_park, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "platt-park-denver-homes-for-sale.html"), _injectedHtml_platt_park, "utf-8");
    const written_platt_park = readFileSync(resolve(serverPrerenderedDir, "platt-park-denver-homes-for-sale.html"), "utf-8");
    if (written_platt_park.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for platt-park");
    console.log("[prerender-all] Done: platt-park");
  }
  // --- highland ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-highland.js"));
    const html = ssrMod.renderHighlandDenverHomesForSale();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_highland = SEO_METADATA_MAP["highland-denver-homes-for-sale"];
    const _seoBlock_highland = buildSeoHeadBlock({
      title: _seoMeta_highland.title,
      description: _seoMeta_highland.description,
      canonical: _seoMeta_highland.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_highland.breadcrumbs), _seoMeta_highland.faqSchema],
      slug: "highland-denver-homes-for-sale",
    });
    const _injectedHtml_highland = injectSeoHead(prerenderedShell, _seoBlock_highland, _seoMeta_highland.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "highland-denver-homes-for-sale.html"), _injectedHtml_highland, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "highland-denver-homes-for-sale.html"), _injectedHtml_highland, "utf-8");
    const written_highland = readFileSync(resolve(serverPrerenderedDir, "highland-denver-homes-for-sale.html"), "utf-8");
    if (written_highland.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for highland");
    console.log("[prerender-all] Done: highland");
  }
  // --- homepage (/) ----
  // SSR-render Home.tsx and inject body + SEO head.
  {
    const ssrMod_home = await import(resolve(ROOT, "dist/server/entry-server-home.js"));
    const homeBodyHtml = ssrMod_home.renderHome();
    const rawShell = readFileSync(resolve(ROOT, "dist/public/index.html"), "utf-8");
    const HP_PLACEHOLDER = '<div id="root"></div>';
    if (!rawShell.includes(HP_PLACEHOLDER)) throw new Error("[prerender-all] FAIL: root placeholder not found in shell");
    const prerenderedShell = rawShell.replace(HP_PLACEHOLDER, `<div id="root">${homeBodyHtml}</div>`);
    const _seoBlock = buildSeoHeadBlock({
      title: "Colorado Real Estate | My Rock Realty",
      description: "Strategic real estate guidance for Colorado buyers, sellers, and relocating families. Work with My Rock Realty \u2014 serving Colorado.",
      canonical: "https://myrockhomes.com/",
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [
        ...BASE_SCHEMAS,
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            { "@type": "Question", name: "What home buying programs are available in Colorado?", acceptedAnswer: { "@type": "Answer", text: "Colorado offers a range of national, state, and local programs designed to help eligible buyers reduce down payments, lower closing costs, and access financing options that may better fit their goals." } },
            { "@type": "Question", name: "How is working with My Rock Realty different from other agents?", acceptedAnswer: { "@type": "Answer", text: "Rob Baker brings a coaching-based approach shaped by 25+ years in sales and negotiations and 4.5 years as an Agent Coach & Consultant at Zillow." } },
            { "@type": "Question", name: "Can you help me if I'm moving to Colorado from another state?", acceptedAnswer: { "@type": "Answer", text: "Absolutely. Rob helps relocation clients understand the Colorado market, buying process, timing, and property-specific considerations so they can make a more informed decision." } },
            { "@type": "Question", name: "What if I need an agent in a state other than Colorado?", acceptedAnswer: { "@type": "Answer", text: "Rob has a trusted referral network of vetted agents in all 50 states." } },
            { "@type": "Question", name: "How does your seller strategy work?", acceptedAnswer: { "@type": "Answer", text: "Rob builds a customized selling plan around data-informed pricing, modern marketing, and strategic positioning." } },
            { "@type": "Question", name: "What is the Colorado Home Buying Workshop?", acceptedAnswer: { "@type": "Answer", text: "It's a free weekly educational session hosted by Rob for people interested in buying a home in Colorado. Visit ColoradoHomeBuyingWorkshop.com for details." } },
            { "@type": "Question", name: "Do you help with land purchases and investment properties?", acceptedAnswer: { "@type": "Answer", text: "Yes. Rob works with clients looking for land, move-up properties, and strategic real estate investments across Colorado." } },
          ],
        },
      ],
      slug: "homepage",
    });
    const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, "https://myrockhomes.com/");
    const distOutputDir = resolve(ROOT, "dist/prerendered");
    mkdirSync(distOutputDir, { recursive: true });
    writeFileSync(resolve(distOutputDir, "index.html"), _injectedHtml, "utf-8");
    const srcOutputDir = resolve(ROOT, "server/prerendered");
    mkdirSync(srcOutputDir, { recursive: true });
    writeFileSync(resolve(srcOutputDir, "index.html"), _injectedHtml, "utf-8");
    const written_homepage = readFileSync(resolve(srcOutputDir, "index.html"), "utf-8");
    const hp_rootNotEmpty = !written_homepage.includes('<div id="root"></div>');
    const hp_hasH1 = /<h1[\s>]/.test(written_homepage);
    if (!hp_rootNotEmpty) throw new Error("[prerender-all] FAIL: homepage root div still empty");
    if (!hp_hasH1) throw new Error("[prerender-all] FAIL: homepage H1 not found");
    if (!written_homepage.includes('<title ') && !written_homepage.includes('<title>')) throw new Error("[prerender-all] FAIL: no title tag in homepage output");
    console.log(`[prerender-all] Done: homepage (/) rootNotEmpty=${hp_rootNotEmpty} hasH1=${hp_hasH1}`);
  }
  // --- buying-in-lohi-denver ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-buying-in-lohi-denver.js"));
    const html = ssrMod.renderBuyingInLohiDenver();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });

    const _seoMeta_buying_in_lohi_denver = SEO_METADATA_MAP["buying-in-lohi-denver"];
    const _seoBlock_buying_in_lohi_denver = buildSeoHeadBlock({
      title: _seoMeta_buying_in_lohi_denver.title,
      description: _seoMeta_buying_in_lohi_denver.description,
      canonical: _seoMeta_buying_in_lohi_denver.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [
        ...BASE_SCHEMAS,
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": [
            { "@type": "Question", "name": "Is LoHi an official Denver neighborhood?", "acceptedAnswer": { "@type": "Answer", "text": "Officially, Denver uses Highland. LoHi is the shorthand people use for the Lower Highland part of that broader area." } },
            { "@type": "Question", "name": "Do people actually call it LoHi?", "acceptedAnswer": { "@type": "Answer", "text": "Yes. Visit Denver explicitly says \"LoHi to locals.\"" } },
            { "@type": "Question", "name": "Is LoHi the same as Highland?", "acceptedAnswer": { "@type": "Answer", "text": "Not exactly. Highland is the official neighborhood name. LoHi usually means the closer-in Lower Highland piece." } },
            { "@type": "Question", "name": "What kind of homes are common in LoHi?", "acceptedAnswer": { "@type": "Answer", "text": "Visit Denver describes Highland as having three districts, including Lower Highland, and local guides commonly describe LoHi around condos, townhomes, newer infill, and some detached homes." } },
            { "@type": "Question", "name": "What is the biggest mistake buyers make in LoHi?", "acceptedAnswer": { "@type": "Answer", "text": "Keeping it on the list just because the name sounds right." } },
            { "@type": "Question", "name": "Should I buy in LoHi or just near it?", "acceptedAnswer": { "@type": "Answer", "text": "That depends on whether you want LoHi itself or just what this part of Denver gives you." } }
          ]
        },
        buildBreadcrumbSchema(_seoMeta_buying_in_lohi_denver.breadcrumbs),
      ],
      slug: "buying-in-lohi-denver",
    });
    const _injectedHtml_buying_in_lohi_denver = injectSeoHead(prerenderedShell, _seoBlock_buying_in_lohi_denver, _seoMeta_buying_in_lohi_denver.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "buying-in-lohi-denver.html"), _injectedHtml_buying_in_lohi_denver, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "buying-in-lohi-denver.html"), _injectedHtml_buying_in_lohi_denver, "utf-8");
    const written_buying_in_lohi_denver = readFileSync(resolve(serverPrerenderedDir, "buying-in-lohi-denver.html"), "utf-8");
    if (written_buying_in_lohi_denver.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for buying-in-lohi-denver");
    console.log("[prerender-all] Done: buying-in-lohi-denver");
  }

  // --- wolf-ranch-colorado-springs-real-estate (existing guide) ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-wolf-ranch.js"));
    const renderedHtml = ssrMod.renderWolfRanchColoradoSpringsRealEstate();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${renderedHtml}</div>`);
    const _seoBlock = buildSeoHeadBlock({
      title: "Living in Wolf Ranch, Colorado Springs: Real Estate, Tradeoffs, and What It's Like",
      description: "Thinking about living in Wolf Ranch, Colorado Springs? Learn what Wolf Ranch is actually like, who it fits, the real tradeoffs, and how it compares with Briargate, Banning Lewis Ranch, and Cordera.",
      canonical: "https://myrockhomes.com/wolf-ranch-colorado-springs-real-estate/",
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [
        ...BASE_SCHEMAS,
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": [
            { "@type": "Question", "name": "What do buyers usually notice once they actually start driving Wolf Ranch?", "acceptedAnswer": { "@type": "Answer", "text": "Most buyers start seeing pretty quickly that Wolf Ranch feels newer, more active, and more built around the neighborhood itself than a lot of nearby north-side options. It usually gets easier to understand in person than it does online." } },
            { "@type": "Question", "name": "What makes Wolf Ranch different from Briargate?", "acceptedAnswer": { "@type": "Answer", "text": "Briargate is usually the broader all-around north-side choice. Wolf Ranch usually feels more like a newer neighborhood choice where the neighborhood itself is doing more of the work." } },
            { "@type": "Question", "name": "What kind of buyer usually ends up choosing Wolf Ranch?", "acceptedAnswer": { "@type": "Answer", "text": "Usually it is someone who wants the north side to feel newer, more active, and more neighborhood-driven, and likes the idea of trails, parks, and open space being part of everyday life." } },
            { "@type": "Question", "name": "Who usually moves on from Wolf Ranch?", "acceptedAnswer": { "@type": "Answer", "text": "Usually it is a buyer who wants the most established north-side feel, less of a planned-community setup, or a broader default answer." } },
            { "@type": "Question", "name": "Does Wolf Ranch feel newer than Briargate and Cordera?", "acceptedAnswer": { "@type": "Answer", "text": "Usually yes, especially compared with Briargate. Compared with Cordera, it often feels a little newer and a little more active in how it comes across." } },
            { "@type": "Question", "name": "Is Wolf Ranch mostly about the amenities?", "acceptedAnswer": { "@type": "Answer", "text": "Not only that, but the neighborhood itself is a real part of why people choose it. The trails, parks, lake, and open-space feel shape how it lives." } },
            { "@type": "Question", "name": "How does Wolf Ranch compare with Cordera?", "acceptedAnswer": { "@type": "Answer", "text": "Cordera usually feels a little more polished and settled. Wolf Ranch usually feels a little newer and more active. Both can work for similar buyers, but they usually do not land the same way in person." } },
            { "@type": "Question", "name": "Is Wolf Ranch a good relocation area?", "acceptedAnswer": { "@type": "Answer", "text": "Usually yes. It is one of the easier north-side areas to understand because the value is pretty clear once you see it: newer, active, planned, and easy to use." } },
            { "@type": "Question", "name": "What are the biggest tradeoffs that come with Wolf Ranch?", "acceptedAnswer": { "@type": "Answer", "text": "The biggest tradeoff is that it can feel more planned and less settled than some buyers want. If the newer, more active, planned feel is not a plus for you, it usually starts getting weaker." } },
            { "@type": "Question", "name": "Why does Wolf Ranch keep coming up for north-side buyers?", "acceptedAnswer": { "@type": "Answer", "text": "Because it solves a specific problem well. It gives buyers a newer north-side neighborhood where the neighborhood itself feels like part of the value." } }
          ]
        },
        buildBreadcrumbSchema([
          { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
          { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
          { "@type": "ListItem", position: 3, name: "Living in Wolf Ranch, Colorado Springs: Real Estate, Tradeoffs, and What It's Like", item: "https://myrockhomes.com/wolf-ranch-colorado-springs-real-estate/" },
        ]),
      ],
      slug: "wolf-ranch-colorado-springs-real-estate",
    });
    const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, "https://myrockhomes.com/wolf-ranch-colorado-springs-real-estate/");
  
    if (_injectedHtml.includes(PLACEHOLDER)) throw new Error("[prerender-all] FAIL: root still empty for wolf-ranch");
    writeFileSync(resolve(serverPrerenderedDir, "wolf-ranch-colorado-springs-real-estate.html"), _injectedHtml, "utf-8");
    writeFileSync(resolve(distPrerenderedDir, "wolf-ranch-colorado-springs-real-estate.html"), _injectedHtml, "utf-8");
    console.log("[prerender-all] Done: wolf-ranch");
  }

  // --- interquest-colorado-springs (existing guide) ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-interquest.js"));
    const renderedHtml = ssrMod.renderInterquestColoradoSprings();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${renderedHtml}</div>`);
    const canonical = "https://myrockhomes.com/interquest-colorado-springs/";
  
    const _seoBlock = buildSeoHeadBlock({
      title: "Living Near Interquest in Colorado Springs: What Buyers Should Know",
      description: "Interquest keeps coming up in north Colorado Springs searches. Here is what it actually means, who it matters to, and how it compares with Northgate, Briargate, and Flying Horse.",
      canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [
        ...BASE_SCHEMAS,
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": [
            { "@type": "Question", "name": "What do buyers usually mean when they say they want to be near Interquest?", "acceptedAnswer": { "@type": "Answer", "text": "Most of the time, they mean they want shopping, restaurants, entertainment, and everyday convenience on the north side. They usually do not mean Interquest is the only place they want to live. They mean they want that part of town to be easy to use." } },
            { "@type": "Question", "name": "Is Interquest a neighborhood in Colorado Springs?", "acceptedAnswer": { "@type": "Answer", "text": "Not really in the same way Briargate or Flying Horse are. Interquest is more useful as a location and convenience reference point on the north side." } },
            { "@type": "Question", "name": "Why does Interquest keep coming up when buyers look at Northgate and Flying Horse?", "acceptedAnswer": { "@type": "Answer", "text": "Because it helps explain the convenience side of that part of town. Buyers looking at Northgate or Flying Horse often want to know what is nearby for shopping, dining, entertainment, and normal day-to-day errands. Interquest is one of the main answers to that question." } },
            { "@type": "Question", "name": "Is Interquest the same thing as Northgate?", "acceptedAnswer": { "@type": "Answer", "text": "No. They are related, but they are not the same thing. Interquest is usually about shopping, restaurants, and convenience on that side of town. Northgate is more about where you would actually live. People bring them up together all the time, but they are not talking about the same thing." } },
            { "@type": "Question", "name": "Who should care most about being near Interquest?", "acceptedAnswer": { "@type": "Answer", "text": "Usually buyers who want the north side to feel easy and want shopping, restaurants, entertainment, and services nearby. It matters less to buyers who are choosing mainly for neighborhood identity and more to buyers who care about how daily errands and outings are going to work." } },
            { "@type": "Question", "name": "Is being near Interquest good for relocation buyers?", "acceptedAnswer": { "@type": "Answer", "text": "Usually yes, at least as an orientation tool. It helps relocation buyers understand one of the main convenience hubs on the north side. It should still be paired with a real residential comparison before they decide where to live." } },
            { "@type": "Question", "name": "Is Interquest close to the Air Force Academy?", "acceptedAnswer": { "@type": "Answer", "text": "Yes. It is part of the same general north-side conversation around the Academy, Northgate, and nearby areas, which is one reason it keeps coming up for buyers looking in that part of town." } },
            { "@type": "Question", "name": "Does Interquest have more shopping and entertainment than Northgate?", "acceptedAnswer": { "@type": "Answer", "text": "As a reference point, yes. That is usually the whole reason buyers talk about it. Interquest is more tied to shopping, restaurants, and entertainment. Northgate is more tied to the residential side of the decision." } },
            { "@type": "Question", "name": "Should buyers compare Interquest with Briargate?", "acceptedAnswer": { "@type": "Answer", "text": "Yes, but not as a one-to-one residential comparison. Briargate is the stronger residential-area conversation. Interquest is the stronger convenience conversation. The better comparison is usually Briargate versus Northgate or Briargate versus Flying Horse, with Interquest helping explain what is nearby." } },
            { "@type": "Question", "name": "What is the biggest mistake buyers make with Interquest?", "acceptedAnswer": { "@type": "Answer", "text": "Treating it like it answers the whole residential question. Usually it does not. It helps explain convenience. It does not replace choosing the right nearby neighborhood." } }
          ]
        },
        buildBreadcrumbSchema([
          { "@type": "ListItem", position: 1, name: "Home", item: "https://myrockhomes.com/" },
          { "@type": "ListItem", position: 2, name: "Colorado Springs", item: "https://myrockhomes.com/colorado-springs-co-homes-for-sale" },
          { "@type": "ListItem", position: 3, name: "Living Near Interquest in Colorado Springs: What Buyers Should Know", item: canonical },
        ]),
      ],
      slug: "interquest-colorado-springs",
    });
  
    const _injectedHtml = injectSeoHead(prerenderedShell, _seoBlock, canonical);
  
  
    if (_injectedHtml.includes(PLACEHOLDER)) throw new Error("[prerender-all] FAIL: root still empty for interquest-colorado-springs");
    writeFileSync(resolve(serverPrerenderedDir, "interquest-colorado-springs.html"), _injectedHtml, "utf-8");
    writeFileSync(resolve(distPrerenderedDir, "interquest-colorado-springs.html"), _injectedHtml, "utf-8");
    console.log("[prerender-all] Done: interquest-colorado-springs");
  }

  // --- buying-a-home-colorado ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-buying-a-home-colorado.js"));
    const html = ssrMod.renderBuyingAHomeColorado();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_buying_a_home_colorado = SEO_METADATA_MAP["buying-a-home-colorado"];
    const _seoBlock_buying_a_home_colorado = buildSeoHeadBlock({
      title: _seoMeta_buying_a_home_colorado.title,
      description: _seoMeta_buying_a_home_colorado.description,
      canonical: _seoMeta_buying_a_home_colorado.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_buying_a_home_colorado.breadcrumbs), _seoMeta_buying_a_home_colorado.faqSchema],
      slug: "buying-a-home-colorado",
    });
    const _injectedHtml_buying_a_home_colorado = injectSeoHead(prerenderedShell, _seoBlock_buying_a_home_colorado, _seoMeta_buying_a_home_colorado.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "buying-a-home-colorado.html"), _injectedHtml_buying_a_home_colorado, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "buying-a-home-colorado.html"), _injectedHtml_buying_a_home_colorado, "utf-8");
    const written_buying_a_home_colorado = readFileSync(resolve(serverPrerenderedDir, "buying-a-home-colorado.html"), "utf-8");
    if (written_buying_a_home_colorado.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for buying-a-home-colorado");
    console.log("[prerender-all] Done: buying-a-home-colorado");
  }
  // --- selling-a-home-in-colorado ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-selling-a-home-colorado.js"));
    const html = ssrMod.renderSellingAHomeColorado();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_selling_a_home_colorado = SEO_METADATA_MAP["selling-a-home-in-colorado"];
    const _seoBlock_selling_a_home_colorado = buildSeoHeadBlock({
      title: _seoMeta_selling_a_home_colorado.title,
      description: _seoMeta_selling_a_home_colorado.description,
      canonical: _seoMeta_selling_a_home_colorado.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_selling_a_home_colorado.breadcrumbs), _seoMeta_selling_a_home_colorado.faqSchema],
      slug: "selling-a-home-in-colorado",
    });
    const _injectedHtml_selling_a_home_colorado = injectSeoHead(prerenderedShell, _seoBlock_selling_a_home_colorado, _seoMeta_selling_a_home_colorado.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "selling-a-home-in-colorado.html"), _injectedHtml_selling_a_home_colorado, "utf-8");
    mkdirSync(distPrerenderedDir, { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "selling-a-home-in-colorado.html"), _injectedHtml_selling_a_home_colorado, "utf-8");
    const written_selling_a_home_colorado = readFileSync(resolve(serverPrerenderedDir, "selling-a-home-in-colorado.html"), "utf-8");
    if (written_selling_a_home_colorado.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for selling-a-home-in-colorado");
    console.log("[prerender-all] Done: selling-a-home-in-colorado");
  }
  // --- colorado-home-buying-workshop/resources/needs-wants-dreams ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-needs-wants-dreams.js"));
    const html = ssrMod.renderNeedsWantsDreams();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_needs_wants_dreams = SEO_METADATA_MAP["colorado-home-buying-workshop/resources/needs-wants-dreams"];
    const _seoBlock_needs_wants_dreams = buildSeoHeadBlock({
      title: _seoMeta_needs_wants_dreams.title,
      description: _seoMeta_needs_wants_dreams.description,
      canonical: _seoMeta_needs_wants_dreams.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_needs_wants_dreams.breadcrumbs)],
      slug: "colorado-home-buying-workshop/resources/needs-wants-dreams",
    });
    const _injectedHtml_needs_wants_dreams = injectSeoHead(prerenderedShell, _seoBlock_needs_wants_dreams, _seoMeta_needs_wants_dreams.canonical);
    mkdirSync(resolve(serverPrerenderedDir, "colorado-home-buying-workshop/resources"), { recursive: true });
    writeFileSync(resolve(serverPrerenderedDir, "colorado-home-buying-workshop/resources/needs-wants-dreams.html"), _injectedHtml_needs_wants_dreams, "utf-8");
    mkdirSync(resolve(distPrerenderedDir, "colorado-home-buying-workshop/resources"), { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "colorado-home-buying-workshop/resources/needs-wants-dreams.html"), _injectedHtml_needs_wants_dreams, "utf-8");
    const written_needs_wants_dreams = readFileSync(resolve(serverPrerenderedDir, "colorado-home-buying-workshop/resources/needs-wants-dreams.html"), "utf-8");
    if (written_needs_wants_dreams.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for needs-wants-dreams");
    console.log("[prerender-all] Done: colorado-home-buying-workshop/resources/needs-wants-dreams");
  }
  // --- colorado-home-buying-workshop/resources ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-workshop-resources.js"));
    const html = ssrMod.renderWorkshopResources();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_workshop_resources = SEO_METADATA_MAP["colorado-home-buying-workshop/resources"];
    const _seoBlock_workshop_resources = buildSeoHeadBlock({
      title: _seoMeta_workshop_resources.title,
      description: _seoMeta_workshop_resources.description,
      canonical: _seoMeta_workshop_resources.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_workshop_resources.breadcrumbs)],
      slug: "colorado-home-buying-workshop/resources",
    });
    const _injectedHtml_workshop_resources = injectSeoHead(prerenderedShell, _seoBlock_workshop_resources, _seoMeta_workshop_resources.canonical);
    mkdirSync(resolve(serverPrerenderedDir, "colorado-home-buying-workshop"), { recursive: true });
    writeFileSync(resolve(serverPrerenderedDir, "colorado-home-buying-workshop-resources.html"), _injectedHtml_workshop_resources, "utf-8");
    mkdirSync(resolve(distPrerenderedDir, "colorado-home-buying-workshop"), { recursive: true });
    writeFileSync(resolve(distPrerenderedDir, "colorado-home-buying-workshop-resources.html"), _injectedHtml_workshop_resources, "utf-8");
    const written_workshop_resources = readFileSync(resolve(serverPrerenderedDir, "colorado-home-buying-workshop-resources.html"), "utf-8");
    if (written_workshop_resources.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for workshop-resources");
    console.log("[prerender-all] Done: colorado-home-buying-workshop/resources");
  }

  // --- colorado-home-buying-workshop ---
  {
    const ssrMod = await import(resolve(ROOT, "dist/server/entry-server-workshop-draft.js"));
    const html = ssrMod.render();
    const prerenderedShell = shell.replace(PLACEHOLDER, `<div id="root">${html}</div>`);
    mkdirSync(serverPrerenderedDir, { recursive: true });
    const _seoMeta_workshop = SEO_METADATA_MAP["colorado-home-buying-workshop"];
    const _seoBlock_workshop = buildSeoHeadBlock({
      title: _seoMeta_workshop.title,
      description: _seoMeta_workshop.description,
      canonical: _seoMeta_workshop.canonical,
      ogImage: OG_IMAGE_DEFAULT,
      schemas: [...BASE_SCHEMAS, buildBreadcrumbSchema(_seoMeta_workshop.breadcrumbs), _seoMeta_workshop.faqSchema],
      slug: "colorado-home-buying-workshop",
    });
    const _injectedHtml_workshop = injectSeoHead(prerenderedShell, _seoBlock_workshop, _seoMeta_workshop.canonical);
    writeFileSync(resolve(serverPrerenderedDir, "colorado-home-buying-workshop.html"), _injectedHtml_workshop, "utf-8");
    writeFileSync(resolve(distPrerenderedDir, "colorado-home-buying-workshop.html"), _injectedHtml_workshop, "utf-8");
    const written_workshop = readFileSync(resolve(serverPrerenderedDir, "colorado-home-buying-workshop.html"), "utf-8");
    if (written_workshop.includes('<div id="root"></div>')) throw new Error("[prerender-all] FAIL: root still empty for colorado-home-buying-workshop");
    console.log("[prerender-all] Done: colorado-home-buying-workshop");
  }
  console.log("[prerender-all] All 114 routes complete.");

  // Copy Buying Buddy foundation pages (not in prerender pipeline) to dist/prerendered/
  // These are standalone HTML files that must exist in dist for production route handlers.
  const foundationPages = ["listing-details", "listing-results"];
  for (const slug of foundationPages) {
    const srcFile = resolve(serverPrerenderedDir, `${slug}.html`);
    const distFile = resolve(distPrerenderedDir, `${slug}.html`);
    if (existsSync(srcFile)) {
      mkdirSync(distPrerenderedDir, { recursive: true });
      copyFileSync(srcFile, distFile);
      console.log(`[prerender-all] Copied foundation page: ${slug}.html`);
    } else {
      console.warn(`[prerender-all] WARNING: foundation page not found: ${srcFile}`);
    }
  }
}

prerenderAll().catch((err) => {
  console.error("[prerender-all] FAILED:", err.message);
  process.exit(1);
});
