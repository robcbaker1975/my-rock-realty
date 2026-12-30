import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { sendContactEmail } from "./contact";
import { deliverWebsiteInquiry } from "./_core/inquiryReceipt";
import { websiteInquiryLifecycle } from "./_core/websiteInquiryLifecycle";

/**
 * contactInputSchema
 * Shared input schema for all website inquiry forms.
 * Visible fields are variant-specific (controlled by the frontend LeadForm component).
 * Hidden attribution fields are always collected and included in the submission payload.
 */
const contactInputSchema = z.object({
  // Core visible fields
  name: z.string().trim().min(1, "Name is required").max(200),
  email: z.string().trim().email("Valid email is required").max(254),
  phone: z.string().trim().max(64).optional(),

  // Variant routing
  type: z.string().max(300).optional(),       // Human-readable form type label
  form_type: z.string().max(300).optional(),  // Explicit form type identifier

  // Variant-specific visible fields (packed into interests array by frontend)
  interests: z.array(z.string().max(1000)).max(30).default([]),

  // Message
  message: z.string().max(10000).optional(),

  // Attribution fields
  source: z.string().max(300).optional(),       // Page name / source label
  page_url: z.string().max(2048).optional(),     // Full URL of the page where form was submitted
  page_title: z.string().max(300).optional(),   // Document title of the page
  utm_source: z.string().max(300).optional(),   // UTM source param
  utm_medium: z.string().max(300).optional(),   // UTM medium param
  utm_campaign: z.string().max(300).optional(), // UTM campaign param
  referrer: z.string().max(2048).optional(),     // HTTP referrer
  landing_page: z.string().max(2048).optional(),
  landing_referrer: z.string().max(2048).optional(),
  landing_utm_source: z.string().max(300).optional(),
  landing_utm_medium: z.string().max(300).optional(),
  landing_utm_campaign: z.string().max(300).optional(),
  timestamp: z.string().max(300).optional(),    // ISO 8601 submission timestamp

  // Reported checkbox evidence only; not permission to initiate outreach.
  consentDisclosureVersion: z.string().max(100).optional(),
  smsTransactionalConsent: z.boolean().optional(), // MRR Transactional SMS Consent
  smsMarketingConsent: z.boolean().optional(),     // MRR Marketing SMS Consent
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  contact: router({
    submit: publicProcedure
      .input(contactInputSchema)
      .mutation(async ({ input }) => {
        const operation = await websiteInquiryLifecycle.run(() => deliverWebsiteInquiry(input, sendContactEmail));
        if (!operation.admitted) {
          throw new TRPCError({
            code: "SERVICE_UNAVAILABLE",
            message: "Website inquiry intake is temporarily unavailable. Please contact My Rock Realty directly.",
          });
        }
        if (!operation.value.success) {
          throw new TRPCError({
            code: "SERVICE_UNAVAILABLE",
            message: "We could not confirm receipt. Please contact My Rock Realty directly before resubmitting.",
          });
        }
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
