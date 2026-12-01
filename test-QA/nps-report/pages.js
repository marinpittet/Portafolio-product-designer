(() => {
"use strict";
const h=window.REPORT_APP;
const {data,copy,t,ui,label,anchor,previous,n,percent,signed,rate,month,date,period,esc,pick,section,table,bars,heading,note,paragraph,example,select,button,countBase,isPrint,params,$,all,urlState,detailMetrics,trend,heatLevel,heatLegend,mountTrends,swatch,details,panel}=h;
const months=data.months;
const {quantitative:q,qualitative:f}=data.monthly[anchor];
const bands=["promoter","neutral","detractor"];
const intents=["positive","neutral","negative","mixed"];
const points=x=>x==null?ui("no_data"):n(x,1)+" pts";
const delta=x=>x==null?ui("no_data"):signed(x)+" pts";
const names=(group,ids)=>ids.map(id=>esc(label(group,id)));
const periodLabel=t("Mes","Month");
function intervention(item){
  const cells=value=>percent(value.pct)+" · "+countBase(value);
  return heading(esc(pick(item.title)))+note(date(item.effective_date)+" · "+esc(label("intervention_status",item.interpretation_status)))+
    note([...names("flow",item.affected_flows),...names("os",item.affected_os)].join(" · "))+
    table([ui("pattern"),period(item.pre),period(item.post),"Δ (pp)"],item.comparisons.map(x=>[esc(label("pattern",x.pattern)),cells(x.pre),cells(x.post),signed(x.delta_pp)]),t("Ventanas de comparación","Comparison windows"));
}
const stack=x=>'<div class="stack" aria-hidden="true">'+bands.map(b=>'<i style="width:'+x.bands_pct[b]+'%"></i>').join("")+'</div>';
const segInfo=[
  ["promoters_with_friction",t("Promotores con valoración negativa o mixta","Promoters with negative or mixed feedback"),["promoter"],["negative","mixed"]],
  ["nonpromoters_with_positive",t("No promotores con valoración positiva","Non-promoters with positive feedback"),["neutral","detractor"],["positive","mixed"]],
  ["negative_detractors",t("Detractores con intención negativa","Detractors with negative intent"),["detractor"],["negative"]]
];
let activeSegment=segInfo.some(([key])=>key===params.get("segment"))&&!isPrint?params.get("segment"):segInfo[0][0];
function intentHeat(){
  const g=f.global;
  const [,labelText,rows,cols]=segInfo.find(([key])=>key===activeSegment);
  const max=Math.max(...bands.flatMap(b=>intents.map(i=>rate(g.matrix[b][i],g.c))));
  const matrix=table([t("Banda","Band"),...names("intent",intents)],bands.map(b=>[
    esc(label("band",b)),...intents.map(i=>{
      const count=g.matrix[b][i], share=rate(count,g.c);
      const chosen=rows.includes(b)&&cols.includes(i);
      return '<span class="heatspot '+heatLevel(share,max)+(chosen?' is-segment':'')+'"'+(chosen?' aria-label="'+esc(n(count)+" · "+percent(share)+" · "+labelText)+'"':'')+'><strong>'+n(count)+'</strong><small>'+percent(share)+'</small></span>';
    })
  ]),t("Banda NPS × intención · comentarios utilizables en octubre","NPS band × intent · usable October comments")+ " · n "+n(g.c),"heat-matrix intent-heat");
  return matrix+heatLegend(0,max,percent,{zero:true});
}
function overview(){
  const g=f.global;
  const currentDelta=q.global.nps-data.monthly[previous].quantitative.global.nps;
  const kpis='<div class="executive-stats"><dl class="hero-kpi"><dt>'+esc(ui("nps"))+' · '+esc(month(anchor))+'</dt><dd><b>'+n(q.global.nps,1)+'</b><span> pts</span></dd><dd class="hero-delta">'+delta(currentDelta)+' · '+esc(t("frente a septiembre","vs September"))+'</dd></dl>'+detailMetrics([
    [ui("valid"),n(q.global.n),month(anchor)],[ui("comments"),n(g.c),percent(g.icq)+" · ICQ"],
    [t("Fricción digital","Digital friction"),percent(rate(g.digital_friction_comments,g.c)),n(g.digital_friction_comments)+" / "+n(g.c)]
  ])+'</div>';
  const composition='<div class="month-grid">'+months.map((m,index)=>{
    const x=data.monthly[m].quantitative.global;
    const change=index?delta(x.nps-data.monthly[months[index-1]].quantitative.global.nps):"—";
    return '<article class="month-card'+(m===anchor?' anchor-month':'')+'"><h3><time datetime="'+m+'">'+esc(month(m))+'</time>'+(m===anchor?'<span>'+t("Corte","Anchor")+'</span>':'')+'</h3>'+
      '<p class="month-number"><b>'+n(x.nps,1)+'</b> <small>pts NPS</small></p><p class="month-delta">Δ '+change+'</p>'+stack(x)+
      '<dl>'+bands.map(b=>'<div><dt>'+esc(label("band",b))+'</dt><dd>'+percent(x.bands_pct[b])+'</dd></div>').join("")+'<div><dt>'+ui("valid")+'</dt><dd>'+n(x.n)+'</dd></div></dl></article>';
  }).join("")+'</div>';
  const segments='<div class="diagnostic-options">'+segInfo.map(([key,name])=>
    button('<strong>'+n(data.diagnostic_segments[key])+'</strong><span>'+esc(name)+'</span>','data-segment="'+key+'" aria-pressed="'+(key===activeSegment)+'"')).join("")+'</div>';
  const spread=Object.entries(g.severity_distribution).sort((a,b)=>Number(a[0])-Number(b[0]));
  const maxSpread=Math.max(...Object.values(g.severity_distribution));
  const levels=[
    t("Impide completar la tarea o supone una pérdida importante de control","Prevents task completion or involves a significant loss of control"),
    t("Dificulta la tarea y exige reintentos o esfuerzo extra","Makes the task harder and requires retries or extra effort"),
    t("Molestia leve que permite continuar","Minor inconvenience that still allows progress"),
    t("Descripción sin valoración identificada","Description with no identifiable evaluation"),
    t("Valoración favorable leve","Mildly favorable evaluation"),
    t("Satisfacción explícita con un atributo","Explicit satisfaction with an attribute"),
    t("Experiencia excepcional o recomendación explícita sustentada en el comentario","Exceptional experience or explicit recommendation supported by the comment")
  ];
  const distribution='<figure class="editorial-figure editorial-figure--open"><figcaption>'+t("Distribución de observaciones · escala −3 a +3","Observation distribution · −3 to +3 scale")+'</figcaption><div class="distribution">'+spread.map(([key,value])=>{
    const sign=Number(key);return '<div class="'+(sign<0?"negative":sign>0?"positive":"neutral")+'"><strong>'+n(value)+'</strong><span aria-hidden="true"><i style="height:'+(100*value/maxSpread)+'%"></i></span><small>'+signed(sign,0)+'</small></div>';
  }).join("")+'</div>'+note(t("−3 a −1 · Severidad negativa / 0 · Neutral / +1 a +3 · Intensidad positiva","−3 to −1 · Negative severity / 0 · Neutral / +1 to +3 · Positive intensity"))+ '<dl class="severity-key">'+levels.map((description,i)=>'<div><dt>'+signed(i-3,0)+'</dt><dd>'+esc(description)+'</dd></div>').join("")+'</dl>' +'</figure>';
  const coverage='<figure class="editorial-figure editorial-figure--open"><figcaption>'+t("Cobertura diagnóstica","Diagnostic coverage")+'</figcaption>'+bars([
    ["ICQ · "+t("Comentarios utilizables","Usable comments"),g.icq],["IEF · "+t("Atribución al recorrido","Journey attribution"),g.ief]
  ],percent)+note("ICQ · "+n(g.c)+" / "+n(g.n)+" · IEF · "+n(g.e)+" / "+n(g.c)+" · "+esc(label("coverage",g.coverage)))+'</figure>';
  const means=detailMetrics([[t("Balance textual","Text sentiment balance"),signed(g.balance,2)],
    [ui("severity"),signed(g.negative_mean,2)],[ui("intensity"),signed(g.positive_mean,2)]]);
  const history=trend({id:"nps-history",title:ui("history"),periods:months,unit:"NPS · "+t("puntos","points"),format:points,limits:[0,100],
    series:[{id:"nps",label:"NPS",color:0,points:months.map((m,i)=>{
      const x=data.monthly[m].quantitative.global;
      return {value:x.nps,base:x.n,detail:i?"Δ "+delta(x.nps-data.monthly[months[i-1]].quantitative.global.nps):""};
    })}],markers:data.interventions.map(x=>({date:x.effective_date,label:pick(x.title)}))});
  const decomp=table([ui("flow"),t("Dentro del flujo","Within flow"),t("Composición","Composition")],
    Object.entries(data.decomposition.by_flow).map(([id,x])=>[esc(label("flow",id)),delta(x.within_flow),delta(x.composition)]),t("Descomposición del cambio mensual de NPS","Monthly NPS change decomposition"));
  const exact=table([periodLabel,"NPS",ui("valid"),ui("comments")],months.map(m=>[month(m),points(data.monthly[m].quantitative.global.nps),n(data.monthly[m].quantitative.global.n),n(data.monthly[m].qualitative.global.c)]),ui("history"));
  const list=data.interventions;
  const index=isPrint?0:Math.max(0,list.findIndex(x=>x.intervention_id===params.get("milestone")));
  const milestones=isPrint?list.map(intervention).join(""):'<div class="cluster print-hide">'+list.map((x,i)=>button(esc(date(x.effective_date)+' · '+pick(x.title)),'data-milestone="'+i+'" aria-pressed="'+(index===i)+'"')).join("")+'</div><div id="milestone-result" aria-live="polite">'+intervention(list[index])+'</div>';
  return section(1,kpis)+section(2,composition+coverage+means+heading(t("Intención por banda NPS","Intent by NPS band"))+segments+'<div id="intent-matrix">'+intentHeat()+'</div>'+distribution)+
    section(3,history+milestones+panel(t("Bases y descomposición mensual","Bases and monthly decomposition"),exact+decomp));
}
const drivers=Object.keys(f.drivers).sort((a,b)=>f.drivers[b].count-f.drivers[a].count);
let currentDriver=!isPrint&&drivers.includes(params.get("driver"))?params.get("driver"):drivers[0];
let visibleDrivers=!isPrint&&params.has("drivers")?drivers.filter(id=>params.get("drivers").split(",").includes(id)):[...drivers];
if(!visibleDrivers.length)visibleDrivers=[...drivers];
const driverLine=id=>({id,label:label("driver",id),color:drivers.indexOf(id),points:months.map(m=>{
  const x=data.monthly[m].qualitative.drivers[id];
  return {value:x.pct,count:x.count,base:x.base};
})});
function driverTrend(){
  return trend({id:"drivers-history",title:t("Evolución de las fortalezas","Strengths over time"),periods:months,unit:t("Frecuencia relativa","Relative frequency"),format:percent,legend:false,series:visibleDrivers.map(driverLine)});
}
function driver(id){
  const item=f.drivers[id];
  return heading(esc(label("driver",id)))+detailMetrics([
    [ui("count"),n(item.count),ui("base")+" "+n(item.base)],
    [t("Prevalencia","Prevalence"),percent(item.pct)],
    [ui("intensity"),signed(item.mean_severity,2)]
  ])+(!isPrint?trend({id:"driver-detail-history",title:ui("history"),periods:months,unit:t("Frecuencia relativa","Relative frequency"),format:percent,series:[driverLine(id)]}):"")+
  details(ui("show_quotes"),example(data.examples.drivers[id])+note(esc(ui("quote"))));
}
function performance(){
  const dimensions=(group,entries)=>table([group==="flow"?ui("flow"):t("Sistema operativo","Operating system"),ui("valid"),"NPS","Δ NPS",...names("band",bands),...(group==="flow"?[ui("share"),t("Aporte NPS","NPS contribution")]:[])],
    Object.entries(entries).map(([id,x])=>[esc(label(group,id)),n(x.n),points(x.nps),delta(x.delta_mom),...bands.map(b=>percent(x.bands_pct[b])),...(group==="flow"?[percent(x.share),delta(x.weighted_contribution)]:[])]),month(anchor));
  const flowIds=Object.keys(data.labels.flow).filter(id=>q.flows[id]), osIds=Object.keys(data.labels.os).filter(id=>q.os[id]);
  const figures=(group,ids,entries)=>'<div class="segment-grid">'+ids.map(id=>{
    const x=entries[id];
    return '<article class="month-card"><h3>'+esc(label(group,id))+'</h3><p class="month-number"><b>'+n(x.nps,1)+'</b> <small>pts NPS</small></p>'+
      note("Δ "+delta(x.delta_mom)+" · n "+n(x.n)+(group==="flow"?" · "+ui("share")+" "+percent(x.share):""))+stack(x)+
      '<dl>'+bands.map(b=>'<div><dt>'+esc(label("band",b))+'</dt><dd>'+percent(x.bands_pct[b])+'</dd></div>').join("")+'</dl></article>';
  }).join("")+'</div>';
  const history=(group,ids,prop)=>{
    const values=months.flatMap(m=>ids.map(id=>data.monthly[m].quantitative[prop][id].nps)).filter(Number.isFinite);
    const limits=[Math.floor((Math.min(...values)-1)/5)*5,Math.ceil((Math.max(...values)+1)/5)*5];
    return trend({id:group+"-history",title:ui("history"),periods:months,unit:t("NPS (pts) · eje ampliado","NPS (pts) · zoomed axis"),format:points,limits,groupReadout:true,
    series:ids.map((id,i)=>({id,label:label(group,id),color:i,points:months.map(m=>{
      const x=data.monthly[m].quantitative[prop][id];return {value:x.nps,base:x.n,detail:x.delta_mom==null?"":"Δ "+delta(x.delta_mom)};
    })}))});
  };
  const osGap=trend({id:"os-gap",title:t("Brecha iOS − Android","iOS − Android gap"),periods:months,unit:"NPS (pts)",format:points,
    series:[{id:"gap",label:t("Brecha","Gap"),color:0,points:months.map(m=>{
      const {ios,android}=data.monthly[m].quantitative.os;
      return {value:ios.nps-android.nps,detail:"iOS n "+n(ios.n)+" · Android n "+n(android.n)};
    })}]});
  const heatValues=flowIds.flatMap(id=>osIds.map(os=>q.matrix[id][os].nps)).filter(Number.isFinite);
  const heatMin=Math.min(...heatValues), heatMax=Math.max(...heatValues);
  const heat=table([ui("flow"),...names("os",osIds)],flowIds.map(id=>[esc(label("flow",id)),...osIds.map(os=>{
    const x=q.matrix[id][os];
    return '<span class="heatspot '+heatLevel(x.nps,heatMax,heatMin)+'"><strong>'+points(x.nps)+'</strong><small>n '+n(x.n)+' · Δ '+delta(x.delta_mom)+'</small></span>';
  })]),t("NPS por flujo y sistema operativo en octubre","October NPS by flow and OS"),"heat-matrix os-heat")+heatLegend(heatMin,heatMax,points,{missing:true})+note(t("Escala del menor al mayor NPS observado en esta matriz. Revisa la base junto al valor.","Scale from the lowest to the highest observed NPS in this matrix. Read the sample size alongside the value."));
  const legend='<div class="series-controls print-hide" id="driver-legend" aria-label="'+esc(t("Series de fortalezas","Strengths series"))+'">'+drivers.map(id=>
    button(swatch(drivers.indexOf(id))+esc(label("driver",id)),'data-driver-series="'+id+'" aria-pressed="'+visibleDrivers.includes(id)+'"')).join("")+
    button(esc(t("Mostrar todos","Show all")),'data-driver-action="all"')+button(esc(t("Aislar seleccionado","Isolate selected")),'data-driver-action="isolate"')+'</div>';
  const rank=table([t("Fortaleza","Driver"),ui("count")+" / "+ui("base"),"%",ui("intensity")],drivers.map(id=>{
    const x=f.drivers[id];return [esc(label("driver",id)),countBase(x),percent(x.pct),signed(x.mean_severity,2)];
  }),month(anchor));
  return section(4,figures("flow",flowIds,q.flows)+history("flow",flowIds,"flows")+panel(t("Valores exactos por flujo","Exact flow values"),dimensions("flow",q.flows)))+
    section(5,figures("os",osIds,q.os)+history("os",osIds,"os")+osGap+heat+panel(t("Valores exactos por sistema","Exact OS values"),dimensions("os",q.os)))+
    section(6,legend+'<div id="driver-trends">'+driverTrend()+'</div>'+details(t("Detalle de octubre","October values"),rank)+
    (isPrint?drivers.map(id=>details(label("driver",id),driver(id))).join(""):'<div class="controls">'+select("driver",ui("detail"),drivers.map(id=>[id,label("driver",id)]),currentDriver)+'</div><div id="driver-detail" aria-live="polite">'+driver(currentDriver)+'</div>'));
}
function methodology(){
  const glossary=copy.metric_glossary;
  const diagram='<ol class="method-flow">'+[
    [t("Encuesta","Survey"),t("Respuestas válidas y comentarios utilizables","Valid responses and usable comments")],
    [t("Cálculo y clasificación","Calculation and classification"),t("Indicadores y observaciones","Metrics and observations")],
    [t("Síntesis y seguimiento","Synthesis and follow-up"),t("Hallazgos, iniciativas y plan","Findings, initiatives and plan")]
  ].map(([stage,detail],i)=>'<li><span class="method-index">0'+(i+1)+'</span><strong>'+esc(stage)+'</strong><span>'+esc(detail)+'</span></li>').join("")+'</ol>';
  const definitions=table([t("Indicador","Metric"),t("Definición","Definition")],
    glossary.map(x=>[esc(pick(x.term)||x.id||""),esc(pick(x.definition))]),t("Glosario de indicadores","Metric glossary"));
  return section(13,'<figure class="editorial-figure editorial-figure--open"><figcaption>'+esc(t("De la encuesta al seguimiento","From survey to follow-up"))+'</figcaption>'+diagram+'</figure>'+
    detailMetrics([[ui("valid"),n(months.reduce((sum,m)=>sum+data.monthly[m].quantitative.global.n,0)),period(months)],
      [t("Texto insuficiente","Insufficient text"),n(f.global.insufficient_text),month(anchor)]])+
    details(t("Glosario de indicadores","Metric glossary"),definitions));
}
function bindPages(){
  for(const el of all("[data-milestone]")) el.addEventListener("click",()=>{
    const item=data.interventions[Number(el.dataset.milestone)];
    for(const b of all("[data-milestone]")) b.setAttribute("aria-pressed",String(b===el));
    $("#milestone-result").innerHTML=intervention(item);
    urlState({milestone:item.intervention_id});
  });
  for(const el of all("[data-segment]"))el.addEventListener("click",()=>{
    activeSegment=el.dataset.segment;
    for(const other of all("[data-segment]"))other.setAttribute("aria-pressed",String(el===other));
    $("#intent-matrix").innerHTML=intentHeat();
    urlState({segment:activeSegment});
  });
  $("#driver")?.addEventListener("change",event=>{
    currentDriver=event.target.value;
    $("#driver-detail").innerHTML=driver(currentDriver);
    mountTrends($("#driver-detail"));
    urlState({driver:currentDriver});
  });
  $("#driver-legend")?.addEventListener("click",event=>{
    const action=event.target.closest("button")?.dataset;
    if(!action)return;
    if(action.driverAction)visibleDrivers=action.driverAction==="all"?[...drivers]:[currentDriver];
    else if(visibleDrivers.includes(action.driverSeries)){
      if(visibleDrivers.length===1)return;
      visibleDrivers=visibleDrivers.filter(id=>id!==action.driverSeries);
    }else visibleDrivers=drivers.filter(id=>id===action.driverSeries||visibleDrivers.includes(id));
    for(const el of all("[data-driver-series]"))el.setAttribute("aria-pressed",String(visibleDrivers.includes(el.dataset.driverSeries)));
    $("#driver-trends").innerHTML=driverTrend();
    mountTrends($("#driver-trends"));
    urlState({drivers:visibleDrivers.join(",")});
  });
}
Object.assign(h,{overview,performance,methodology,bindPages,intervention,details});
})();
