
(function(){
"use strict";
var baseRender=window.renderPlan;
function escGN(value){return String(value==null?"":value).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function detailFor(card){
 var id=card.dataset.exercise,ex=window.EXERCISES&&window.EXERCISES[id];if(!ex)return;
 var title=card.querySelector(".exercise-summary-name"),video=card.querySelector(".exercise-video iframe"),why=card.querySelector(".golf-relevance"),main=card.querySelector(".exercise-main-info"),logs=(window.state.exerciseLogs||[]).filter(function(x){return x.id===id}).slice(-8).reverse();
 var history=logs.length?logs.map(function(log){return "<p>"+escGN(new Date(log.date).toLocaleDateString("nl-NL"))+" · "+log.sets.map(function(set){return (set.reps||"—")+" herhalingen · "+(set.weight===""?"lichaamsgewicht":set.weight+" kg")}).join(" / ")+"</p>"}).join(""):"<p>Nog geen trainingsregistraties voor deze oefening.</p>";
 var page=document.createElement("section");page.className="gn-exercise-detail";
 page.innerHTML='<header><button type="button" data-close aria-label="Terug">‹</button><b>Oefening</b><span></span></header><main>'+(video?'<div class="gn-detail-media"><iframe src="'+escGN(video.src)+'" title="Demonstratie '+escGN(ex.name)+'" allow="accelerometer;clipboard-write;encrypted-media;gyroscope;picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>':'<div class="gn-detail-media" style="display:grid;place-items:center;font-size:64px">'+escGN(ex.icon)+'</div>')+'<h1>'+escGN(ex.name)+'</h1><section class="gn-detail-block"><h3>Zo voer je de oefening uit</h3><p>'+escGN(ex.instructions)+'</p></section><section class="gn-detail-block"><h3>Wat doet dit voor golf?</h3><p>'+escGN((why&&why.textContent)||ex.golfBenefit||ex.why||"Ondersteunt je fysieke basis voor golf.")+'</p></section><section class="gn-detail-block"><h3>Jouw trainingshistorie</h3><div class="gn-history">'+history+'</div></section><section class="gn-detail-block"><h3>Materiaal</h3><p>'+escGN(ex.equipmentLabel)+'</p></section></main>';
 document.body.appendChild(page);page.querySelector("[data-close]").onclick=function(){page.remove()};
}
function addHero(host){
 var existing=document.getElementById("gnProgramHero");if(existing)existing.remove();
 var cards=Array.from(host.querySelectorAll(".exercise[data-exercise]")),first=cards[0],img=first&&first.querySelector(".exercise-thumb img"),routine=window.state.customProgram||{},title=routine.name||document.getElementById("programTitle").textContent;
 var hero=document.createElement("section");hero.id="gnProgramHero";
 hero.innerHTML=(img?'<img class="gn-hero-photo" src="'+escGN(img.src)+'" alt="">':'<div class="gn-hero-photo" style="display:grid;place-items:center;font-size:58px">🏌️</div>')+'<div class="gn-hero-copy"><div style="font-size:10px;letter-spacing:.14em;color:#c8ed75;font-weight:850">GN TRAININGSPROGRAMMA</div><h2>'+escGN(title)+'</h2><div class="gn-hero-meta"><span>'+escGN(routine.level||document.getElementById("level").value||"Gemiddeld")+' niveau</span><span>'+escGN(routine.blockWeeks||document.getElementById("blockWeeks").value||"6")+' weken</span><span>'+escGN(routine.frequency||document.getElementById("frequency").value||"3")+'× per week</span><span>'+escGN(routine.equipment==="full"?"Sportschool":routine.equipment==="home"?"Thuis met gewichten":"Elastieken / lichaamsgewicht")+'</span></div></div>';
 host.parentNode.insertBefore(hero,host);
}
function makeGroup(name,meta,note,open){
 var d=document.createElement("details");d.className="gn-workout-group";d.open=!!open;
 var sum=document.createElement("summary");sum.innerHTML=escGN(name)+'<span class="gn-group-meta">'+escGN(meta)+'</span>';d.appendChild(sum);
 var body=document.createElement("div");body.className="gn-group-body";if(note){var p=document.createElement("p");p.className="gn-group-note";p.textContent=note;body.appendChild(p)}d.appendChild(body);return {node:d,body:body};
}
function rebuild(){
 var host=document.getElementById("exercises");if(!host||!window.state)return;
 if(state.programMode!=="saved"&&state.programMode!=="training"){var oldHero=document.getElementById("gnProgramHero");if(oldHero)oldHero.remove();return}
 var cards=Array.from(host.querySelectorAll(".exercise[data-exercise]"));if(!cards.length)return;
 var old=host.querySelector("#gnWorkoutStructure");if(old)old.remove();
 addHero(host);
 var structure=document.createElement("div");structure.id="gnWorkoutStructure";
 var heading=document.createElement("div");heading.className="gn-structure-heading";heading.textContent="Workout details";structure.appendChild(heading);
 var warm=makeGroup("Warming-up","5 min","Begin rustig. Verhoog je lichaamstemperatuur en bereid heupen, romp en schouders voor op de oefeningen.",false);structure.appendChild(warm.node);
 var roundCount=Math.ceil(cards.length/2);
 cards.forEach(function(card,index){
  var round=Math.floor(index/2),group;
  if(!structure.querySelector('[data-round="'+round+'"]')){
   group=makeGroup("Round "+(round+1),(Math.min(2,cards.length-index))+" oefeningen · "+(parseInt((card.querySelector(".dose")||{}).textContent,10)||3)+" sets", "Voer de oefeningen gecontroleerd uit. Neem de voorgeschreven rust tussen de sets en houd de techniek constant.",round===0);
   group.node.dataset.round=String(round);structure.appendChild(group.node);
  }else group={body:structure.querySelector('[data-round="'+round+'"] .gn-group-body')};
  card.style.display="flex";card.classList.remove("exercise-open","gn-entry-open");
  var summary=card.querySelector(".exercise-summary");
  if(summary){
   var fresh=summary.cloneNode(true);summary.replaceWith(fresh);
   fresh.setAttribute("aria-expanded","false");
   fresh.onclick=function(e){e.preventDefault();e.stopPropagation();detailFor(card)};
  }
  var oldActions=card.querySelector(".gn-exercise-actions");if(oldActions)oldActions.remove();
  var actions=document.createElement("div");actions.className="gn-exercise-actions";
  var detail=document.createElement("button");detail.type="button";detail.dataset.gnDetails="1";detail.textContent="Details";detail.onclick=function(){detailFor(card)};
  var entry=document.createElement("button");entry.type="button";entry.dataset.gnOpenEntry="1";entry.className="primary";entry.textContent="Sets invoeren";
  actions.appendChild(detail);actions.appendChild(entry);card.appendChild(actions);
  var log=card.querySelector(".setlog");if(log){log.classList.remove("hidden");log.style.display="none"}
  group.body.appendChild(card);
 });
 var cool=makeGroup("Cool down","3–5 min","Sluit af met rustig bewegen en ontspannen mobiliteit. Noteer eventuele bijzonderheden over herstel of ongemak.",false);structure.appendChild(cool.node);
 host.appendChild(structure);
 var finish=document.getElementById("complete");if(finish){finish.classList.add("gn-workout-finish");finish.textContent="Training afronden";finish.style.display=state.programMode==="training"?"flex":"none";if(finish.parentNode!==host)host.appendChild(finish);else host.appendChild(finish)}
 var actionsBar=document.getElementById("programActions");if(actionsBar&&actionsBar.parentNode!==host)host.appendChild(actionsBar);
}
/* Add visible demo videos to warm-up and cool-down sections. These use exercise-demo
   videos already present in the GN exercise library, not invented external URLs. */
function addSectionVideo(group,heading,description,id,videoId){
 if(!group||group.querySelector(".gn-section-video"))return;
 var wrap=document.createElement("div");wrap.className="gn-section-video";
 wrap.innerHTML='<div class="gn-section-video-title">'+heading+'</div><div class="gn-section-video-frame"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/'+videoId+'?playsinline=1&rel=0" title="'+heading+'" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><p>'+description+'</p>';
 group.querySelector(".gn-group-body").appendChild(wrap);
}
function addWarmCoolVideos(){
 var structure=document.getElementById("gnWorkoutStructure");if(!structure)return;
 var groups=Array.from(structure.querySelectorAll(".gn-workout-group"));
 var warm=groups.find(function(g){return (g.querySelector("summary")||{}).textContent.trim().indexOf("Warming-up")===0});
 var cool=groups.find(function(g){return (g.querySelector("summary")||{}).textContent.trim().indexOf("Cool down")===0});
 addSectionVideo(warm,"Warming-up · bewegingsvoorbereiding","Volg de demonstratie rustig en beweeg binnen een comfortabele bewegingsuitslag. Doe dit vóór je eerste trainingsronde.","bird","uWLFT9MJQ18");
 addSectionVideo(cool,"Cool down · rustig afronden","Sluit af met rustige romp- en heupbewegingen. Houd het comfortabel; forceer geen eindstanden.","openbook","r7thg-rW5W8");
}

document.addEventListener("click",function(e){
 var button=e.target.closest("#stickyProgramBar button");
 if(!button||button.disabled)return;
 var label=(button.textContent||"").trim().toLowerCase();
 if(label!=="start programma")return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!window.state)return;
 /* Every explicit start is a genuinely new workout. Never resume stale draft/session data. */
 var previousSession=state.activeSession,previousMode=state.programMode,now=new Date().toISOString(),routineId=state.customProgram&&state.customProgram.id||"";
 if(!state.activeSession||state.activeSession.routineId!==routineId||state.activeSession.goal!==(state.goal||"")){state.activeSession={routineId:routineId,routineName:state.customProgram&&state.customProgram.name||((window.DB&&DB[current]&&DB[current].title)||"Mijn programma"),goal:state.goal||"",startedAt:now,elapsedSeconds:0,runningSince:now,draft:{}}}
 else if(!state.activeSession.runningSince){state.activeSession.runningSince=now}
 state.programMode="training";
 if(typeof window.persist==="function"&&!persist()){state.activeSession=previousSession;state.programMode=previousMode;return}
 try{window.renderPlan();var program=document.getElementById("program");if(program)program.scrollIntoView({block:"start",behavior:"smooth"});if(typeof window.toast==="function")toast("Training gestart. Je volledige trainingsschema staat klaar.")}
 catch(err){console.error("GN start training",err);state.activeSession=previousSession;state.programMode=previousMode;if(typeof window.persist==="function")persist();if(typeof window.toast==="function")toast("Starten lukte niet. Je programma is niet gewijzigd.")}
},true);


window.GNWorkoutUI={rebuild:rebuild,detailFor:detailFor,addWarmCoolVideos:addWarmCoolVideos};
window.renderPlan=function(){
 baseRender.apply(this,arguments);
 rebuild();
 addWarmCoolVideos();
 if(window.GNWorkout)window.GNWorkout.refresh();
 var sticky=document.getElementById("stickyProgramBar");
 if(sticky)sticky.style.display=state&&state.programMode==="training"?"none":"";
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){rebuild();addWarmCoolVideos()});
else{rebuild();addWarmCoolVideos()}

})();


(function(){
"use strict";
var rootSelector="#gnWorkoutStructure";
function active(){return !!(window.state&&state.programMode==="training"&&state.activeSession)}
function captureDrafts(){
 if(!active())return false;
 state.activeSession.draft=state.activeSession.draft||{};
 document.querySelectorAll(rootSelector+" .exercise[data-exercise]").forEach(function(card){
  var id=card.dataset.exercise,log=card.querySelector(".setlog");if(!log)return;
  state.activeSession.draft[id]=Array.from(log.querySelectorAll(".set-entry")).map(function(row){
   function value(selector){var el=row.querySelector(selector);return el?(el.type==="checkbox"?el.checked:el.value):""}
   return {weight:value(".set-weight"),resistance:value(".set-resistance"),reps:value(".set-reps"),duration:value(".set-duration"),effort:value(".effort-rating"),done:value(".set-done")};
  });
 });
 return typeof window.persist==="function"?window.persist():false;
}
function ensureControls(){
 var root=document.querySelector(rootSelector);if(!root)return;
 root.querySelectorAll(".exercise[data-exercise]").forEach(function(card){
  var log=card.querySelector(".setlog");if(!log)return;
  var actions=card.querySelector(".gn-exercise-actions");
  if(!actions){actions=document.createElement("div");actions.className="gn-exercise-actions";card.appendChild(actions)}
  var entry=actions.querySelector("[data-gn-open-entry]");
  if(!entry){entry=document.createElement("button");entry.type="button";entry.dataset.gnOpenEntry="1";entry.className="primary";entry.textContent="Sets invoeren";actions.appendChild(entry)}
  var detail=actions.querySelector("[data-gn-details]");
  if(!detail){detail=document.createElement("button");detail.type="button";detail.dataset.gnDetails="1";detail.textContent="Details";actions.appendChild(detail)}
  var save=actions.querySelector("[data-gn-save-entry]");
  if(!save){save=document.createElement("button");save.type="button";save.dataset.gnSaveEntry="1";save.className="gn-save-entry-now";save.textContent="Invoer bewaren";actions.appendChild(save)}
  log.classList.remove("hidden");
  log.style.setProperty("display",card.classList.contains("gn-entry-open")?"grid":"none","important");
  entry.textContent=card.classList.contains("gn-entry-open")?"Invoer sluiten":"Sets invoeren";
 });
}
function toggleEntry(card){
 var open=!card.classList.contains("gn-entry-open"),log=card.querySelector(".setlog"),button=card.querySelector("[data-gn-open-entry]");
 if(!log||!button)return;
 card.classList.toggle("gn-entry-open",open);log.style.setProperty("display",open?"grid":"none","important");
 button.textContent=open?"Invoer sluiten":"Sets invoeren";
 if(open){var first=log.querySelector("input:not([type=checkbox])");if(first)first.focus({preventScroll:true})}
 captureDrafts();
}
function handleClick(event){
 var target=event.target;if(!target||typeof target.closest!=="function")return;
 var entry=target.closest(rootSelector+" [data-gn-open-entry]");
 if(entry){event.preventDefault();event.stopPropagation();toggleEntry(entry.closest(".exercise"));return}
 var save=target.closest(rootSelector+" [data-gn-save-entry]");
 if(save){event.preventDefault();event.stopPropagation();var ok=captureDrafts();save.textContent=ok?"Bewaard ✓":"Opnieuw proberen";if(ok&&typeof window.toast==="function")window.toast("Trainingsinvoer opgeslagen.");return}
 var detail=target.closest(rootSelector+" [data-gn-details]");
 if(detail){event.preventDefault();event.stopPropagation();var card=detail.closest(".exercise"),summary=card&&card.querySelector(".exercise-summary");if(summary)summary.click();return}
 if(target.closest("#complete"))captureDrafts();
}
function handleInput(event){
 var target=event.target;if(!target||typeof target.matches!=="function"||!target.matches(rootSelector+" .set-entry input"))return;
 /* Entering weight, reps or duration must not silently mark a set complete.
    Completion is an explicit user action via the set checkbox. */
 var ok=captureDrafts(),card=target.closest(".exercise"),save=card&&card.querySelector("[data-gn-save-entry]");
 if(save)save.textContent=ok?"Automatisch bewaard ✓":"Opslaan mislukt";
}
function handleChange(event){var target=event.target;if(target&&typeof target.matches==="function"&&target.matches(rootSelector+" .set-entry input"))captureDrafts()}
document.addEventListener("click",handleClick,true);
document.addEventListener("input",handleInput);
document.addEventListener("change",handleChange);
function pauseClockAndSave(){
 if(active()&&state.activeSession.runningSince){
  var started=Date.parse(state.activeSession.runningSince);
  if(Number.isFinite(started))state.activeSession.elapsedSeconds=Math.max(0,Number(state.activeSession.elapsedSeconds)||0)+Math.max(0,Math.floor((Date.now()-started)/1000));
  state.activeSession.runningSince=null;
 }
 captureDrafts();
}
/* A restored session must never count time while the app was closed. Freeze
   any previously running clock on startup; tapping Start resumes it. */
if(active()&&state.activeSession.runningSince){
 var restoredStart=Date.parse(state.activeSession.runningSince);
 if(Number.isFinite(restoredStart))state.activeSession.elapsedSeconds=Math.max(0,Number(state.activeSession.elapsedSeconds)||0)+Math.max(0,Math.floor((Date.now()-restoredStart)/1000));
 state.activeSession.runningSince=null;
 if(typeof window.persist==="function")window.persist();
}
window.addEventListener("pagehide",pauseClockAndSave);
document.addEventListener("visibilitychange",function(){if(document.hidden)pauseClockAndSave()});
window.GNWorkout={refresh:ensureControls,save:captureDrafts,version:"1.0.0"};
var observer=new MutationObserver(ensureControls);observer.observe(document.body,{childList:true,subtree:true});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){ensureControls();if(active()&&typeof window.renderPlan==="function")window.renderPlan()});
else{ensureControls();if(active()&&typeof window.renderPlan==="function")window.renderPlan()}
})();
