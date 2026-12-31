

(function(){
"use strict";
var dayNames=["Zondag","Maandag","Dinsdag","Woensdag","Donderdag","Vrijdag","Zaterdag"];
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function goPage(id){var target=document.getElementById(id);if(!target)return;document.querySelectorAll(".page").forEach(function(p){p.classList.toggle("active",p.id===id)});document.querySelectorAll(".gn-main-nav [data-page]").forEach(function(b){b.classList.toggle("active",b.dataset.page===id)});if(id==="gnPlanner")renderPlanner();if(id==="programs"&&typeof renderRoutineLibrary==="function")renderRoutineLibrary();if(id==="progress"&&typeof renderProgress==="function")renderProgress();window.scrollTo({top:0,behavior:"smooth"})}
document.querySelectorAll(".gn-main-nav [data-page]").forEach(function(b){b.addEventListener("click",function(){goPage(b.dataset.page)})});
var originalLibrary=window.renderRoutineLibrary;
function routineMeta(r){return (r.day||"Flexibel")+" · "+(r.ids||[]).length+" oefeningen · "+(r.blockWeeks||6)+" weken"}
function openProgramDetail(r){
 var old=document.getElementById("gnProgramDetail");if(old)old.remove();
 var exercises=(r.ids||[]).map(function(id){var ex=window.GN_LIBRARY&&window.GN_LIBRARY.exercises[id];return ex?'<div class="gn-detail-exercise"><span class="gn-detail-exercise-icon">'+esc(ex.icon)+'</span><span><b>'+esc(ex.name)+'</b><small>'+esc(ex.focus)+' · '+esc(ex.equipmentLabel)+'</small></span></div>':""}).join("");
 var el=document.createElement("section");el.id="gnProgramDetail";el.className="gn-program-detail";el.innerHTML='<header class="gn-detail-header"><button type="button" data-close aria-label="Terug">‹</button><b>Programma details</b></header><main class="gn-detail-main"><div class="gn-detail-hero"><div style="font-size:11px;letter-spacing:.14em;color:#c8ed75;font-weight:800">GN TRAININGSPROGRAMMA</div><h1>'+esc(r.name)+'</h1><p style="color:#d2dfd4;margin:0">'+esc((window.GN_LIBRARY.goals[r.goal]||{}).title||"Golf performance")+'</p><div class="gn-detail-meta"><span>'+esc(r.level||"Gemiddeld")+'</span><span>'+esc(r.blockWeeks||6)+' weken</span><span>'+esc(r.frequency||2)+'× per week</span><span>'+esc(r.equipment==="full"?"Sportschool":r.equipment==="home"?"Thuis met gewichten":"Elastieken / lichaamsgewicht")+'</span></div></div><section class="gn-detail-panel"><h2>Jouw trainingsopbouw</h2><p style="color:#b8c6ba;font-size:13px;margin:0">Je programma bevat '+(r.ids||[]).length+' geselecteerde oefeningen. De trainingsbelasting wordt tijdens de sessies geregistreerd en kan op basis van je eerdere prestaties worden opgebouwd.</p></section><section class="gn-detail-panel"><h2>Oefeningen in dit programma</h2>'+exercises+'</section><button class="gn-detail-start" type="button" data-open>Open programma</button></main>';
 var schedule=document.createElement("section");schedule.className="gn-detail-panel";schedule.innerHTML="<h2>Vaste trainingsdag</h2><p style=\"color:#b8c6ba;font-size:13px;margin:0 0 10px\">Frequentie: "+esc(r.frequency||2)+"× per week. De overige trainingsmomenten kun je flexibel plannen.</p><select data-day style=\"width:100%;padding:12px;border-radius:10px;border:1px solid #536a59;background:#17231b;color:#f5f7f4\"><option>Maandag</option><option>Dinsdag</option><option>Woensdag</option><option>Donderdag</option><option>Vrijdag</option><option>Zaterdag</option><option>Zondag</option><option>Flexibel</option></select><button type=\"button\" data-save-day style=\"width:100%;margin-top:9px;padding:11px;border:1px solid #536a59;border-radius:10px;background:#29392e;color:#c8ed75;font-weight:800\">Trainingsdag opslaan</button>";schedule.querySelector("[data-day]").value=r.day||"Flexibel";el.querySelector("[data-open]").before(schedule);schedule.querySelector("[data-save-day]").onclick=function(){var previousDay=r.day;r.day=schedule.querySelector("[data-day]").value;if(!persist()){r.day=previousDay;schedule.querySelector("[data-day]").value=previousDay||"Flexibel";return}renderPlanner();if(typeof window.renderRoutineLibrary==="function")window.renderRoutineLibrary();schedule.querySelector("[data-save-day]").textContent="Opgeslagen ✓";};
 document.body.appendChild(el);el.querySelector("[data-close]").onclick=function(){el.remove()};el.querySelector("[data-open]").onclick=function(){var previous={customProgram:state.customProgram,activeRoutineId:state.activeRoutineId,goal:state.goal,programMode:state.programMode};state.customProgram=r;state.activeRoutineId=r.id;state.goal=r.goal;state.programMode="saved";if(!persist()){state.customProgram=previous.customProgram;state.activeRoutineId=previous.activeRoutineId;state.goal=previous.goal;state.programMode=previous.programMode;return}el.remove();var levels=document.getElementById("level"),eq=document.getElementById("equipment"),fq=document.getElementById("frequency"),bw=document.getElementById("blockWeeks");if(levels)levels.value=r.level||"beginner";if(eq)eq.value=r.equipment||"home";if(fq)fq.value=r.frequency||"2";if(bw)bw.value=r.blockWeeks||"6";if(typeof renderPlan==="function")renderPlan();goPage("builder");var bar=document.getElementById("stickyProgramBar");if(bar)bar.scrollIntoView({block:"end",behavior:"smooth"})};
}
function addDetailButtons(){
 var host=document.getElementById("savedRoutines");if(!host)return;
 host.querySelectorAll(".routine-item[data-routine]").forEach(function(row){if(row.querySelector(".routine-detail-trigger"))return;var id=row.getAttribute("data-routine"),r=(state.routines||[]).find(function(x){return x.id===id});if(!r)return;var b=document.createElement("button");b.type="button";b.className="routine-detail-trigger";b.textContent="Details";b.addEventListener("click",function(){openProgramDetail(r)});row.appendChild(b)});
}
if(typeof originalLibrary==="function"){window.renderRoutineLibrary=function(){originalLibrary();addDetailButtons();renderPlanner()}}
function renderPlanner(){
 var host=document.getElementById("gnPlannerContent");if(!host||!window.state)return;
 var routines=(state.routines||[]).filter(function(r){return !r.sample}),now=new Date(),start=new Date(now.getFullYear(),now.getMonth(),now.getDate()),events=[];
 for(var i=0;i<7;i++){var date=new Date(start);date.setDate(start.getDate()+i);var key=dayNames[date.getDay()];routines.forEach(function(r){if(r.day===key)events.push({date:date,routine:r})})}
 var week=Array.from({length:7},function(_,i){var d=new Date(start);d.setDate(start.getDate()+i);return '<div class="gn-planner-day '+(i===0?"today":"")+'"><small>'+["zo","ma","di","wo","do","vr","za"][d.getDay()]+'</small><b>'+d.getDate()+'</b><small>'+d.toLocaleDateString("nl-NL",{month:"short"})+'</small></div>'}).join("");
 var content='<div class="schedule-shell"><div class="eyebrow" style="color:#c8ed75">DEZE WEEK</div><div class="gn-planner-week">'+week+'</div>';
 if(!routines.length){content+='<div class="gn-detail-panel"><b>Nog geen eigen programma</b><p style="color:#aab8b0;font-size:13px">Maak eerst een programma aan. Je gekozen trainingsdag verschijnt hier automatisch.</p><button class="gn-detail-start" type="button" data-create>Maak programma</button></div>'}
 else {
  content+='<div class="gn-planner-list">';
  if(!events.length)content+='<div class="gn-detail-panel"><b>Geen training ingepland voor deze week</b><p style="color:#aab8b0;font-size:13px">Je programma’s staan op Flexibel of op een andere weekdag. Open een programma om het te bekijken.</p></div>';
  events.forEach(function(e){var r=e.routine,done=(state.workoutHistory||[]).some(function(s){var d=new Date(s.completedAt||s.date||"");return s.routineId===r.id&&d.toDateString()===e.date.toDateString()});var ex=window.GN_LIBRARY.exercises[r.ids&&r.ids[0]];content+='<div class="gn-planner-event"><span class="event-icon">'+esc(ex&&ex.icon||"🏋️")+'</span><span class="event-copy"><b>'+esc(r.name)+'</b><small>'+e.date.toLocaleDateString("nl-NL",{weekday:"long",day:"numeric",month:"long"})+' · '+esc(r.frequency||2)+'× per week</small><small>'+ (done?"✓ Training afgerond":"Gepland · "+esc(routineMeta(r)))+'</small></span><button type="button" data-routine-open="'+esc(r.id)+'">Openen</button></div>'});
  content+='</div>';
  content+='<div class="gn-detail-panel" style="margin-top:14px"><b>Flexibele programma’s</b><p style="color:#aab8b0;font-size:13px;margin:5px 0 0">Deze programma’s hebben geen vaste weekdag. Je kunt ze op ieder gewenst moment starten vanuit Programs.</p>';
  routines.filter(function(r){return !r.day||r.day==="Flexibel"}).forEach(function(r){content+='<div class="gn-planner-event" style="margin-top:9px"><span class="event-icon">↗</span><span class="event-copy"><b>'+esc(r.name)+'</b><small>Flexibel · '+esc(r.frequency||2)+'× per week</small></span><button type="button" data-routine-open="'+esc(r.id)+'">Openen</button></div>'});
  content+='</div>';
 }
 content+='</div>';host.innerHTML=content;
 var create=host.querySelector("[data-create]");if(create)create.onclick=function(){goPage("builder");document.getElementById("goals").scrollIntoView({behavior:"smooth"})};
 host.querySelectorAll("[data-routine-open]").forEach(function(b){b.onclick=function(){var r=routines.find(function(x){return x.id===b.dataset.routineOpen});if(r)openProgramDetail(r)}});
}
window.addEventListener("gn:data-imported",renderPlanner);

document.addEventListener("click",function(e){var b=e.target.closest("#complete");if(!b)return;setTimeout(function(){var p=document.getElementById("gnWorkoutPlayer");if(p)p.remove();},0)});
renderPlanner();addDetailButtons();
})();

