(() => {
"use strict";
const h=window.REPORT_APP;
const {data,copy,anchor,t,ui,label,params,isPrint,n,percent,signed,rate,month,date,esc,pick,section,heading,note,table,example,select,button,countBase,details,$,all,urlState,icon,trend,axisDate,swatch,mountTrends,inspectTrend,detailMetrics,heatLevel,heatLegend,panel}=h;
const current=data.monthly[anchor].qualitative;
const categories=Object.keys(current.categories);
const stages=Object.keys(current.stages);
const flowIds=Object.keys(data.labels.flow);
const patterns=data.pulse.patterns;
const display=["columns","bars","table"];
const defaults=[...data.patterns].sort((a,b)=>b.series.at(-1).count-a.series.at(-1).count).slice(0,5).map(x=>x.id);
const defaultGrain=isPrint||matchMedia("(width < 800px)").matches?"week":"day";
const initial={category:"technical",stage:"checkout",heat:"technical",flow:"all",pulseStage:"all",grain:defaultGrain,mode:"absolute",categoryView:"columns",stageView:"columns",categoryMode:"relative",stageMode:"relative"};
const valid={category:categories,stage:stages,heat:categories,flow:flowIds,pulseStage:["all",...stages],grain:["day","week","month"],mode:["absolute","relative"],categoryView:display,stageView:display,categoryMode:["absolute","relative"],stageMode:["absolute","relative"]};
const state={...initial};
for(const [key,values] of Object.entries(valid)){
  if(!isPrint&&values.includes(params.get(key)))state[key]=params.get(key);
}
const stored=(key,values,fallback)=>!isPrint&&values.includes(params.get(key))?params.get(key):fallback;
let pulseGrain=state.grain==="month"?stored("pulseGrain",["day","week"],defaultGrain):state.grain;
let pulseMode=stored("pulseMode",valid.mode,state.grain!=="month"?state.mode:"absolute");
let historyMode=stored("historyMode",valid.mode,state.grain==="month"&&params.has("mode")&&!isPrint?state.mode:"relative");
const picked=isPrint?defaults:[...new Set((params.get("patterns")||"").split(",").filter(id=>patterns.includes(id)))];
let selected=picked.length?picked:[...defaults];
let isolated=!isPrint&&params.get("isolate")==="1";
let activePattern=selected.includes(params.get("patternDetail"))?params.get("patternDetail"):selected[0];
let inspectedPeriod=isPrint?null:params.get("period");
let pulseRows=[];
let lastStoredPeriod=inspectedPeriod;
const countColumn=ui("count")+" / "+ui("base");
const header=(group)=>[group==="stage"?ui("stage"):t("Categoría","Category"),countColumn,"%",ui("severity"),ui("critical")];
const facts=x=>[countBase(x),percent(x.pct),signed(x.mean_severity,2),n(x.critical_comments)];
const choices=(group,ids)=>ids.map(id=>[id,label(group,id)]);
function categoryStage(group){
  const items=group==="stage"?current.stages:current.categories;
  const ids=Object.keys(items);
  const mode=state[group+"View"];
  const absolute=state[group+"Mode"]==="absolute";
  const value=id=>absolute?items[id].count:items[id].pct;
  const format=absolute?n:percent;
  const maxValue=Math.max(...ids.map(value));
  const order=10**Math.floor(Math.log10(maxValue||1));
  const max=Math.ceil(maxValue/order)*order||1;
  if(mode==="table")return table(header(group),ids.map(id=>[button(esc(label(group,id)),'data-group="'+group+'" data-value="'+id+'" aria-pressed="'+(id===state[group])+'"'),...facts(items[id])]),month(anchor));
  const graph='<div class="friction-chart display-'+mode+'">'+ids.map(id=>{
    const name=label(group,id), text=format(value(id));
    const bar='<span class="friction-track" aria-hidden="true"><i style="--magnitude:'+(100*value(id)/max)+'%"></i></span>';
    return button('<span class="friction-value">'+text+'</span>'+bar+'<span class="friction-label">'+esc(name)+'</span>',
      'data-group="'+group+'" data-value="'+id+'" aria-pressed="'+(id===state[group])+'" aria-label="'+esc(name+" · "+text+" · "+countBase(items[id]))+'"');
  }).join("")+'</div>';
  const chartMarkup=mode==="columns"?'<div class="column-scroll" tabindex="0" role="region" aria-label="'+esc(t("Gráfico de columnas","Column chart"))+'">'+graph+'</div>':graph;
  return chartMarkup+note(format(0)+" – "+format(max)+" · "+esc(absolute?ui("count"):label("mode","relative"))+" · "+ui("base")+" "+n(current.global.c));
}
function factMetrics(item){
  return detailMetrics([[ui("count"),n(item.count),ui("base")+" "+n(item.base)],
    [label("mode","relative"),percent(item.pct)],[ui("severity"),signed(item.mean_severity,2)],[ui("critical"),n(item.critical_comments)]]);
}
function breakdown(group){
  const id=state[group], isStage=group==="stage";
  const item=isStage?current.stages[id]:current.categories[id];
  const observations=data.months.map(m=>data.monthly[m].qualitative[isStage?"stages":"categories"][id]);
  const related=isStage?current.heatmap[id]:Object.fromEntries(stages.map(stage=>[stage,current.heatmap[stage][id]]));
  const other=isStage?"category":"stage";
  const history=trend({id:group+"-history",title:ui("history"),periods:data.months,unit:label("mode","relative"),format:percent,
    series:[{id,label:label(group,id),color:0,points:observations.map(x=>({value:x.pct,count:x.count,base:x.base}))}]});
  return heading(esc(label(group,id)))+factMetrics(item)+
    history+panel(t("Cruces y valores exactos","Pairings and exact values"),table(header(other),Object.entries(related).map(([key,x])=>[esc(label(other,key)),...facts(x)]),ui("detail")))+
    details(ui("show_quotes"),example(data.examples[isStage?"stages":"categories"][id])+note(esc(ui("quote"))));
}
function heatmap(){
  const max=Math.max(...stages.flatMap(s=>categories.map(c=>current.heatmap[s][c].count)));
  return table([ui("stage"),...categories.map(c=>esc(label("category",c)))],stages.map(s=>[esc(label("stage",s)),...categories.map(c=>{
    const x=current.heatmap[s][c];
    return button("<strong>"+percent(x.pct)+"</strong><small>"+n(x.count)+"</small>",'class="heatspot '+heatLevel(x.count,max)+'" data-heat-stage="'+s+'" data-heat-category="'+c+'" aria-pressed="'+(s===state.stage&&c===state.heat)+'" aria-label="'+esc(label("stage",s)+" · "+label("category",c)+" · "+countBase(x)+" · "+percent(x.pct))+'"');
  })]),t("Etapa × categoría · base de comentarios utilizables en octubre","Stage × category · usable October comments"),"heat-matrix journey-heat")+heatLegend(0,max,n,{zero:true})+note(t("Escala cromática en comentarios únicos por cruce.","Colour scale in unique comments per pairing."));
}
function heatDetail(){
  const title=label("stage",state.stage)+" · "+label("category",state.heat);
  return heading(esc(title))+factMetrics(current.heatmap[state.stage][state.heat]);
}
function patternRanking(){
  return table([ui("pattern"),t("Tendencia","Trend"),countColumn,"%",ui("severity"),ui("critical")],data.patterns.map(item=>{
    const x=item.series.at(-1);
    return [esc(label("pattern",item.id)),esc(label("trend",item.trend)),countBase(x),percent(x.pct),signed(item.severity,2),n(item.critical)];
  }),month(anchor));
}
const valueAt=(row,id,mode)=>row.base?(mode==="relative"?rate(row.counts[id],row.base):row.counts[id]):null;
const modeNow=()=>state.grain==="month"?historyMode:pulseMode;
const modeFormat=()=>modeNow()==="relative"?percent:n;
function pulseMetrics(index){
  const item=pulseRows[index], before=pulseRows[index-1];
  if(!item)return note(esc(ui("no_data")));
  const val=valueAt(item,activePattern,modeNow());
  const prev=before?valueAt(before,activePattern,modeNow()):null;
  const peak=pulseRows.filter(row=>row.base).reduce((best,row)=>
    !best||valueAt(row,activePattern,modeNow())>valueAt(best,activePattern,modeNow())?row:best,null);
  const change=val==null||prev==null?"—":signed(val-prev,modeNow()==="relative"?1:0)+(modeNow()==="relative"?" pp":"");
  return '<div class="pulse-reading"><strong>'+esc(label("pattern",activePattern))+'</strong><span>'+esc(axisDate(item.period))+'</span></div>'+
    detailMetrics([[ui("count"),item.base?n(item.counts[activePattern]):"—",ui("base")+" "+n(item.base)],
      [label("mode","relative"),percent(valueAt(item,activePattern,"relative"))],
      [t("Máximo del intervalo","Peak in range"),peak?modeFormat()(valueAt(peak,activePattern,modeNow())):"—",peak?axisDate(peak.period):""],
      [t("Cambio frente al tramo anterior","Change vs previous interval"),change]]);
}
function pulseHeat(rows,periods,mode,format){
  const max=Math.max(1,...rows.flatMap(row=>selected.map(id=>valueAt(row,id,mode)??0)));
  const matrix=table([ui("pattern"),...periods.map(period=>esc(axisDate(period,true)))],selected.map(id=>[
    swatch(patterns.indexOf(id))+esc(label("pattern",id)),...rows.map((row,i)=>{
      const value=valueAt(row,id,mode);
      const content=value==null?"—":format(value);
      const read=label("pattern",id)+" · "+axisDate(row.period)+" · "+(value==null?ui("no_data")+" · "+ui("base")+" 0":content+" · "+n(row.counts[id])+" / "+n(row.base));
      return isPrint?'<span class="heatspot '+heatLevel(value,max)+'">'+content+'</span>':
        button(content,'class="heatspot '+heatLevel(value,max)+'" data-pulse-cell="'+i+'" data-pulse-pattern="'+id+'" aria-pressed="false" aria-label="'+esc(read)+'"');
    })
  ]),t("Mapa temporal · patrones por período","Temporal heatmap · patterns by period"),"heat-matrix temporal-heat");
  return matrix+heatLegend(0,max,format,{zero:true,missing:true});
}
function pulseEvidence(){
  const items=isPrint?selected:[activePattern];
  return items.map(id=>{
    const item=data.patterns.find(x=>x.id===id);
    return details(ui("show_quotes")+" · "+label("pattern",id),
      note(esc(pick(copy.pattern_notes[id])))+example(item.example)+note(t("Ejemplo general del patrón, seleccionado en octubre. Su relación con el flujo, la etapa o la fecha filtrada no está verificada.","General pattern example selected in October. Its relationship to the filtered flow, stage or date has not been verified.")));
  }).join("");
}
function pulse(){
  const {grain,flow,pulseStage}=state;
  const mode=modeNow(), format=modeFormat();
  const rows=data.pulse.rows.filter(x=>x.grain===grain&&x.flow===flow&&x.stage===pulseStage);
  pulseRows=rows;
  const periods=rows.map(x=>x.period);
  const scope=label("flow",flow)+" · "+label("stage",pulseStage)+" · "+label("grain",grain);
  const series=selected.map(id=>({id,label:label("pattern",id),color:patterns.indexOf(id),
    points:rows.map(row=>({value:valueAt(row,id,mode),count:row.counts[id],base:row.base}))}));
  const chartTitle=grain==="month"?ui("history"):ui("pulse")+" · "+month(anchor);
  const graph=trend({id:"semantic-trend",title:chartTitle,periods,series,format,unit:label("mode",mode),
    groupReadout:true,legend:"mobile",anchor:periods.includes(inspectedPeriod)?inspectedPeriod:periods.at(-1),active:isolated?activePattern:null});
  const denominator=pulseStage==="all"?t("Base: comentarios utilizables del flujo seleccionado, con o sin etapa atribuida.","Base: usable comments in the selected flow, including comments without an attributed stage."):ui("stage_denominator");
  const index=periods.includes(inspectedPeriod)?periods.indexOf(inspectedPeriod):periods.length-1;
  return note(esc(scope+" · "+denominator))+(rows.some(row=>row.base)?graph:note(esc(ui("no_data")))+graph)+
    '<div id="pulse-metrics">'+pulseMetrics(index)+'</div><div id="pulse-heat">'+pulseHeat(rows,periods,mode,format)+'</div>'+
    note(esc(ui("overlap")))+'<div id="pulse-evidence">'+pulseEvidence()+'</div>';
}
const viewLabel=(key)=>key==="month"?ui("history"):ui("pulse");
function controls(){
  const legend=patterns.map(id=>button(swatch(patterns.indexOf(id))+esc(label("pattern",id)),'data-pattern-series="'+id+'" aria-pressed="'+selected.includes(id)+'"')).join("");
  return '<div class="pulse-controls print-hide"><div class="view-toggle" aria-label="'+esc(t("Período","Period"))+'">'+
    ["week","month"].map(key=>button(icon(key==="month"?"chart-line":"columns-3")+esc(viewLabel(key)),
      'data-time-view="'+key+'" aria-pressed="'+(key==="month"?state.grain==="month":state.grain!=="month")+'"')).join("")+'</div>'+
    '<details class="pulse-menu"><summary>'+esc(t("Filtros","Filters"))+'</summary><div class="controls">'+select("flow",ui("flow"),choices("flow",flowIds),state.flow)+
    select("pulseStage",ui("stage"),choices("stage",["all",...stages]),state.pulseStage)+
    select("grain",t("Granularidad","Granularity"),choices("grain",valid.grain),state.grain)+
    select("mode",t("Unidad","Unit"),choices("mode",valid.mode),modeNow())+'</div></details>'+
    '<details class="pattern-editor pulse-menu"><summary>'+esc(t("Series y detalle","Series and detail"))+'</summary><div class="pulse-series-panel"><div id="pattern-filter" class="series-controls" aria-label="'+esc(ui("pattern"))+'">'+legend+'</div>'+
    '<div id="pattern-actions" class="controls">'+select("patternDetail",ui("detail"),choices("pattern",selected),activePattern)+
    button(esc(ui("all_patterns")),'data-pattern-action="all"')+button(esc(t("Aislar seleccionado","Isolate selected")),'data-pattern-action="isolate" aria-pressed="'+isolated+'"')+
    button(esc(ui("reset")),'data-pattern-action="reset" id="reset-pulse"')+'</div></div></details></div>';
}
function comparison(group){
  const viewIcons={columns:"columns-3",bars:"chart-bar",table:"table-2"};
  const displayControls='<div class="view-toggle" aria-label="'+esc(t("Representación","Representation"))+'">'+display.map(type=>
    button(icon(viewIcons[type])+'<span>'+esc(ui(type))+'</span>','data-display-group="'+group+'" data-display="'+type+'" aria-pressed="'+(state[group+"View"]===type)+'"')).join("")+'</div>';
  return '<div class="controls">'+displayControls+select(group+"Mode",t("Unidad","Unit"),choices("mode",valid.mode),state[group+"Mode"])+'</div>'+
    '<div id="'+group+'-graph">'+categoryStage(group)+'</div><div class="analytic-detail" id="'+group+'-detail" aria-live="polite">'+breakdown(group)+'</div>';
}
function printHistory(){
  const series=selected.map(id=>({id,label:label("pattern",id),color:patterns.indexOf(id),
    points:data.patterns.find(item=>item.id===id).series.map(x=>({value:x.pct,count:x.count,base:x.base}))}));
  return trend({id:"semantic-history-print",title:ui("history"),periods:data.months,series,format:percent,unit:label("mode","relative")});
}
function friction(){
  const ranking=stages.flatMap(stage=>categories.map(c=>[stage,c,current.heatmap[stage][c]])).sort((a,b)=>b[2].count-a[2].count).slice(0,3);
  const top=table([ui("stage"),...header("category")],ranking.map(([s,c,x])=>[esc(label("stage",s)),esc(label("category",c)),...facts(x)]),t("Cruces más frecuentes","Most frequent pairings"));
  const cross=table(header("category"),[
    [t("Temas comerciales","Commercial topics"),...facts(current.commercial)],
    ...Object.entries(current.tags).map(([id,x])=>[esc(label("tag",id)),...facts(x)])
  ],month(anchor));
  return section(7,comparison("category")+panel(t("Cruces principales y señales transversales","Leading pairings and cross-cutting signals"),top+cross))+section(8,(isPrint?printHistory():controls())+
    '<div id="pulse-view">'+pulse()+'</div>'+details(t("Diagnóstico por patrón en octubre","October diagnosis by pattern"),patternRanking())+'<div id="pulse-status" class="sr-only" role="status"></div>')+
    section(9,comparison("stage")+note(esc(ui("unattributed"))+" · "+countBase(current.unattributed))+'<div id="heatmap">'+heatmap()+'</div><div id="heat-detail" aria-live="polite">'+heatDetail()+'</div>');
}
function refreshSelections(group){
  $("#"+group+"-detail").innerHTML=breakdown(group);
  mountTrends($("#"+group+"-detail"));
  for(const el of all("[data-group]"))el.setAttribute("aria-pressed",String(el.dataset.value===state[el.dataset.group]));
  for(const el of all("[data-heat-stage]"))el.setAttribute("aria-pressed",String(el.dataset.heatStage===state.stage&&el.dataset.heatCategory===state.heat));
  $("#heat-detail").innerHTML=heatDetail();
}
function setReadout(index){
  const next=pulseRows[index]?.period;
  if(!next)return;
  inspectedPeriod=next;
  $("#pulse-metrics").innerHTML=pulseMetrics(index);
  for(const cell of all("[data-pulse-cell]")){
    const current=Number(cell.dataset.pulseCell)===index;
    cell.classList.toggle("current-period",current);
    cell.setAttribute("aria-pressed",String(current&&cell.dataset.pulsePattern===activePattern));
  }
}
function persistPulse(reset=false){
  urlState({
    flow:reset?null:state.flow,pulseStage:reset?null:state.pulseStage,grain:reset?null:state.grain,mode:reset?null:modeNow(),
    isolate:!reset&&isolated?"1":null,patterns:reset?null:selected.join(","),patternDetail:reset?null:activePattern,period:reset?null:inspectedPeriod,
    pulseGrain:reset?null:pulseGrain,pulseMode:reset?null:pulseMode,historyMode:reset?null:historyMode
  });
  lastStoredPeriod=inspectedPeriod;
}
function mountPulse(){
  mountTrends($("#pulse-view"));
  const graph=$("#semantic-trend");
  setReadout(Number(graph.dataset.index));
  graph.addEventListener("trend-inspected",event=>setReadout(event.detail.index));
  graph.addEventListener("focusout",()=>{if(lastStoredPeriod!==inspectedPeriod)persistPulse();});
  $(".trend-plot",graph).addEventListener("click",()=>persistPulse());
  graph.addEventListener("pointerleave",()=>{if(lastStoredPeriod!==inspectedPeriod)persistPulse();});
}
function refreshPulse(reset=false){
  $('[data-pattern-action="isolate"]').setAttribute("aria-pressed",String(isolated));
  for(const el of all("[data-pattern-series]"))el.setAttribute("aria-pressed",String(selected.includes(el.dataset.patternSeries)));
  for(const el of all("[data-time-view]"))el.setAttribute("aria-pressed",String(el.dataset.timeView==="month"?state.grain==="month":state.grain!=="month"));
  for(const id of ["flow","pulseStage","grain"])$("#"+id).value=state[id];
  $("#mode").value=modeNow();
  $("#patternDetail").replaceChildren(...choices("pattern",selected).map(([id,name])=>new Option(name,id,false,id===activePattern)));
  $("#pulse-view").innerHTML=pulse();
  mountPulse();
  $("#pulse-status").textContent=ui("selection")+" · "+selected.map(id=>label("pattern",id)).join(", ");
  persistPulse(reset);
}
function bindFriction(){
  const menus=all(".pulse-menu");
  for(const menu of menus)menu.addEventListener("toggle",()=>{
    if(menu.open)for(const other of menus)if(other!==menu)other.open=false;
  });
  addEventListener("keydown",event=>{
    if(event.key!=="Escape")return;
    for(const menu of menus)if(menu.open){menu.open=false;$("summary",menu).focus();}
  });
  addEventListener("pointerdown",event=>{
    for(const menu of menus)if(menu.open&&!menu.contains(event.target))menu.open=false;
  });
  for(const control of all("[data-display-group]")){
    control.addEventListener("click",()=>{
      const {displayGroup:group,display}=control.dataset;
      state[group+"View"]=display;
      for(const toggle of all('[data-display-group="'+group+'"]'))toggle.setAttribute("aria-pressed",String(toggle===control));
      $("#"+group+"-graph").innerHTML=categoryStage(group);
      urlState({[group+"View"]:display});
    });
  }
  for(const group of ["category","stage"]){
    $("#"+group+"Mode").addEventListener("change",event=>{
      state[group+"Mode"]=event.target.value;
      $("#"+group+"-graph").innerHTML=categoryStage(group);
      urlState({[group+"Mode"]:event.target.value});
    });
    $("#"+group+"-graph").addEventListener("click",event=>{
      const control=event.target.closest("[data-value]");
      if(!control)return;
      state[group]=control.dataset.value;
      refreshSelections(group);
      urlState({[group]:state[group]});
    });
  }
  $("#heatmap").addEventListener("click",event=>{
    const control=event.target.closest("[data-heat-stage]");
    if(!control)return;
    state.stage=control.dataset.heatStage;
    state.heat=control.dataset.heatCategory;
    refreshSelections("stage");
    urlState({stage:state.stage,heat:state.heat});
  });
  $("#pattern-filter").addEventListener("click",event=>{
    const id=event.target.closest("button")?.dataset.patternSeries;
    if(!id)return;
    if(selected.includes(id)){
      if(selected.length===1)return;
      selected=selected.filter(value=>value!==id);
      if(id===activePattern)activePattern=selected[0];
    }else{
      selected=patterns.filter(value=>value===id||selected.includes(value));
      activePattern=id;
    }
    refreshPulse();
  });
  $("#patternDetail").addEventListener("change",event=>{
    activePattern=event.target.value;
    $("#pulse-evidence").innerHTML=pulseEvidence();
    const index=Number($("#semantic-trend").dataset.index);
    inspectTrend("semantic-trend",index,isolated?activePattern:null);
    setReadout(index);
    persistPulse();
  });
  for(const el of all("[data-pattern-action]"))el.addEventListener("click",()=>{
    const action=el.dataset.patternAction;
    if(action==="reset"){
      selected=[...defaults];
      activePattern=selected[0];
      for(const id of ["flow","pulseStage","grain"])state[id]=initial[id];
      pulseGrain=state.grain;pulseMode="absolute";historyMode="relative";inspectedPeriod=null;
      isolated=false;
    }else if(action==="all"){
      selected=[...patterns];
      isolated=false;
    }else isolated=!isolated;
    refreshPulse(action==="reset");
  });
  for(const el of all("[data-time-view]"))el.addEventListener("click",()=>{
    state.grain=el.dataset.timeView==="month"?"month":pulseGrain;
    inspectedPeriod=null;
    refreshPulse();
  });
  for(const id of ["flow","pulseStage","grain","mode"])$("#"+id).addEventListener("change",event=>{
    const value=event.target.value;
    if(id==="mode"){
      if(state.grain==="month")historyMode=value;
      else pulseMode=value;
    }else{
      state[id]=value;
      if(id==="grain"){if(value!=="month")pulseGrain=value;inspectedPeriod=null;}
    }
    refreshPulse();
  });
  $("#pulse-view").addEventListener("click",event=>{
    const cell=event.target.closest("[data-pulse-cell]");
    if(!cell)return;
    activePattern=cell.dataset.pulsePattern;
    $("#patternDetail").value=activePattern;
    $("#pulse-evidence").innerHTML=pulseEvidence();
    inspectTrend("semantic-trend",Number(cell.dataset.pulseCell),isolated?activePattern:null);
    persistPulse();
  });
  mountPulse();
}
Object.assign(h,{friction,bindFriction});
})();
