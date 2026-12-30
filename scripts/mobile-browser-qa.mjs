import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
const base = "http://127.0.0.1:18641";
const chrome = process.env.CHROME_BIN;
if (!chrome) throw new Error("CHROME_BIN required");
const profile = await mkdtemp(join(tmpdir(), "myrock-browser-"));
const proc = spawn(chrome, ["--headless=new","--no-sandbox","--disable-dev-shm-usage","--disable-background-networking","--disable-sync","--no-first-run","--disable-default-apps","--no-default-browser-check","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1","--remote-debugging-port=9229","--user-data-dir="+profile,"about:blank"], {stdio:"ignore"});
const sleep = ms => new Promise(r=>setTimeout(r,ms));
async function until(fn, label, timeout=15000) {
  const end=Date.now()+timeout;
  while(Date.now()<end) { try { const v=await fn(); if(v) return v; } catch {} await sleep(100); }
  throw new Error("Timed out: "+label);
}
let ws;
try {
  const tab=await until(async()=> (await (await fetch("http://127.0.0.1:9229/json/list")).json()).find(t=>t.type==="page"), "Chrome page");
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true});});
  const pending=new Map();let id=0, intakeRequests=0, blocked=0, mockSuccess=false, lastIntakeBody="";
  function send(method,params={}) {
    return new Promise((resolve,reject)=>{
      const n=++id; pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));
    });
  }
  ws.addEventListener("message", ev=>{
    const m=JSON.parse(ev.data);
    if(m.id) { const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);} }
    if(m.method==="Fetch.requestPaused") {
      const {requestId,request}=m.params;
      if(!request.url.startsWith(base+"/")) { blocked++;void send("Fetch.failRequest",{requestId,errorReason:"BlockedByClient"});return; }
      if(request.url.includes("/api/trpc/contact.submit")) {
        intakeRequests++;
        lastIntakeBody=request.postData||"";
        if(mockSuccess) {
          const result={result:{data:{json:{success:true}}}};
          const payload=request.url.includes("batch=1")?[result]:result;
          void send("Fetch.fulfillRequest",{requestId,responseCode:200,responseHeaders:[{name:"Content-Type",value:"application/json"}],body:Buffer.from(JSON.stringify(payload)).toString("base64")});
          return;
        }
      }
      void send("Fetch.continueRequest",{requestId});
    }
  });
  await send("Page.enable");await send("Runtime.enable");await send("Network.enable");
  await send("Network.setExtraHTTPHeaders",{headers:{"X-Forwarded-Proto":"https"}});
  await send("Fetch.enable",{patterns:[{urlPattern:"*"}]});
  const ev=async expression=>{
    const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails) throw Error(r.exceptionDetails.text);
    return r.result.value;
  };
  const size=async(width,height,mobile=true)=>send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile,screenWidth:width,screenHeight:height});
  const goto=async path=>{await send("Page.navigate",{url:base+path});await until(()=>ev("document.readyState==='complete' && !!document.querySelector('#mobile-navigation')"),"client app "+path);await sleep(450);};
  const visible=sel=>ev("(()=>{const e=document.querySelector("+JSON.stringify(sel)+");return !!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'})()");
  const click=async sel=>{await ev("document.querySelector("+JSON.stringify(sel)+").click()");};
  const waitFor=async(expression,label)=>until(()=>ev(expression),label);
  const esc=async()=>{await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});};
  for(const [w,h] of [[320,640],[390,844],[768,1024]]) {
    await size(w,h);await goto("/");
    const bounds=await ev("(()=>{const a=document.querySelector('#hero a');const nav=document.querySelector('nav');return {width:innerWidth,scroll:document.documentElement.scrollWidth,cta:a.getBoundingClientRect().bottom,nav:nav.getBoundingClientRect().height}})()");
    assert.ok(bounds.scroll<=bounds.width+1,JSON.stringify(bounds));
    assert.ok(bounds.nav<=80,JSON.stringify(bounds));
    assert.ok(bounds.cta<=h+2,JSON.stringify(bounds));
    assert.ok(await visible('a[aria-label="Call My Rock Realty"]'));
    await ev("document.querySelector('button[aria-label=\"Open menu\"]').focus()");
    await click('button[aria-label="Open menu"]');
    await waitFor("document.querySelector('dialog').open && document.body.style.overflow==='hidden'","modal opens and locks");
    await click('#mobile-navigation button[aria-controls="mobile-markets"]');
    await waitFor("document.querySelector('#mobile-markets') && document.querySelector('.mobile-nav-scroll').scrollHeight>document.querySelector('.mobile-nav-scroll').clientHeight","markets scroll");
    assert.ok(await ev("document.querySelector('dialog').contains(document.activeElement)"));
    await esc();await waitFor("!document.querySelector('dialog').open && document.body.style.overflow!=='hidden'","escape unlock");
    assert.equal(await ev("document.activeElement.getAttribute('aria-label')"),"Open menu");
    console.log("PASS mobile viewport",w,h,"CTA bottom",Math.round(bounds.cta),"header",Math.round(bounds.nav));
  }
  await size(390,844);await goto("/");
  await click('button[aria-label="Open menu"]');
  await waitFor("document.querySelector('dialog').open","open before resize");
  await size(1440,900,false);
  await waitFor("!document.querySelector('dialog').open && document.body.style.overflow!=='hidden'","desktop resize closes modal");
  assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"));
  console.log("PASS desktop resize and scroll restoration");
  const fill=async(sel,v)=>ev("(()=>{const e=document.querySelector("+JSON.stringify(sel)+");Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,"+JSON.stringify(v)+");e.dispatchEvent(new Event('input',{bubbles:true}));})()");
  async function testForm(path,formSelector,success) {
    await size(390,844);await goto(path);
    await waitFor("!!document.querySelector("+JSON.stringify(formSelector)+")","mounted inquiry form");
    await ev("document.querySelector("+JSON.stringify(formSelector)+").scrollIntoView({block:'start'})");
    const q=field=>formSelector+" "+field;
    const b=await ev("(()=>{const e=document.querySelector("+JSON.stringify(q('input[type=text]'))+"); const f=e.closest('form');return {height:e.getBoundingClientRect().height, width:f.getBoundingClientRect().width, viewport:innerWidth, font:getComputedStyle(e).fontSize, required:e.required}})()");
    assert.ok(b.height>=44 && b.width<=b.viewport && parseFloat(b.font)>=16 && b.required,JSON.stringify(b));
    const phone=q('input[type=tel]'),checkbox=q('input[type=checkbox]');
    assert.ok(await ev("document.querySelector("+JSON.stringify(checkbox)+").disabled"));
    await fill(phone,"5550101234");
    await waitFor("!document.querySelector("+JSON.stringify(checkbox)+").disabled","consent enables with phone");
    await click(checkbox);
    await fill(phone,"5550101235");
    await waitFor("!document.querySelector("+JSON.stringify(checkbox)+").checked","consent resets on phone change");
    await fill(q('input[type=text]'),"Synthetic QA");
    await fill(q('input[type=email]'),"qa@example.invalid");
    const before=intakeRequests;mockSuccess=success;
    await ev("(()=>{const f=document.querySelector("+JSON.stringify(formSelector)+");f.requestSubmit();f.requestSubmit();})()");
    if(success) await waitFor("!!document.querySelector('[data-inquiry-form] [role=status]')","mock confirmed receipt");
    else await waitFor("!!document.querySelector('#contact form [role=alert]')","unconfirmed receipt error");
    assert.equal(intakeRequests-before,1,"rapid duplicate submit");
    console.log("PASS",path,"touch targets, phone-dependent opt-in, duplicate submit and",success?"mock confirmation":"safe error");
  }
  await testForm("/","#contact form",false);
  await testForm("/selling-a-home-in-colorado/","[data-inquiry-form] form",true);
  for (const path of ["/denver-homes-for-sale/","/parker-co-homes-for-sale/","/douglas-co-homes-for-sale/","/colorado-springs-co-homes-for-sale","/fort-collins-co-homes-for-sale/","/boulder-homes-for-sale/"]) {
    await send("Page.navigate",{url:base+path});
    await waitFor("location.pathname==="+JSON.stringify(path)+" && !!document.querySelector('link[data-seo-key=canonical]') && !!document.querySelector('#market-inquiry form')", "hydrated market form "+path);
    const meta=await ev("(()=>({canonical:[...document.querySelectorAll('link[rel=canonical]')].map(e=>e.href), description:document.querySelectorAll('meta[name=description]').length, robots:document.querySelectorAll('meta[name=robots]').length, og: [...document.querySelectorAll('meta[property=\"og:url\"]')].map(e=>e.content), form:!!document.querySelector('#market-inquiry form')}))()");
    assert.deepEqual(meta.canonical,["https://myrockhomes.com"+path]);
    assert.deepEqual(meta.og,meta.canonical);
    assert.equal(meta.description,1);assert.equal(meta.robots,1);assert.ok(meta.form);
    console.log("PASS hydrated geographic canonical and buyer form",path);
  }
  for (const [path,variant,type] of [
    ["/rental-tour-support/","rental","Rental Tour Intake"],
    ["/military-relocation/pcs-relocation-tour-support/","pcsTour","PCS Tour Support Inquiry"]
  ]) {
    await size(390,844);await goto(path);
    const f='[data-inquiry-form="'+variant+'"] form';
    await waitFor("!!document.querySelector("+JSON.stringify(f)+")","tour inquiry");
    await click('[data-tour-package="2 Showing Days"]');
    await waitFor("document.querySelector('select[id$=tour-package]').value==='2 Showing Days'","selected package");
    assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"));
    assert.equal(await ev("document.querySelectorAll("+JSON.stringify(f+" input[type=checkbox]")+").length"),1);
    await fill(f+" input[type=text]","Synthetic Tour");
    await fill(f+" input[type=email]","qa@example.invalid");
    await fill(f+" input[id$=tour-area]","Synthetic Denver");
    await fill(f+" input[id$=tour-timeframe]","30 days");
    const before=intakeRequests;mockSuccess=true;
    await ev("(()=>{const f=document.querySelector("+JSON.stringify(f)+");f.requestSubmit();f.requestSubmit();})()");
    await waitFor("!!document.querySelector('[data-inquiry-form] [role=status]')","mock confirmed tour receipt");
    assert.equal(intakeRequests-before,1);
    assert.ok(lastIntakeBody.includes(type)&&lastIntakeBody.includes("Requested package (not booked): 2 Showing Days")&&lastIntakeBody.includes("Synthetic Denver"),lastIntakeBody);
    console.log("PASS",path,"package selection, attribution, mobile and duplicate-safe synthetic inquiry");
  }
  for (const [interest,type] of [["Brokerage affiliation","Agent Lead Generation"],["Website support only","Agent Website Inquiry"]]) {
    await size(390,844);await goto("/for-colorado-agents");
    const f='[data-inquiry-form="agent"] form';
    await waitFor("!!document.querySelector("+JSON.stringify(f)+")","agent inquiry");
    assert.ok(await ev("document.querySelector('meta[name=robots]').content.includes('noindex')"));
    assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"));
    await click('a[href="#agent-inquiry"]');
    const setSelect=(id,value)=>ev("(()=>{const e=document.querySelector('select[id$="+id+"]');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(e,"+JSON.stringify(value)+");e.dispatchEvent(new Event('change',{bubbles:true}));})()");
    await setSelect("agent-interest",interest);
    await setSelect("agent-license","Active Colorado license (self-reported)");
    await setSelect("agent-timeline","Within 30 days");
    await fill(f+" input[type=text]","Synthetic Agent");
    await fill(f+" input[type=email]","agent@example.invalid");
    await fill(f+" input[id$=markets]","Synthetic Denver");
    const before=intakeRequests;mockSuccess=true;
    await ev("(()=>{const f=document.querySelector("+JSON.stringify(f)+");f.requestSubmit();f.requestSubmit();})()");
    await waitFor("!!document.querySelector('[data-inquiry-form] [role=status]')","mock agent receipt");
    assert.equal(intakeRequests-before,1);
    assert.ok(lastIntakeBody.includes(type)&&lastIntakeBody.includes(interest)&&lastIntakeBody.includes("independent verification required")&&lastIntakeBody.includes("Synthetic Denver"),lastIntakeBody);
    assert.ok(await ev("document.querySelector('[data-inquiry-form] [role=status]').textContent.includes('No affiliation')"));
    console.log("PASS agent inquiry",interest,"mobile, separate classification, duplicate-safe and no provisioning");
  }
  await size(390,844);
  await send("Page.navigate",{url:base+"/join-us?utm_source=qa-partner&utm_campaign=qa-campaign&token=not-for-intake"});
  const jf='[data-inquiry-form="agent"] form';
  await waitFor("!!document.querySelector("+JSON.stringify(jf)+")","public Join Us shared form");
  assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"));
  await fill(jf+" input[type=text]","Synthetic Join Us");
  await fill(jf+" input[type=email]","join@example.invalid");
  const beforeJoin=intakeRequests;mockSuccess=true;
  await ev("(()=>{const f=document.querySelector("+JSON.stringify(jf)+");f.requestSubmit();f.requestSubmit();})()");
  await waitFor("!!document.querySelector('[data-inquiry-form] [role=status]')","mock Join Us receipt");
  assert.equal(intakeRequests-beforeJoin,1);
  assert.ok(lastIntakeBody.includes("Join Us")&&lastIntakeBody.includes("landing_utm_campaign")&&lastIntakeBody.includes("qa-campaign")&&!lastIntakeBody.includes("not-for-intake"),lastIntakeBody);
  console.log("PASS public Join Us common intake and privacy-preserving campaign attribution");
  await size(390,844);
  await goto("/colorado-home-buying-workshop/resources/needs-wants-dreams/");
  await waitFor("!!document.querySelector('[data-local-worksheet]')","local worksheet");
  assert.equal(await ev("document.querySelectorAll('[data-local-worksheet] textarea').length"),3);
  assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"));
  assert.equal(await ev("document.querySelectorAll('iframe[src*=\"leadconnectorhq.com\"],script[src*=\"msgsndr.com\"]').length"),0);
  const beforeWorksheet=intakeRequests;
  await ev("(()=>{const e=document.querySelector('#worksheet-needs');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,'Synthetic worksheet answer');e.dispatchEvent(new Event('input',{bubbles:true}));})()");
  assert.equal(intakeRequests,beforeWorksheet);
  assert.ok(await ev("document.querySelector('#worksheet-needs').value==='Synthetic worksheet answer'"));
  console.log("PASS local-only worksheet editing without CRM or survey embed");
  await size(390,844);
  await goto("/buying-a-home-colorado/#property-search");
  await waitFor("!!document.querySelector('[data-idx-search] bb-widget[data-type=SearchForm]')","public buyer IDX search");
  assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"));
  assert.ok(await visible('[data-idx-search]'));
  assert.ok(await ev("!!document.querySelector('#property-search a[href=\"#contact-rob\"]')"));
  assert.ok(await ev("!!document.querySelector('bb-widget[data-type=Disclaimer]')"));
  console.log("PASS public search entry and buyer-help fallback with provider blocked");
  for(const path of ["/listing-results","/listing-details"]) {
    await send("Page.navigate",{url:base+path});
    await waitFor("document.readyState==='complete' && !!document.querySelector('nav[aria-label=\"Property search navigation\"]')","standalone IDX foundation");
    assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"));
    assert.equal(await ev("document.querySelectorAll('bb-widget').length"),2);
    assert.ok(await ev("!!document.querySelector('nav a[href=\"/buying-a-home-colorado/#contact-rob\"]')"));
    console.log("PASS mobile foundation shell and safe navigation",path);
  }
  // The real isolated server must supply actual local fixture images without
  // forwarding headers; no external redirect or SPA fallback is acceptable.
  for (const image of ["/media/denver-aerial.jpg","/logo-light.png","/colorado-mountain-road-hero.webp"]) {
    for (const method of ["GET","HEAD"]) {
      const response=await fetch(base+image,{method,redirect:"manual"});
      assert.equal(response.status,200,image+" "+method);
      assert.match(response.headers.get("content-type")||"",/^image\//,image);
      if(method==="GET") assert.ok((await response.arrayBuffer()).byteLength>0,image);
    }
    // The loopback-only exception must not accept proxy headers, arbitrary
    // query strings or POST. Public canonical behavior remains unchanged.
    for (const options of [
      {url:image,method:"GET",headers:{"X-Forwarded-Host":"myrockhomes.com"}},
      {url:image+"?qa=1",method:"GET",headers:{}},
      {url:image,method:"POST",headers:{}}
    ]) {
      const response=await fetch(base+options.url,{method:options.method,headers:options.headers,redirect:"manual"});
      assert.equal(response.status,301, "no local image exception: "+options.url+" "+options.method);
      assert.match(response.headers.get("location")||"",/^https:\/\/myrockhomes\.com\//);
      await response.body?.cancel();
    }
  }
  const ordinary=await fetch(base+"/",{redirect:"manual"});
  assert.equal(ordinary.status,301,"ordinary HTTP page remains canonical");
  await ordinary.body?.cancel();
  console.log("PASS direct local preview image delivery and redirect negatives");
  // Both isolated preview namespaces deliberately deny all proxy headers.
  await send("Network.setExtraHTTPHeaders",{headers:{}});
  for (const [slug,tier,feature,excluded,width,height] of [
    ["myrock-agent","growth","idxSearch","referral",390,844],
    ["alternate-brand","starter","referral","idxSearch",1440,900]
  ]) {
    await size(width,height,width<800);
    const path="/__agent-preview/"+slug;
    await send("Page.navigate",{url:base+path});
    await waitFor("location.pathname==="+JSON.stringify(path)+" && !!document.querySelector('#preview-inquiry') && document.readyState==='complete'","isolated branded preview");
    const details=await ev("(()=>({tier:document.querySelector('main').dataset.templateTier,view:innerWidth,scroll:document.documentElement.scrollWidth,noindex:document.querySelector('meta[name=robots]').content,img:document.querySelector('.hero img').naturalWidth,formWidth:document.querySelector('form').getBoundingClientRect().width}))()");
    assert.equal(details.tier,tier);assert.ok(details.scroll<=details.view+1&&details.formWidth<=details.view&&details.img>0,JSON.stringify(details));
    assert.ok(details.noindex.includes("noindex"));
    assert.ok(await ev("!!document.querySelector('[data-feature="+feature+"]') && !document.querySelector('[data-feature="+excluded+"]')"));
    assert.equal(await ev("document.querySelectorAll('script[src],iframe').length"),0);
    const before=intakeRequests;
    await click('.hero [data-intent="Selling"]');
    await waitFor("document.querySelector('select[name=intent]').value==='Selling'","intent selects");
    await fill('#preview-inquiry input[name=name]',"Synthetic Preview");
    await fill('#preview-inquiry input[name=email]',"qa@example.invalid");
    await ev("document.querySelector('#preview-inquiry').requestSubmit()");
    await waitFor("document.querySelector('#preview-result').textContent.includes('Nothing was sent or saved')","offline form result");
    assert.equal(intakeRequests,before);
    console.log("PASS agent template",slug,tier,width,"responsive branding, feature isolation, offline inquiry");
  }
  for(const [width,height] of [[320,640],[390,844],[1440,900]]) {
    await size(width,height,width<800);
    const before=intakeRequests, blockedBefore=blocked;
    await send("Page.navigate",{url:base+"/__portal-preview"});
    await waitFor("location.pathname==='/__portal-preview' && !!document.querySelector('[data-agent-portal]') && document.readyState==='complete'","isolated portal preview");
    assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"));
    assert.equal(await ev("document.querySelectorAll('form,script,iframe,input,a').length"),0);
    assert.ok(await ev("document.querySelector('[role=status]').textContent.includes('not connected')"));
    assert.ok(await ev("document.querySelector('meta[name=robots]').content.includes('noindex')"));
    assert.equal(intakeRequests,before);
    assert.equal(blocked,blockedBefore);
    console.log("PASS portal gateway preview",width,"no external requests or sign-in, responsive and disconnected");
  }
  console.log("PASS local-only browser acceptance; blocked external requests:",blocked);
} finally {
  ws?.close();proc.kill();await sleep(300);await rm(profile,{recursive:true,force:true}).catch(()=>{});
}
