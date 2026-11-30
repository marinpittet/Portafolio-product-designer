(() => {
"use strict";
const h=window.REPORT_APP;
const {data,page,isPrint,$,all}=h;
$("#sections").innerHTML=isPrint?h.routes.map(route=>h[route]()).join(""):h[page]();
if(isPrint){
  document.body.classList.add("print-view");
  $("#do-print").addEventListener("click",()=>window.print());
}else{
  h.bindPages();
  if(page==="friction")h.bindFriction();
  if(page==="opportunities")h.bindOpportunities();
}
const active=$("a[aria-current=page]");
if(active){
  const nav=document.createElement("nav");
  nav.className="section-links print-hide";
  nav.setAttribute("aria-label",h.t("Secciones","Sections"));
  nav.innerHTML=h.pages[page].sections.map(i=>'<a href="#section-'+i+'">'+String(i).padStart(2,"0")+' '+h.esc(h.pick(h.copy.sections[i-1].title))+'</a>').join("");
  $("#hero").after(nav);
}
if(location.hash){
  const hash=location.hash.slice(1);
  const target=document.getElementById(hash)||document.getElementById("section-"+h.copy.sections.find(x=>x.id===hash)?.number);
  if(target)requestAnimationFrame(()=>target.scrollIntoView());
}
document.documentElement.dataset.ready="true";
})();
