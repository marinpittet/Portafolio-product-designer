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
  return base+route+"/index.html"+(p.size?"?"+p:"")+hash;
};
const $=(q,root=document)=>root.querySelector(q);
const all=(q,root=document)=>Array.from(root.querySelectorAll(q));
const note=(text)=>'<p class="note">'+text+'</p>';
const paragraph=(text)=>'<p class="body-copy">'+text+'</p>';
const heading=(text)=>'<h3 class="editorial-module-title">'+text+'</h3>';
function section(i,content){
  const item=copy.sections[i-1];
  return '<section id="section-'+i+'" aria-labelledby="title-'+i+'"><header class="section-head"><p class="overline">'+String(i).padStart(2,"0")+'</p><h2 id="title-'+i+'" class="editorial-chapter-title">'+esc(pick(item.title))+'</h2><p class="deck">'+esc(pick(item.headline))+'</p></header>'+
    paragraph(esc(pick(item.lead)))+content+item.blocks.map(block=>heading(esc(pick(block.title)))+paragraph(esc(pick(block.body)))).join("")+'</section>';
}
const countBase=x=>x.count==null?no:n(x.count)+" / "+n(x.base);
function table(heads,rows,caption,klass=""){
  return '<div class="table-wrap '+klass+'" tabindex="0" role="region" aria-label="'+esc(caption)+'"><table><caption>'+esc(caption)+'</caption><thead><tr>'+heads.map(x=>'<th scope="col">'+x+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((x,i)=>i===0?'<th scope="row">'+x+'</th>':'<td>'+x+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
}
function bars(items,fmt=n,max=100){
  return '<div class="bars" role="list">'+items.map(([label,v])=>'<div class="hbar" role="listitem"><span>'+esc(label)+'</span><span class="track" aria-hidden="true"><i style="width:'+Math.min(100,Math.max(0,100*(v||0)/max))+'%"></i></span><span>'+fmt(v)+'</span></div>').join("")+'</div>';
}
function chart(points,options={}){
  const {title="",unit="",ticks=null,markers=[],format=n,lower=0,upper=null,axisLabels=true,color=0}=options;
  const length=points.length;
  const compact=isPrint?false:matchMedia("(width < 800px)").matches;
  const cw=compact?356:644, start=compact?46:54, end=cw-30;
  const high=upper??(format===percent?Math.max(1,...points.map(p=>p[1]||0)):Math.max(2,...points.map(p=>p[1]||0)));
  const cuts=ticks||[lower,(high+lower)/2,high];
  const x=(index)=>start+index*(end-start)/Math.max(1,length-1);
  const y=(v)=>196-168*(v-lower)/Math.max(1,high-lower);
  const segs=[];let seg=[];
  points.forEach((p,i)=>{if(p[1]==null){if(seg.length) segs.push(seg);seg=[];}else seg.push([x(i),y(p[1])]);});
  if(seg.length) segs.push(seg);
  return '<figure class="chart series-'+color+'"><figcaption>'+esc(title)+'</figcaption><svg viewBox="0 0 ' +cw+' 234" role="img" aria-label="'+esc(title+" · "+unit)+
    '">'+cuts.map(v=>'<line class="axis" x1="'+start+'" x2="'+end+'" y1="'+y(v)+'" y2="'+y(v)+'"/><text x="'+(start-8)+'" y="'+(y(v)+5)+'" text-anchor="end">'+format(v)+'</text>').join("")+
    markers.map(([index,label])=>'<line class="mark" x1="'+x(index)+'" x2="'+x(index)+'" y1="20" y2="196"/><text x="'+(x(index)+5)+'" y="18">'+esc(label)+'</text>').join("")+
    segs.map(a=>'<polyline class="series" points="'+a.map(p=>p.join(",")).join(" ")+'"/>').join("")+
    points.map((p,i)=>(p[1]==null?"":'<circle class="point" cx="'+x(i)+'" cy="'+y(p[1])+'" r="4"/>')+
      (axisLabels&&(length<10 || i%(compact?10:5)===0 || i===length-1)?'<text x="'+x(i)+'" y="220" text-anchor="middle">'+esc(p[0])+"</text>":"")).join("")+'</svg></figure>';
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
  const dest=new URL(location.href);
  if(english) dest.searchParams.delete("lang"); else dest.searchParams.set("lang","en");
  $("#lang").href=dest.href;
}
function setup(){
  document.documentElement.lang=english?"en":"es";
  document.title=(isPrint?t("Informe NPS · PDF","NPS report · PDF"):pick(pages[page].title))+" · "+t("Informe evolutivo NPS","NPS trend report");
  $(".skip").textContent=t("Saltar al contenido","Skip to content");
  const isQA=location.pathname.toLowerCase().includes("/test-qa/nps-report/");
  if(isQA&&location.protocol!=="file:"){
    $(".brand").href=base+"../"+(english?"index.en.html":"index.html");
    const portfolio=$(".portfolio-back");
    portfolio.href=english?base+"../analisis-ia/index.en.html#demostracion":base+"../analisis-ia/index.html#demostracion";
    portfolio.hidden=false;
    portfolio.textContent=t("Volver al caso","Back to case");
  }
  $("#lang").textContent=english?"ES":"EN";
  $("#lang").lang=english?"es":"en";
  $("#lang").hreflang=english?"es":"en";
  $(".topbar nav").setAttribute("aria-label",t("Portafolio e idioma","Portfolio and language"));
  $("#lang").setAttribute("aria-label",t("Leer en inglés","Read in Spanish"));
  syncLanguage();
  window.addEventListener("hashchange",syncLanguage);
  const menu=(short)=>routes.map(r=>'<li><a href="'+link(r)+'"'+(r===page?' aria-current="page"':'')+'><svg class="navIcon" aria-hidden="true"><use href="'+base+'assets/icons/sprite.svg#'+pages[r].icon+'"></use></svg>'+esc(pick(short?pages[r].short:pages[r].title))+'</a></li>').join("");
  all("[data-nav]").forEach(node=>{node.setAttribute("aria-label",t("Páginas del informe","Report pages"));node.innerHTML="<ul>"+menu(node.classList.contains("subnav"))+"</ul>";});
  $(".rail .overline").textContent=t("Informe NPS","NPS report");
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
window.REPORT_APP={data,copy,pages,routes,page,isPrint,params,base,pick,t,ui,label,anchor,previous,no,n,percent,signed,rate,month,date,period,esc,link,$,all,note,paragraph,heading,section,countBase,table,bars,chart,example,select,metric,button,urlState};
})();
