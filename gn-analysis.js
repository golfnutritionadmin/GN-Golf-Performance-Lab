(function(){
"use strict";
function dateValue(value){
 if(value===null||value===undefined||value==="")return null;
 if(typeof value==="number"&&Number.isFinite(value))return value;
 var s=String(value).trim(),m=s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
 if(m){var d=new Date(Number(m[3]),Number(m[2])-1,Number(m[1]),Number(m[4]||12),Number(m[5]||0));return Number.isFinite(d.getTime())?d.getTime():null}
 var parsed=Date.parse(s);return Number.isFinite(parsed)?parsed:null;
}
var selectedClub="";
function average(items,key){var values=items.map(function(x){var n=Number(x[key]);return Number.isFinite(n)&&n>0?n:null}).filter(function(x){return x!==null});return values.length?{value:values.reduce(function(a,b){return a+b},0)/values.length,count:values.length}:null}
function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
var style=document.createElement("style");style.textContent="#gnPrePostAnalysis .gn-analysis-club-label{display:flex;align-items:center;gap:10px;font-size:12px;margin:12px 0}#gnPrePostAnalysis .gn-analysis-club{min-width:0;max-width:220px;padding:8px 10px;border:1px solid rgba(160,175,160,.25);border-radius:8px;background:#1b211d;color:inherit}#gnPrePostAnalysis .gn-analysis-intro{font-size:13px;line-height:1.55;color:var(--muted,#aab2ad)}#gnPrePostAnalysis .gn-analysis-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px}#gnPrePostAnalysis .gn-analysis-card{min-width:0;padding:13px;border:1px solid rgba(160,175,160,.18);border-radius:12px;background:rgba(130,150,130,.06)}#gnPrePostAnalysis .gn-analysis-card b{display:block;font-size:12px}#gnPrePostAnalysis .gn-analysis-value{display:block;margin:10px 0 4px;font-size:17px;line-height:1.25}#gnPrePostAnalysis .gn-analysis-card p{margin:4px 0;font-size:13px}#gnPrePostAnalysis .gn-analysis-card small{font-size:10px;color:var(--muted,#aab2ad)}#gnPrePostAnalysis .gn-analysis-note,#gnPrePostAnalysis .gn-analysis-empty{font-size:11px;line-height:1.5;margin:14px 0 0}@media(max-width:520px){#gnPrePostAnalysis .gn-analysis-grid{grid-template-columns:1fr}#gnPrePostAnalysis .gn-analysis-card{padding:12px}}";document.head.appendChild(style);\nfunction render(){
 var host=document.getElementById("gnPrePostAnalysis");if(!host||!window.state)return;
 host.innerHTML="";
 var sessions=(state.workoutHistory||[]).map(function(s){return {time:dateValue(s.completedAt||s.date),raw:s}}).filter(function(s){return s.time!==null}).sort(function(a,b){return a.time-b.time});
 if(!sessions.length){host.appendChild(el("p","muted","Rond eerst trainingen af. Daarna kan GN de golfmetingen vóór en na je trainingsperiode vergelijken."));return}
 var first=sessions[0].time,last=sessions[sessions.length-1].time,day=86400000,preStart=first-30*day,postEnd=last+30*day;
 var data=(state.metrics||[]).map(function(m){return {time:dateValue(m.date),raw:m}}).filter(function(m){return m.time!==null});
 var clubs=Array.from(new Set(data.map(function(m){return String(m.raw.club||"").trim()}).filter(Boolean))).sort();
 if(clubs.length>1){var label=el("label","gn-analysis-club-label","Vergelijk dezelfde club");var select=el("select","gn-analysis-club");select.appendChild(new Option("Selecteer een club",""));clubs.forEach(function(club){select.appendChild(new Option(club,club))});if(clubs.indexOf(selectedClub)>=0)select.value=selectedClub;select.onchange=function(){selectedClub=select.value;render()};label.appendChild(select);host.appendChild(label);if(!selectedClub||clubs.indexOf(selectedClub)<0){host.appendChild(el("p","gn-analysis-empty","Kies een club om te voorkomen dat verschillende clubs door elkaar worden vergeleken."));return}}else{selectedClub=clubs[0]||""}
 if(selectedClub)data=data.filter(function(m){return String(m.raw.club||"").trim()===selectedClub});
 var before=data.filter(function(m){return m.time>=preStart&&m.time<first}).map(function(m){return m.raw});
 var after=data.filter(function(m){return m.time>last&&m.time<=postEnd}).map(function(m){return m.raw});
 var intro=el("p","gn-analysis-intro","Vergelijking op basis van de 30 dagen vóór je eerste afgeronde training en de 30 dagen na je laatste training. Trainingsperiode: "+new Date(first).toLocaleDateString("nl-NL")+" t/m "+new Date(last).toLocaleDateString("nl-NL")+" · "+sessions.length+" trainingen.");
 host.appendChild(intro);
 var metrics=[{key:"ch",label:"Clubhead speed",unit:"mph"},{key:"ball",label:"Ball speed",unit:"mph"},{key:"carry",label:"Carry",unit:"m"}],shown=0;
 var grid=el("div","gn-analysis-grid");
 metrics.forEach(function(metric){
  var a=average(before,metric.key),b=average(after,metric.key),card=el("div","gn-analysis-card"),heading=el("b","",metric.label);card.appendChild(heading);
  if(!a||!b||a.count<3||b.count<3){card.appendChild(el("p","muted","Nog onvoldoende meetgegevens"));card.appendChild(el("small","", "Vóór: "+(a?a.count:0)+" · Na: "+(b?b.count:0)+" (minimaal 3 per periode)"))}
  else{var delta=b.value-a.value,pct=a.value?delta/a.value*100:0;card.appendChild(el("strong","gn-analysis-value",a.value.toFixed(1)+" → "+b.value.toFixed(1)+" "+metric.unit));card.appendChild(el("p","", (delta>=0?"+":"")+delta.toFixed(1)+" "+metric.unit+" ("+(pct>=0?"+":"")+pct.toFixed(1)+"%)"));card.appendChild(el("small","", "Vóór n="+a.count+" · Na n="+b.count));shown++}
  grid.appendChild(card);
 });
 host.appendChild(grid);
 host.appendChild(el("p","muted gn-analysis-note","Dit is een beschrijvende vergelijking, geen bewijs dat de training de verandering heeft veroorzaakt. Vergelijk bij voorkeur dezelfde club, meetopstelling en omstandigheden. Alleen metingen met een herkende datum tellen mee."));
 if(!shown)host.insertBefore(el("p","gn-analysis-empty","Er zijn nog niet genoeg golfmetingen om een betrouwbare voor-/na-vergelijking te tonen. Registreer per periode minimaal drie metingen voor dezelfde variabele."),grid);
}
if(typeof window.renderProgress==="function"){var prior=window.renderProgress;window.renderProgress=function(){prior.apply(this,arguments);render()}}
window.addEventListener("gn:data-imported",render);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",render);else render();
window.GNAnalysis={render:render};
})();