import {describe,it,expect} from "vitest";
import {createWebsitePostAdmission} from "./_core/websitePostAdmission";
describe("bounded POST ingress admission",()=>{
  it("limits concurrent RPC operations and releases exactly once",()=>{
    const admit=createWebsitePostAdmission({maxConcurrent:2});
    const release=admit("/contact.submit,contact.submit")!;
    expect(typeof release).toBe("function");expect(admit("/contact.submit")).toBeUndefined();
    release();release();const second=admit("/contact.submit,contact.submit")!;
    expect(typeof second).toBe("function");expect(admit("/contact.submit")).toBeUndefined();second();
  });
  it("counts encoded batches and rate-limits until rolling expiry",()=>{
    let t=0;const admit=createWebsitePostAdmission({now:()=>t,maxPerMinute:3});
    admit("/contact.submit%2Ccontact.submit")!();admit("/contact.submit")!();
    t=59999;expect(admit("/contact.submit")).toBeUndefined();
    t=60000;expect(admit("/contact.submit")).toBeTypeOf("function");
  });
  it.each(["/","/%zz","/contact.submit,,auth.logout","/a,b,c,d,e,f,g,h,i","/contact/submit","/contact.submit?bad"])("rejects malformed or oversized batch %s",p=>expect(createWebsitePostAdmission()(p)).toBeUndefined());
});
