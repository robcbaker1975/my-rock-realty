import assert from "node:assert/strict";
import superjson from "superjson";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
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
  const pending=new Map();let id=0, intakeRequests=0, blocked=0, mockSuccess=false, lastIntakeBody="", lastIntakeTarget=null, holdMockReceipt=false, heldMockReceipt=null;
  let previewGuard=null, previewDenied=0, previewNonRead=0, previewOutbound=0;
  let previewResponse=null;
  function parsedIntake(expectedType,expectedSource,expectedEmail) {
    let data;
    try {
      const envelope=JSON.parse(lastIntakeBody);
      assert.ok(lastIntakeTarget?.method==="POST" &&
        lastIntakeTarget.url===base+"/api/trpc/contact.submit?batch=1");
      assert.ok(Object.keys(envelope).length===1 && Object.hasOwn(envelope,"0"));
      assert.ok(Object.hasOwn(envelope["0"],"json"));
      data=superjson.deserialize(envelope["0"]);
    } catch {
      throw Error("Expected one valid intercepted tRPC contact.submit batch; payload withheld");
    }
    assert.ok(data && typeof data==="object" && !Array.isArray(data) &&
      data.form_type===expectedType && data.type===expectedType &&
      data.source===expectedSource && data.email===expectedEmail,
      "Exact intake classification, source and fictional email must match");
    return data;
  }
  function send(method,params={}) {
    return new Promise((resolve,reject)=>{
      const n=++id; pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));
    });
  }
  ws.addEventListener("message", ev=>{
    const m=JSON.parse(ev.data);
    if(m.id) { const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);} }
    if(m.method==="Network.responseReceived" && previewGuard &&
        m.params.type==="Document" && m.params.response.url===previewResponse?.url) {
      const {status,headers}=m.params.response;
      previewResponse={url:previewResponse.url,status,headers:Object.fromEntries(
        Object.entries(headers).map(([key,value])=>[key.toLowerCase(),String(value)]))};
    }
    if(m.method==="Fetch.requestPaused") {
      const {requestId,request}=m.params;
      if(previewGuard && request.url===base+"/favicon.ico"&&["GET","HEAD"].includes(request.method)) {
        void send("Fetch.fulfillRequest",{requestId,responseCode:204,body:""});return;
      }
      if(previewGuard && (!["GET","HEAD"].includes(request.method) || !previewGuard.has(request.url))) {
        previewDenied++;
        if(!["GET","HEAD"].includes(request.method)) previewNonRead++;
        if(!request.url.startsWith(base+"/")) previewOutbound++;
        void send("Fetch.failRequest",{requestId,errorReason:"BlockedByClient"});return;
      }
      if(!request.url.startsWith(base+"/")) { blocked++;void send("Fetch.failRequest",{requestId,errorReason:"BlockedByClient"});return; }
      if(request.url.includes("/api/trpc/contact.submit")) {
        intakeRequests++;
        lastIntakeBody=request.postData||"";
        lastIntakeTarget={url:request.url,method:request.method};
        if(mockSuccess) {
          const result={result:{data:{json:{success:true}}}};
          const payload=request.url.includes("batch=1")?[result]:result;
          const response={requestId,responseCode:200,responseHeaders:[{name:"Content-Type",value:"application/json"}],body:Buffer.from(JSON.stringify(payload)).toString("base64")};
          if (holdMockReceipt && !heldMockReceipt) heldMockReceipt=response;
          else void send("Fetch.fulfillRequest",response);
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
  // Exercise both desktop rows in the same existing browser session.
  const marketButton = "([...document.querySelectorAll('nav button[aria-controls^=markets-]')].find(e=>e.getClientRects().length>0))";
  const panel = "document.getElementById("+marketButton+".getAttribute('aria-controls'))";
  const tabKey=async()=>{await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Tab",code:"Tab",windowsVirtualKeyCode:9});await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Tab",code:"Tab",windowsVirtualKeyCode:9});};
  const seenMarketPanels=new Set();
  for(const y of [0,180]) {
    await ev("window.scrollTo({top:"+y+",behavior:'instant'})");
    await waitFor((y===0?"scrollY<=60":"scrollY>60")+" && !!"+marketButton,"desktop navigation row visible");
    await until(async()=>!seenMarketPanels.has(await ev(marketButton+".getAttribute('aria-controls')")),"distinct desktop market row");
    seenMarketPanels.add(await ev(marketButton+".getAttribute('aria-controls')"));
    assert.ok(await ev(panel+".hidden && "+panel+".getClientRects().length===0"));
    await ev(marketButton+".focus()");await tabKey();
    assert.ok(await ev("!"+panel+".contains(document.activeElement)"),"closed panel is skipped by keyboard");
    await ev(marketButton+".focus();"+marketButton+".click()");
    await waitFor(marketButton+".getAttribute('aria-expanded')==='true'","desktop markets open");
    await tabKey();
    await waitFor(panel+".contains(document.activeElement)","Tab enters open market panel");
    await esc();
    await waitFor(marketButton+".getAttribute('aria-expanded')==='false' && document.activeElement==="+marketButton+" && "+panel+".hidden","desktop Escape restores focus and hides panel");
    await ev(marketButton+".click()");
    await waitFor(marketButton+".getAttribute('aria-expanded')==='true'","desktop markets reopen");
    await ev(panel+".querySelector('a').focus();[...document.querySelectorAll('nav a')].find(e=>e.getClientRects().length>0).focus()");
    await waitFor(marketButton+".getAttribute('aria-expanded')==='false' && "+panel+".hidden","desktop focus exit closes markets");
  }
  assert.equal(seenMarketPanels.size,2);
  assert.ok(await ev("!!document.querySelector('nav a[href=\"/fort-collins-co-homes-for-sale/\"]') && !!document.querySelector('nav a[href=\"/real-estate-coaching\"]') && !document.querySelector('nav a[href=\"/fort-collins-homes-for-sale\"]') && !document.querySelector('nav a[href=\"/coaching\"]')"));
  console.log("PASS both desktop disclosures: closed tab order, open Tab, Escape, focus exit and canonical links");
  const fill=async(sel,v)=>ev("(()=>{const e=document.querySelector("+JSON.stringify(sel)+");Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,"+JSON.stringify(v)+");e.dispatchEvent(new Event('input',{bubbles:true}));})()");
  // Changed-v1.9 assertions run in the existing local-only browser, not a second suite.
  async function assertPrivacy(formSelector) {
    const result=await ev("(()=>{const f=document.querySelector("+JSON.stringify(formSelector)+"),t=f.querySelector('textarea');const id=t?.getAttribute('aria-describedby');const p=id&&document.getElementById(id);return {valid:!!(t&&t.labels?.length&&id&&p&&f.contains(p)&&[...document.querySelectorAll('[id]')].filter(n=>n.id===id).length===1&&p.getClientRects().length&&getComputedStyle(p).visibility==='visible'&&p.textContent.includes('Do not include passwords')),optional:t&&!t.required}})()");
    assert.ok(result.valid&&result.optional,"visible, unique associated optional-message privacy guidance");
  }
  async function guideAnchor(path,variant) {
    const selector='#hero a[href="#contact-rob"]';
    for(const [w,h] of [[320,640],[390,844],[768,1024]]) {
      await size(w,h);await goto(path);
      await waitFor("!!document.querySelector('#contact-rob [data-inquiry-form="+variant+"] form')","mounted "+variant+" consultation");
      assert.ok(await visible(selector));
      assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"));
      await ev("document.querySelector("+JSON.stringify(selector)+").focus()");
      assert.ok(await ev("document.activeElement===document.querySelector("+JSON.stringify(selector)+")"));
      await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
      await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
      await waitFor("(()=>{const el=document.querySelector('#contact-rob'),r=el.getBoundingClientRect(),nav=document.querySelector('nav');return location.hash==='#contact-rob'&&document.activeElement===el&&r.top>=Math.max(0,nav?.getBoundingClientRect().bottom||0)-2&&r.top<innerHeight/2})()","keyboard consultation anchor visible below navigation "+variant+" "+w);
    }
    await size(390,844);await goto(path+'#contact-rob');
    await waitFor("(()=>{const el=document.querySelector('#contact-rob'),r=el?.getBoundingClientRect(),nav=document.querySelector('nav');return location.hash==='#contact-rob'&&!!el.querySelector('form')&&r.top>=Math.max(0,nav?.getBoundingClientRect().bottom||0)-2&&r.top<innerHeight/2})()","direct consultation fragment visible "+variant);
    console.log("PASS changed consultation fragment and keyboard focus",variant);
  }
  async function testForm(path,formSelector,success) {
    await size(390,844);await goto(path);
    await waitFor("!!document.querySelector("+JSON.stringify(formSelector)+")","mounted inquiry form");
    await ev("document.querySelector("+JSON.stringify(formSelector)+").scrollIntoView({block:'start'})");
    const q=field=>formSelector+" "+field;
    await assertPrivacy(formSelector);
    if(path==="/selling-a-home-in-colorado/") {
      assert.ok(await ev("(()=>{const f=document.querySelector('[data-inquiry-form=seller] form'),area=f.querySelector('input[id$=property-address]'),h=[...document.querySelectorAll('#contact-rob h3')].find(e=>e.textContent.includes('What to expect from a pricing review'));return !!(area&&!area.required&&h&&(f.compareDocumentPosition(h)&Node.DOCUMENT_POSITION_FOLLOWING)&&h.parentElement.textContent.includes('not an instant home value or an appraisal')&&h.parentElement.textContent.includes('If evidence is insufficient')&&h.parentElement.textContent.includes('exact address is not required'))})()"),"optional seller area and review explanation follows form");
    }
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
    await ev("(()=>{const f=document.querySelector("+JSON.stringify(formSelector)+");f.querySelector('input[type=email]').focus();f.requestSubmit();f.requestSubmit();})()");
    if(success) {
      await waitFor("document.activeElement.matches('[data-inquiry-form] [role=status]')","mock confirmed receipt receives focus");
    } else {
      await waitFor("!!document.querySelector('#contact form [role=alert] a[href=\"tel:+17203636544\"]')","unconfirmed receipt actionable error");
    }
    assert.equal(intakeRequests-before,1,"rapid duplicate submit");
    if(path==="/selling-a-home-in-colorado/") {
      const data=parsedIntake("Seller Intake","Colorado Seller Guide","qa@example.invalid");
      assert.ok(Array.isArray(data.interests)&&!data.interests.some(x=>typeof x==="string"&&x.startsWith("Property Address/Area:")),"seller optional address omitted");
    } else {
      parsedIntake(undefined,"Homepage Contact","qa@example.invalid");
    }
    console.log("PASS",path,"touch targets, phone-dependent opt-in, duplicate submit and",success?"mock confirmation":"safe error");
  }
  await testForm("/","#contact form",false);
  await guideAnchor("/selling-a-home-in-colorado/","seller");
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
    const data=parsedIntake(type,variant==="rental"?"Rental Tour Support":"PCS Relocation Tour Support Page","qa@example.invalid");
    assert.ok(Array.isArray(data.interests)&&data.interests.includes("Requested package (not booked): 2 Showing Days")&&data.interests.includes("Preferred area (self-reported): Synthetic Denver"),"exact tour detail; no booked claim");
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
    const data=parsedIntake(type,"For Colorado Agents","agent@example.invalid");
    assert.ok(Array.isArray(data.interests)&&data.interests.includes("Agent interest (self-reported): "+interest)&&data.interests.includes("License status (self-reported; independent verification required): Active Colorado license (self-reported)")&&data.interests.includes("Markets of Interest: Synthetic Denver"),"agent detail and verification caveat");
    assert.ok(await ev("document.querySelector('[data-inquiry-form] [role=status]').textContent.includes('No affiliation')"));
    console.log("PASS agent inquiry",interest,"mobile, separate classification, duplicate-safe and no provisioning");
  }
  await size(390,844);
  await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
  await send("Page.navigate",{url:base+"/join-us#joinus-contact"});
  await waitFor("document.readyState==='complete' && location.pathname==='/join-us' && location.hash==='#joinus-contact' && !!document.querySelector('#joinus-contact form')","direct recruiting fragment loaded");
  await sleep(450);
  await waitFor("(()=>{const r=document.querySelector('#joinus-contact').getBoundingClientRect();return scrollY>0 && r.top>=-5 && r.top<innerHeight/2 && getComputedStyle(document.documentElement).scrollBehavior==='auto'})()","direct recruiting inquiry visible with reduced motion");
  await send("Page.navigate",{url:base+"/join-us?utm_source=qa-partner&utm_campaign=qa-campaign&token=not-for-intake"});
  const jf='[data-inquiry-form="agent"] form';
  await waitFor("document.readyState==='complete' && location.search.includes('utm_source=qa-partner') && location.hash==='' && !!document.querySelector("+JSON.stringify(jf)+")","public Join Us shared form");
  assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"));
  await click('a[href="#joinus-contact"]');
  await waitFor("location.hash==='#joinus-contact' && document.activeElement.id==='joinus-contact'","recruiting anchor retains native focus and fragment");
  assert.ok(await ev("(()=>{const el=document.querySelector('#joinus-contact');return el.textContent.includes('website support on its own')&&el.textContent.includes('no affiliation, website, account or income is granted')&&el.textContent.includes('Please do not send license documents, credentials, client records or financial information here.')&&[...el.querySelectorAll('h2,p')].some(e=>e.getClientRects().length&&e.textContent.includes('no affiliation, website, account or income is granted'))})()"),"public recruiting clarification and existing privacy guidance");
  await fill(jf+" input[type=text]","Synthetic Join Us");
  await fill(jf+" input[type=email]","join@example.invalid");
  const beforeJoin=intakeRequests;mockSuccess=true;holdMockReceipt=true;
  await ev("(()=>{const f=document.querySelector("+JSON.stringify(jf)+");f.querySelector('input[type=email]').focus();f.requestSubmit();f.requestSubmit();})()");
  await until(()=>heldMockReceipt,"intercepted synthetic recruiting receipt held");
  await ev("document.querySelector('header a[href=\"/\"]').focus()");
  assert.ok(await ev("document.activeElement===document.querySelector('header a[href=\"/\"]')"));
  holdMockReceipt=false;
  await send("Fetch.fulfillRequest",heldMockReceipt);heldMockReceipt=null;
  await waitFor("!!document.querySelector('[data-inquiry-form] [role=status]')","mock Join Us receipt");
  assert.ok(await ev("document.activeElement===document.querySelector('header a[href=\"/\"]')"),"receipt does not steal focus after visitor moves away");
  await send("Emulation.setEmulatedMedia",{features:[]});
  assert.equal(intakeRequests-beforeJoin,1);
  const joinData=parsedIntake("Agent Lead Generation","Join Us","join@example.invalid");
  assert.ok(joinData.landing_utm_campaign==="qa-campaign" && joinData.landing_utm_source==="qa-partner" && !JSON.stringify(joinData).includes("not-for-intake"),"exact approved campaign fields only; token excluded");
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
  await guideAnchor("/buying-a-home-colorado/","buyer");
  const bf='#contact-rob [data-inquiry-form="buyer"] form';
  await assertPrivacy(bf);
  await fill(bf+' input[type=text]',"Synthetic Buyer");
  await fill(bf+' input[type=email]',"buyer@example.invalid");
  const beforeBuyer=intakeRequests;mockSuccess=true;
  await ev("document.querySelector("+JSON.stringify(bf)+").requestSubmit()");
  await waitFor("!!document.querySelector('#contact-rob [data-inquiry-form] [role=status]')","mock buyer consultation receipt");
  assert.equal(intakeRequests-beforeBuyer,1);
  parsedIntake("Buyer Intake","Colorado Buyer Guide","buyer@example.invalid");
  const historical="/blog/denver-real-estate-market-report-2025/";
  for(const [w,h] of [[390,844],[1440,900]]) {
    await size(w,h,w<800);await goto(historical);
    await waitFor("(()=>{const p=[...document.querySelectorAll('p')].find(e=>e.textContent.includes('Historical report for 2025.'));return !!(p&&p.getClientRects().length&&p.textContent.includes('not current market conditions or a property-specific CMA'))})()","historical banner");
    assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"));
    const linkSelector='a[href="/selling-a-home-in-colorado/"]';
    const labels=await ev("[...document.querySelectorAll("+JSON.stringify(linkSelector)+")].map(e=>e.textContent.trim().toLowerCase())");
    assert.ok(labels.includes("seller's guide")&&labels.includes("explore seller guides"),"both historical report links use canonical seller guide");
    const label=w===390?"seller's guide":"explore seller guides";
    await ev("[...document.querySelectorAll("+JSON.stringify(linkSelector)+")].find(e=>e.textContent.trim().toLowerCase()==="+JSON.stringify(label)+").click()");
    await waitFor("location.pathname==='/selling-a-home-in-colorado/' && !!document.querySelector('#contact-rob [data-inquiry-form=seller] form') && document.querySelectorAll('link[rel=canonical]').length===1 && document.querySelector('link[rel=canonical]').href==='https://myrockhomes.com/selling-a-home-in-colorado/'","canonical seller guide navigated");
  }
  console.log("PASS historical report banner and both canonical seller links");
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
  const storageState=()=>ev("(()=>{const snapshot=s=>Array.from({length:s.length},(_,i)=>s.key(i)).sort().map(k=>[k,s.getItem(k)]);return JSON.stringify([snapshot(localStorage),snapshot(sessionStorage),document.cookie])})()");
  function assertPreviewHeaders() {
    const headers=previewResponse?.headers;
    assert.ok(previewResponse?.status===200 && headers &&
      headers["cache-control"]==="no-store" &&
      headers["content-security-policy"]?.split(";").map(x=>x.trim()).includes("form-action 'none'") &&
      headers["content-security-policy"]?.split(";").map(x=>x.trim()).includes("connect-src 'none'"),
      "actual preview response denies native form and connection");
  }
  async function disabledScriptPreview(path,marker) {
    await send("Emulation.setScriptExecutionDisabled",{value:true});
    let timer,listener;
    try {
      const loaded=new Promise((resolve,reject)=>{
        listener=event=>{if(JSON.parse(event.data).method==="Page.loadEventFired")resolve();};
        ws.addEventListener("message",listener);
        timer=setTimeout(()=>reject(Error("No-script preview load timed out")),15000);
      });
      await send("Page.navigate",{url:base+path});
      await loaded;
    } finally {
      clearTimeout(timer);if(listener)ws.removeEventListener("message",listener);
      await send("Emulation.setScriptExecutionDisabled",{value:false});
    }
    await waitFor("location.pathname==="+JSON.stringify(path)+" && document.readyState==='complete' && !!document.querySelector('#preview-inquiry')","no-script preview loaded");
    assert.ok(await ev("(()=>{const c=[...document.querySelectorAll('#preview-inquiry input,#preview-inquiry select,#preview-inquiry textarea,#preview-inquiry button')];return c.length===5&&c.every(e=>e.disabled&&!e.form)&&!document.querySelector('form,[form],[formaction],[type=submit]')&&document.querySelector('#preview-result').textContent.includes('No submission is possible')})()"),"no script: no native form owner, all controls disabled");
    assertPreviewHeaders();
    const beforeStorage=await storageState();
    assert.ok(!beforeStorage.includes(marker),"synthetic browser marker not present before attempt");
    // Seed fictional DOM values for the negative only, without removing disabled flags or adding a form.
    const points=await ev("(()=>{const n=document.querySelector('#preview-name'),e=document.querySelector('#preview-email'),b=document.querySelector('#preview-test');n.value="+JSON.stringify(marker)+";e.value='qa@example.invalid';b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");
    await send("Emulation.setScriptExecutionDisabled",{value:true});
    try {
      await send("Input.dispatchMouseEvent",{type:"mousePressed",button:"left",clickCount:1,...points});
      await send("Input.dispatchMouseEvent",{type:"mouseReleased",button:"left",clickCount:1,...points});
      await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
      await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
      await sleep(150);
    } finally {
      await send("Emulation.setScriptExecutionDisabled",{value:false});
    }
    assert.ok(await ev("location.href==="+JSON.stringify(base+path)+" && document.querySelector('#preview-result').textContent.includes('No submission is possible') && [...document.querySelectorAll('#preview-inquiry input,#preview-inquiry select,#preview-inquiry textarea,#preview-inquiry button')].every(e=>e.disabled&&!e.form)"),"disabled native attempt cannot navigate or claim success");
    assert.ok(await storageState()===beforeStorage,"no script: origin local/session storage and visible cookies unchanged");
    return beforeStorage;
  }
  for (const [slug,tier,feature,excluded,width,height] of [
    ["myrock-agent","growth","idxSearch","referral",390,844],
    ["alternate-brand","starter","referral","idxSearch",1440,900]
  ]) {
    await size(width,height,width<800);
    const path="/__agent-preview/"+slug;
    // Direct synthetic HTTP negative, separate from browser-native zero-transfer checks.
    // Fixed loopback origin, registered fixture only; never follow redirects.
    const probe="SYNTHETIC_PREVIEW_POST_PROBE_ONLY_"+slug;
    const browserMarker="SYNTHETIC_PREVIEW_BROWSER_ONLY_"+slug;
    const probeBody=new URLSearchParams({message:probe}).toString();
    assert.ok(Buffer.byteLength(probeBody)<=128,"bounded fictional POST");
    const rejection=await fetch(base+path,{
      method:"POST",redirect:"manual",signal:AbortSignal.timeout(5000),
      headers:{"Content-Type":"application/x-www-form-urlencoded"},
      body:probeBody
    });
    assert.equal(rejection.status,405,"bounded fictional preview POST rejected");
    assert.equal(rejection.headers.get("allow"),"GET, HEAD");
    assert.equal(rejection.headers.get("cache-control"),"no-store");
    assert.ok(!rejection.redirected && rejection.url===base+path && !rejection.headers.has("location") && !rejection.headers.has("set-cookie"),"no redirect or cookie side effect");
    assert.ok(await rejection.text()==="Preview cannot accept submissions","constant refusal body, no echo");
    assert.ok(!(await readFile("/tmp/myrock-qa-server.log","utf8")).includes(probe),
      "synthetic marker absent from isolated application log");
    console.log("PASS bounded fictional direct POST rejected; marker absent from local application log",slug);
    previewGuard=new Set([path,"/media/denver-aerial.jpg","/logo-light.png","/colorado-mountain-road-hero.webp","/favicon.ico"].map(x=>base+x));
    previewResponse={url:base+path};
    const deniedBefore=previewDenied, nonReadBefore=previewNonRead, outboundBefore=previewOutbound, beforeNoScript=intakeRequests;
    const beforeStorage=await disabledScriptPreview(path,browserMarker);
    assert.equal(previewDenied,deniedBefore,"no-script preview attempted no unapproved request");
    assert.equal(intakeRequests,beforeNoScript,"no-script preview did not dispatch");
    previewResponse={url:base+path};
    await send("Page.reload",{ignoreCache:true});
    await waitFor("location.pathname==="+JSON.stringify(path)+" && !!document.querySelector('#preview-inquiry') && !document.querySelector('#preview-test').disabled && document.readyState==='complete'","isolated branded preview");
    assertPreviewHeaders();
    const details=await ev("(()=>({tier:document.querySelector('main').dataset.templateTier,view:innerWidth,scroll:document.documentElement.scrollWidth,noindex:document.querySelector('meta[name=robots]').content,img:document.querySelector('.hero img').naturalWidth,formWidth:document.querySelector('#preview-inquiry').getBoundingClientRect().width}))()");
    assert.equal(details.tier,tier);assert.ok(details.scroll<=details.view+1&&details.formWidth<=details.view&&details.img>0,JSON.stringify(details));
    assert.ok(details.noindex.includes("noindex"));
    assert.ok(await ev("!!document.querySelector('[data-feature="+feature+"]') && !document.querySelector('[data-feature="+excluded+"]')"));
    assert.equal(await ev("document.querySelectorAll('script[src],iframe').length"),0);
    assert.ok(await ev("(()=>{const el=document.querySelector('#preview-inquiry');return !document.querySelector('form,[form],[formaction],[type=submit]')&&el.textContent.includes('No lead is sent, stored or routed')&&document.querySelector('#contact').textContent.includes('Do not enter real personal or client information')&&[...el.querySelectorAll('input,select,textarea,button')].every(e=>!e.form&&!e.disabled)})()"),"scripted preview remains disconnected; warnings visible; no form owner");
    await tabKey();
    await waitFor("document.activeElement===document.querySelector('.skip-link')","preview skip link first keyboard stop");
    assert.ok(await ev("(()=>{const s=getComputedStyle(document.activeElement);return s.outlineStyle==='solid' && parseFloat(s.outlineWidth)>=3 && s.outlineColor==='rgb(255, 255, 255)' && s.boxShadow.includes('rgb(0, 0, 0)')})()"),"dual-tone focus indicator present");
    await click('.skip-link');
    await waitFor("location.hash==='#top' && document.activeElement.id==='top'","preview skip link moves focus");
    assert.ok(await ev("(()=>{const labels=[...document.querySelectorAll('.card [data-intent]')].map(e=>e.textContent.trim());return labels.length>=2 && new Set(labels).size===labels.length && labels.every(x=>x.length>0 && x!=='Learn more')})()"),"meaningful nonempty distinct card labels");
    const before=intakeRequests;
    await click('.hero [data-intent="Selling"]');
    await waitFor("document.querySelector('#preview-intent').value==='Selling'","intent selects");
    await fill('#preview-name',browserMarker);
    await fill('#preview-email',"qa@example.invalid");
    await click('#preview-test');
    await waitFor("document.querySelector('#preview-result').textContent.includes('Nothing was sent or saved')","offline form result");
    assert.equal(intakeRequests,before);
    assert.ok(await ev("!document.querySelector('#preview-name').value&&!document.querySelector('#preview-email').value&&!document.querySelector('#preview-message').value&&document.querySelector('#preview-intent').selectedIndex===0"),"preview clears fictional input");
    // DOM-only stress values at the existing schema limits (no new profile or endpoint).
    await ev("(()=>{document.querySelector('.brand .identity').firstChild.textContent='W'.repeat(100);document.querySelector('.brand .identity small').textContent='W'.repeat(120);document.querySelector('.hero h1').textContent='W'.repeat(140);document.querySelector('.markets li').textContent='W'.repeat(80)})()");
    for(const narrowWidth of [320,390]) {
      await size(narrowWidth,844,true);
      await waitFor("innerWidth==="+narrowWidth,"preview narrow viewport");
      assert.ok(await ev("(()=>{const nodes=[...document.querySelectorAll('.brand .identity,.hero h1,.markets li')];return document.documentElement.scrollWidth<=innerWidth+1 && nodes.length>=3 && nodes.every(e=>e.scrollWidth<=e.clientWidth+1 && e.getBoundingClientRect().right<=innerWidth+1)})()"),"schema-limit text reflow at "+narrowWidth);
    }
    assert.equal(intakeRequests,before);
    assert.equal(previewDenied,deniedBefore,"scripted and no-script preview attempted no unapproved request");
    assert.equal(previewNonRead,nonReadBefore,"preview attempted zero non-read requests");
    assert.equal(previewOutbound,outboundBefore,"preview attempted zero outbound requests");
    assert.ok(await ev("location.origin+location.pathname==="+JSON.stringify(base+path)+" && !location.search"),"no preview URL data leakage");
    assert.ok(await storageState()===beforeStorage,"scripted/no-script origin local/session storage and visible cookies unchanged");
    const appLog=await readFile("/tmp/myrock-qa-server.log","utf8");
    assert.ok(!appLog.includes(probe)&&!appLog.includes(browserMarker),"both fictional markers absent from isolated application log");
    console.log("PASS V06 bounded direct POST, delivered CSP, native-disabled and scripted guard, unchanged browser storage, no app-log canary",slug);
    previewGuard=null;
    console.log("PASS agent template",slug,tier,width,"responsive branding, feature isolation, offline inquiry, keyboard focus and schema-limit DOM reflow");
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
