/** Website UI disclosure evidence, not verification or authorization.
 * Update this version when disclosure text or checkbox policy changes.
 */
export const WEBSITE_SMS_DISCLOSURE_VERSION="myrock-website-sms.v1";
export const WEBSITE_SMS_TRANSACTIONAL_COPY="I consent to receive non-marketing text messages from My Rock Realty, LLC about my inquiry, appointments, scheduling, and service-related updates. Message frequency may vary. Message and data rates may apply. Text HELP for assistance, reply STOP to opt out.";
export const WEBSITE_SMS_MARKETING_COPY="I consent to receive marketing text messages from My Rock Realty, LLC about educational events, market updates, and occasional promotions. Consent is not a condition of purchase. Message frequency may vary. Message and data rates may apply. Text HELP for assistance, reply STOP to opt out.";
const TRANSACTIONAL_FORMS=new Set(["Buyer Intake","General Relocation Inquiry","Seller Intake","PCS Relocation","Rental Tour Intake","PCS Tour Support Inquiry","Workshop Intake","Referral Intake","Coaching Intake","Agent Lead Generation","Agent Website Inquiry"]);
const MARKETING_FORMS=new Set(["Buyer Intake","Seller Intake","PCS Relocation","Workshop Intake","Coaching Intake"]);
export function websiteSmsDisclosure(formType:string|undefined,version:string|undefined){
  const form=formType?.trim()||"";
  return {versionMatches:version===WEBSITE_SMS_DISCLOSURE_VERSION,transactionalOffered:TRANSACTIONAL_FORMS.has(form),marketingOffered:MARKETING_FORMS.has(form)};
}
