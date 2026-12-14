(() => {
"use strict";
const data=window.PUBLIC_NPS, copy=window.PUBLIC_COPY;
const pages=Object.fromEntries(copy.pages.map(item=>[item.id,item]));
const routes=Object.keys(pages);
const page=document.body.dataset.page;
const isPrint=page==="print";
const base=document.body.dataset.base;
const params=new URLSearchParams(location.search);
const english=params.get("lang")==="en";
// Keep the originating portfolio view across report pages, language changes and filters.
// Only accept known destinations; never redirect to an arbitrary URL.
function resolveOrigin(value,referrer,root){
  if(value==="home"||value==="case")return value;
  try{
    const ref=new URL(referrer);
    if(ref.origin!==root.origin||!ref.pathname.startsWith(root.pathname))return null;
    const relative=ref.pathname.slice(root.pathname.length);
    if(["","index.html","index.en.html"].includes(relative))return "home";
    if(["analisis-ia/","analisis-ia/index.html","analisis-ia/index.en.html"].includes(relative))return "case";
  }catch{}
  return null;
}
const portfolioRoot=new URL(base+"../",location.href);
const returnOrigin=resolveOrigin(params.get("from"),document.referrer,portfolioRoot);
if(returnOrigin&&params.get("from")!==returnOrigin){
  params.set("from",returnOrigin);
  const current=new URL(location.href);
  current.searchParams.set("from",returnOrigin);
  history.replaceState(null,"",current);
}
function portfolioReturn(origin,langEn,reportBase){
  const file=langEn?"index.en.html":"index.html";
  if(origin==="case")return reportBase+"../analisis-ia/"+file+"#demostracion";
  return reportBase+"../"+file+(origin==="home"?"#analisis-ia":"#/");
}
const locale=english?"en-US":"es-CL";
const pick=pair=>pair?.[english?"en":"es"] ?? "";
const ui=key=>pick(copy.ui[key]);
const label=(group,id)=>pick(data.labels[group]?.[id])||id;
const t=(a,b)=>english?b:a;
const anchor=data.anchor, previous=data.months.at(-2);
const no=ui("no_data");
const n=(v,d=0)=>v==null?no:new Intl.NumberFormat(locale,{maximumFractionDigits:d,minimumFractionDigits:d}).format(v);
const percent=(x,d=1)=>x==null?no:n(x,d)+" %";
const signed=(x,d=1)=>x==null?no:(x>0?"+":"")+n(x,d);
const rate=(x,base)=>base?100*x/base:null;
const month=(x,short=false)=>new Intl.DateTimeFormat(locale,{timeZone:"UTC",month:short?"short":"long"}).format(new Date(x+"-01T00:00:00Z"));
const date=(x)=>new Intl.DateTimeFormat(locale,{timeZone:"UTC",month:"short",day:"numeric"}).format(new Date(x+"T00:00:00Z"));
const period=(a)=>a.length===1?month(a[0]):month(a[0],true)+" – "+month(a.at(-1),true);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const link=(route,patch={},hash="")=>{
  const p=new URLSearchParams();
  if(english) p.set("lang","en");
  for(const [k,v] of Object.entries(patch)) if(v!=null) p.set(k,v);
  if(returnOrigin) p.set("from",returnOrigin);
  return base+route+"/index.html"+(p.size?"?"+p:"")+hash;
};
const $=(q,root=document)=>root.querySelector(q);
const all=(q,root=document)=>Array.from(root.querySelectorAll(q));
const note=(text)=>'<p class="note">'+text+'</p>';
const paragraph=(text)=>'<p class="body-copy">'+text+'</p>';
const heading=(text)=>'<h3 class="editorial-module-title">'+text+'</h3>';
function section(i,content){
  const item=copy.sections[i-1];
  const blocks=item.blocks.map(block=>'<div>'+heading(esc(pick(block.title)))+paragraph(esc(pick(block.body)))+'</div>').join("");
  const context='<div class="section-context">'+blocks+'</div>';
  return '<section id="section-'+i+'" aria-labelledby="title-'+i+'"><header class="section-head"><p class="overline">'+String(i).padStart(2,"0")+'</p><h2 id="title-'+i+'" tabindex="-1" class="editorial-chapter-title">'+esc(pick(item.title))+'</h2><p class="deck">'+esc(pick(item.headline))+'</p></header>'+
    (i===1?content+paragraph(esc(pick(item.lead))):paragraph(esc(pick(item.lead)))+content)+context+'</section>';
}
const details=(summary,body,open=isPrint)=>'<details'+(open?' open':'')+'><summary>'+esc(summary)+'</summary>'+body+'</details>';
const panel=(title,body)=>'<div class="report-data-panel">'+heading(esc(title))+body+'</div>';
const countBase=x=>x.count==null?no:n(x.count)+" / "+n(x.base);
function table(heads,rows,caption,klass=""){
  return '<div class="table-wrap '+klass+'" tabindex="0" role="region" aria-label="'+esc(caption)+'"><table><caption>'+esc(caption)+'</caption><thead><tr>'+heads.map(x=>'<th scope="col">'+x+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((x,i)=>i===0?'<th scope="row">'+x+'</th>':'<td>'+x+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
}
function bars(items,fmt=n,max=100){
  return '<div class="bars" role="list">'+items.map(([label,v])=>'<div class="hbar" role="listitem"><span>'+esc(label)+'</span><span class="track" aria-hidden="true"><i style="width:'+Math.min(100,Math.max(0,100*(v||0)/max))+'%"></i></span><span>'+fmt(v)+'</span></div>').join("")+'</div>';
}
function example(item){
  return item?'<blockquote><em>“'+esc(pick(item.excerpt))+'”</em></blockquote>':"";
}
function select(id,label,opts,value){
  return '<label for="'+id+'">'+label+'<select id="'+id+'">'+opts.map(([v,k])=>'<option value="'+esc(v)+'"'+(value===v?" selected":"")+'>'+esc(k)+'</option>').join("")+'</select></label>';
}
function metric(title,value,baseText=""){
  return '<dl><dt>'+title+'</dt><dd><b>'+value+'</b>'+(baseText?'<small>'+baseText+'</small>':'')+'</dd></dl>';
}
function button(text,attrs=""){return '<button type="button" '+attrs+'>'+text+'</button>';}
function urlState(patch){
  const dest=new URL(location.href);
  for(const [key,val] of Object.entries(patch)) if(val==null) dest.searchParams.delete(key); else dest.searchParams.set(key,val);
  history.replaceState(null,"",dest);
  syncLanguage();
}
function syncLanguage(){
  const anchors=all(".language-switch a");
  for(const item of anchors){
    const dest=new URL(location.href);
    if(item.lang==="es")dest.searchParams.delete("lang");else dest.searchParams.set("lang","en");
    item.href=dest.href;
  }
}
function icon(name,className="navIcon"){
  return '<svg class="'+className+'" aria-hidden="true" focusable="false"><use href="'+base+'assets/icons/sprite.svg#'+name+'"></use></svg>';
}
function setup(){
  document.documentElement.lang=english?"en":"es";
  document.title=(isPrint?t("Informe NPS · PDF","NPS report · PDF"):pick(pages[page].title))+" · "+t("Informe evolutivo NPS","NPS trend report")+" | Andrés Marín";
  $(".skip").textContent=t("Saltar al contenido","Skip to content");
  const home=$(".topbar .brand");
  home.href=base+"../"+(english?"index.en.html":"index.html")+"#/";
  home.setAttribute("aria-label",t("Ir al inicio del portafolio","Go to portfolio home"));
  const back=$(".topbar .back-link"), backTitle=t("Volver al portafolio","Back to portfolio");
  back.href=portfolioReturn(returnOrigin,english,base);
  back.setAttribute("aria-label",backTitle);
  $(".back-label-desktop",back).textContent=backTitle;
  $(".back-label-mobile",back).textContent=t("Volver","Back");
  $(".language-switch").setAttribute("aria-label",t("Idioma","Language"));
  for(const item of all(".language-switch a")){
    item.toggleAttribute("data-report-language",item.lang!==document.documentElement.lang);
    if(item.lang===document.documentElement.lang)item.setAttribute("aria-current","page");
    else item.removeAttribute("aria-current");
  }
  syncLanguage();
  window.addEventListener("hashchange",syncLanguage);
  const subsections=pages[page]?.sections.map(i=>'<li><a data-section="'+i+'" href="#section-'+i+'"><span aria-hidden="true">'+String(i).padStart(2,"0")+'</span>'+esc(pick(copy.sections[i-1].title))+'</a></li>').join("")||"";
  const menu=(short)=>routes.map(r=>'<li><a href="'+link(r)+'"'+(r===page?' aria-current="page"':'')+'>'+icon(pages[r].icon)+esc(pick(short&&r!=="opportunities"?pages[r].short:pages[r].title))+'</a>'+
    (!short&&r===page?'<ul class="report-subindex">'+subsections+'</ul>':"")+'</li>').join("");
  all("[data-nav]").forEach(node=>{node.setAttribute("aria-label",t("Páginas del informe","Report pages"));node.innerHTML="<ul>"+menu(node.classList.contains("subnav"))+"</ul>";});
  $(".report-rail .rail-label").textContent=t("Informe NPS","NPS report");
  const context=$(".report-context");
  $("summary",context).innerHTML=icon("chevron-up")+'<span>'+t("Secciones","Sections")+'</span>';
  $("nav",context).setAttribute("aria-label",t("Secciones de esta página","Sections on this page"));
  $("nav",context).innerHTML="<ul>"+subsections+"</ul>";
  if(isPrint)$(".report-mobile").hidden=true;
  const title=isPrint||page==="overview"?pick(copy.title):pick(pages[page].title);
  $("#hero").innerHTML='<p class="kicker">'+esc(ui("synthetic"))+'</p><h1 class="editorial-main-title">'+esc(title)+'</h1><p class="deck">'+esc(pick(copy.subtitle))+'</p><p class="meta">'+esc(ui("period")+" · "+period(data.months)+" 2026")+'</p>'+note(esc(pick(copy.notice)));
  if(isPrint) $(".print-actions").innerHTML='<a class="action" download href="'+base+'downloads/informe-nps-'+(english?"en":"es")+'.pdf">'+t("Descargar PDF","Download PDF")+'</a>'+
    button(t("Imprimir","Print"),'id="do-print"')+'<a href="'+link("overview")+'">'+t("Volver al informe","Back to report")+'</a>';
  else $(".print-actions").innerHTML='<a class="action" href="'+link("print")+'">'+t("Ver informe completo para imprimir","View the full print report")+' <svg class="navIcon" aria-hidden="true"><use href="'+base+'assets/icons/sprite.svg#arrow-up-right"></use></svg></a>';
  const idx=routes.indexOf(page);
  $(".site-footer").innerHTML='<nav aria-label="'+t("Lectura del informe","Report reading order")+'">'+
       (idx>0?'<a href="'+link(routes[idx-1])+'">← '+pick(pages[routes[idx-1]].title)+'</a>':'<span></span>')+
       (idx>=0&&idx<4?'<a href="'+link(routes[idx+1])+'">'+pick(pages[routes[idx+1]].title)+' →</a>':'')+'</nav>';
}
setup();
window.REPORT_APP={data,copy,pages,routes,page,isPrint,params,base,pick,t,ui,label,anchor,previous,no,n,percent,signed,rate,month,date,period,esc,link,$,all,note,paragraph,heading,section,countBase,table,bars,example,select,metric,button,urlState,icon,details,panel};
})();
