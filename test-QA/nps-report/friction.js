(() => {
"use strict";
const h=window.REPORT_APP;
const {data,copy,anchor,t,ui,label,params,isPrint,n,percent,signed,rate,month,date,esc,pick,section,heading,note,table,chart,example,select,button,countBase,details,$,all,urlState}=h;
const current=data.monthly[anchor].qualitative;
const categories=Object.keys(current.categories);
const stages=Object.keys(current.stages);
const flowIds=Object.keys(data.labels.flow);
const patterns=data.pulse.patterns;
const display=["columns","bars","table"];
const defaultGrain=isPrint||matchMedia("(width < 800px)").matches?"week":"day";
const initial={category:"technical",stage:"checkout",heat:"technical",flow:"all",pulseStage:"all",grain:defaultGrain,mode:"absolute",categoryView:"columns",stageView:"columns"};
const valid={category:categories,stage:stages,heat:categories,flow:flowIds,pulseStage:["all",...stages],grain:["day","week","month"],mode:["absolute","relative"],categoryView:display,stageView:display};
const state={...initial};
for(const [key,values] of Object.entries(valid)){
  if(!isPrint&&values.includes(params.get(key)))state[key]=params.get(key);
}
let selected=isPrint?patterns:(params.get("patterns")||"payment_error").split(",").filter(id=>patterns.includes(id));
selected=[...new Set(selected)];
if(!selected.length)selected=[patterns[0]];
const countColumn=ui("count")+" / "+ui("base");
const header=(group)=>[group==="stage"?ui("stage"):t("Categoría","Category"),countColumn,"%",ui("severity"),ui("critical")];
const facts=x=>[countBase(x),percent(x.pct),signed(x.mean_severity,2),n(x.critical_comments)];
const choices=(group,ids)=>ids.map(id=>[id,label(group,id)]);
function categoryStage(group){
  const isStage=group==="stage";
  const items=isStage?current.stages:current.categories;
  const ids=Object.keys(items);
  const mode=state[group+"View"];
  const max=Math.max(1,...ids.map(id=>items[id].pct));
  if(mode==="table")return table(header(group),ids.map(id=>[button(esc(label(group,id)),'data-group="'+group+'" data-value="'+id+'" aria-pressed="'+(id===state[group])+'"'),...facts(items[id])]),month(anchor));
  return '<div class="'+(mode==="columns"?"vchart":"bars choice-bars")+'">'+ids.map((id,i)=>{
    const text=label(group,id), pct=percent(items[id].pct);
    const fill=(mode==="columns"?"height":"width")+":"+100*items[id].pct/max+"%";
    const bar='<span class="'+(mode==="columns"?"vtrack":"track")+'" aria-hidden="true"><i style="'+fill+'"></i></span>';
    const body=mode==="columns"?'<span>'+pct+'</span>'+bar+'<span>'+(i+1)+'</span>':'<span>'+esc(text)+'</span>'+bar+'<span>'+pct+'</span>';
    return button(body,'data-group="'+group+'" data-value="'+id+'" aria-pressed="'+(id===state[group])+'" aria-label="'+esc(text+" · "+pct)+'"');
  }).join("")+'</div>'+(mode==="columns"?note(ids.map((id,i)=>(i+1)+" "+esc(label(group,id))).join(" · ")):"")+
    note("0 % – "+percent(max)+" · "+countColumn+" "+n(current.global.c));
}
function breakdown(group){
  const id=state[group], isStage=group==="stage";
  const item=isStage?current.stages[id]:current.categories[id];
  const trend=data.months.map(m=>[month(m,true),data.monthly[m].qualitative[group==="stage"?"stages":"categories"][id].pct]);
  const related=isStage?current.heatmap[id]:Object.fromEntries(stages.map(stage=>[stage,current.heatmap[stage][id]]));
  const other=isStage?"category":"stage";
  const history=chart(trend,{title:ui("history"),unit:"%",format:percent});
  return heading(esc(label(group,id)))+table(header(group),[[esc(label(group,id)),...facts(item)]],month(anchor))+
    history+table(header(other),Object.entries(related).map(([key,x])=>[esc(label(other,key)),...facts(x)]),ui("detail"))+
    details(ui("show_quotes"),example(data.examples[isStage?"stages":"categories"][id])+note(esc(ui("quote"))));
}
function heatmap(){
  const max=Math.max(...stages.flatMap(s=>categories.map(c=>current.heatmap[s][c].count)));
  return table([ui("stage"),...categories.map(c=>esc(label("category",c)))],stages.map(s=>[esc(label("stage",s)),...categories.map(c=>{
    const x=current.heatmap[s][c];
    return button(percent(x.pct),'class="s'+Math.max(1,Math.ceil(x.count*4/max))+'" data-heat-stage="'+s+'" data-heat-category="'+c+'" aria-pressed="'+(s===state.stage&&c===state.heat)+'" aria-label="'+esc(label("stage",s)+" · "+label("category",c)+" · "+countBase(x)+" · "+percent(x.pct))+'"');
  })]),t("Etapa × categoría · base de comentarios utilizables en octubre","Stage × category · usable October comments"),"heat");
}
function heatDetail(){
  const title=label("stage",state.stage)+" · "+label("category",state.heat);
  return table(header("stage"),[[esc(title),...facts(current.heatmap[state.stage][state.heat])]],ui("detail"));
}
function patternRanking(){
  return table([ui("pattern"),t("Tendencia","Trend"),countColumn,"%",ui("severity"),ui("critical")],data.patterns.map(item=>{
    const x=item.series.at(-1);
    return [esc(label("pattern",item.id)),esc(label("trend",item.trend)),countBase(x),percent(x.pct),signed(item.severity,2),n(item.critical)];
  }),month(anchor));
}
function pulse(){
  const {grain,flow,pulseStage,mode}=state;
  const rows=data.pulse.rows.filter(x=>x.grain===grain&&x.flow===flow&&x.stage===pulseStage);
  const relative=mode==="relative", fmt=relative?percent:n;
  const localized=period=>grain==="month"?month(period,true):date(period);
  const colors=Object.fromEntries(patterns.map((id,i)=>[id,i]));
  const scope=label("flow",flow)+" · "+label("stage",pulseStage)+" · "+label("grain",grain)+" · "+label("mode",mode);
  const maximum=Math.max(relative?1:2,...rows.flatMap(row=>selected.map(id=>row.base?(relative?rate(row.counts[id],row.base):row.counts[id]):0)));
  const graphs=selected.map(id=>{
    const item=data.patterns.find(x=>x.id===id);
    const title=label("pattern",id);
    const values=rows.map(row=>[localized(row.period),row.base?(relative?rate(row.counts[id],row.base):row.counts[id]):null]);
    const history=chart(item.series.map(row=>[month(row.month,true),row.pct]),{title:ui("history")+" · "+title,unit:"%",format:percent,color:colors[id]});
    return '<div class="pulse-series">'+heading(esc(title))+note(esc(pick(copy.pattern_notes[id])))+
      (grain==="month"&&!isPrint?"":history)+(values.some(([,v])=>v!==null)?chart(values,{title,format:fmt,unit:label("mode",mode),upper:maximum,color:colors[id]}):note(esc(ui("no_data"))))+
      details(ui("show_quotes"),note(t("Fragmento seleccionado de octubre. La cita se conserva al cambiar los filtros.","Selected October excerpt. The excerpt stays the same when filters change."))+example(item.example))+'</div>';
  }).join("");
  const rowsTable=table([label("grain",grain),ui("base"),...selected.map(id=>esc(label("pattern",id)))],
    rows.map(row=>[localized(row.period),n(row.base),...selected.map(id=>row.base?fmt(relative?rate(row.counts[id],row.base):row.counts[id]):ui("no_data"))]),scope);
  return note(esc(scope))+note(esc(pulseStage==="all"?t("Base: comentarios utilizables del flujo seleccionado, con o sin etapa atribuida.","Base: usable comments in the selected flow, including comments without an attributed stage."):ui("stage_denominator")))+note(esc(ui("overlap")))+graphs+details(ui("table"),rowsTable);
}
function controls(){
  const patternChecks=patterns.map(id=>'<label><input name="pattern" type="checkbox" value="'+id+'"'+(selected.includes(id)?" checked":"")+'>'+esc(label("pattern",id))+'</label>').join("");
  return '<fieldset id="pattern-filter" class="pattern-options print-hide"><legend>'+esc(ui("pattern"))+'</legend>'+patternChecks+'</fieldset><div class="controls">'+
    select("flow",ui("flow"),choices("flow",flowIds),state.flow)+
    select("pulseStage",ui("stage"),choices("stage",["all",...stages]),state.pulseStage)+
    select("grain",t("Granularidad","Granularity"),choices("grain",valid.grain),state.grain)+
    select("mode",t("Unidad","Unit"),choices("mode",valid.mode),state.mode)+button(esc(ui("reset")),'id="reset-pulse"')+'</div>';
}
function comparison(group){
  return '<div class="controls">'+select(group+"View",t("Vista","View"),display.map(type=>[type,ui(type)]),state[group+"View"])+'</div>'+
    '<div id="'+group+'-graph">'+categoryStage(group)+'</div><div class="surface" id="'+group+'-detail" aria-live="polite">'+breakdown(group)+'</div>';
}
function friction(){
  const ranking=stages.flatMap(stage=>categories.map(c=>[stage,c,current.heatmap[stage][c]])).sort((a,b)=>b[2].count-a[2].count).slice(0,3);
  const top=table([ui("stage"),...header("category")],ranking.map(([s,c,x])=>[esc(label("stage",s)),esc(label("category",c)),...facts(x)]),t("Cruces más frecuentes","Most frequent pairings"));
  const cross=table(header("category"),[
    [t("Temas comerciales","Commercial topics"),...facts(current.commercial)],
    ...Object.entries(current.tags).map(([id,x])=>[esc(label("tag",id)),...facts(x)])
  ],month(anchor));
  return section(7,comparison("category")+top+cross)+section(8,patternRanking()+(isPrint?"":controls())+
    '<div id="pulse-view">'+pulse()+'</div><div id="pulse-status" class="sr-only" role="status"></div>')+
    section(9,comparison("stage")+note(esc(ui("unattributed"))+" · "+countBase(current.unattributed))+'<div id="heatmap">'+heatmap()+'</div><div id="heat-detail" aria-live="polite">'+heatDetail()+'</div>');
}
function refreshSelections(group){
  $("#"+group+"-detail").innerHTML=breakdown(group);
  for(const el of all("[data-group]"))el.setAttribute("aria-pressed",String(el.dataset.value===state[el.dataset.group]));
  for(const el of all("[data-heat-stage]"))el.setAttribute("aria-pressed",String(el.dataset.heatStage===state.stage&&el.dataset.heatCategory===state.heat));
  $("#heat-detail").innerHTML=heatDetail();
}
function refreshPulse(reset=false){
  $("#pulse-view").innerHTML=pulse();
  $("#pulse-status").textContent=ui("selection")+" · "+selected.map(id=>label("pattern",id)).join(", ")+" · "+label("flow",state.flow)+" · "+label("stage",state.pulseStage);
  const keys=["flow","pulseStage","grain","mode"];
  urlState({...Object.fromEntries(keys.map(key=>[key,reset?null:state[key]])),patterns:reset?null:selected.join(",")});
}
function bindFriction(){
  for(const group of ["category","stage"]){
    $("#"+group+"View").addEventListener("change",event=>{
      state[group+"View"]=event.target.value;
      $("#"+group+"-graph").innerHTML=categoryStage(group);
      urlState({[group+"View"]:event.target.value});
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
  $("#pattern-filter").addEventListener("change",event=>{
    const checked=all("input[name=pattern]:checked").map(el=>el.value);
    if(!checked.length){event.target.checked=true;return;}
    selected=checked;
    refreshPulse();
  });
  for(const id of ["flow","pulseStage","grain","mode"])$("#"+id).addEventListener("change",event=>{
    state[id]=event.target.value;
    refreshPulse();
  });
  $("#reset-pulse").addEventListener("click",()=>{
    selected=[patterns[0]];
    for(const id of ["flow","pulseStage","grain","mode"])$("#"+id).value=state[id]=initial[id];
    for(const el of all("input[name=pattern]"))el.checked=selected.includes(el.value);
    refreshPulse(true);
  });
}
Object.assign(h,{friction,bindFriction});
})();
