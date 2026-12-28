import {describe,it,expect} from "vitest";
import {prepareAgentPortal,renderAgentPortal,AGENT_PORTAL_CSP,type PortalReview} from "./agentPortal";
const approved: PortalReview={exactSignInUrl:"https://crm.example.invalid/login",approvedSignInUrl:"https://crm.example.invalid/login",accountAndRoleReviewed:true};

describe("agent portal gateway: isolated launch foundation",()=>{
  it("requires exact independently reviewed HTTPS destination and role acknowledgement",()=>{
    expect(prepareAgentPortal(approved)).toEqual({status:"ready_for_manual_activation",signInUrl:approved.exactSignInUrl});
    expect(prepareAgentPortal({...approved,exactSignInUrl:"https://other.example.invalid/login"})).toEqual({status:"held"});
    expect(prepareAgentPortal({...approved,accountAndRoleReviewed:false})).toEqual({status:"held"});
  });
  it.each([
    "http://crm.example.invalid/login","//crm.example.invalid/login",
    "javascript:alert(1)","https://crm.example.invalid@evil.example.invalid/login",
    "https://user:secret@crm.example.invalid/login","https://crm.example.invalid:444/login",
    "https://crm.example.invalid/login?next=https://evil.example.invalid",
    "https://crm.example.invalid/login#fragment","https://crm.example.invalid/login?","https://crm.example.invalid/login#","https://crm.example.invalid/a/../login",
    "https://crm.example.invalid/%6cogin","https://127.0.0.1/login","https://[::1]/login",
    "https://localhost/login","https://xn--fake.example.invalid/login",
    "https://portal.myrockhomes.com/","https://myrockhomes.com/","https://www.myrockhomes.com/",
    " https://crm.example.invalid/login","https://crm.example.invalid/\\login",
    "https://crm.example.invalid","https://CRM.example.invalid/login",
  ])("holds ambiguous or unsafe approved destinations: %s",url=>{
    expect(prepareAgentPortal({exactSignInUrl:url,approvedSignInUrl:url,accountAndRoleReviewed:true})).toEqual({status:"held"});
  });
  it("renders a default-disabled, static, nonindexable preview without a sign-in link or form",()=>{
    const html=renderAgentPortal();
    expect(html).toContain("CRM sign-in is not connected yet.");
    expect(html).toContain('name="robots" content="noindex,nofollow,noarchive"');
    expect(html).not.toMatch(/<a\b|<form\b|<script\b|<iframe\b|<input\b|https?:\/\//i);
    expect(html).toContain('data-agent-portal="gateway"');
  });
  it("renders only the reviewed sign-in link for a synthetic approved review",()=>{
    const html=renderAgentPortal(approved);
    expect(html).toContain('href="https://crm.example.invalid/login"');
    expect(html).toContain('referrerpolicy="no-referrer"');
    expect(html).not.toMatch(/<form\b|<script\b|<iframe\b|<input\b/);
    expect(renderAgentPortal({...approved,accountAndRoleReviewed:false})).not.toContain('href=');
  });
  it("enforces an isolated CSP, not the public IDX policy",()=>{
    for(const directive of ["default-src 'none'","connect-src 'none'","form-action 'none'","frame-ancestors 'none'","script-src 'none'","base-uri 'none'"])
      expect(AGENT_PORTAL_CSP).toContain(directive);
  });
});
