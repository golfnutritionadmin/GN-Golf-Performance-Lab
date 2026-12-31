
(function(){
 var host=document.getElementById("exerciseLibraryGrid");if(!host||!window.GN_LIBRARY)return;
 var all=window.GN_LIBRARY.exercises;
 function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
 function render(){
  var q=(document.getElementById("exerciseSearch").value||"").trim().toLowerCase(),focus=document.getElementById("exerciseFocus").value,equipment=document.getElementById("exerciseEquipment").value;
  var rows=Object.keys(all).map(function(id){return {id:id,ex:all[id]}}).filter(function(row){var x=row.ex,hay=[x.name,x.focus,x.instructions,x.why,(x.tags||[]).join(" "),x.equipmentLabel].join(" ").toLowerCase();return (!q||hay.indexOf(q)>=0)&&(!focus||(x.tags||[]).indexOf(focus)>=0)&&(!equipment||(x.equipment||[]).indexOf(equipment)>=0)});
  document.getElementById("exerciseCount").textContent=rows.length+" van "+Object.keys(all).length+" oefeningen";
  host.innerHTML=rows.map(function(row){var x=row.ex;return '<button type="button" class="exercise-library-card" data-exercise-detail="'+esc(row.id)+'"><span class="exercise-library-icon">'+esc(x.icon)+'</span><span class="exercise-library-card-main"><b>'+esc(x.name)+'</b><small>'+esc(x.focus)+' · '+esc(x.equipmentLabel)+'</small></span><span class="exercise-library-arrow">›</span></button>'}).join("")||'<p class="muted">Geen oefeningen gevonden. Pas je zoekopdracht of filters aan.</p>';
 }
 function detail(id){
  var x=all[id];if(!x)return;var old=document.getElementById("gnLibraryDetail");if(old)old.remove();
  var page=document.createElement("section");page.id="gnLibraryDetail";
  page.style.cssText="position:fixed;inset:0;z-index:99997;background:#101312;color:#f5f7f4;overflow-y:auto;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);font-family:system-ui,-apple-system,sans-serif";
  page.innerHTML='<header style="height:58px;position:sticky;top:0;background:#101312;border-bottom:1px solid #29352e;display:flex;align-items:center;padding:0 16px;gap:14px"><button type="button" data-close style="border:0;background:none;color:white;font-size:28px">×</button><b>Oefening bekijken</b></header><main style="max-width:680px;margin:auto;padding:20px 16px 48px"><div style="font-size:52px">'+esc(x.icon)+'</div><h1 style="font-size:26px;margin:8px 0 4px">'+esc(x.name)+'</h1><p style="color:#c8ed75;margin:0 0 20px">'+esc(x.focus)+'</p><section style="background:#202923;border-radius:14px;padding:16px;margin:12px 0"><h2 style="font-size:16px;margin:0 0 8px">Zo voer je de oefening uit</h2><p style="line-height:1.6;color:#e0e8e2;margin:0">'+esc(x.instructions)+'</p></section><section style="background:#202923;border-radius:14px;padding:16px;margin:12px 0"><h2 style="font-size:16px;margin:0 0 8px">Wat kan dit betekenen voor golf?</h2><p style="line-height:1.6;color:#e0e8e2;margin:0">'+esc(x.why)+'</p></section><section style="background:#202923;border-radius:14px;padding:16px;margin:12px 0"><h2 style="font-size:16px;margin:0 0 8px">Algemene oefenrichtlijn</h2><p style="color:#e0e8e2;margin:0">'+esc(x.beginnerSets||x.sets)+' · '+esc(x.reps)+' · Rust '+esc(x.rest)+'</p><p style="font-size:12px;color:#aab8b0;margin:10px 0 0">Dit is een algemene bibliotheekrichtlijn. Het persoonlijke gewicht en de trainingsopbouw worden pas bepaald binnen een trainingsprogramma en afgestemd op je eigen uitvoering en voortgang.</p></section><p style="font-size:12px;color:#aab8b0">Benodigd: '+esc(x.equipmentLabel)+' · Niveau: '+esc(x.level)+'</p><button type="button" data-close style="width:100%;padding:14px;border:0;border-radius:10px;background:#c8ed75;color:#173d2e;font-weight:800;margin-top:12px">Terug naar oefeningen</button></main>';
  document.body.appendChild(page);page.querySelectorAll("[data-close]").forEach(function(b){b.onclick=function(){page.remove()}});
 }
 host.addEventListener("click",function(e){var b=e.target.closest("[data-exercise-detail]");if(b)detail(b.getAttribute("data-exercise-detail"))});
 ["exerciseSearch","exerciseFocus","exerciseEquipment"].forEach(function(id){document.getElementById(id).addEventListener(id==="exerciseSearch"?"input":"change",render)});
 document.querySelectorAll('[data-page="exercise-library"]').forEach(function(b){b.addEventListener("click",render)});
 render();
})();
