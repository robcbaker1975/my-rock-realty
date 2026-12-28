import ClientInquiryForm from "./ClientInquiryForm";
export default function MarketInquiry({ market }: {market: string}) {
  return <section id="market-inquiry" className="bg-charcoal py-12 sm:py-16 scroll-mt-24">
    <div className="container max-w-3xl">
      <h2 className="text-2xl sm:text-3xl font-bold text-cream">Plan your {market} home purchase</h2>
      <p className="text-cream/80 mt-3 max-w-xl">Share your target area, budget range and timing if known. Rob can help you compare options and discuss listing alerts. No automatic subscription is created by this inquiry.</p>
      <ClientInquiryForm variant="buyer" source={market + " Market Guide"} title={"Request " + market + " buyer guidance"} />
      <a href="/listing-results" className="mt-5 inline-flex text-gold underline underline-offset-4">Search Colorado listings — choose your area</a>
    </div>
  </section>;
}
