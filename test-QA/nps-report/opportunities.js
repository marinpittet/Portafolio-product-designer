(() => {
"use strict";
const h=window.REPORT_APP;
const {data,t,ui,label,params,isPrint,n,percent,signed,esc,pick,section,heading,note,paragraph,table,chart,month,button,countBase,example,details,$,all,urlState}=h;
const plan=data.planning, items=plan.items;
let active=!isPrint&&items.some(x=>x.id===params.get("initiative"))?params.get("initiative"):items[0].id;
const title=x=>esc(pick(x.title));
const plainEvidence=x=>countBase({count:x.comments,base:x.base})+" · "+percent(x.frequency_pct);
const range=x=>n(x.start)+"–"+n(x.end);
const selection=x=>x.id===active;
const action=(x,body)=>button(body,'data-initiative="'+x.id+'" aria-pressed="'+selection(x)+'"');
const metrics=x=>[percent(x.previous_pct),percent(x.baseline_pct),signed(x.delta_pp)+" pp",percent(x.target_pct)];
function card(x){
  return heading(title(x))+note(esc(label("quadrant",x.quadrant))+" · "+ui("impact")+" "+n(x.impact,1)+"/5 · "+ui("effort")+" "+n(x.effort)+"/5")+
    paragraph(esc(pick(x.why)))+paragraph(esc(pick(x.effort_reason)))+paragraph(esc(pick(x.assumptions)))+note(esc(pick(x.owner)))+
    note(plainEvidence(x)+" · "+ui("severity")+" "+signed(x.negative_mean,2)+" · "+ui("critical")+" "+n(x.critical_comments))+
    table([t("Paso","Step"),ui("days")],x.steps.map(step=>[esc(pick(step.title)),range(step)]),t("Plan de trabajo","Work plan"))+
    chart(x.series.map(row=>[month(row.month,true),row.pct]),{title:ui("history"),unit:"%",format:percent})+
    details(ui("show_quotes"),x.examples.map(example).join("")+note(esc(ui("quote"))));
}
function matrix(){
  const groups=Object.groupBy(items,x=>x.effort+"/"+x.impact);
  const dots=Object.values(groups).map(group=>{
    const first=group[0];
    const style="left:"+(10+(first.effort-1)*20)+"%;bottom:"+(10+(first.impact-1)*20)+"%";
    return button(group.map(x=>x.rank).join(" / "),'class="plot-point" data-plot="'+group.map(x=>x.id).join(",")+'" aria-pressed="'+group.some(selection)+'" aria-label="'+esc(group.map(x=>pick(x.title)).join(" / ")+" · "+ui("impact")+" "+n(first.impact,1)+" · "+ui("effort")+" "+n(first.effort))+'" style="'+style+'"');
  }).join("");
  const quadrants=["quick_win","strategic","incremental","defer"];
  const plot=note("↑ "+ui("impact")+" (1–5)")+'<div class="matrix">'+quadrants.map((id,i)=>'<span class="quad q'+(i+1)+'">'+esc(label("quadrant",id))+'</span>').join("")+dots+'</div>'+note(ui("effort")+" → (1–5)");
  const list='<div class="matrix-key cluster">'+items.map(x=>action(x,x.id+" · "+title(x))).join("")+'</div>';
  const detail=isPrint?items.map(card).join(""):card(items.find(selection));
  return plot+note(t("OP-03 y OP-05 comparten puntuaciones. Activa el punto para alternar entre las dos iniciativas.","OP-03 and OP-05 share the same scores. Activate the point to cycle between the two initiatives."))+list+'<div id="initiative-detail" class="surface" aria-live="polite">'+detail+'</div>';
}
function gantt(){
  const span=100/plan.horizon_days;
  const timeline='<figure class="surface"><figcaption>'+esc(plan.planning_base+" · "+n(plan.horizon_days)+" "+ui("days"))+'</figcaption><div class="timeline">'+items.map(x=>action(x,'<span>'+x.id+" · "+title(x)+'<small> · '+range(x)+'</small></span><span class="ganttRow" aria-hidden="true"><i style="left:'+x.start*span+'%;width:'+(x.end-x.start)*span+'%"></i></span>')).join("")+'</div></figure>';
  const score=table([t("Iniciativa","Initiative"),ui("previous"),ui("actual"),"Δ",ui("target"),t("Revisión (días)","Review (days)")],items.map(x=>[title(x),...metrics(x.scorecard),x.scorecard.review_days.join(" · ")]),ui("not_committed"));
  return timeline+score;
}
function opportunities(){
  const summary=table([t("Evidencia","Evidence"),t("Hipótesis","Hypothesis"),t("Iniciativa","Initiative")],items.map(x=>[
    esc(label("stage",x.stage))+" · "+plainEvidence(x),esc(pick(x.why)),title(x)
  ]),t("Evidencia, hipótesis e iniciativa","Evidence, hypothesis and initiative"));
  const ranks=table([t("Iniciativa","Initiative"),ui("impact"),ui("effort"),t("Cuadrante","Quadrant")],items.map(x=>[
    title(x),n(x.impact,1)+"/5",n(x.effort)+"/5",esc(label("quadrant",x.quadrant))
  ]),t("Prioridades","Priorities"));
  return section(10,summary+note(esc(ui("no_causality"))))+section(11,matrix()+ranks)+
    section(12,gantt()+data.interventions.map(x=>details(pick(x.title),h.intervention(x))).join(""));
}
function change(id){
  active=id;
  for(const el of all("[data-initiative],[data-plot]")){
    el.setAttribute("aria-pressed",String(el.dataset.initiative===id||Boolean(el.dataset.plot?.split(",").includes(id))));
  }
  $("#initiative-detail").innerHTML=card(items.find(selection));
  urlState({initiative:id});
}
function bindOpportunities(){
  for(const el of all("[data-initiative]"))el.addEventListener("click",()=>change(el.dataset.initiative));
  for(const el of all("[data-plot]"))el.addEventListener("click",()=>{
    const ids=el.dataset.plot.split(",");
    change(ids[(ids.indexOf(active)+1)%ids.length]);
  });
}
Object.assign(h,{opportunities,bindOpportunities});
})();
