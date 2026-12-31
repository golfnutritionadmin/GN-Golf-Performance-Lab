
(function(){
 state.assessments=Array.isArray(state.assessments)?state.assessments:[];
 var dateInput=document.getElementById("assDate");
 if(dateInput&&!dateInput.value)dateInput.value=new Date().toISOString().slice(0,10);
 function showAssessments(){
  var host=document.getElementById("assessmentHistory");if(!host)return;
  if(!state.assessments.length){host.innerHTML='<p class="muted">Nog geen fysieke metingen geregistreerd.</p>';return;}
  host.innerHTML=state.assessments.map(function(a,i){
   var p=state.assessments[i+1];
   function metric(label,key,unit){if(a[key]===""||a[key]===null||a[key]===undefined)return "";var change=p&&p[key]!==""&&p[key]!==undefined?" · "+(a[key]-p[key]>0?"+":"")+(a[key]-p[key])+" t.o.v. vorige":"";
    return '<div class="log"><b>'+label+': '+a[key]+' '+unit+'</b><span class="muted">'+change+'</span></div>'}
   return '<div class="log"><b>Metingsronde · '+a.date+'</b>'+metric("Stoel-opstaan","chair","herhalingen")+metric("Balans links","bl","sec")+metric("Balans rechts","br","sec")+metric("Side plank links","sl","sec")+metric("Side plank rechts","sr","sec")+'</div>';
  }).join("");
 }
 var save=document.getElementById("saveAssessment");
 if(save)save.onclick=function(){
  var fields=[["chairStand","chair",60],["balanceLeft","bl",30],["balanceRight","br",30],["sideLeft","sl",180],["sideRight","sr",180]],a={date:dateInput.value||new Date().toISOString().slice(0,10)};
  var count=0,invalid=false;
  fields.forEach(function(pair){var el=document.getElementById(pair[0]),v=el.value.trim();if(v===""){a[pair[1]]="";return}var n=Number(v);if(!Number.isInteger(n)||n<0||n>pair[2])invalid=true;else{a[pair[1]]=n;count++}});
  if(invalid){toast("Controleer de ingevulde waarden.");return}
  if(!count){toast("Vul minimaal één meting in.");return}
  var previous=state.assessments.slice();state.assessments.unshift(a);if(!persist()){state.assessments=previous;toast("Meting niet opgeslagen. Je bestaande metingen zijn behouden.");return}showAssessments();toast("Fysieke meting opgeslagen.");
 };
 showAssessments();
 window.addEventListener("gn:data-imported",showAssessments);
 var oldExport=document.getElementById("export");
 if(oldExport){/* assessments are included in the existing JSON export through state */}
})();
