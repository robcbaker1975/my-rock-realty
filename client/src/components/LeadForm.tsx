import { WEBSITE_SMS_DISCLOSURE_VERSION, WEBSITE_SMS_TRANSACTIONAL_COPY, WEBSITE_SMS_MARKETING_COPY } from "@shared/websiteConsent";
/**
 * LeadForm.tsx
 * Reusable on-site lead capture form for myrockhomes.com.
 *
 * Supports 10 form variants via the `variant` prop:
 *   buyer | seller | relocation | pcs | rental | pcsTour | workshop | referral | coaching | agent
 *
 * All variants share:
 * - One shared submission path (trpc.contact.submit)
 * - Hidden source-aware fields (form_type, source, page_url, page_title, utm_*, referrer, timestamp)
 * - Consistent styling matching the site's design system
 *
 * Usage:
 *   <LeadForm variant="buyer" source="Denver Homes for Sale" />
 *   <LeadForm variant="pcs" source="Military Relocation" />
 *   <LeadForm variant="agent" source="For Colorado Agents" />
 *
 * Do not add new variants here without updating formVariants.ts and the server schema.
 */

import { useState, useRef, useId, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { collectLeadMetadata } from "@/lib/leadMetadata";
import { FORM_VARIANTS, type FormVariant } from "@/lib/formVariants";
import { AGENT_INTERESTS, AGENT_LICENSE_STATES, AGENT_TIMELINES, agentInquiryType, agentInquiryDetails } from "../../../shared/agentRecruiting";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle, Loader2 } from "lucide-react";

interface LeadFormProps {
  /** Which form variant to render */
  variant: FormVariant;
  /**
   * Human-readable source label for attribution.
   * Should match the page name, e.g. "Denver Homes for Sale", "Coaching", "Military Relocation"
   */
  source: string;
  /** Optional override for the form title */
  titleOverride?: string;
  /** Optional override for the form subtitle */
  subtitleOverride?: string;
  /** Optional CSS class for the outer container */
  className?: string;
  /**
   * Set to true when the form is placed on a dark background (bg-charcoal).
   * Switches title, subtitle, and label text to cream-toned colors for readability.
   */
  dark?: boolean;
  tourPackage?: string;
  onTourPackageChange?: (value: string) => void;
}

/** Collect UTM params and referrer from the current browser context */
export default function LeadForm({
  variant,
  source,
  titleOverride,
  subtitleOverride,
  className = "",
  dark = false,
  tourPackage = "",
  onTourPackageChange,
}: LeadFormProps) {
  const config = FORM_VARIANTS[variant];
  const formId = useId();
  const submitting = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const focusResult = useRef(false);

  // Visible field state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [tourArea, setTourArea] = useState("");
  const [tourTimeframe, setTourTimeframe] = useState("");
  const [tourMode, setTourMode] = useState("");
  const isTour = variant === "rental" || variant === "pcsTour";
  // Buyer
  const [propertyType, setPropertyType] = useState("");
  const [moveDirection, setMoveDirection] = useState("");
  const [moveDestination, setMoveDestination] = useState("");
  const [moveTimeline, setMoveTimeline] = useState("");
  // Seller
  const [propertyAddress, setPropertyAddress] = useState("");
  const [sellingTimeline, setSellingTimeline] = useState("");
  const [listingStatus, setListingStatus] = useState("");
  // PCS
  const [branch, setBranch] = useState("");
  const [baseDutyStation, setBaseDutyStation] = useState("");
  const [pcsTimeline, setPcsTimeline] = useState("");
  // Workshop
  const [workshopInterest, setWorkshopInterest] = useState("");
  // Referral
  const [referralNeed, setReferralNeed] = useState("");
  const [referralMarket, setReferralMarket] = useState("");
  // Coaching / Agent
  const [experienceLevel, setExperienceLevel] = useState("");
  const [coachingInterest, setCoachingInterest] = useState("");
  const [marketsOfInterest, setMarketsOfInterest] = useState("");
  const [agentInterest, setAgentInterest] = useState("");
  const [agentLicense, setAgentLicense] = useState("");
  const [agentTimeline, setAgentTimeline] = useState("");

  // SMS consent state
  const [smsTransactionalConsent, setSmsTransactionalConsent] = useState(false);
  const [smsMarketingConsent, setSmsMarketingConsent] = useState(false);

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const contactMutation = trpc.contact.submit.useMutation({
    onSuccess: () => {
      // Return focus only if it was still in this form (or fell to the body
      // when the submit button was disabled). Do not steal focus elsewhere.
      const active = document.activeElement;
      focusResult.current = active === document.body || !!formRef.current?.contains(active);
      setSubmitted(true);
      setError(null);
    },
    onError: (err) => {
      submitting.current = false;
      setError(err.message || "Receipt could not be confirmed. Please contact My Rock Realty directly before resubmitting.");
    },
  });

  useEffect(() => {
    if (submitted && focusResult.current) resultRef.current?.focus();
  }, [submitted]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting.current || contactMutation.isPending || submitted) return;
    setError(null);
    if (!name.trim() || !email.trim()) { setError("Please enter your name and email."); return; }
    submitting.current = true;

    const meta = collectLeadMetadata();

    // Build interests array from variant-specific fields
    const interests: string[] = [];
    if (isTour) {
      if (tourArea.trim()) interests.push(`Preferred area (self-reported): ${tourArea.trim()}`);
      if (tourTimeframe.trim()) interests.push(`Housing timeframe (self-reported): ${tourTimeframe.trim()}`);
      if (tourMode) interests.push(`Requested tour format (subject to availability): ${tourMode}`);
      if (tourPackage) interests.push(`Requested package (not booked): ${tourPackage}`);
    }
    if (propertyType) interests.push(`Property Type: ${propertyType}`);
    if (variant === "relocation") {
      if (moveDirection) interests.push(`Move direction (self-reported): ${moveDirection}`);
      if (moveDestination.trim()) interests.push(`Destination (self-reported): ${moveDestination.trim()}`);
      if (moveTimeline) interests.push(`Move timeline (self-reported): ${moveTimeline}`);
    }
    if (propertyAddress) interests.push(`Property Address/Area: ${propertyAddress}`);
    if (sellingTimeline) interests.push(`Selling Timeline: ${sellingTimeline}`);
    if (variant === "seller") interests.push(`Listing status (self-reported; verification required): ${listingStatus || "Not provided"}`);
    if (branch) interests.push(`Branch: ${branch}`);
    if (baseDutyStation) interests.push(`Base/Duty Station: ${baseDutyStation}`);
    if (pcsTimeline) interests.push(`PCS Timeline: ${pcsTimeline}`);
    if (workshopInterest) interests.push(`Workshop Interest: ${workshopInterest}`);
    if (referralNeed) interests.push(`Referral Need: ${referralNeed}`);
    if (referralMarket) interests.push(`Referral Market: ${referralMarket}`);
    if (experienceLevel) interests.push(`Experience Level: ${experienceLevel}`);
    if (coachingInterest) interests.push(`Coaching Interest: ${coachingInterest}`);
    if (marketsOfInterest) interests.push(`Markets of Interest: ${marketsOfInterest}`);

    if (variant === "agent") interests.push(...agentInquiryDetails(agentInterest,agentLicense,agentTimeline));
    const formType = variant === "agent" ? agentInquiryType(agentInterest) : config.form_type;

    // Build the full payload including hidden source-aware fields
    const payload = {
      name,
      email,
      phone: phone || undefined,
      type: formType,
      interests,
      message: message || undefined,
      source,
      // Hidden attribution fields — packed into the message for v1 email delivery
      // In a future GHL direct integration pass, these will map to GHL contact fields
      form_type: formType,
      ...meta,
      consentDisclosureVersion: WEBSITE_SMS_DISCLOSURE_VERSION,
      // SMS consent values — only included when the variant shows the respective checkbox
      smsTransactionalConsent: config.smsConsent.transactional ? smsTransactionalConsent : undefined,
      smsMarketingConsent: config.smsConsent.marketing ? smsMarketingConsent : undefined,
    };

    contactMutation.mutate(payload);
  }

  if (submitted) {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className={`flex flex-col items-center justify-center py-10 text-center ${className}`}>
        <CheckCircle className="w-12 h-12 text-[#C9A96E] mb-4" />
        <p className={`text-lg font-semibold ${dark ? "text-[#F5F0EB]" : "text-[#292524]"}`}>{config.successMessage}</p>
      </div>
    );
  }

  const title = titleOverride ?? config.title;
  const subtitle = subtitleOverride ?? config.subtitle;
  const f = config.fields;

  return (
    <form ref={formRef} onSubmit={handleSubmit} data-dark={dark} className={`website-lead-form flex flex-col gap-4 ${dark ? "text-[#F5F0EB]" : ""} ${className}`}>
      {title && (
        <div className="mb-2">
          <h3 className={`text-xl font-semibold ${dark ? "text-[#F5F0EB]" : "text-[#292524]"}`}>{title}</h3>
          {subtitle && <p className={`text-sm mt-1 ${dark ? "text-[#F5F0EB]/70" : "text-[#6b6560]"}`}>{subtitle}</p>}
        </div>
      )}

      {/* Name */}
      <div className="flex flex-col gap-1">
        <Label htmlFor={`${formId}-name`}>Name <span className="text-red-500">*</span></Label>
        <Input
          id={`${formId}-name`}
          maxLength={200}
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          required
          placeholder="Your full name"
          autoComplete="name"
        />
      </div>

      {/* Email */}
      <div className="flex flex-col gap-1">
        <Label htmlFor={`${formId}-email`}>Email <span className="text-red-500">*</span></Label>
        <Input
          id={`${formId}-email`}
          maxLength={254}
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          placeholder="your@email.com"
          autoComplete="email"
        />
      </div>

      {/* Phone */}
      {f.phone && (
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${formId}-phone`}>Phone</Label>
          <Input
            id={`${formId}-phone`}
            maxLength={64}
            type="tel"
            value={phone}
            onChange={e => { setPhone(e.target.value); setSmsTransactionalConsent(false); setSmsMarketingConsent(false); }}
            placeholder="(720) 000-0000"
            autoComplete="tel"
          />
        </div>
      )}

      {isTour && (
        <>
          <div className="flex flex-col gap-1">
            <Label htmlFor={`${formId}-tour-area`}>Preferred City / Area</Label>
            <Input id={`${formId}-tour-area`} maxLength={200} value={tourArea} onChange={e => setTourArea(e.target.value)} placeholder="e.g. Denver, Colorado Springs" />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor={`${formId}-tour-timeframe`}>Housing Timeframe</Label>
            <Input id={`${formId}-tour-timeframe`} maxLength={200} value={tourTimeframe} onChange={e => setTourTimeframe(e.target.value)} placeholder="e.g. Within 30 days" />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor={`${formId}-tour-mode`}>Preferred Tour Format</Label>
            <select id={`${formId}-tour-mode`} className="min-h-12 rounded-md border border-input bg-white px-3 text-base text-charcoal" value={tourMode} onChange={e => setTourMode(e.target.value)}>
              <option value="">Not sure yet</option>
              <option>In person</option><option>Virtual or recorded</option><option>Either</option>
            </select>
          </div>
          {onTourPackageChange && <div className="flex flex-col gap-1">
            <Label htmlFor={`${formId}-tour-package`}>Package of Interest</Label>
            <select id={`${formId}-tour-package`} className="min-h-12 rounded-md border border-input bg-white px-3 text-base text-charcoal" value={tourPackage} onChange={e => onTourPackageChange(e.target.value)}>
              <option value="">Help me choose</option>
              <option>1 Showing Day</option><option>2 Showing Days</option><option>3 Showing Days</option>
            </select>
          </div>}
          <p className={`text-sm ${dark ? "text-cream/80" : "text-charcoal/70"}`}>No payment or booking is made by submitting. Please do not include financial, military orders, screening or identity documents.</p>
        </>
      )}

      {/* Civilian relocation: optional, self-reported planning details */}
      {variant === "relocation" && (
        <>
          <div className="flex flex-col gap-1">
            <Label htmlFor={`${formId}-move-direction`}>Where are you moving?</Label>
            <Select value={moveDirection} onValueChange={setMoveDirection}>
              <SelectTrigger id={`${formId}-move-direction`}><SelectValue placeholder="Choose a direction" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Into Colorado">Into Colorado</SelectItem>
                <SelectItem value="Within Colorado">Within Colorado</SelectItem>
                <SelectItem value="Outside Colorado">Outside Colorado — referral assistance</SelectItem>
                <SelectItem value="Undecided">Still deciding</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor={`${formId}-move-destination`}>Destination city and state (if known)</Label>
            <Input id={`${formId}-move-destination`} value={moveDestination} maxLength={200} onChange={e => setMoveDestination(e.target.value)} placeholder="e.g. Colorado Springs, CO" />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor={`${formId}-move-timeline`}>Move timeline</Label>
            <Select value={moveTimeline} onValueChange={setMoveTimeline}>
              <SelectTrigger id={`${formId}-move-timeline`}><SelectValue placeholder="Select a timeline" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Within 30 days">Within 30 days</SelectItem>
                <SelectItem value="1–3 months">1–3 months</SelectItem>
                <SelectItem value="3–6 months">3–6 months</SelectItem>
                <SelectItem value="6+ months">6+ months</SelectItem>
                <SelectItem value="Undecided">Still deciding</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </>
      )}

      {/* Buyer: Property Type */}
      {f.propertyType && (
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${formId}-property-type`}>Property Type</Label>
          <Select value={propertyType} onValueChange={setPropertyType}>
            <SelectTrigger id={`${formId}-property-type`}>
              <SelectValue placeholder="Select property type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Residential">Residential</SelectItem>
              <SelectItem value="Land">Land</SelectItem>
              <SelectItem value="Investment">Investment</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Seller: Property Address or Area */}
      {f.propertyAddress && (
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${formId}-property-address`}>Property Address or Area</Label>
          <Input
            id={`${formId}-property-address`}
            type="text"
            value={propertyAddress}
            onChange={e => setPropertyAddress(e.target.value)}
            placeholder="e.g. 123 Main St, Denver or South Denver area"
          />
        </div>
      )}

      {/* Seller: Selling Timeline */}
      {f.sellingTimeline && (
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${formId}-selling-timeline`}>Selling Timeline</Label>
          <Select value={sellingTimeline} onValueChange={setSellingTimeline}>
            <SelectTrigger id={`${formId}-selling-timeline`}>
              <SelectValue placeholder="When are you looking to sell?" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ASAP">As soon as possible</SelectItem>
              <SelectItem value="1-3 months">1–3 months</SelectItem>
              <SelectItem value="3-6 months">3–6 months</SelectItem>
              <SelectItem value="6-12 months">6–12 months</SelectItem>
              <SelectItem value="Just exploring">Just exploring</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {variant === "seller" && (
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${formId}-listing-status`}>Is your home currently listed?</Label>
          <Select value={listingStatus} onValueChange={setListingStatus}>
            <SelectTrigger id={`${formId}-listing-status`}><SelectValue placeholder="Optional — select status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Currently listed or represented">Currently listed or represented</SelectItem>
              <SelectItem value="Expired or withdrawn">Expired or withdrawn</SelectItem>
              <SelectItem value="Not currently listed">Not currently listed</SelectItem>
              <SelectItem value="Not sure">Not sure</SelectItem>
            </SelectContent>
          </Select>
          <p className={dark ? "text-xs text-white/70" : "text-xs text-stone-600"}>If you have a current agreement, please tell us so we can respect it.</p>
        </div>
      )}

      {/* PCS: Branch */}
      {f.branch && (
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${formId}-branch`}>Branch <span className="text-red-500">*</span></Label>
          <Select value={branch} onValueChange={setBranch} required>
            <SelectTrigger id={`${formId}-branch`}>
              <SelectValue placeholder="Select your branch" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Army">Army</SelectItem>
              <SelectItem value="Navy">Navy</SelectItem>
              <SelectItem value="Air Force">Air Force</SelectItem>
              <SelectItem value="Marines">Marines</SelectItem>
              <SelectItem value="Space Force">Space Force</SelectItem>
              <SelectItem value="Coast Guard">Coast Guard</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* PCS: Base / Duty Station */}
      {f.baseDutyStation && (
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${formId}-base`}>Base / Duty Station <span className="text-red-500">*</span></Label>
          <Input
            id={`${formId}-base`}
            type="text"
            value={baseDutyStation}
            onChange={e => setBaseDutyStation(e.target.value)}
            placeholder="e.g. Fort Carson, Peterson SFB"
            required
          />
        </div>
      )}

      {/* PCS: Timeline */}
      {f.pcsTimeline && (
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${formId}-pcs-timeline`}>Relocation Timeline <span className="text-red-500">*</span></Label>
          <Select value={pcsTimeline} onValueChange={setPcsTimeline} required>
            <SelectTrigger id={`${formId}-pcs-timeline`}>
              <SelectValue placeholder="When do you need to relocate?" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Within 30 days">Within 30 days</SelectItem>
              <SelectItem value="1-3 months">1–3 months</SelectItem>
              <SelectItem value="3-6 months">3–6 months</SelectItem>
              <SelectItem value="6+ months">6+ months</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Workshop: Interest / Topic */}
      {f.workshopInterest && (
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${formId}-workshop-interest`}>Workshop Interest / Topic</Label>
          <Input
            id={`${formId}-workshop-interest`}
            type="text"
            value={workshopInterest}
            onChange={e => setWorkshopInterest(e.target.value)}
            placeholder="e.g. First-time homebuying, Investment properties"
          />
        </div>
      )}

      {/* Referral: Need / Context */}
      {f.referralNeed && (
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${formId}-referral-need`}>Referral Need / Context</Label>
          <Input
            id={`${formId}-referral-need`}
            type="text"
            value={referralNeed}
            onChange={e => setReferralNeed(e.target.value)}
            placeholder="e.g. Buyer looking in Denver, Seller in Boulder"
          />
        </div>
      )}

      {/* Referral: Market / Location */}
      {f.referralMarket && (
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${formId}-referral-market`}>Market / Location</Label>
          <Input
            id={`${formId}-referral-market`}
            type="text"
            value={referralMarket}
            onChange={e => setReferralMarket(e.target.value)}
            placeholder="e.g. Denver, Colorado Springs, Fort Collins"
          />
        </div>
      )}

      {variant === "agent" && (
        <>
          {([
            ["agent-interest","What would you like to explore?",AGENT_INTERESTS,agentInterest,setAgentInterest],
            ["agent-license","License status",AGENT_LICENSE_STATES,agentLicense,setAgentLicense],
            ["agent-timeline","When would you like to talk?",AGENT_TIMELINES,agentTimeline,setAgentTimeline],
          ] as const).map(([key,label,choices,value,setValue]) => (
            <div key={key} className="flex flex-col gap-1">
              <Label htmlFor={`${formId}-${key}`}>{label}</Label>
              <select id={`${formId}-${key}`} className="min-h-12 w-full rounded-md border border-input bg-white px-3 text-base text-charcoal" value={value} onChange={e=>setValue(e.target.value)}>
                <option value="">Select an option (optional)</option>
                {choices.map(choice => <option key={choice}>{choice}</option>)}
              </select>
            </div>
          ))}
          <p className={`text-sm ${dark ? "text-cream/80" : "text-charcoal/70"}`}>Please do not send license documents, credentials, client records or financial information here.</p>
        </>
      )}

      {/* Coaching / Agent: Experience Level */}
      {f.experienceLevel && (
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${formId}-experience-level`}>Experience Level</Label>
          <Select value={experienceLevel} onValueChange={setExperienceLevel}>
            <SelectTrigger id={`${formId}-experience-level`}>
              <SelectValue placeholder="Select your experience level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="New Agent">New Agent</SelectItem>
              <SelectItem value="1-3 years">1–3 years</SelectItem>
              <SelectItem value="3-5 years">3–5 years</SelectItem>
              <SelectItem value="5+ years">5+ years</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Coaching: Coaching Interest */}
      {f.coachingInterest && (
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${formId}-coaching-interest`}>Coaching Interest</Label>
          <Input
            id={`${formId}-coaching-interest`}
            type="text"
            value={coachingInterest}
            onChange={e => setCoachingInterest(e.target.value)}
            placeholder="e.g. Lead generation, Buyer consultations, Business planning"
          />
        </div>
      )}

      {/* Agent: Markets of Interest */}
      {f.marketsOfInterest && (
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${formId}-markets`}>Markets of Interest</Label>
          <Input
            id={`${formId}-markets`}
            maxLength={200}
            type="text"
            value={marketsOfInterest}
            onChange={e => setMarketsOfInterest(e.target.value)}
            placeholder="e.g. Denver, Boulder, Colorado Springs"
          />
        </div>
      )}

      {/* Message */}
      {f.message && (
        <div className="flex flex-col gap-1">
          <Label htmlFor={`${formId}-message`}>Message / Questions</Label>
          <Textarea
            id={`${formId}-message`}
            aria-describedby={variant !== "agent" ? `${formId}-message-privacy` : undefined}
            maxLength={10000}
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Anything else you'd like us to know?"
            rows={4}
          />
          {variant !== "agent" && (
            <p id={`${formId}-message-privacy`} className={`text-sm ${dark ? "text-cream/80" : "text-charcoal/70"}`}>Please share only details relevant to your inquiry. Do not include passwords, financial documents, private client records or identification numbers.</p>
          )}
        </div>
      )}

      {/* SMS Consent Checkboxes */}
      {(config.smsConsent.transactional || config.smsConsent.marketing) && (
        <div className={`flex flex-col gap-3 pt-1 border-t ${dark ? "border-white/10" : "border-charcoal/10"}`}>
          {config.smsConsent.transactional && (
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={!phone.trim()}
                checked={smsTransactionalConsent}
                onChange={e => setSmsTransactionalConsent(e.target.checked)}
                className="mt-0.5 shrink-0 accent-[#C9A96E] w-4 h-4"
              />
              <span className={`text-xs leading-relaxed ${dark ? "text-[#F5F0EB]/70" : "text-charcoal/60"}`}>
                {WEBSITE_SMS_TRANSACTIONAL_COPY}
              </span>
            </label>
          )}
          {config.smsConsent.marketing && (
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={!phone.trim()}
                checked={smsMarketingConsent}
                onChange={e => setSmsMarketingConsent(e.target.checked)}
                className="mt-0.5 shrink-0 accent-[#C9A96E] w-4 h-4"
              />
              <span className={`text-xs leading-relaxed ${dark ? "text-[#F5F0EB]/70" : "text-charcoal/60"}`}>
                {WEBSITE_SMS_MARKETING_COPY}
              </span>
            </label>
          )}
          <p className={`text-[11px] leading-relaxed ${dark ? "text-[#F5F0EB]/50" : "text-charcoal/40"}`}>
            By submitting this form, you agree to our{" "}
            <a
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className={`underline underline-offset-2 ${dark ? "text-[#F5F0EB]/60 hover:text-[#F5F0EB]/80" : "text-charcoal/50 hover:text-charcoal/70"}`}
            >
              Privacy Policy
            </a>
            {" "}and{" "}
            <a
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className={`underline underline-offset-2 ${dark ? "text-[#F5F0EB]/60 hover:text-[#F5F0EB]/80" : "text-charcoal/50 hover:text-charcoal/70"}`}
            >
              Terms &amp; Conditions
            </a>
            .
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <p role="alert" className={`text-sm ${dark ? "text-red-300" : "text-red-700"}`}>{error} <a href="tel:+17203636544" className="underline underline-offset-2">Call My Rock Realty</a> for help before resubmitting.</p>
      )}

      {/* Submit */}
      <Button
        type="submit"
        disabled={contactMutation.isPending}
        className="w-full min-h-12 bg-[#C9A96E] hover:bg-[#b8954f] text-[#292524] font-semibold py-3"
      >
        {contactMutation.isPending ? (
          <span className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Sending...
          </span>
        ) : (
          config.submitLabel
        )}
      </Button>
    </form>
  );
}
