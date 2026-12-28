import { ArrowRight } from "lucide-react";
const regions: [string, [string,string][]][] = [
  [
    "Denver & nearby communities",
    [
      [
        "Denver",
        "/denver-homes-for-sale/"
      ],
      [
        "Parker",
        "/parker-co-homes-for-sale/"
      ],
      [
        "Douglas County",
        "/douglas-co-homes-for-sale/"
      ],
      [
        "Castle Rock",
        "/castle-rock-co-homes-for-sale/"
      ],
      [
        "Highlands Ranch",
        "/highlands-ranch-co-homes-for-sale/"
      ],
      [
        "Littleton",
        "/littleton-co-homes-for-sale/"
      ],
      [
        "Arvada",
        "/arvada-co-homes-for-sale/"
      ],
      [
        "Golden",
        "/golden-homes-for-sale/"
      ]
    ]
  ],
  [
    "Boulder area",
    [
      [
        "Boulder",
        "/boulder-homes-for-sale/"
      ],
      [
        "Longmont",
        "/longmont-co-homes-for-sale/"
      ],
      [
        "Lafayette",
        "/lafayette-co-homes-for-sale/"
      ],
      [
        "Louisville",
        "/louisville-co-homes-for-sale/"
      ],
      [
        "Niwot",
        "/niwot-co-real-estate/"
      ]
    ]
  ],
  [
    "Colorado Springs area",
    [
      [
        "Colorado Springs",
        "/colorado-springs-co-homes-for-sale"
      ],
      [
        "Monument",
        "/monument-co-real-estate/"
      ],
      [
        "Falcon",
        "/falcon-co-real-estate/"
      ],
      [
        "Peyton",
        "/peyton-co-real-estate/"
      ],
      [
        "Black Forest",
        "/black-forest-co-real-estate/"
      ],
      [
        "Fountain",
        "/fountain-co-real-estate/"
      ]
    ]
  ],
  [
    "Northern Colorado",
    [
      [
        "Fort Collins",
        "/fort-collins-co-homes-for-sale/"
      ],
      [
        "Loveland",
        "/loveland-co-homes-for-sale/"
      ],
      [
        "Windsor",
        "/windsor-co-real-estate/"
      ],
      [
        "Timnath",
        "/timnath-co-real-estate/"
      ],
      [
        "Wellington",
        "/wellington-co-real-estate/"
      ],
      [
        "Greeley",
        "/greeley-co-homes-for-sale/"
      ]
    ]
  ]
];
export default function MarketDirectory() {
  return (
    <section id="colorado-markets" className="bg-white py-12 sm:py-20 scroll-mt-24">
      <div className="container max-w-6xl">
        <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-3">Explore Colorado real estate by area</h2>
        <p className="text-charcoal/75 max-w-2xl mb-8">Compare local home-buying guides, nearby communities and market considerations before you narrow your search.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {regions.map(([region, links]) => (
            <div key={region} className="border border-charcoal/15 rounded-xl p-5 bg-cream/40">
              <h3 className="font-semibold text-lg text-charcoal mb-4">{region}</h3>
              <ul className="space-y-1">
                {links.map(([label, href]) => <li key={href}><a href={href} className="flex items-center justify-between gap-2 min-h-10 text-charcoal font-medium hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{label}<ArrowRight size={14} className="shrink-0 text-gold-dark" aria-hidden="true" /></a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <a href="/listing-results" className="mt-7 inline-flex gap-2 items-center bg-gold text-charcoal font-semibold rounded px-5 py-3">Search Colorado homes <ArrowRight size={16} aria-hidden="true" /></a>
      </div>
    </section>
  );
}
