
(function(){
 function renderKicOverview(){
  if(!window.state)return;
  var sessions=Array.isArray(state.workoutHistory)?state.workoutHistory:[];
  var now=Date.now(),cutoff=now-30*86400000;
  var recent=sessions.filter(function(x){var t=Date.parse(x.completedAt||x.date||"");return Number.isFinite(t)&&t>=cutoff&&t<=now});
  var minutes=recent.reduce(function(n,x){return n+(Number(x.durationSeconds)||0)},0);
  var count=document.getElementById("kic30Count"),move=document.getElementById("kicMoveMinutes"),routines=document.getElementById("kicRoutineCount"),host=document.getElementById("kicRecentActivity");
  if(count)count.textContent=recent.length;
  if(move)move.textContent=Math.round(minutes/60)+" min";
  if(routines)routines.textContent=Array.isArray(state.routines)?state.routines.filter(function(x){return !x.sample}).length:0;
  if(host){host.innerHTML="";if(!sessions.length){host.innerHTML='<p class="muted" style="padding:10px 0;font-size:12px">Je eerste afgeronde training verschijnt hier.</p>'}
   sessions.slice(0,3).forEach(function(x){var row=document.createElement("div");row.className="kic-history-row";var thumb=document.createElement("span");thumb.className="kic-history-thumb";thumb.textContent="GN";var copy=document.createElement("span");copy.className="kic-history-copy";var name=document.createElement("b");name.textContent=x.routineName||x.goal||"Training";var date=document.createElement("small");var d=new Date(x.completedAt||x.date||"");date.textContent=(Number.isNaN(d.getTime())?"":d.toLocaleDateString("nl-NL",{day:"numeric",month:"short",year:"numeric"}))+" · "+Math.round((Number(x.durationSeconds)||0)/60)+" min";copy.appendChild(name);copy.appendChild(date);var check=document.createElement("span");check.className="kic-history-check";check.textContent="✓";row.appendChild(thumb);row.appendChild(copy);row.appendChild(check);host.appendChild(row)})
  }
 }
 if(typeof renderProgress==="function"){var priorProgress=renderProgress;renderProgress=function(){priorProgress();renderKicOverview()}}
 if(typeof renderRoutineLibrary==="function"){var priorRoutines=renderRoutineLibrary;renderRoutineLibrary=function(){priorRoutines();renderKicOverview()}}
 window.addEventListener("gn:data-imported",renderKicOverview);
 renderKicOverview();
})();
