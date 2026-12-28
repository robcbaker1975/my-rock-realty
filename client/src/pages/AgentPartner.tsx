/**
 * Direct-link Colorado agent recruiting / partnership page.
 * Keep excluded from public navigation and sitemap.
 */
import SeoHead from "@/components/seo/SeoHead";
import ClientInquiryForm from "@/components/ClientInquiryForm";
import Navbar from "@/components/Navbar";
import { ArrowRight, BookOpen, Globe, Users, BarChart3 } from "lucide-react";

const benefits = [
  {icon:BookOpen,title:"Coaching that builds real skills",body:"Develop a repeatable approach to prospecting, consultations, pricing, negotiations and serving clients. Learn from Rob Baker's experience as a broker and former Zillow agent coach and consultant."},
  {icon:BarChart3,title:"Lead intelligence and follow-up",body:"Explore the brokerage's developing property intelligence, prioritization and CRM tools. The goal is better preparation and organized follow-up, not a promise of leads, listings or income."},
  {icon:Globe,title:"A website built around your business",body:"Explore personalized branding, buyer and seller inquiry paths and market content. Available features, website access and individual terms are agreed before setup."},
  {icon:Users,title:"Selective, collaborative growth",body:"We're focused on a small team, practical support and a clear client-service standard. We'll discuss the fit, expectations and economics individually."},
];
const steps = [
  {title:"Start a conversation",body:"Tell us about your experience, market and goals."},
  {title:"Explore the fit",body:"Discuss your business plan, coaching needs, technology and proposed brokerage terms."},
  {title:"Agree on the details",body:"If we both decide to move forward, confirm affiliation, responsibilities and permissions in writing."},
  {title:"Build your launch plan",body:"Plan onboarding, practice sessions, CRM access and website setup after review and approval."},
];

export default function AgentPartner() {
  return (
    <div className="hub-page min-h-screen bg-cream font-body">
      <Navbar compact />
      <SeoHead metadata={{title:"Colorado Agent Partnership | My Rock Realty",description:"Explore brokerage affiliation, personalized coaching and website support with My Rock Realty, LLC.",robots:{index:false,follow:false}}} schema={[]} />
      <main>
        <section className="bg-charcoal text-cream pt-28 pb-12 sm:pt-36 sm:pb-20">
          <div className="container max-w-5xl">
            <p className="text-gold font-display text-sm font-semibold mb-4">My Rock Realty, LLC · Colorado</p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight max-w-3xl mb-5">Build a stronger real estate business. You don't have to figure it out alone.</h1>
            <p className="max-w-2xl text-cream/80 text-lg leading-relaxed mb-7">Explore a brokerage built around practical coaching, technology and client service — whether you're getting started or ready to build a more consistent business.</p>
            <a href="#agent-inquiry" className="inline-flex items-center gap-2 min-h-12 rounded bg-gold px-6 py-3 text-charcoal font-semibold">Request a conversation <ArrowRight className="w-5 h-5" /></a>
            <p className="text-cream/65 text-sm mt-4">Direct inquiry only. No obligation to join.</p>
          </div>
        </section>
        <section className="py-12 sm:py-16">
          <div className="container max-w-5xl">
            <h2 className="font-display text-3xl font-bold text-charcoal mb-7">What we're building for agents</h2>
            <div className="grid sm:grid-cols-2 gap-5">
              {benefits.map(({icon:Icon,title,body}) => <article key={title} className="rounded-xl bg-white border border-charcoal/10 p-6"><Icon className="w-7 h-7 text-gold-dark mb-3" aria-hidden="true"/><h3 className="font-display font-bold text-xl text-charcoal mb-2">{title}</h3><p className="text-charcoal/75 leading-relaxed">{body}</p></article>)}
            </div>
            <div className="flex flex-wrap gap-5 mt-7 text-charcoal">
              <a className="font-semibold underline underline-offset-4" href="/">Explore our brokerage website</a>
              <a className="font-semibold underline underline-offset-4" href="/real-estate-coaching">Interested in coaching only?</a>
            </div>
          </div>
        </section>
        <section className="bg-white py-12 sm:py-16">
          <div className="container max-w-5xl">
            <h2 className="font-display text-3xl font-bold text-charcoal mb-7">How to get started</h2>
            <ol className="grid sm:grid-cols-2 gap-6">
              {steps.map(({title,body})=><li key={title} className="border-l-2 border-gold pl-5"><h3 className="font-display font-semibold text-lg mb-2">{title}</h3><p className="text-charcoal/75 leading-relaxed">{body}</p></li>)}
            </ol>
          </div>
        </section>
        <section id="agent-inquiry" className="scroll-mt-24 bg-charcoal text-cream py-12 sm:py-16">
          <div className="container max-w-5xl grid md:grid-cols-2 gap-8 items-start">
            <div>
              <h2 className="font-display font-bold text-3xl mb-4">Let's talk about your next step.</h2>
              <p className="text-cream/80 leading-relaxed mb-5">Interested in joining My Rock Realty or exploring website support on its own? Tell us which conversation you want. We'll review your request individually.</p>
              <p className="text-sm text-cream/65 leading-relaxed">Technology features are subject to availability, applicable agreements and approval. No license, affiliation, website, income or account is granted by completing this form.</p>
            </div>
            <ClientInquiryForm variant="agent" source="For Colorado Agents" title="Start a Conversation" />
          </div>
        </section>
      </main>
      <footer className="bg-charcoal border-t border-white/10 py-6"><div className="container text-center text-cream/70 text-sm">My Rock Realty, LLC · <a className="underline" href="/privacy">Privacy</a> · <a className="underline" href="/terms">Terms</a></div></footer>
    </div>
  );
}
