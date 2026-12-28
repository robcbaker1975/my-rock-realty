import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { INDEXABLE_PATHS } from "../client/src/lib/seo/canonicalPaths";
import { buildCanonicalUrl } from "../client/src/lib/seo/metadata";
const origin="https://myrockhomes.com";
describe("browser canonical and sitemap parity",()=>{
  const xml=readFileSync("client/public/sitemap.xml","utf8");
  const locs=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
  it("uses exact sitemap spellings without duplicate normalized routes",()=>{
    expect(INDEXABLE_PATHS.map(p=>origin+p)).toEqual(locs);
    expect(new Set(INDEXABLE_PATHS.map(p=>p.replace(/\/+$/,"")||"/")).size).toBe(locs.length);
  });
  it.each(locs)("canonicalizes browser variants of %s",url=>{
    const p=new URL(url).pathname;
    expect(buildCanonicalUrl({canonicalUrl:url})).toBe(url);
    expect(buildCanonicalUrl({path:p.replace(/\/+$/,"")||"/"})).toBe(url);
    expect(buildCanonicalUrl({path:(p.replace(/\/+$/,"")||"")+"/"})).toBe(url);
  });
  it("preserves alternate tenant and unindexed route policies",()=>{
    expect(buildCanonicalUrl({path:"/listing-results"})).toBe(origin+"/listing-results");
    expect(buildCanonicalUrl({path:"/parker-co-homes-for-sale"},{siteUrl:"https://other.example"})).toBe("https://other.example/parker-co-homes-for-sale");
  });
});