(() => {
"use strict";
const h=window.REPORT_APP;
const {data,t,ui,label,params,isPrint,n,percent,signed,esc,pick,section,heading,note,paragraph,table,trend,button,countBase,example,details,$,all,urlState,detailMetrics,mountTrends}=h;
const quadrantLabel=id=>id==="quick_win"?"Quick win":label("quadrant",id);
const plan=data.planning, items=plan.items;
const groups=Object.values(Object.groupBy(items,x=>x.effort+"/"+x.impact));
const horizon=plan.horizon_days;
let active=!isPrint&&items.some(x=>x.id===params.get("initiative"))?params.get("initiative"):items[0].id;
const title=x=>esc(pick(x.title));
const selection=x=>x.id===active;
const dateAt=day=>new Date(Date.parse(plan.planning_base)+86400000*day).toISOString().slice(0,10);
const fullDate=new Intl.DateTimeFormat(document.documentElement.lang==="en"?"en-US":"es-CL",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
const dateText=day=>fullDate.format(new Date(dateAt(day)));
const dateRange=x=>dateText(x.start)+" – "+dateText(x.end);
const span=x=>100*x/horizon;
const plainEvidence=x=>countBase({count:x.comments,base:x.base})+" · "+percent(x.frequency_pct);
const action=(x,body,extra="")=>button(body,'data-initiative="'+x.id+'" aria-pressed="'+selection(x)+'" '+extra);
function card(x){
  const summary=detailMetrics([
    [ui("impact"),n(x.impact,2)+"/5",quadrantLabel(x.quadrant)],
    [ui("effort"),n(x.effort)+"/5"],
    [t("Prioridad","Priority"),String(x.rank)],
    [ui("count"),n(x.comments),ui("base")+" "+n(x.base)+" · "+percent(x.frequency_pct)],
    [ui("target"),percent(x.scorecard.target_pct),ui("not_committed")]
  ]);
  const rationale=paragraph(esc(pick(x.why)))+paragraph(esc(pick(x.effort_reason)))+paragraph(esc(pick(x.assumptions)))+note(esc(pick(x.owner)))+
    note(ui("severity")+" "+signed(x.negative_mean,2)+" · "+ui("critical")+" "+n(x.critical_comments));
  return heading(title(x))+summary+details(t("Evidencia y supuestos","Evidence and assumptions"),rationale+x.examples.map(example).join("")+note(esc(ui("quote"))));
}
function coordinate(x){return 9+(x-1)*20.5;}
function plotLabel(group){
  const first=group[0];
  return group.map(x=>x.id+" "+pick(x.title)).join(" / ")+" · "+ui("effort")+" "+n(first.effort)+" · "+ui("impact")+" "+n(first.impact,2);
}
function matrix(){
  const dots=groups.map((group,index)=>{
    const first=group[0], x=coordinate(first.effort), y=coordinate(first.impact);
    return button(group.map(item=>String(item.rank)).join("·"),'class="plot-point" data-plot-group="'+index+'" aria-pressed="'+group.some(selection)+'" aria-label="'+esc(plotLabel(group))+'" style="left:'+x+'%;bottom:'+y+'%"');
  }).join("");
  const axes=[1,2,3,4,5].map(value=>'<span class="scatter-tick tick-y" aria-hidden="true" style="bottom:'+coordinate(value)+'%">'+value+'</span>'+
    '<span class="scatter-tick tick-x" aria-hidden="true" style="left:'+coordinate(value)+'%">'+value+'</span>').join("");
  const guides=[1,2,3,4,5].map(value=>'<i class="scatter-grid-x" style="left:'+coordinate(value)+'%"></i><i class="scatter-grid-y" style="bottom:'+coordinate(value)+'%"></i>').join("");
  const quadrants=["quick_win","strategic","incremental","defer"];
  const plot='<figure class="scatter editorial-figure editorial-figure--open"><figcaption>'+esc(ui("impact"))+' ↑</figcaption><div class="scatter-frame">'+
    guides+'<i class="scatter-cut-x"></i><i class="scatter-cut-y"></i>'+axes+
    quadrants.map((id,i)=>'<span class="scatter-quad quad-'+i+'">'+esc(quadrantLabel(id))+'</span>').join("")+dots+'</div>'+
    '<p class="scatter-x-title">'+esc(ui("effort"))+' →</p>'+
    '<div class="scatter-reading" id="scatter-reading" role="status">'+esc(plotLabel(groups.find(group=>group.some(selection))))+'</div></figure>';
  const list='<div class="initiative-list" aria-label="'+esc(t("Iniciativas","Initiatives"))+'">'+items.map(x=>action(x,
    '<span>'+x.id+'</span><strong>'+title(x)+'</strong><small>'+n(x.impact,2)+" · "+n(x.effort)+'</small>')).join("")+'</div>';
  const detail=isPrint?items.map(card).join(""):card(items.find(selection));
  return '<div class="priority-layout"><div>'+plot+note(t("Dos iniciativas comparten coordenadas. Cada una se puede elegir en el listado.","Two initiatives share coordinates. Each can be selected in the list."))+
    '<div class="cluster" id="overlap-options" hidden></div></div>'+list+'</div><div id="initiative-detail" class="analytic-detail" aria-live="polite">'+detail+'</div>';
}
function rowTimeline(x){
  const bar=action(x,'<span class="gantt-bar"></span><span class="sr-only">'+title(x)+" · "+esc(dateRange(x))+'</span>',
    'class="gantt-task" style="--start:'+span(x.start)+'%;--duration:'+span(x.end-x.start)+'%" title="'+esc(dateRange(x))+'"');
  const marks=(x.scorecard?.review_days||[]).map(day=>action(x,'<span aria-hidden="true"></span><span class="sr-only">'+esc(t("Revisión","Review")+" · "+dateText(day))+'</span>',
    'class="gantt-review" style="--start:'+span(day)+'%" title="'+esc(t("Revisión","Review")+" · "+dateText(day))+'"')).join("");
  return bar+marks;
}
function calendar(rows,{subtasks=false}={}){
  const weeks=Array.from({length:Math.floor(horizon/7)+1},(_,i)=>i*7);
  const names=new Intl.DateTimeFormat(document.documentElement.lang==="en"?"en-US":"es-CL",{month:"long",year:"numeric",timeZone:"UTC"});
  const monthStarts=[...Array(horizon).keys()].filter(day=>dateAt(day).endsWith("-01"));
  const months='<div class="calendar-months">'+monthStarts.map((day,i)=>'<span style="--start:'+span(day)+'%;--duration:'+span((monthStarts[i+1]??horizon)-day)+'%">'+
    esc(names.format(new Date(dateAt(day))))+'</span>').join("")+'</div>';
  const axis='<div class="calendar-ticks">'+[...weeks.filter(day=>day%14===0&&day<=70),horizon].map(day=>
    '<time datetime="'+dateAt(day)+'" style="--start:'+span(day)+'%">'+esc(h.date(dateAt(day)))+'</time>').join("")+'</div>';
  const grid=weeks.map(day=>'<i aria-hidden="true" style="--start:'+span(day)+'%"></i>').join("");
  const body=rows.map(x=>{
    const caption=title(x)+(subtasks?' <small>'+esc(dateRange(x))+'</small>':"");
    return '<div class="gantt-row'+(!subtasks&&selection(x)?' is-current':'')+'"'+(!subtasks?' data-gantt-row="'+x.id+'"':'')+'>'+
      '<div class="gantt-name">'+(subtasks?caption:action(x,'<span>'+x.id+'</span><strong>'+caption+'</strong>'))+'</div>'+
      '<div class="gantt-lane">'+grid+(subtasks?'<span class="gantt-task static-task" style="--start:'+span(x.start)+'%;--duration:'+span(x.end-x.start)+'%" title="'+esc(dateRange(x))+'"><span class="gantt-bar"></span></span>':rowTimeline(x))+'</div></div>';
  }).join("");
  const description=subtasks?t("Subtareas sobre la escala general","Subtasks on the roadmap scale"):t("Roadmap · 90 días","Roadmap · 90 days");
  return '<figure class="gantt editorial-figure editorial-figure--open"><figcaption>'+esc(description+" · "+dateText(0)+" – "+dateText(horizon))+'</figcaption>'+
    '<div class="gantt-scroll" tabindex="0" role="region" aria-label="'+esc(description)+'"><div class="gantt-sheet"><div class="gantt-row gantt-header"><div class="gantt-name">'+
    esc(subtasks?t("Subtarea","Subtask"):t("Iniciativa","Initiative"))+'</div><div>'+months+axis+'</div></div>'+body+'</div></div></figure>';
}
function score(x){
  const values=x.scorecard;
  return heading(title(x))+detailMetrics([
    [ui("actual"),percent(values.baseline_pct),ui("base")+" "+n(x.base)],
    [ui("target"),percent(values.target_pct),ui("not_committed")],
    [ui("mom"),signed(values.delta_pp)+" pp",ui("previous")+" "+percent(values.previous_pct)],
    [t("Primera revisión","First review"),dateText(values.review_days[0])]
  ])+note(esc(dateRange(x)+" · "+pick(x.owner)))+calendar(x.steps,{subtasks:true})+
    details(t("Fechas exactas y evolución del indicador","Exact dates and metric history"),
      table([t("Subtarea","Subtask"),t("Inicio","Start"),t("Término","End")],x.steps.map(step=>[title(step),esc(dateText(step.start)),esc(dateText(step.end))]),title(x))+
      note(t("Revisiones previstas","Planned reviews")+" · "+esc(values.review_days.map(dateText).join(" · ")))+
      trend({id:"initiative-"+x.id,title:ui("history"),periods:data.months,unit:"%",format:percent,
        series:[{id:x.id,label:pick(x.title),color:0,points:x.series.map(row=>({value:row.pct,count:row.count,base:row.base}))}]}));
}
function gantt(){
  const tabular=table([t("Iniciativa","Initiative"),t("Fechas","Dates"),ui("previous"),ui("actual"),"Δ",ui("target"),t("Revisiones","Reviews")],items.map(x=>[
    title(x),esc(dateRange(x)),percent(x.scorecard.previous_pct),percent(x.scorecard.baseline_pct),signed(x.scorecard.delta_pp)+" pp",percent(x.scorecard.target_pct),esc(x.scorecard.review_days.map(day=>h.date(dateAt(day))).join(" · "))
  ]),ui("not_committed"));
  return note(t("Planificación orientativa pendiente de validación técnica.","Indicative plan pending technical validation."))+calendar(items)+
    '<p id="timeline-reading" class="timeline-reading" role="status">'+esc(dateRange(items.find(selection)))+'</p>'+note(t("◆ Hito de revisión · las divisiones marcan semanas.","◆ Review milestone · grid lines mark weeks."))+
    details(t("Valores y fechas exactas del roadmap","Exact roadmap dates and values"),tabular)+
    '<div class="analytic-detail" id="score-detail" aria-live="polite">'+(isPrint?items.map(score).join(""):score(items.find(selection)))+'</div>';
}
function opportunities(){
  const narrative='<ol class="causal-sequence">'+items.map((x,i)=>'<li><strong class="causal-evidence">'+
    esc(label("stage",x.stage))+' <span>'+percent(x.frequency_pct)+'</span></strong><small>'+esc(t("Comentarios utilizables","Usable comments")+" · "+countBase({count:x.comments,base:x.base}))+'</small>'+
    '<h3 class="editorial-module-title">'+title(x)+'</h3>'+details(t("Interpretación e hipótesis","Interpretation and hypothesis"),paragraph(esc(pick(x.why))),isPrint||i===0)+'</li>').join("")+'</ol>';
  return section(10,narrative+note(esc(ui("no_causality"))))+section(11,matrix())+
    section(12,gantt()+data.interventions.map(x=>details(pick(x.title),h.intervention(x))).join(""));
}
function preview(id,group=null){
  const targets=group||items.filter(x=>x.id===id);
  if(!targets.length)return;
  $("#scatter-reading").textContent=plotLabel(targets);
  for(const el of all("[data-initiative],[data-plot-group],[data-gantt-row]")){
    const hit=targets.some(item=>item.id===(el.dataset.initiative||el.dataset.ganttRow)||groups[el.dataset.plotGroup]?.includes(item));
    el.classList.toggle("is-preview",hit);
  }
}
function change(id){
  active=id;
  for(const el of all("[data-initiative],[data-plot-group]")){
    el.setAttribute("aria-pressed",String(el.dataset.initiative===id||Boolean(groups[el.dataset.plotGroup]?.some(selection))));
  }
  for(const row of all("[data-gantt-row]"))row.classList.toggle("is-current",row.dataset.ganttRow===id);
  const item=items.find(selection);
  $("#initiative-detail").innerHTML=card(item);
  $("#score-detail").innerHTML=score(item);
  mountTrends($("#score-detail"));
  $("#overlap-options").hidden=true;
  preview(id);
  urlState({initiative:id});
}
function bindOpportunities(){
  const plot=$(".scatter"), list=$(".initiative-list"), roadmap=$(".gantt");
  for(const node of [plot,list,roadmap]){
    node.addEventListener("pointerover",event=>{
      if(event.pointerType!=="mouse")return;
      const target=event.target.closest("[data-initiative],[data-plot-group]");
      if(target)preview(target.dataset.initiative,groups[target.dataset.plotGroup]);
    });
    node.addEventListener("focusin",event=>{
      const target=event.target.closest("[data-initiative],[data-plot-group]");
      if(target)preview(target.dataset.initiative,groups[target.dataset.plotGroup]);
    });
    node.addEventListener("pointerleave",()=>preview(active));
    node.addEventListener("focusout",event=>{if(!node.contains(event.relatedTarget))preview(active);});
  }
  for(const type of ["pointerover","focusin","click"])roadmap.addEventListener(type,event=>{
    const mark=event.target.closest(".gantt-task[title],.gantt-review[title]");
    if(mark)$("#timeline-reading").textContent=mark.title;
  });
  $("#sections").addEventListener("click",event=>{
    const target=event.target.closest("[data-initiative],[data-plot-group]");
    if(!target)return;
    if(target.dataset.initiative){change(target.dataset.initiative);return;}
    const group=groups[Number(target.dataset.plotGroup)];
    if(group.length===1){change(group[0].id);return;}
    const options=$("#overlap-options");
    options.hidden=false;
    options.innerHTML=group.map(x=>action(x,x.id+" · "+title(x))).join("");
    $("button",options).focus({preventScroll:true});
  });
}
Object.assign(h,{opportunities,bindOpportunities});
})();
