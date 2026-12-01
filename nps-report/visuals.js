(() => {
"use strict";
const h=window.REPORT_APP;
const {t,ui,n,percent,esc,table,details,isPrint,$,all}=h;
const palette=["#08694f","#135db1","#9e3f75","#a94517","#6746ae","#5d681c","#076e7a","#49464d"];
const dashes=["","9 4","3 3","13 4","2 4","9 3 2 3","15 4 3 4","5 5"];
const trendModels=new Map();
const isoDays=value=>Date.parse(value.length===7?value+"-01":value)/86400000;
const axisDate=(value,mini=false)=>value.length===7?h.month(value,mini):h.date(value);
const pointText=(point,format)=>{
  if(point?.value==null)return ui("no_data");
  return format(point.value)+(point.count!=null?" · "+n(point.count)+" / "+n(point.base):point.base!=null?" · n "+n(point.base):"")+
    (point.detail?" · "+point.detail:"");
};
const colorFor=index=>palette[index%palette.length];
const dashFor=index=>dashes[index%dashes.length];
const swatch=index=>'<svg viewBox="0 0 32 8" class="series-key" aria-hidden="true"><path d="M1 4h30" stroke="'+colorFor(index)+'" stroke-dasharray="'+dashFor(index)+'"/></svg>';
function detailMetrics(items,className=""){
  return '<div class="metric-line '+className+'">'+items.map(([label,value,context])=>h.metric(esc(label),esc(value),context?esc(context):"")).join("")+'</div>';
}
function heatLevel(value,max,minimum=0){
  if(value==null)return "heat-missing";
  if(value===0)return "heat-zero";
  return "heat-"+Math.min(5,Math.max(1,Math.ceil(5*(value-minimum)/Math.max(.001,max-minimum))));
}
function heatLegend(min,max,format,{missing=false,zero=false}={}){
  return '<div class="heat-legend">'+
    '<span>'+esc(format(min))+'</span><span class="heat-ramp" aria-hidden="true">'+[1,2,3,4,5].map(i=>'<i class="heat-'+i+'"></i>').join("")+'</span><span>'+esc(format(max))+'</span>'+
    (zero?'<span class="heat-zero heat-key">'+esc(t("0 observado","Observed zero"))+'</span>':"")+
    (missing?'<span class="heat-missing heat-key">'+esc(ui("no_data"))+'</span>':"")+'</div>';
}
function trend(options){
  const {id,title,periods,series,format,unit,markers=[],anchor=periods.at(-1),limits=null,active=null,tableLabel=ui("table")}=options;
  const values=series.flatMap(line=>line.points.map(p=>p?.value).filter(x=>x!=null));
  const lower=limits?.[0]??Math.min(0,...values);
  const raw=Math.max(1,...values);
  const order=10**Math.floor(Math.log10(raw/4));
  const step=Math.max(format===n?1:0,Math.ceil(raw/4/order)*order);
  const upper=limits?.[1]??Math.max(step*4,lower+1);
  const xMin=isoDays(periods[0]), xMax=isoDays(periods.at(-1));
  const x=value=>2+96*(isoDays(value)-xMin)/Math.max(1,xMax-xMin);
  const y=value=>94-88*(value-lower)/(upper-lower);
  const ticks=Array.from({length:5},(_,i)=>lower+i*(upper-lower)/4);
  const startIndex=Math.max(0,periods.indexOf(anchor));
  trendModels.set(id,{...options,startIndex,x,y,format});
  const anchors=markers.filter(mark=>x(mark.date)>=0&&x(mark.date)<=100);
  const lines=series.map(line=>{
    let path="",previous=false;
    line.points.forEach((point,i)=>{
      if(point?.value==null){previous=false;return;}
      path+=(previous?"L":"M")+x(periods[i])*10+" "+y(point.value)*3+" ";
      previous=true;
    });
    const circles=line.points.map((p,i)=>p?.value==null?"":'<circle class="trend-point'+(i===startIndex?' trend-anchor':'')+'" data-point="'+i+'" cx="'+x(periods[i])*10+'" cy="'+y(p.value)*3+'" r="4"/>').join("");
    return '<g data-trend-line="'+line.id+'" class="'+(active&&active!==line.id?"trend-muted":"")+'" style="--curve:'+colorFor(line.color)+'"><path class="trend-curve" d="'+path+'" stroke-dasharray="'+dashFor(line.color)+'"/>'+circles+'</g>';
  }).join("");
  const grid=ticks.map(v=>'<line x1="0" x2="1000" y1="'+y(v)*3+'" y2="'+y(v)*3+'"/>').join("");
  const milestone=anchors.map(mark=>'<line class="trend-milestone" x1="'+x(mark.date)*10+'" x2="'+x(mark.date)*10+'" y1="0" y2="300"/>').join("");
  const tickLabels=ticks.map(v=>'<span style="top:'+y(v)+'%">'+esc(format(v))+'</span>').join("");
  const marks=anchors.map((mark,i)=>'<span class="milestone-index" style="left:'+x(mark.date)+'%" title="'+esc(mark.label)+'">'+(i+1)+'</span>').join("");
  const labels=periods.map((value,i)=>{
    const show=periods.length<=7||(i%7===0&&i<periods.length-4)||i===periods.length-1;
    if(!show)return "";
    return '<span'+(i===startIndex?' class="period-anchor"':'')+' style="left:'+x(value)+'%">'+esc(axisDate(value,true))+'</span>';
  }).join("");
  const legend=series.length>1&&(isPrint||options.legend!==false)?'<div class="trend-legend'+(!isPrint&&options.legend==="mobile"?' compact-legend':'')+'">'+series.map(line=>'<span'+(active===line.id?' class="legend-active"':'')+'>'+swatch(line.color)+esc(line.label)+'</span>').join("")+'</div>':"";
  const markerNote=anchors.length?'<ol class="milestone-key">'+anchors.map(m=>'<li><time datetime="'+m.date+'">'+esc(h.date(m.date))+'</time> · '+esc(m.label)+'</li>').join("")+'</ol>':"";
  const exact=table([t("Período","Period"),...series.map(line=>esc(line.label))],
    periods.map((v,i)=>[esc(axisDate(v)),...series.map(line=>esc(pointText(line.points[i],format)))]),title);
  const instructions=t("Usa las flechas para inspeccionar fechas. Inicio y Fin van a los extremos.","Use the arrow keys to inspect dates. Home and End jump to the extremes.");
  return '<figure class="trend editorial-figure editorial-figure--open" id="'+id+'"><figcaption><strong>'+esc(title)+'</strong><span>'+esc(unit)+'</span></figcaption>'+legend+
    '<div class="trend-frame"><div class="trend-y" aria-hidden="true">'+tickLabels+'</div><div class="trend-plot"'+(isPrint?'':' tabindex="0" role="group" aria-label="'+esc(title)+'" aria-describedby="'+id+'-keys"')+'>'+
    '<svg class="'+(periods.length<=7?"trend-show-points":"")+'" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><g class="trend-grid">'+grid+'</g>'+milestone+
    '<line class="trend-guide" x1="0" x2="0" y1="0" y2="300"/>'+lines+'</svg>'+marks+
    '<div class="trend-x" aria-hidden="true">'+labels+'</div></div></div>'+
    '<span id="'+id+'-keys" class="sr-only">'+esc(instructions)+'</span>'+
    '<div class="trend-tooltip" role="status">'+tooltip({periods,series,format,groupReadout:options.groupReadout},startIndex)+'</div>'+markerNote+
    '<div class="trend-exact">'+details(tableLabel,exact,false)+'</div></figure>';
}
function tooltip(model,index){
  return '<time datetime="'+model.periods[index]+'">'+esc(axisDate(model.periods[index]))+'</time><ul'+(model.groupReadout?' class="grouped-readout"':'')+'>'+
    model.series.map(line=>{
      const value=line.points[index];
      const name=swatch(line.color)+esc(line.label);
      if(model.groupReadout)return '<li><span>'+name+'</span><strong>'+esc(value?.value==null?ui("no_data"):model.format(value.value))+'</strong><small>'+
        esc((value?.count!=null&&value.value!=null?n(value.count)+" / "+n(value.base):value?.base!=null?ui("base")+" "+n(value.base):"")+(value?.detail?" · "+value.detail:""))+'</small></li>';
      return '<li>'+swatch(line.color)+'<span>'+esc(line.label)+'</span><strong>'+esc(pointText(value,model.format))+'</strong></li>';
    }).join("")+'</ul>';
}
function inspectTrend(id,index,highlight){
  const model=trendModels.get(id), node=document.getElementById(id);
  if(!model||!node)return;
  const x=model.x(model.periods[index])*10;
  const guide=$(".trend-guide",node);
  guide.setAttribute("x1",x);guide.setAttribute("x2",x);
  for(const dot of all(".trend-point",node))dot.classList.toggle("is-inspected",Number(dot.dataset.point)===index);
  if(highlight!==undefined){
    for(const line of all("[data-trend-line]",node))line.classList.toggle("trend-muted",Boolean(highlight)&&line.dataset.trendLine!==highlight);
  }
  node.dataset.index=index;
  $(".trend-tooltip",node).innerHTML=tooltip(model,index);
  node.dispatchEvent(new CustomEvent("trend-inspected",{detail:{index}}));
}
function mountTrends(root=document){
  for(const node of all(".trend",root)){
    if(node.dataset.mounted)continue;
    node.dataset.mounted="true";
    const model=trendModels.get(node.id);
    inspectTrend(node.id,model.startIndex,model.active);
    if(isPrint)continue;
    const plot=$(".trend-plot",node);
    const track=event=>{
      const box=plot.getBoundingClientRect();
      const pos=100*(event.clientX-box.left)/box.width;
      const nearest=model.periods.reduce((best,v,i)=>Math.abs(model.x(v)-pos)<Math.abs(model.x(model.periods[best])-pos)?i:best,0);
      if(Number(node.dataset.index)!==nearest)inspectTrend(node.id,nearest);
    };
    plot.addEventListener("pointermove",event=>{if(event.pointerType==="mouse")track(event);});
    plot.addEventListener("click",track);
    plot.addEventListener("keydown",event=>{
      const max=model.periods.length-1,current=Number(node.dataset.index);
      const next={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:max,Escape:model.startIndex}[event.key];
      if(next===undefined)return;
      event.preventDefault();
      inspectTrend(node.id,Math.max(0,Math.min(max,next)));
    });
  }
}
Object.assign(h,{detailMetrics,heatLevel,heatLegend,trend,inspectTrend,mountTrends,colorFor,swatch,axisDate});
})();
