(() => {
"use strict";
const h=window.REPORT_APP;
const {data,copy,t,ui,label,anchor,previous,n,percent,signed,rate,month,date,period,esc,pick,section,metric,table,bars,chart,heading,note,paragraph,example,select,button,countBase,isPrint,params,$,all,urlState}=h;
const months=data.months;
const {quantitative:q,qualitative:f}=data.monthly[anchor];
const bands=["promoter","neutral","detractor"];
const intents=["positive","neutral","negative","mixed"];
const points=x=>x==null?ui("no_data"):n(x,1)+" pts";
const delta=x=>x==null?ui("no_data"):signed(x)+" pts";
const names=(group,ids)=>ids.map(id=>esc(label(group,id)));
const details=(summary,body,open=isPrint)=>'<details'+(open?' open':'')+'><summary>'+esc(summary)+'</summary>'+body+'</details>';
const periodLabel=t("Mes","Month");
const seriesTable=(group,ids,read,format,caption)=>table([periodLabel,...names(group,ids)],
  months.map(m=>[month(m),...ids.map(id=>format(read(data.monthly[m],id)))]),caption);
function intervention(item){
  const cells=value=>percent(value.pct)+" · "+countBase(value);
  return heading(esc(pick(item.title)))+note(date(item.effective_date)+" · "+esc(label("intervention_status",item.interpretation_status)))+
    note([...names("flow",item.affected_flows),...names("os",item.affected_os)].join(" · "))+
    table([ui("pattern"),period(item.pre),period(item.post),"Δ (pp)"],item.comparisons.map(x=>[esc(label("pattern",x.pattern)),cells(x.pre),cells(x.post),signed(x.delta_pp)]),t("Ventanas de comparación","Comparison windows"));
}
function overview(){
  const g=f.global;
  const kpis='<div class="metric-panel">'+[
    metric(ui("nps"),points(q.global.nps),delta(q.global.nps-data.monthly[previous].quantitative.global.nps)),
    metric(ui("valid"),n(q.global.n),month(anchor)),
    metric(ui("comments"),n(g.c),percent(g.icq)+" · ICQ"),
    metric(t("Fricción digital","Digital friction"),percent(rate(g.digital_friction_comments,g.c)),n(g.digital_friction_comments)+" / "+n(g.c))
  ].join("")+'</div>';
  const composition=months.map(m=>{
    const x=data.monthly[m].quantitative.global;
    const legend=bands.map(b=>label("band",b)+" "+percent(x.bands_pct[b])).join(" · ");
    return '<div><p class="note">'+esc(month(m)+" · "+legend)+'</p><div class="stack" aria-hidden="true">'+bands.map(b=>'<i style="width:'+x.bands_pct[b]+'%"></i>').join("")+'</div></div>';
  }).join("");
  const matrix=table([t("Banda","Band"),...names("intent",intents),ui("base")],bands.map(b=>{
    const row=intents.map(i=>g.matrix[b][i]);
    return [esc(label("band",b)),...row.map(x=>n(x)+" · "+percent(rate(x,g.c))),n(row.reduce((a,b)=>a+b,0))];
  }),t("Banda × intención · base de comentarios utilizables en octubre","Band × intent · usable October comments")+ " · n "+n(g.c));
  const d=data.diagnostic_segments;
  const segments=note(t("Promotores con valoración negativa o mixta","Promoters with negative or mixed feedback")+" "+n(d.promoters_with_friction)+
    " · "+t("No promotores con valoración positiva","Non-promoters with positive feedback")+" "+n(d.nonpromoters_with_positive)+
    " · "+t("Detractores con intención negativa","Detractors with negative intent")+" "+n(d.negative_detractors));
  const distribution=bars(Object.entries(g.severity_distribution).sort((a,b)=>Number(a[0])-Number(b[0])),n,Math.max(...Object.values(g.severity_distribution)));
  const coverage=bars([["ICQ",g.icq],["IEF",g.ief]],percent)+note(esc(label("coverage",g.coverage))+" · ICQ "+n(g.c)+" / "+n(g.n)+" · IEF "+n(g.e)+" / "+n(g.c));
  const means=table([t("Indicador","Metric"),t("Media","Mean")],[[t("Balance textual","Text sentiment balance"),signed(g.balance,2)],
    [ui("severity"),signed(g.negative_mean,2)],[ui("intensity"),signed(g.positive_mean,2)]],t("Escala −3 a +3","−3 to +3 scale"));
  const history=chart(months.map(m=>[month(m,true),data.monthly[m].quantitative.global.nps]),{title:ui("history"),unit:"NPS (pts)",lower:0,upper:100,
    markers:data.interventions.map((x,i)=>[months.indexOf(x.effective_date.slice(0,7)),String(i+1)])})+
    table([periodLabel,"NPS",ui("valid"),ui("comments")],months.map(m=>[month(m),points(data.monthly[m].quantitative.global.nps),n(data.monthly[m].quantitative.global.n),n(data.monthly[m].qualitative.global.c)]),ui("history"));
  const decomp=table([ui("flow"),t("Dentro del flujo","Within flow"),t("Composición","Composition")],
    Object.entries(data.decomposition.by_flow).map(([id,x])=>[esc(label("flow",id)),delta(x.within_flow),delta(x.composition)]),t("Descomposición del cambio mensual de NPS","Monthly NPS change decomposition"));
  const list=data.interventions;
  const index=isPrint?0:Math.max(0,list.findIndex(x=>x.intervention_id===params.get("milestone")));
  const milestones=isPrint?list.map(intervention).join(""):'<div class="cluster print-hide">'+list.map((x,i)=>button(esc(date(x.effective_date)+' · '+pick(x.title)),'data-milestone="'+i+'" aria-pressed="'+(index===i)+'"')).join("")+'</div><div id="milestone-result" aria-live="polite">'+intervention(list[index])+'</div>';
  return section(1,kpis)+section(2,composition+coverage+means+matrix+segments+heading(t("Distribución de observaciones","Observation distribution"))+distribution)+section(3,history+decomp+milestones);
}
function driver(id){
  const item=f.drivers[id];
  return heading(esc(label("driver",id)))+note(countBase(item)+" · "+percent(item.pct)+" · "+ui("intensity")+" "+signed(item.mean_severity,2))+
    chart(months.map(m=>[month(m,true),data.monthly[m].qualitative.drivers[id].pct]),{title:ui("history"),unit:"%",format:percent})+example(data.examples.drivers[id]);
}
function performance(){
  const dimensions=(group,entries)=>table([group==="flow"?ui("flow"):t("Sistema operativo","Operating system"),ui("valid"),"NPS","Δ NPS",...names("band",bands),...(group==="flow"?[ui("share"),t("Aporte NPS","NPS contribution")]:[])],
    Object.entries(entries).map(([id,x])=>[esc(label(group,id)),n(x.n),points(x.nps),delta(x.delta_mom),...bands.map(b=>percent(x.bands_pct[b])),...(group==="flow"?[percent(x.share),delta(x.weighted_contribution)]:[])]),month(anchor));
  const flowIds=Object.keys(q.flows), osIds=Object.keys(q.os);
  const figures=(group,entries)=>bars(Object.entries(entries).map(([id,x])=>[label(group,id),x.nps]),points);
  const gap=x=>x.os.ios.nps-x.os.android.nps;
  const osGap=chart(months.map(m=>[month(m,true),gap(data.monthly[m].quantitative)]),{title:t("Brecha iOS − Android","iOS − Android gap"),unit:"NPS (pts)"});
  const heat=table([ui("flow"),...names("os",osIds)],flowIds.map(id=>[esc(label("flow",id)),...osIds.map(os=>{
    const x=q.matrix[id][os];
    return '<span class="heatvalue s'+Math.min(4,Math.max(1,Math.floor(x.nps/23)+1))+'">'+points(x.nps)+' · n '+n(x.n)+' · Δ '+delta(x.delta_mom)+'</span>';
  })]),t("NPS por flujo y sistema operativo en octubre","October NPS by flow and OS"),"heat");
  const drivers=Object.keys(f.drivers).sort((a,b)=>f.drivers[b].count-f.drivers[a].count);
  const active=drivers.includes(params.get("driver"))?params.get("driver"):drivers[0];
  const rank=table([t("Fortaleza","Driver"),ui("count")+" / "+ui("base"),"%",ui("intensity")],drivers.map(id=>{
    const x=f.drivers[id];return [esc(label("driver",id)),countBase(x),percent(x.pct),signed(x.mean_severity,2)];
  }),month(anchor));
  return section(4,figures("flow",q.flows)+dimensions("flow",q.flows)+seriesTable("flow",flowIds,(x,id)=>x.quantitative.flows[id].nps,points,ui("history")))+
    section(5,figures("os",q.os)+dimensions("os",q.os)+osGap+heat)+
    section(6,bars(drivers.map(id=>[label("driver",id),f.drivers[id].pct]),percent)+rank+
    (isPrint?drivers.map(id=>details(label("driver",id),driver(id))).join(""):'<div class="controls">'+select("driver",ui("detail"),drivers.map(id=>[id,label("driver",id)]),active)+'</div><div id="driver-detail" aria-live="polite">'+driver(active)+'</div>'));
}
function methodology(){
  const glossary=copy.metric_glossary;
  const diagram='<ol class="method-flow">'+[
    [t("Encuesta","Survey"),t("Respuestas válidas y comentarios utilizables","Valid responses and usable comments")],
    [t("Cálculo y clasificación","Calculation and classification"),t("Indicadores y observaciones","Metrics and observations")],
    [t("Síntesis y seguimiento","Synthesis and follow-up"),t("Hallazgos, iniciativas y plan","Findings, initiatives and plan")]
  ].map(([stage,detail])=>'<li><strong>'+esc(stage)+'</strong><span>'+esc(detail)+'</span></li>').join("")+'</ol>';
  return section(13,diagram+table([t("Indicador","Metric"),t("Definición","Definition")],
    glossary.map(x=>[esc(pick(x.term)||x.id||""),esc(pick(x.definition))]),t("Glosario de indicadores","Metric glossary"))+
    note(t("Comentarios sin información diagnóstica","Comments without diagnostic information")+" · "+n(f.global.insufficient_text)));
}
function bindPages(){
  for(const el of all("[data-milestone]")) el.addEventListener("click",()=>{
    const item=data.interventions[Number(el.dataset.milestone)];
    for(const b of all("[data-milestone]")) b.setAttribute("aria-pressed",String(b===el));
    $("#milestone-result").innerHTML=intervention(item);
    urlState({milestone:item.intervention_id});
  });
  $("#driver")?.addEventListener("change",event=>{
    $("#driver-detail").innerHTML=driver(event.target.value);
    urlState({driver:event.target.value});
  });
}
Object.assign(h,{overview,performance,methodology,bindPages,intervention,details});
})();
