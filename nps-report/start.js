(() => {
"use strict";
const h=window.REPORT_APP;
const {data,page,isPrint,$,all}=h;
$("#sections").innerHTML=isPrint?h.routes.map(route=>h[route]()).join(""):h[page]();
h.mountTrends();
if(isPrint){
  document.body.classList.add("print-view");
  $("#do-print").addEventListener("click",()=>window.print());
}else{
  h.bindPages();
  if(page==="friction")h.bindFriction();
  if(page==="opportunities")h.bindOpportunities();
}
const sections=all("#sections > section");
const offset=()=>$(".topbar").getBoundingClientRect().height+30;
const activeSection=()=>sections.filter(node=>node.getBoundingClientRect().top<=offset()).at(-1)||sections[0];
function updateIndex(){
  const current=activeSection()?.id?.split("-").at(-1);
  for(const link of all("[data-section]")){
    if(link.dataset.section===current)link.setAttribute("aria-current","location");
    else link.removeAttribute("aria-current");
  }
}
if(!isPrint){
  let pending=false;
  addEventListener("scroll",()=>{
    if(pending)return;
    pending=true;
    requestAnimationFrame(()=>{updateIndex();pending=false;});
  },{passive:true});
  updateIndex();
}
const context=$(".report-context");
context.addEventListener("click",event=>{
  const link=event.target.closest("[data-section]");
  if(!link)return;
  context.open=false;
  $(link.hash)?.querySelector("h2")?.focus({preventScroll:true});
});
addEventListener("keydown",event=>{
  if(event.key==="Escape"&&context.open){context.open=false;$("summary",context).focus();}
});
addEventListener("pointerdown",event=>{if(context.open&&!context.contains(event.target))context.open=false;});
const langLink=$("[data-report-language]");
langLink?.addEventListener("click",event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  const dest=new URL(langLink.href), current=activeSection();
  const header=$("#hero");
  const anchors=all("figure[id],.analytic-detail[id],#pulse-metrics,#pulse-heat,#pulse-evidence,#intent-matrix",current);
  const visible=anchors.filter(el=>el.getBoundingClientRect().top<=offset()).at(-1);
  const node=header.getBoundingClientRect().bottom>=offset()?header:visible||current;
  if(node!==header)dest.hash=current.id;
  sessionStorage.setItem("nps-report-position",JSON.stringify({url:dest.href,id:node.id,delta:-node.getBoundingClientRect().top}));
  location.assign(dest);
});
const restoration=JSON.parse(sessionStorage.getItem("nps-report-position")||"null");
if(restoration?.url===location.href){
  sessionStorage.removeItem("nps-report-position");
  const restore=()=>document.fonts.ready.then(()=>requestAnimationFrame(()=>{
    const node=document.getElementById(restoration.id);
    if(node)window.scrollTo({top:Math.max(0,window.scrollY+node.getBoundingClientRect().top+restoration.delta),behavior:"instant"});
    document.documentElement.dataset.positionRestored="true";
    updateIndex();
  }));
  if(document.readyState==="complete")restore();else addEventListener("load",restore,{once:true});
}else if(location.hash){
  const hash=location.hash.slice(1);
  const target=document.getElementById(hash)||document.getElementById("section-"+h.copy.sections.find(x=>x.id===hash)?.number);
  if(target)requestAnimationFrame(()=>target.scrollIntoView({behavior:"instant"}));
}
document.documentElement.dataset.ready="true";
})();
