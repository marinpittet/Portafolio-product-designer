"use strict";
/* Generates a text-based, single-column PDF from the current CV DOM. No external libraries or cached content. */
function buildPdf(blocks, measure, title) {
  const W=595.28,H=841.89,M=44,BOTTOM=42;
  const win = {8364:128,8218:130,402:131,8222:132,8230:133,8224:134,8225:135,710:136,8240:137,352:138,8249:139,338:140,381:142,8216:145,8217:146,8220:147,8221:148,8226:149,8211:150,8212:151,732:152,8482:153,353:154,8250:155,339:156,382:158,376:159};
  const hex=(n,w)=>n.toString(16).toUpperCase().padStart(w,"0");
  function encode(s){return Array.from(s.normalize("NFC"),c=>{const n=c.codePointAt(0);if(n>=32&&n<=126||n>=160&&n<=255)return hex(n,2);if(win[n])return hex(win[n],2);throw Error("Unsupported character: "+c);}).join("");}
  const mapping=[];for(let i=32;i<=126;i++)mapping.push([i,i]);for(let i=160;i<=255;i++)mapping.push([i,i]);for(const [n,b] of Object.entries(win))mapping.push([b,Number(n)]);
  let cmap="/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /CVUnicode def\n/CMapType 2 def\n1 begincodespacerange\n<00> <FF>\nendcodespacerange\n";
  for(let i=0;i<mapping.length;i+=100){const group=mapping.slice(i,i+100);cmap+=group.length+" beginbfchar\n"+group.map(([a,b])=>`<${hex(a,2)}> <${hex(b,4)}>`).join("\n")+"\nendbfchar\n";}
  cmap+="endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n";
  const styles={name:[23,27,0,5,true],headline:[14,18,0,3,true],tag:[10.5,14,0,5,false],contact:[9,12,0,2,false],profile:[10.5,14,8,5,false],section:[13,17,12,4,true],role:[11.5,15,7,2,true],date:[10,13,0,3,false],subheading:[10.5,14,5,2,true],body:[10.5,14,2,4,false],bullet:[10.5,14,0,3,false],small:[9.5,13,0,3,false]};
  function lines(text,size,bold,width){
    let out=[],line="";
    const words=text.trim().split(/\s+/);
    for(const word of words){if(!word)continue;let w=word;
      if(line&&measure(line+" "+w,size,bold)>width){out.push(line);line="";}
      if(measure(w,size,bold)>width){for(const ch of w){if(line&&measure(line+ch,size,bold)>width){out.push(line);line="";}line+=ch;}continue;}
      line+=(line?" ":"")+w;
    }
    if(line)out.push(line);return out;
  }
  let pages=[],ops=[],y=H-M;
  const next=()=>{if(ops.length)pages.push(ops.join("\n")+"\n");ops=[];y=H-M;};
  const fmt=n=>n.toFixed(2);
  for(const block of blocks){
    if(!block.text.trim())continue;
    const [size,lead,before,after,bold]=styles[block.type]||styles.body;
    const bullet=block.type==="bullet", indent=bullet?13:0;
    const wrapped=lines(block.text,size,bold,W-2*M-indent-5);
    const keep=["section","role","subheading","date"].includes(block.type)?lead*2:0;
    const required=before+Math.min(wrapped.length,2)*lead+keep;
    if(y-required<BOTTOM&&ops.length)next();
    y-=before;
    for(let i=0;i<wrapped.length;i++){
      if(y-lead<BOTTOM&&ops.length)next();
      const content=encode(wrapped[i]);
      if(bullet&&i===0)ops.push(`BT /F1 ${size} Tf 1 0 0 1 ${fmt(M)} ${fmt(y-size)} Tm <2D> Tj ET`);
      ops.push(`BT /${bold?"F2":"F1"} ${size} Tf 1 0 0 1 ${fmt(M+indent)} ${fmt(y-size)} Tm <${content}> Tj ET`);
      y-=lead;
    }
    y-=after;
  }
  next();if(!pages.length)throw Error("Empty CV");
  const objects=["", "<< /Type /Catalog /Pages 2 0 R >>","", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding /ToUnicode 5 0 R >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding /ToUnicode 5 0 R >>",`<< /Length ${cmap.length} >>\nstream\n${cmap}endstream`];
  const kids=[];for(const p of pages){const page=objects.length,stream=page+1;kids.push(page+" 0 R");objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${stream} 0 R >>`,`<< /Length ${p.length} >>\nstream\n${p}endstream`);}
  objects[2]=`<< /Type /Pages /Count ${pages.length} /Kids [${kids.join(" ")}] >>`;
  const info=objects.length;
  objects.push(`<< /Title <FEFF${Array.from(title,c=>hex(c.charCodeAt(0),4)).join("")}> /Producer (Portfolio CV generator) >>`);
  let pdf="%PDF-1.4\n";const offsets=[0];
  for(let i=1;i<objects.length;i++){offsets.push(pdf.length);pdf+=`${i} 0 obj\n${objects[i]}\nendobj\n`;}
  const start=pdf.length;
  pdf+=`xref\n0 ${objects.length}\n0000000000 65535 f \n`+offsets.slice(1).map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size ${objects.length} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${start}\n%%EOF\n`;
  return {pdf,pages:pages.length,offsets,start};
}

function collectCv(doc) {
  const main=doc.querySelector("main.story");
  if(!main)throw Error("CV content not found");
  const clean=s=>s.replace(/\s+/g," ").trim();
  const blocks=[];
  const add=(type,text)=>{const t=clean(text||"");if(t)blocks.push({type,text:t});};
  const hero=main.querySelector(".case-hero");
  const name=hero.querySelector("h1")?.textContent||"CV";
  add("name",name);
  const heroTexts=hero.querySelectorAll(".hero-layout p");
  heroTexts.forEach((el,i)=>add(i===0?"headline":"tag",el.textContent));
  const contacts=hero.querySelectorAll(".cv-contact a");
  contacts.forEach(a=>{
    const h=a.getAttribute("href")||"";
    if(h.startsWith("mailto:")||h.startsWith("tel:"))add("contact",a.textContent);
    else if(h.startsWith("http"))add("contact",h);
    else {const u=new URL(h,doc.baseURI);u.pathname=u.pathname.replace(/\/test-QA\//,"/");add("contact",u.href);}
  });
  add("profile",hero.querySelector(".cv-profile")?.textContent);
  function visit(el){
    const tag=el.tagName;
    if(["SCRIPT","STYLE","BUTTON","SVG","NOSCRIPT"].includes(tag)||el.hidden)return;
    if(tag==="H2"){add("section",el.textContent);return;}
    if(tag==="H3"){add("role",el.textContent);return;}
    if(tag==="H4"||tag==="DT"){add("subheading",el.textContent);return;}
    if(tag==="P"){add(el.classList.contains("editorial-note")?"date":el.closest(".role-tools")?"small":"body",el.textContent);return;}
    if(tag==="A"){add("small",(el.getAttribute("href")||"").startsWith("http")?el.textContent+" — "+el.getAttribute("href"):el.textContent);return;}
    if(tag==="LI"){
      const a=el.querySelector("a");
      if(a&&a.getAttribute("href")?.startsWith("http"))add("small",a.textContent+" — "+a.getAttribute("href"));
      else add("bullet",el.textContent);
      return;
    }
    if(tag==="DD"&&!el.children.length){add("body",el.textContent);return;}
    if(!el.children.length){add("body",el.textContent);return;}
    Array.from(el.children).forEach(visit);
  }
  Array.from(main.querySelectorAll(":scope > .chapter")).forEach(visit);
  if(blocks.filter(b=>b.type==="role").length<1)throw Error("Experience not found");
  return {blocks,title:clean(name)+" — "+clean(heroTexts[0]?.textContent||"CV")};
}

function initCvPdf() {
  const button=document.getElementById("download-cv");
  const status=document.getElementById("cv-download-status");
  if(!button)return;
  const es=document.documentElement.lang.startsWith("es");
  button.addEventListener("click",()=>{
    button.disabled=true;
    try{
      const {blocks,title}=collectCv(document);
      const canvas=document.createElement("canvas");
      const ctx=canvas.getContext("2d");
      if(!ctx)throw Error("Canvas unavailable");
      const measure=(s,size,bold)=>{ctx.font=`${bold?"bold":"normal"} ${size}px Arial, Helvetica, sans-serif`;return ctx.measureText(s).width*1.015;};
      const {pdf}=buildPdf(blocks,measure,title);
      const blob=new Blob([pdf],{type:"application/pdf"});
      const url=URL.createObjectURL(blob);
      const a=document.createElement("a");a.href=url;a.download=es?"Andres_Marin_Pittet_CV.pdf":"Andres_Marin_Pittet_CV_EN.pdf";
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      if(status){status.hidden=true;status.textContent="";}
    }catch(err){
      if(status){status.hidden=false;status.textContent=es?"No se pudo generar el PDF. Recarga la página e inténtalo nuevamente.":"Could not generate the PDF. Reload the page and try again.";}
      console.error("CV PDF:",err);
    }finally{button.disabled=false;}
  });
}
initCvPdf();
