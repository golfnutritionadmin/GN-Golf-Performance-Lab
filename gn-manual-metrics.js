(function(){
"use strict";
var form=document.querySelector("#progress .formgrid");
var saveButton=document.getElementById("saveMetric");
var historyHost=document.getElementById("golfDataHistory");
if(!form||!saveButton||!historyHost||!window.state)return;
function today(){var d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
function field(id,label,placeholder,step){
 var wrap=document.createElement("div");wrap.className="field";
 var l=document.createElement("label");l.htmlFor=id;l.textContent=label;
 var input=document.createElement("input");input.id=id;input.type="number";input.min="0";input.step=step||"0.1";input.placeholder=placeholder;
 wrap.append(l,input);form.appendChild(wrap);return input;
}
function dateField(){
 var wrap=document.createElement("div");wrap.className="field";var l=document.createElement("label");l.htmlFor="gnMetricDate";l.textContent="Meetdatum";
 var input=document.createElement("input");input.id="gnMetricDate";input.type="date";input.value=today();wrap.append(l,input);form.insertBefore(wrap,form.firstChild);return input;
}
function textField(){
 var wrap=document.createElement("div");wrap.className="field";var l=document.createElement("label");l.htmlFor="gnMetricClub";l.textContent="Club / meettype";
 var input=document.createElement("input");input.id="gnMetricClub";input.type="text";input.maxLength=60;input.placeholder="Bijv. Driver";wrap.append(l,input);form.insertBefore(wrap,form.children[1]||null);return input;
}
var dateInput=dateField(),clubInput=textField();
var spinInput=field("gnMetricSpin","Backspin (rpm)","Bijv. 2500","1");
var launchInput=field("gnMetricLaunch","Launch angle (°)","Bijv. 13.5","0.1");
var pathInput=field("gnMetricPath","Club path (°)","Bijv. 2.1","0.1");
var faceInput=field("gnMetricFace","Face angle (°)","Bijv. 1.0","0.1");
var editId=null;
function num(id){var v=document.getElementById(id).value.trim();if(v==="")return "";var n=Number(v);return Number.isFinite(n)&&n>=0?n:null}
function fmt(v,d){return v===undefined||v===null||v===""?"—":Number(v).toFixed(d===undefined?1:d)}
function dateLabel(v){var d=new Date(v+"T12:00:00");return Number.isNaN(d.getTime())?String(v||"Datum onbekend"):d.toLocaleDateString("nl-NL")}
function persist(){return typeof window.persist==="function"?window.persist():window.GNStorage.save(state)}
function renderManual(){
 var old=document.getElementById("gnManualMetricHistory");if(old)old.remove();
 var host=document.createElement("div");host.id="gnManualMetricHistory";host.style.marginTop="14px";
 var title=document.createElement("h3");title.textContent="Handmatig ingevoerde metingen";title.style.fontSize="15px";host.appendChild(title);
 var records=(state.metrics||[]).filter(function(m){return m.source==="manual"||m.manualId});
 if(!records.length){var empty=document.createElement("p");empty.className="muted";empty.textContent="Je handmatige meetmomenten verschijnen hier.";host.appendChild(empty)}
 records.forEach(function(m){
  var row=document.createElement("div");row.className="log";
  var heading=document.createElement("b");heading.textContent=dateLabel(m.date)+(m.club?" · "+m.club:"");row.appendChild(heading);
  var detail=document.createElement("div");detail.className="muted";detail.style.fontSize="12px";
  detail.textContent="Clubhead "+fmt(m.ch)+" mph · Ball "+fmt(m.ball)+" mph · Carry "+fmt(m.carry,0)+" m · Spin "+fmt(m.spin,0)+" rpm · Launch "+fmt(m.launch)+"° · Path "+fmt(m.path)+"° · Face "+fmt(m.face)+"°";row.appendChild(detail);
  var actions=document.createElement("div");actions.className="actions";
  var edit=document.createElement("button");edit.type="button";edit.className="btn dark";edit.textContent="Bewerken";edit.addEventListener("click",function(){editId=m.manualId||m.id;dateInput.value=String(m.date||today()).slice(0,10);clubInput.value=m.club||"";["mch","mball","mcarry","gnMetricSpin","gnMetricLaunch","gnMetricPath","gnMetricFace"].forEach(function(id){var key={mch:"ch",mball:"ball",mcarry:"carry",gnMetricSpin:"spin",gnMetricLaunch:"launch",gnMetricPath:"path",gnMetricFace:"face"}[id];document.getElementById(id).value=m[key]??""});saveButton.textContent="Wijziging opslaan";document.querySelector("#progress .formgrid").scrollIntoView({behavior:"smooth",block:"center"})});
  var del=document.createElement("button");del.type="button";del.className="btn";del.textContent="Verwijderen";del.addEventListener("click",function(){if(!confirm("Deze handmatige meting verwijderen?"))return;var before=state.metrics.slice();state.metrics=state.metrics.filter(function(x){return x!==m});if(!persist()){state.metrics=before;window.toast("Verwijderen is niet gelukt.");return}renderAll();window.toast("Meting verwijderd.")});
  actions.append(edit,del);row.appendChild(actions);host.appendChild(row);
 });
 historyHost.insertAdjacentElement("afterend",host);
}
function clearForm(){["mch","mball","mcarry","gnMetricSpin","gnMetricLaunch","gnMetricPath","gnMetricFace"].forEach(function(id){document.getElementById(id).value=""});dateInput.value=today();clubInput.value="";editId=null;saveButton.textContent="Meting opslaan"}
function renderProgramBaseline(){
 var program=document.getElementById("program");if(!program||program.classList.contains("hidden"))return;
 var panel=program.querySelector(".panel");if(!panel)return;
 var card=document.getElementById("gnGolfBaseline");if(!card){card=document.createElement("div");card.id="gnGolfBaseline";card.className="why";panel.appendChild(card)}
 var m=(state.metrics||[]).slice().sort(function(a,b){return new Date(b.date||0)-new Date(a.date||0)})[0];
 var goal=String(state.goal||"speed"),metric=goal==="distance"?"carry":goal==="rotation"?"path":goal==="consistency"?"face":goal==="stability"?"":goal==="endurance"?"carry":"ch";
 var label=metric==="carry"?"Carryafstand":metric==="path"?"Club path":metric==="face"?"Face angle":"Clubhead speed",unit=metric==="carry"?"m":metric?"°":"—";
 card.textContent="";
 var h=document.createElement("b");h.textContent="Golfuitgangspunt voor dit trainingsdoel";card.appendChild(h);
 var p=document.createElement("p");p.style.margin="6px 0 0";
 if(!metric){p.textContent="Voor dit doel bestaat geen directe launch-monitorwaarde. Gebruik je golfmetingen als aanvullende context en volg de fysieke ontwikkeling via je trainingshistorie."}else if(!m||m[metric]===""||m[metric]===undefined){p.textContent="Nog geen "+label.toLowerCase()+" vastgelegd. Voeg op Mijn voortgang een handmatige golfmeting toe. Je gekozen trainingsdoel blijft leidend; er worden geen prestaties of normen verondersteld."}
 else{p.textContent=label+": "+fmt(m[metric])+" "+unit+(m.club?" · "+m.club:"")+" · gemeten op "+dateLabel(String(m.date||"").slice(0,10))+". Gebruik dit als nulmeting en herhaal onder vergelijkbare omstandigheden om ontwikkeling te volgen."}
 card.appendChild(p);
}
function renderAll(){if(typeof window.renderProgress==="function")window.renderProgress();renderManual();renderProgramBaseline();if(window.GNAnalysis&&typeof window.GNAnalysis.render==="function")window.GNAnalysis.render()}
saveButton.onclick=function(){
 var values={ch:num("mch"),ball:num("mball"),carry:num("mcarry"),spin:num("gnMetricSpin"),launch:num("gnMetricLaunch"),path:num("gnMetricPath"),face:num("gnMetricFace")};
 if(Object.keys(values).some(function(k){return values[k]===null})){window.toast("Controleer de getallen. Gebruik alleen waarden vanaf nul.");return}
 if(!Object.keys(values).some(function(k){return values[k]!==""})){window.toast("Vul minimaal één golfmeting in.");return}
 if(!dateInput.value){window.toast("Kies de datum van de meting.");return}
 var before=JSON.parse(JSON.stringify(state.metrics||[])),record=editId?state.metrics.find(function(m){return (m.manualId||m.id)===editId}):null;
 if(editId&&!record){window.toast("Deze meting is niet meer beschikbaar. Vernieuw het overzicht.");clearForm();return}
 var data={date:dateInput.value,club:clubInput.value.trim(),source:"manual",manualId:editId||("manual-"+Date.now()),ch:values.ch,ball:values.ball,carry:values.carry,spin:values.spin,launch:values.launch,path:values.path,face:values.face};
 if(record)Object.assign(record,data);else state.metrics.unshift(data);
 if(!persist()){state.metrics=before;window.toast("Meting niet opgeslagen. Je bestaande gegevens zijn behouden.");return}
 clearForm();renderAll();window.dispatchEvent(new Event("gn:data-imported"));window.toast(record?"Meting bijgewerkt.":"Golfmeting opgeslagen.");
};
var observer=new MutationObserver(function(){renderProgramBaseline()});
var program=document.getElementById("program");if(program)observer.observe(program,{childList:true,subtree:true});
renderManual();renderProgramBaseline();
window.GNManualMetrics={render:renderAll,version:"1.0.0"};
})();