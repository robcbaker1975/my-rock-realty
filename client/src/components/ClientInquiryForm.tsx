import { useEffect, useState } from "react";
import LeadForm from "./LeadForm";
import type { FormVariant } from "@/lib/formVariants";

/** Render a useful crawlable fallback before client providers are available. */
export default function ClientInquiryForm({variant, source, title, tourPackage, onTourPackageChange}: {variant:FormVariant; source:string; title:string; tourPackage?:string; onTourPackageChange?:(value:string)=>void}) {
  const [mounted,setMounted] = useState(false);
  useEffect(()=>setMounted(true),[]);
  return (
    <div className="mt-10 w-full max-w-xl rounded-xl border border-white/20 bg-white/5 p-5 sm:p-8" data-inquiry-form={variant}>
      {mounted ? <LeadForm variant={variant} source={source} titleOverride={title} tourPackage={tourPackage} onTourPackageChange={onTourPackageChange} dark /> : (
        <div>
          <h3 className="text-white text-xl font-semibold mb-3">{title}</h3>
          <p className="text-white/80">Use the inquiry form when the page loads, or <a className="text-gold underline" href="/#contact">contact My Rock Realty directly</a>.</p>
        </div>
      )}
    </div>
  );
}
