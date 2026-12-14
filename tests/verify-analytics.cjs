/* Execute the shipped JS against a minimal DOM/SDK harness; no network calls.
 * This verifies control flow, not browser rendering or real service receipt. */
const vm = require("node:vm");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const code = fs.readFileSync(require("node:path").join(__dirname, "../assets/js/analytics.js"), "utf8");
const ROOT = "https://marinpittet.github.io/Portafolio-product-designer/";
function run(url = ROOT, saved = "", config = {ga4:"G-TESTONLY123", clarity:"testonly"}, lang="es") {
  const nodes=[], requests=[], data=new Map(saved ? [["am-portfolio-analytics-v1",saved]] : []);
  let clickHandler, reloads=0;
  class El {
    constructor(tagName){this.tagName=tagName.toUpperCase();this.children=[];this.attrs={};this.hidden=false;nodes.push(this);}
    setAttribute(k,v){this.attrs[k]=v;}
    append(...items){this.children.push(...items);if(this===head)for(const item of items)if(item.src)requests.push(item.src);}
    appendChild(item){this.append(item);if(item.src)requests.push(item.src);}
    addEventListener(event,fn){this[event]=fn;}
    querySelector(s){return this.children.find(x=>x.tagName===s.toUpperCase());}
    focus(){}
  }
  const body=new El("body"), head=new El("head"), main=new El("main"),contact=new El("a");
  const document={body,head,documentElement:{lang},title:"Demo",referrer:"https://external.test/source?private=yes",
    cookie:"_ga=1; _clck=2", createElement:el=>new El(el),
    querySelector:q=>q==="main"?main:null, querySelectorAll:()=>[contact],
    getElementById:id=>id==="sobre-mi"?{}:null, addEventListener:(ev,fn)=>{if(ev==="click")clickHandler=fn;}};
  const location=new URL(url);location.reload=()=>{reloads++;};
  // URL properties are read in the actual script, so use the browser-style object.
  const sandbox={document, location, URL, URLSearchParams, Date, localStorage:{
    getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)
  },PORTFOLIO_ANALYTICS:config};
  sandbox.window=sandbox;
  vm.runInNewContext(code,sandbox);
  const btn=label=>nodes.find(n=>n.tagName==="BUTTON"&&n.textContent===label);
  const events=()=>Array.from(sandbox.dataLayer||[]).map(x=>Array.from(x));
  return {nodes,requests,data,sandbox,btn,events,contact, reloads:()=>reloads, click:target=>clickHandler({target})};
}
const consent=run();
assert.equal(consent.requests.length,0);
consent.btn("Rechazar").click();assert.equal(consent.requests.length,0);
assert.equal(consent.data.get("am-portfolio-analytics-v1"),"denied");
consent.btn("Preferencias de privacidad").click();consent.btn("Aceptar").click();
assert.equal(consent.requests.length,2);
assert.equal(consent.events()[0][2].analytics_storage,"denied");
assert.equal(consent.events()[1][2].analytics_storage,"granted");
assert.equal(consent.events().filter(x=>x[1]==="page_view").length,1);
assert.equal(consent.sandbox.clarity.q[0][1].analytics_Storage,"granted");
assert.equal(consent.contact.attrs["data-clarity-mask"],"true");
const anchor={tagName:"A",getAttribute:()=>"#sobre-mi",closest(sel){return sel==="a, button"?this:null;}};
consent.click(anchor);assert(consent.events().some(x=>x[1]==="section_navigation"));
assert.equal(consent.events().filter(x=>x[1]==="page_view").length,1);
consent.btn("Preferencias de privacidad").click();consent.btn("Rechazar").click();
assert.equal(consent.reloads(),1);assert.equal(consent.data.get("am-portfolio-analytics-v1"),"denied");
for(const route of ["","index.html","index.en.html","caso-tef/","caso-tef/index.en.html","analisis-ia/","analisis-ia/index.en.html","cv/","cv/index.en.html",...["overview","performance","friction","opportunities","methodology","print"].map(x=>"nps-report/"+x+"/index.html")]){
 const test=run(ROOT+route,"granted");
 assert.equal(test.requests.length,2,route);
 assert.equal(test.events().filter(x=>x[1]==="page_view").length,1,route);
}
for(const route of ["test-QA/","test-QA/cv/","test-QA/nps-report/overview/","nps-report/","nonexistent/"]){
 assert.equal(run(ROOT+route,"granted").requests.length,0,route);
}
assert.equal(run("http://localhost:8000/","granted").requests.length,0);
assert.equal(run("https://another-site.example/Portafolio-product-designer/","granted").requests.length,0);
assert.equal(run(ROOT,"granted",{ga4:"",clarity:""}).requests.length,0);
assert.equal(run(ROOT,"granted",{ga4:"G-TESTONLY123",clarity:""}).requests.length,1);
assert.equal(run(ROOT,"granted",{ga4:"",clarity:"testonly"}).requests.length,1);
const page=run(ROOT+"nps-report/friction/?lang=en&from=case&private=secret&utm_source=linkedin","granted");
const view=page.events().find(x=>x[1]==="page_view")[2];
assert.equal(view.site_language,"en");assert(view.page_location.includes("utm_source=linkedin"));assert(!view.page_location.includes("private"));assert(!view.page_referrer.includes("private"));
console.log("OK: consent, revoke, production route coverage, QA/local exclusion, provider isolation, event allowlist and sanitized pageview (simulated SDKs).");
