

(function(){
  state.exerciseLogs=state.exerciseLogs||[];
  state.profile=state.profile||{};
  ["profileSex","profileAge","profileWeight","profileHeight"].forEach(function(id){var el=document.getElementById(id);if(el&&state.profile[id])el.value=state.profile[id]});if(state.profile&&state.profile.profileAge)document.getElementById("editProfile").classList.remove("hidden");
  function suggestRoutineName(ids){var list=(ids||[]).map(function(id){return EXERCISES[id]}).filter(Boolean);var tags=list.reduce(function(all,ex){(ex.tags||[]).forEach(function(tag){all[tag]=(all[tag]||0)+1});return all},{});var names=list.map(function(ex){return ex.name.toLowerCase()}).join(" ");var score=function(keys){return keys.reduce(function(n,k){return n+(tags[k]||0)},0)};var choices=[{name:"Core & rompstabiliteit",score:score(["core","stability","anti-rotation","trunk"])},{name:"Rotatiekracht",score:score(["rotation","rotational","power"])},{name:"Swingspeed & explosiviteit",score:score(["speed","power","explosive"])+( /throw|medicine|jump/.test(names)?2:0)},{name:"Benen & kracht",score:score(["legs","lower-body","strength","squat","hinge"])},{name:"Cardio & uithoudingsvermogen",score:score(["cardio","endurance","aerobic"])},{name:"Balans & stabiliteit",score:score(["balance","stability"])}];choices.sort(function(a,b){return b.score-a.score});var best=choices[0];if(!best||best.score===0){return list.length>=4?"Full body · Golfkracht":"Golf fitness"}return best.name};
  var goalTemplates={
    speed:[
      {role:"1 · Primaire compound",why:"De hoofdbeweging voor algemene kracht in benen en heupen.",options:["goblet","split","hinge","bandsquat"]},
      {role:"2 · Secundaire compound",why:"Aanvullende kracht voor romp, bovenlichaam en rotatie.",options:["bandrot","bandpress","row","bandrow"]},
      {role:"3 · Primaire isolatie",why:"Gerichte ondersteuning van heupen en onderbenen.",options:["hipbridge","calf","bandwalk"]},
      {role:"4 · Secundaire isolatie",why:"Aanvullende rompcontrole en anti-rotatie.",options:["deadbug","pallof","sideplank","rotationhold"]}
    ],
    distance:[
      {role:"1 · Primaire compound",why:"De hoofdbeweging voor krachtproductie vanuit benen en heupen.",options:["hinge","goblet","split","bandsquat"]},
      {role:"2 · Secundaire compound",why:"Aanvullende duw- en trekkracht voor het hele lichaam.",options:["chest","bandpress","row","bandrow"]},
      {role:"3 · Primaire isolatie",why:"Gerichte ondersteuning van heupen en kuiten.",options:["hipbridge","calf","bandwalk"]},
      {role:"4 · Secundaire isolatie",why:"Rompstabiliteit voor gecontroleerde krachtoverdracht.",options:["pallof","deadbug","sideplank","rotationhold"]}
    ],
    consistency:[
      {role:"1 · Primaire compound",why:"Functionele beenkracht en controle per zijde.",options:["split","step","goblet","bandsquat"]},
      {role:"2 · Secundaire compound",why:"Aanvullende kracht van bovenlichaam en romp.",options:["row","bandrow","pushup","bandpress"]},
      {role:"3 · Primaire isolatie",why:"Gerichte heup- en enkelcontrole.",options:["bandwalk","calf","hipbridge"]},
      {role:"4 · Secundaire isolatie",why:"Rompstabiliteit en coördinatie.",options:["deadbug","bird","pallof","sideplank"]}
    ],
    stability:[
      {role:"1 · Primaire compound",why:"Functionele beenkracht en eenbenige controle.",options:["split","goblet","step","bandsquat"]},
      {role:"2 · Secundaire compound",why:"Aanvullende kracht met stabiele romp en houding.",options:["hinge","bandrow","pushup","bandpress"]},
      {role:"3 · Primaire isolatie",why:"Gerichte ondersteuning van heupen en enkels.",options:["bandwalk","calf","hipbridge"]},
      {role:"4 · Secundaire isolatie",why:"Anti-rotatie en rompcontrole.",options:["pallof","deadbug","sideplank","rotationhold"]}
    ],
    rotation:[
      {role:"1 · Primaire compound",why:"Gecontroleerde kracht in rotatiepatronen.",options:["bandrot","woodchop","throw","chest"]},
      {role:"2 · Secundaire compound",why:"Aanvullende kracht van benen en heupen.",options:["goblet","split","hinge","bandsquat"]},
      {role:"3 · Primaire isolatie",why:"Gerichte beweeglijkheid van heup en bovenrug.",options:["hip90","openbook","wallslide"]},
      {role:"4 · Secundaire isolatie",why:"Rompcontrole om rotatie te ondersteunen.",options:["deadbug","pallof","sideplank","rotationhold"]}
    ],
    endurance:[
      {role:"1 · Primaire compound",why:"Aerobe basis en grote spiergroepen.",options:["walk","bike","step","farmer"]},
      {role:"2 · Secundaire compound",why:"Aanvullende functionele kracht.",options:["goblet","split","bandsquat","bandrow"]},
      {role:"3 · Primaire isolatie",why:"Gerichte ondersteuning van kuiten en heupen.",options:["calf","bandwalk","hipbridge"]},
      {role:"4 · Secundaire isolatie",why:"Rompcontrole en lokale spieruithouding.",options:["bird","deadbug","sideplank","march"]}
    ]
  };
  state.goalSelections=state.goalSelections||{};
  var activeExercisePage=0;
  function safe(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function decorate(){
    document.querySelectorAll("#exercises .exercise").forEach(function(card,cardIndex){
      if(card.dataset.trackingReady){
        if(state.programMode==="select"){
          var existingId=card.dataset.exercise;
          var existingHead=card.querySelector(".exercise-select");
          if(!existingHead){
            existingHead=document.createElement("label");
            existingHead.className="exercise-select";
            existingHead.innerHTML='<input class="exercise-enabled" type="checkbox" aria-label="Oefening selecteren">';
            card.insertBefore(existingHead,card.firstChild);
          }
          var existingInput=existingHead.querySelector("input");
          existingInput.checked=(state.selectedExerciseIds||[]).indexOf(existingId)>=0;
          existingInput.onchange=function(){
            var previous=(state.selectedExerciseIds||[]).slice();
            card.classList.toggle("disabled",!this.checked);
            state.selectedExerciseIds=Array.from(document.querySelectorAll("#exercises .exercise")).filter(function(el){
              var cb=el.querySelector(".exercise-enabled");return cb&&cb.checked;
            }).map(function(el){return el.dataset.exercise;});
            if(!persist()){
              state.selectedExerciseIds=previous;
              this.checked=previous.indexOf(existingId)>=0;
              card.classList.toggle("disabled",!this.checked);
              updateStickyProgramBar();
              return;
            }
            updateStickyProgramBar();
          };
        }
        return;
      }
      var title=card.querySelector("h3");if(!title)return;
      var id=Object.keys(EXERCISES).find(function(k){return EXERCISES[k].name===title.textContent});
      if(!id)return;
      card.dataset.exercise=id;card.dataset.trackingReady="1";
      var dose=card.querySelector(".dose"),setsText=dose?dose.textContent:"2 sets",count=parseInt(setsText,10)||2;
      var ex=EXERCISES[id],videoIds={goblet:"pEGfGwp6IEA",hinge:"mVSgE9S0G4w",deadbug:"r7thg-rW5W8",pallof:"WhCH2CwVo4I",bird:"uWLFT9MJQ18",sideplank:"o4LGPtKjbhU",step:"f72-_I4ZOI0",lunge:"AUEGDvCrQJA",hipbridge:"szgXdRA2R6Y",row:"aVH_cG4UISc",pushup:"E--Ls5QtFqI",farmer:"OM23fjJB3-0",split:"_bpFbVCJ5ZY"},starterWeights={goblet:"6–10 kg totaal",hinge:"4–6 kg per hand",hipbridge:"3–5 kg dumbbell op de heupen",row:"4–8 kg dumbbell",farmer:"3–5 kg per hand",pushup:"lichaamsgewicht; begin eventueel met handen verhoogd",step:"lichaamsgewicht, eerst zonder extra gewicht",split:"lichaamsgewicht; voeg pas later dumbbells toe",throw:"lichte medicine ball; techniek en snelheid eerst",chest:"lichte medicine ball; techniek eerst",bandrot:"lichte weerstandsband",openbook:"lichaamsgewicht",hip90:"lichaamsgewicht",balance:"lichaamsgewicht, vlak bij steunpunt",deadbug:"lichaamsgewicht",pallof:"lichte band of laag kabelgewicht",sideplank:"lichaamsgewicht; verkort zo nodig de hefboom",bird:"lichaamsgewicht",walk:"geen extra gewicht",squatjump:"lichaamsgewicht; alleen als springen comfortabel en passend is",calf:"lichaamsgewicht als start",lunge:"lichaamsgewicht als start",woodchop:"licht kabelgewicht of lichte band",march:"lichaamsgewicht",mobankle:"lichaamsgewicht",wallslide:"lichaamsgewicht",bandwalk:"lichte miniband",bike:"geen extra gewicht",deadlift:"begin met lege/licht belaste trap bar onder begeleiding",rotationhold:"lichte weerstandsband"},range=(ex.reps.match(/(\d+)\s*[-–]\s*(\d+)/)||[]),targetMin=range.length?Number(range[1]):(parseInt((ex.reps.match(/\d+/)||["8"])[0],10)||8),targetMax=range.length?Number(range[2]):targetMin;
      var logs=state.exerciseLogs.filter(function(l){return l.id===id}),last=logs[logs.length-1];
      var weights=last?last.sets.map(function(z){return Number(z.weight)}).filter(function(v){return Number.isFinite(v)&&v>0}):[],avgWeight=weights.length?weights.reduce(function(a,b){return a+b},0)/weights.length:0;
      var allAtTop=last&&last.sets.length>0&&last.sets.every(function(z){return z.reps>=targetMax});
      var suggestedWeight=null,progressionText="";
      if(["walk","bike"].indexOf(id)>=0){var previousMinutes=last&&last.sets&&last.sets.length?Number(last.sets[last.sets.length-1].duration)||0:0;if(!last){progressionText="Eerste conditietraining: kies een comfortabel tempo en registreer de werkelijk uitgevoerde minuten. Bouw de duur geleidelijk op."}else if(last.loadRating==="heavy"||last.repsRating==="hard"){progressionText="Vorige keer voelde de inspanning zwaar. Houd de volgende keer ongeveer 10–15% korter aan of verlaag het tempo."}else if((last.loadRating==="light"||last.repsRating==="easy")&&previousMinutes){progressionText="Vorige keer voelde de inspanning licht. Verleng de volgende sessie eventueel met 3–5 minuten, als herstel en comfort goed blijven."}else{progressionText="Houd de duur ongeveer gelijk en bouw eerst regelmaat op."}}else if(!last){progressionText="Eerste kalibratietraining: er wordt nog geen gewicht uit leeftijd, lengte of lichaamsgewicht berekend. Begin met lichaamsgewicht of lichte weerstand en kies een belasting waarbij je na de set nog ongeveer 3–4 technisch goede herhalingen over zou hebben."}
      else if(last.loadRating==="heavy"||last.repsRating==="hard"){suggestedWeight=avgWeight?Math.max(0.5,Math.round(avgWeight*0.9*2)/2):null;progressionText=suggestedWeight?"Vorige keer was dit te zwaar/moeilijk. Advies volgende keer: ongeveer 10% lichter ("+suggestedWeight+" kg), of kies een lichtere variant.":"Vorige keer was dit te zwaar/moeilijk. Kies een lichtere variant of verminder de weerstand."}
      else if((last.loadRating==="light"||last.repsRating==="easy")&&last.sets.every(function(z){return z.reps>=targetMin})){suggestedWeight=avgWeight?Math.round(avgWeight*1.05*2)/2:null;progressionText=suggestedWeight?"Vorige keer was dit licht/makkelijk. Advies volgende keer: ongeveer 5% meer ("+suggestedWeight+" kg), mits alle herhalingen technisch goed gingen.":"Vorige keer was dit licht/makkelijk. Bouw eerst richting de bovenkant van de herhalingsrange; maak daarna de variant iets uitdagender."}
      else if(last.loadRating==="right"&&last.repsRating==="right"&&allAtTop){suggestedWeight=avgWeight?Math.max(avgWeight+0.5,Math.round(avgWeight*1.025*2)/2):null;progressionText=suggestedWeight?"Alle sets haalden de bovenkant van de herhalingsrange met passende inspanning. Volgende keer: kleine stap omhoog naar circa "+suggestedWeight+" kg.":"Alle herhalingen waren goed haalbaar. Verhoog bij lichaamsgewichtoefeningen pas na stabiele techniek de moeilijkheid; anders bouw gecontroleerd op."}
      else if(!last.loadRating||!last.repsRating){suggestedWeight=avgWeight||null;progressionText="Je vorige registratie bevat nog geen beoordeling van de zwaarte. Gebruik deze sessie als kalibratie en geef na afloop beide beoordelingen op."}
      else {suggestedWeight=avgWeight||null;progressionText="De belasting blijft voorlopig gelijk. Probeer bij de volgende training per set één herhaling toe te voegen tot de bovenkant van de voorgeschreven range, zonder techniekverlies."}
      if(last)progressionText+=" Laatste registratie: "+last.sets.map(function(z){return (z.weight?z.weight+" kg × ":"")+z.reps+" reps"}).join(" · ")+".";
      if(!last&&starterWeights[id])progressionText+=" Startbelasting: "+starterWeights[id]+". Dit is een eerste kalibratieadvies; bij de genoemde kg-ranges gaat het om algemene beginner-startpunten, niet om een persoonlijk vastgesteld trainingsgewicht. Kies een lichtere variant of weerstand als je techniek niet stabiel blijft en houd ongeveer 3–4 technisch goede herhalingen over.";
      var hint=progressionText;
      var head=document.createElement("label");head.className="exercise-select";head.innerHTML='<input class="exercise-enabled" type="checkbox" aria-label="Oefening selecteren">';
      if(state.programMode==="select"){card.insertBefore(head,card.firstChild);head.querySelector("input").checked=(state.selectedExerciseIds||[]).indexOf(id)>=0;head.querySelector("input").onchange=function(){card.classList.toggle("disabled",!this.checked)}}
      var golfWhy={"goblet":"Sterkere benen en heupen ondersteunen een stabiele houding en het gecontroleerd leveren van kracht vanuit de grond tijdens de swing.","split":"Eenbenige kracht en controle helpen je druk te verdelen en stabiel te blijven tijdens rotatie en finish.","throw":"Snelle rotatiekracht sluit aan bij het explosief versnellen van de romp in de downswing; dit vervangt geen swingtechniektraining.","bandrot":"Leert kracht te leveren tegen weerstand vanuit romp en heupen, relevant voor gecontroleerde rotatie tijdens de swing.","openbook":"Gecontroleerde bovenrugrotatie kan helpen om de romp comfortabel te draaien zonder onnodige beweging uit de onderrug.","hip90":"Heuprotatie helpt om tijdens backswing en downswing ruimte te maken en de houding te behouden.","balance":"Eenbenige balans ondersteunt controle bij gewichtsverplaatsing en evenwicht tijdens swing en finish.","deadbug":"Rompcontrole helpt de romp stabiel te houden terwijl armen en benen bewegen, als basis voor krachtoverdracht.","pallof":"Anti-rotatie traint het controleren van ongewenste rompdraaiing en helpt bij houding en balans tijdens de swing.","sideplank":"Laterale rompkracht ondersteunt controle van bekken en romp tijdens de rotatie van de swing.","bird":"Rompcoördinatie ondersteunt een stabiele houding en gecontroleerde beweging.","step":"Eenbenige beenkracht ondersteunt gewichtsverplaatsing en balans tijdens swing en finish.","walk":"Een aerobe basis helpt energie en concentratie langer vast te houden tijdens een volledige ronde golf.","squatjump":"Explosieve beenkracht traint snelle krachtproductie vanuit de grond; alleen passend wanneer springen verantwoord is.","hinge":"Sterke heupstrekkers ondersteunen krachtproductie en controle van de heupen tijdens de swing.","row":"Rug- en trekkracht helpen de schoudergordel te ondersteunen en dragen bij aan controle van armen en romp.","pushup":"Duwkracht en rompcontrole ondersteunen de schoudergordel en algemene fysieke belastbaarheid voor golf.","calf":"Kuitkracht helpt bij enkelcontrole en het stabiel opbouwen en verplaatsen van druk onder de voeten.","hipbridge":"Heupstrekking versterkt de bilspieren, die bijdragen aan kracht en controle van het bekken tijdens de swing.","lunge":"Eenbenige kracht en balans ondersteunen gecontroleerde drukverplaatsing en een stabiele finish.","woodchop":"Diagonale krachttraining oefent samenwerking van heupen en romp in een bewegingsrichting die bij golf voorkomt.","march":"Bekken- en rompcontrole ondersteunen het behouden van houding wanneer je gewicht verplaatst.","mobankle":"Enkelmobiliteit kan helpen om comfortabel te draaien en druk te verplaatsen zonder onnodige compensatie.","wallslide":"Schouder- en bovenrugbeweging ondersteunen een comfortabele armpositie en bewegingsvrijheid tijdens de swing.","bandwalk":"Heupstabiliteit helpt het bekken en de knieën te controleren bij gewichtsverplaatsing en eenbenige belasting.","bike":"Conditie ondersteunt het volhouden van een ronde en herstel tussen slagen en holes.","farmer":"Grip, rompstabiliteit en loopcontrole dragen bij aan algemene kracht en stabiel verplaatsen van belasting.","deadlift":"Totale lichaamskracht ondersteunt de fysieke basis voor krachtproductie vanuit benen en heupen; techniek en begeleiding zijn essentieel.","rotationhold":"Anti-rotatiecontrole helpt de romp stabiel te houden wanneer er trekkracht op staat."};
      var golfEl=document.createElement("div");golfEl.className="golf-relevance";golfEl.innerHTML="<b>Waarom voor golf?</b><div>"+(golfWhy[id]||"Ondersteunt een fysieke eigenschap die bij golfbewegingen en het volhouden van een ronde van belang kan zijn.")+"</div>";card.appendChild(golfEl);
      var starterEl=document.createElement("div");starterEl.className="starter-load";starterEl.innerHTML="<b>Startadvies:</b> "+(starterWeights[id]||"Begin met lichte weerstand en kalibreer op techniek en inspanning.")+" <span>Pas aan zodat je ongeveer 3–4 technisch goede herhalingen overhoudt.</span>";card.insertBefore(starterEl,head.nextSibling);var frequencyEl=document.createElement("div");frequencyEl.className="training-frequency";frequencyEl.textContent="Programmafrequentie: "+document.getElementById("frequency").value+" trainingen per week · "+(document.getElementById("blockWeeks").value||"4")+" weken";card.appendChild(frequencyEl);
      var hintEl=document.createElement("div");hintEl.className="progress-hint";hintEl.textContent=hint;card.appendChild(hintEl);
      var log=document.createElement("div");log.className="setlog gn-set-table";
      var timed=["walk","bike"].indexOf(id)>=0;
      var timedHold=["balance","sideplank","rotationhold"].indexOf(id)>=0;
      if(timed||timedHold){
        log.classList.add(timed?"setlog-timed":"setlog-hold");
        var timeHead=document.createElement("div");timeHead.className="set-head";timeHead.innerHTML="<span>SET</span><span>"+(timed?"DUUR (MIN)":"HOUDTIJD (SEC)")+"</span><span>✓</span>";log.appendChild(timeHead);
        for(var i=0;i<count;i++){var timedRow=document.createElement("div");timedRow.className="set-entry";timedRow.innerHTML='<b>'+(i+1)+'</b><input class="set-duration" type="number" min="1" step="1" placeholder="'+(timed?"Minuten":"Seconden")+'" aria-label="Duur set '+(i+1)+'"><label class="set-complete-label"><input type="checkbox" class="set-done" aria-label="Set '+(i+1)+' afgerond"></label>';log.appendChild(timedRow)}
      }else{
        var setHead=document.createElement("div");setHead.className="set-head";setHead.innerHTML="<span>SET</span><span>REPS</span><span>WEIGHT (KG)</span><span>✓</span>";log.appendChild(setHead);
        for(var i=0;i<count;i++){
          var cell=document.createElement("div");cell.className="set-entry";
          cell.innerHTML='<b>'+(i+1)+'</b><input class="set-reps" type="number" min="1" step="1" value="'+targetMin+'" aria-label="Herhalingen set '+(i+1)+'"><input class="set-weight" type="number" min="0" step="0.5" placeholder="kg / BW" aria-label="Gewicht set '+(i+1)+'"><label class="set-complete-label"><input type="checkbox" class="set-done" aria-label="Set '+(i+1)+' afgerond"></label>';
          log.appendChild(cell)
        }
      }
      card.appendChild(log);
      var draftRows=state.activeSession&&state.activeSession.draft&&state.activeSession.draft[id]||[];
      Array.from(log.querySelectorAll(".set-entry")).forEach(function(row,index){var draft=draftRows[index];if(!draft)return;[[".set-weight","weight"],[".set-resistance","resistance"],[".set-reps","reps"],[".set-duration","duration"],[".effort-rating","effort"],[".set-done","done"]].forEach(function(pair){var el=row.querySelector(pair[0]);if(el&&draft[pair[1]]!==undefined){if(el.type==="checkbox")el.checked=!!draft[pair[1]];else el.value=draft[pair[1]]}})});
      var videoIds={goblet:"pEGfGwp6IEA",hinge:"mVSgE9S0G4w",deadbug:"r7thg-rW5W8",pallof:"WhCH2CwVo4I",bird:"uWLFT9MJQ18",sideplank:"o4LGPtKjbhU",step:"f72-_I4ZOI0",lunge:"AUEGDvCrQJA",hipbridge:"szgXdRA2R6Y",row:"aVH_cG4UISc",pushup:"E--Ls5QtFqI",farmer:"OM23fjJB3-0",split:"_bpFbVCJ5ZY"};var videoId=videoIds[id];if(videoId){var videoWrap=document.createElement("div");videoWrap.className="exercise-video";videoWrap.innerHTML='<div class="video-label">Voorbeeld uitvoering</div><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/'+videoId+'" title="Demonstratie '+ex.name+'" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';card.appendChild(videoWrap)}else{var video=document.createElement("div");video.className="demo-pending";video.innerHTML="<b>Demonstratie</b><span>Voor deze oefening is nog geen video gekoppeld. De uitvoeringsinstructie staat hierboven.</span>";card.appendChild(video)}
      var summary=document.createElement("button");summary.type="button";summary.className="exercise-summary";summary.setAttribute("aria-expanded","false");var slotMeta=goalTemplates[current]&&goalTemplates[current].find(function(item){return item.options.indexOf(id)>=0});var role=document.createElement("div");role.className="exercise-role-label";role.textContent=slotMeta?slotMeta.role:"Aanvullende oefening";card.insertBefore(role,card.firstChild);var thumbMarkup=videoIds[id]?'<img src="https://img.youtube.com/vi/'+videoIds[id]+'/mqdefault.jpg" alt="" loading="lazy">':ex.icon;summary.innerHTML='<span class="exercise-thumb" aria-hidden="true">'+thumbMarkup+'</span><span class="exercise-summary-name">'+ex.name+'</span><span class="exercise-summary-chevron">›</span>';if(head.parentNode===card)card.insertBefore(summary,head.nextSibling);else card.insertBefore(summary,card.firstChild);if(log.parentNode===card)card.insertBefore(log,summary.nextSibling);var swapShortcut=document.createElement("button");swapShortcut.type="button";swapShortcut.className="gn-row-swap-button";swapShortcut.textContent="Swap exercise";swapShortcut.setAttribute("aria-label","Swap exercise: "+ex.name);swapShortcut.onclick=function(ev){ev.preventDefault();ev.stopPropagation();openExerciseDetailPage(id,ex,candidates,chooseAlternative)};card.appendChild(swapShortcut);
      var slotIndex=goalTemplates[current]?goalTemplates[current].findIndex(function(item){return item.options.indexOf(id)>=0}):-1;var slot=slotIndex>=0?goalTemplates[current][slotIndex]:null;var candidates=slot?slot.options.filter(function(key){var candidate=EXERCISES[key],selectedEquipment=document.getElementById("equipment").value,selectedLevel=document.getElementById("level").value,restricted=document.getElementById("painCheck").value==="yes"||document.getElementById("restrictionCheck").value==="yes";return key!==id&&candidate&&candidate.equipment.indexOf(selectedEquipment)>=0&&!(selectedLevel==="beginner"&&candidate.level==="advanced")&&!(restricted&&(candidate.highImpact||candidate.explosive))}):Object.keys(EXERCISES).filter(function(other){if(other===id)return false;var candidate=EXERCISES[other];if(!candidate.equipment.some(function(eq){return ex.equipment.indexOf(eq)>=0}))return false;return (candidate.tags||[]).some(function(tag){return (ex.tags||[]).indexOf(tag)>=0})});function chooseAlternative(next){if(!next)return;if(state.programMode==="training"){toast("Vervang oefeningen vóór je de training start.");return}if(state.programMode==="select"){var previousSelection=(state.goalSelections[current]||DB[current].exerciseIds).slice(),previousSelected=(state.selectedExerciseIds||[]).slice();state.goalSelections[current]=previousSelection.slice();var poolIndex=state.goalSelections[current].indexOf(id);if(poolIndex>=0)state.goalSelections[current][poolIndex]=next;DB[current].exerciseIds=state.goalSelections[current].slice();state.selectedExerciseIds=(state.selectedExerciseIds||[]).map(function(key){return key===id?next:key});if(!persist()){state.goalSelections[current]=previousSelection;DB[current].exerciseIds=previousSelection.slice();state.selectedExerciseIds=previousSelected;return}renderPlan();toast("Alternatieve oefening gekozen binnen dezelfde trainingsrol.");return}if(!state.customProgram){state.customProgram={id:"routine-custom-"+Date.now(),name:"Mijn aangepast programma",goal:current,ids:[],level:document.getElementById("level").value,equipment:document.getElementById("equipment").value,frequency:document.getElementById("frequency").value,blockWeeks:document.getElementById("blockWeeks").value||"4"}}var previousProgram=state.customProgram?JSON.parse(JSON.stringify(state.customProgram)):null,previousRoutines=(state.routines||[]).slice(),previousActive=state.activeRoutineId,previousMode=state.programMode;var ids=(state.customProgram.ids||[]).slice();var pos=ids.indexOf(id);if(pos<0){ids.push(next)}else{ids[pos]=next}state.customProgram.ids=Array.from(new Set(ids));state.customProgram.replacements=state.customProgram.replacements||{};state.customProgram.replacements[id]=next;state.routines=Array.isArray(state.routines)?state.routines:[];var savedIndex=state.routines.findIndex(function(r){return r.id===state.customProgram.id});if(savedIndex>=0)state.routines[savedIndex]=state.customProgram;else state.routines.push(state.customProgram);state.activeRoutineId=state.customProgram.id;state.programMode="saved";if(!persist()){state.customProgram=previousProgram;state.routines=previousRoutines;state.activeRoutineId=previousActive;state.programMode=previousMode;return}renderPlan();toast("Oefening vervangen en aangepast programma opgeslagen.")}function openExerciseDetailPage(sourceId,sourceExercise,candidates,chooseAlternative){
var old=document.getElementById("gnExercisePage");if(old)old.remove();
var page=document.createElement("section");page.id="gnExercisePage";
page.style.cssText="position:fixed;inset:0;z-index:99998;background:#101012;color:#f5f5f7;overflow-y:auto;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);font-family:system-ui,-apple-system,sans-serif;animation:gnPageIn .22s ease-out";
var vid=videoIds[sourceId],hero=vid?'<div class="gn-ex-detail-media"><iframe src="https://www.youtube-nocookie.com/embed/'+vid+'?playsinline=1&rel=0" title="Demonstratie '+safe(sourceExercise.name)+'" allow="accelerometer;clipboard-write;encrypted-media;gyroscope;picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>':'<div class="gn-ex-detail-media gn-ex-detail-placeholder">'+safe(sourceExercise.icon)+'</div>';
var logs=(state.exerciseLogs||[]).filter(function(l){return l.id===sourceId||l.exerciseId===sourceId||l.exercise===sourceId}).slice(-8).reverse();
var history=logs.length?logs.map(function(l){return '<div class="gn-ex-history-row"><b>'+safe(l.date||"Training")+'</b><span>'+((l.sets||[]).map(function(z){return (z.reps||"—")+" reps · "+(z.weight||"BW")+" kg"}).join(" / "))+'</span></div>'}).join(""):'<p class="gn-ex-detail-muted">Nog geen gewichten geregistreerd voor deze oefening.</p>';
page.innerHTML='<header class="gn-ex-detail-header"><button type="button" data-ex-detail-back aria-label="Terug">×</button><b>Exercise</b><span></span></header><main class="gn-ex-detail-main"><nav class="gn-ex-detail-tabs"><button type="button" class="active" data-detail-tab="overview">Overview</button><button type="button" data-detail-tab="weights">Your weights</button></nav>'+hero+'<h1>'+safe(sourceExercise.name)+'</h1><section class="gn-ex-detail-panel" data-detail-overview><h2>How to perform</h2><p>'+safe(sourceExercise.instructions)+'</p><h2>What this does for golf</h2><p>'+safe(golfWhy[sourceId]||sourceExercise.golfBenefit||sourceExercise.why||"Ondersteunt de fysieke basis voor een stabiele, gecontroleerde golfswing.")+'</p></section><section class="gn-ex-detail-panel" data-detail-weights hidden><h2>Your training history</h2>'+history+'</section><button type="button" class="gn-ex-detail-swap" data-detail-swap>⟳　Swap exercise</button></main>';
document.body.appendChild(page);
page.querySelector("[data-ex-detail-back]").onclick=function(){page.remove()};
page.querySelectorAll("[data-detail-tab]").forEach(function(tab){tab.onclick=function(){var weights=tab.dataset.detailTab==="weights";page.querySelectorAll("[data-detail-tab]").forEach(function(x){x.classList.toggle("active",x===tab)});page.querySelector("[data-detail-overview]").hidden=weights;page.querySelector("[data-detail-weights]").hidden=!weights}});
page.querySelector("[data-detail-swap]").onclick=function(){openBuilderSwapPage(sourceId,sourceExercise,candidates,function(next){page.remove();chooseAlternative(next)})};
}
function openBuilderSwapPage(sourceId,sourceExercise,candidates,chooseAlternative){
var prior=document.getElementById("gnBuilderSwapPage");if(prior)prior.remove();
var page=document.createElement("section");page.id="gnBuilderSwapPage";
page.style.cssText="position:fixed;inset:0;z-index:99999;background:#08090b;color:#f5f5f7;overflow-y:auto;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);font-family:system-ui,-apple-system,sans-serif;animation:gnPageIn .22s ease-out";
var selected=Array.from(new Set(candidates||[])).filter(function(k){return k!==sourceId&&EXERCISES[k]});
function thumb(k){var v=videoIds[k];return v?'<img src="https://img.youtube.com/vi/'+v+'/mqdefault.jpg" alt="">':'<span>'+safe(EXERCISES[k].icon)+'</span>'}
function difficulty(k){var x=EXERCISES[k];return x.explosive||x.level==="advanced"?"progression":x.level==="beginner"?"regression":"other"}
var groups=[{key:"progression",name:"Progression"},{key:"regression",name:"Regression"},{key:"other",name:"Other"}].map(function(g){return {name:g.name,ids:selected.filter(function(k){return difficulty(k)===g.key})}}).filter(function(g){return g.ids.length});
if(!groups.length)groups=[{name:"Other",ids:selected}];
function row(k){var x=EXERCISES[k];return '<button type="button" class="gn-copy-swap-row" data-copy-candidate="'+k+'"><span class="gn-copy-swap-thumb">'+thumb(k)+'</span><span class="gn-copy-swap-name">'+safe(x.name)+'</span><span class="gn-copy-swap-arrow">›</span></button>'}
page.innerHTML='<header class="gn-copy-swap-header"><button type="button" data-copy-back aria-label="Terug">‹</button><b>Exercise swap</b><span></span></header><main class="gn-copy-swap-content">'+groups.map(function(g){return '<section class="gn-copy-swap-group"><h2>'+g.name+'</h2>'+g.ids.map(row).join("")+'</section>'}).join("")+(selected.length?'':'<p class="gn-copy-swap-empty">Er zijn geen passende alternatieven beschikbaar voor deze oefening en apparatuurkeuze.</p>')+'</main>';
document.body.appendChild(page);
page.querySelector("[data-copy-back]").onclick=function(){page.style.animation="gnPageOut .18s ease-in";setTimeout(function(){page.remove()},160)};
page.querySelectorAll("[data-copy-candidate]").forEach(function(button){button.onclick=function(){var key=button.dataset.copyCandidate;openAlternativePage(key,EXERCISES[key],function(){page.remove();chooseAlternative(key)})}});
}
function openAlternativePage(key,candidate,confirmChoice){
var old=document.getElementById("gnAlternativePage");if(old)old.remove();
var page=document.createElement("section");page.id="gnAlternativePage";
page.style.cssText="position:fixed;inset:0;z-index:100000;background:#101312;color:#f5f6f5;overflow-y:auto;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);font-family:system-ui,-apple-system,sans-serif;animation:gnPageIn .22s ease-out";
var vid=videoIds[key],hero=vid?'<div style="width:100%;aspect-ratio:4/5;border-radius:14px;overflow:hidden;background:#202923"><iframe src="https://www.youtube-nocookie.com/embed/'+vid+'?autoplay=1&mute=1&controls=0&loop=1&playlist='+vid+'&playsinline=1&modestbranding=1" title="Demonstratie '+safe(candidate.name)+'" style="width:100%;height:100%;border:0" allow="accelerometer;clipboard-write;encrypted-media;gyroscope;picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>':'<div style="width:100%;aspect-ratio:16/9;border-radius:14px;background:#202923;display:grid;place-items:center;font-size:58px">'+safe(candidate.icon)+'</div>';
var slotMeta=goalTemplates[current]&&goalTemplates[current].find(function(item){return item.options.indexOf(key)>=0});
page.innerHTML='<header style="height:58px;position:sticky;top:0;z-index:2;display:grid;grid-template-columns:48px 1fr 48px;align-items:center;text-align:center;padding:0 12px;background:#101312;border-bottom:1px solid #29342d"><button type="button" data-alt-back aria-label="Terug" style="border:0;background:none;color:white;font-size:30px">‹</button><b style="font-size:15px">'+safe(candidate.name)+'</b><span></span></header><main style="max-width:680px;margin:auto;padding:12px 13px 110px">'+hero+'<h1 style="font-size:27px;line-height:1.15;margin:22px 0 16px">'+safe(candidate.name)+'</h1><section style="margin-top:0;padding:20px 17px;border:1px solid #20242a;border-radius:20px;background:#1b1d22"><h2 style="font-size:17px;margin:0 0 10px">Step 1</h2><p style="font-size:14px;line-height:1.65;color:#d0d9d2;margin:0">'+safe(candidate.instructions)+'</p><p style="font-size:12px;color:#aab7ae;margin:12px 0 0">Materiaal: '+safe(candidate.equipmentLabel)+'</p></section><section style="margin-top:12px;padding:17px;border-left:3px solid #83b99a;border-radius:12px;background:#203027"><h2 style="font-size:17px;margin:0 0 8px">Wat doet dit voor golf?</h2><p style="font-size:14px;line-height:1.6;color:#e0e8e1;margin:0">'+safe(golfWhy[key]||candidate.golfBenefit||candidate.why||"Ondersteunt de fysieke basis voor een stabiele, gecontroleerde golfswing.")+'</p></section><div style="margin-top:14px;padding:13px;border-radius:12px;background:#1a211c;color:#c4cec6;font-size:12px">Train gecontroleerd en kies een weerstand waarbij je de techniek goed kunt behouden.</div></main><footer style="position:fixed;bottom:0;left:0;right:0;padding:12px 18px calc(env(safe-area-inset-bottom) + 12px);background:#101312;border-top:1px solid #29342d"><button type="button" data-alt-confirm style="width:100%;min-height:52px;border:0;border-radius:28px;background:#c8ed75;color:#173d2e;font-size:15px;font-weight:850">Confirm swap</button></footer>';
document.body.appendChild(page);
page.querySelector("[data-alt-back]").onclick=function(){page.style.animation="gnPageOut .18s ease-in";setTimeout(function(){page.remove()},160)};
page.querySelector("[data-alt-confirm]").onclick=function(){page.remove();confirmChoice()};
}

      summary.onclick=function(ev){ev.preventDefault();ev.stopPropagation();if(state.programMode==="training"&&state.activeSession){var expanded=card.classList.toggle("exercise-open");summary.setAttribute("aria-expanded",expanded?"true":"false");var chevron=summary.querySelector(".exercise-summary-chevron");if(chevron)chevron.textContent=expanded?"⌄":"›";if(expanded){var setTable=card.querySelector(".setlog");if(setTable)setTimeout(function(){setTable.scrollIntoView({behavior:"smooth",block:"nearest"})},60)}return}openExerciseDetailPage(id,ex,candidates,chooseAlternative)};
      head.querySelector("input").onchange=function(){var previous=(state.selectedExerciseIds||[]).slice();card.classList.toggle("disabled",!this.checked);state.selectedExerciseIds=Array.from(document.querySelectorAll("#exercises .exercise")).filter(function(el){var cb=el.querySelector(".exercise-enabled");return cb&&cb.checked}).map(function(el){return el.dataset.exercise});if(!persist()){state.selectedExerciseIds=previous;this.checked=previous.indexOf(id)>=0;card.classList.toggle("disabled",!this.checked);updateStickyProgramBar();return}updateStickyProgramBar()};
    });
    document.querySelectorAll("#exercises .exercise").forEach(function(card){card.style.display="block";card.classList.remove("exercise-open")});
  }
  var originalRender=renderPlan;
  renderPlan=function(){if(state.programMode==="select"&&goalTemplates[current]){var selectedEquipment=document.getElementById("equipment").value,selectedLevel=document.getElementById("level").value,hasRestrictions=document.getElementById("painCheck").value==="yes"||document.getElementById("restrictionCheck").value==="yes";var pool=[],maxOptions=Math.max.apply(null,goalTemplates[current].map(function(slot){return slot.options.length}));for(var optionIndex=0;optionIndex<maxOptions;optionIndex++){goalTemplates[current].forEach(function(slot){var key=slot.options[optionIndex];if(key&&pool.indexOf(key)<0)pool.push(key)})}var valid=function(key){var ex=EXERCISES[key];return ex&&!(selectedLevel==="beginner"&&ex.level==="advanced")&&!(hasRestrictions&&(ex.highImpact||ex.explosive))};var previous=state.goalSelections[current]||[];var preserve=previous.length===pool.length;state.goalSelections[current]=pool.map(function(base,index){var slot=goalTemplates[current].find(function(item){return item.options.indexOf(base)>=0});var candidate=preserve?previous[index]:base;return slot&&slot.options.indexOf(candidate)>=0&&valid(candidate)?candidate:base}).filter(valid);DB[current].exerciseIds=state.goalSelections[current].slice()}document.body.classList.toggle("training-active",state.programMode==="training");document.body.classList.toggle("exercise-selection-mode",state.programMode==="select");originalRender();if(state.customProgram&&(state.programMode==="saved"||state.programMode==="training"))document.getElementById("programTitle").textContent=state.customProgram.name||DB[current].title;decorate();addProgramActions();updateStickyProgramBar();renderRoutineLibrary();renderSessionTimer();var finish=document.getElementById("complete");if(finish){finish.style.display=state.programMode==="training"?"inline-flex":"none";var exerciseHost=document.getElementById("exercises"),asideActions=document.querySelector("#program aside .panel:last-child .actions");if(state.programMode==="training"&&exerciseHost){var actionRow=document.getElementById("programActions");if(actionRow)exerciseHost.insertBefore(finish,actionRow);else exerciseHost.appendChild(finish)}else if(asideActions&&finish.parentNode!==asideActions)asideActions.appendChild(finish)}if(state.programMode==="training"){document.querySelectorAll(".page").forEach(function(p){p.classList.toggle("active",p.id==="builder")});document.querySelectorAll("[data-page]").forEach(function(b){b.classList.toggle("active",b.dataset.page==="builder")});document.getElementById("program").scrollIntoView({behavior:"smooth",block:"start"})}};
  function renderSessionTimer(){var panel=document.getElementById("sessionTimer");if(!panel){panel=document.createElement("div");panel.id="sessionTimer";panel.className="session-timer";var program=document.getElementById("program");program.insertBefore(panel,program.firstChild)}if(state.programMode!=="training"||!state.activeSession){panel.style.display="none";return}panel.style.display="flex";var active=state.activeSession,elapsed=Math.max(0,(active.elapsedSeconds||0)+(active.runningSince?Math.floor((Date.now()-Date.parse(active.runningSince))/1000):0));panel.innerHTML="<span>TIJD VAN DEZE TRAINING</span><strong>"+formatDuration(elapsed)+"</strong><small>"+(active.routineName||state.customProgram&&state.customProgram.name||"Training")+" · De tijd wordt automatisch opgeslagen bij afronden.</small>"}
  if(window.gnWorkoutTimer)clearInterval(window.gnWorkoutTimer);window.gnWorkoutTimer=setInterval(function(){if(state.programMode==="training")renderSessionTimer()},1000);document.addEventListener("visibilitychange",function(){if(state.programMode!=="training"||!state.activeSession)return;var previous=JSON.parse(JSON.stringify(state.activeSession));if(document.hidden&&state.activeSession.runningSince){state.activeSession.elapsedSeconds=(state.activeSession.elapsedSeconds||0)+Math.max(0,Math.floor((Date.now()-Date.parse(state.activeSession.runningSince))/1000));state.activeSession.runningSince=null}else if(!document.hidden&&!state.activeSession.runningSince){state.activeSession.runningSince=new Date().toISOString()}if(!persist()){state.activeSession=previous;renderSessionTimer();return}renderSessionTimer()});
  function renderRoutineLibrary(){
    var host=document.getElementById("savedRoutines");if(!host)return;
    var list=Array.isArray(state.routines)?state.routines:[];
    var samples=[
      {id:"starter-speed",name:"Basis · Speed & benen",day:"Voorbeeldprogramma",goal:"speed",ids:["goblet","split","step","hipbridge","deadbug"],level:"beginner",equipment:"home",frequency:"2",blockWeeks:"4",sample:true,description:"Een rustige start met beenkracht, heupstrekking en rompcontrole."},
      {id:"starter-core",name:"Basis · Core & rotatie",day:"Voorbeeldprogramma",goal:"rotation",ids:["deadbug","pallof","bird","sideplank","bandrot"],level:"beginner",equipment:"bands",frequency:"2",blockWeeks:"4",sample:true,description:"Voor rompcontrole, anti-rotatie en gecontroleerde rotatiekracht."},
      {id:"starter-full",name:"Basis · Full body",day:"Voorbeeldprogramma",goal:"stability",ids:["goblet","row","hipbridge","pushup","bird"],level:"beginner",equipment:"home",frequency:"2",blockWeeks:"4",sample:true,description:"Een laagdrempelige combinatie van benen, duwen, trekken en core."}
    ];
    host.innerHTML='<h3>Voorbeeldprogramma’s voor beginners</h3><p class="muted">Weet je niet waar je moet beginnen? Kies een eenvoudig voorbeeld. Je kunt het eerst bekijken en daarna als eigen programma opslaan.</p>'+samples.map(function(r){return '<div class="routine-item sample-routine" data-sample="'+r.id+'"><div><b>'+r.name+'</b><div class="muted">4 weken · 5 oefeningen · 2 keer per week</div><small>'+r.description+'</small></div><button class="btn dark sample-start" type="button">Proberen</button></div>'}).join("")+'<h3 style="margin-top:22px">Mijn opgeslagen programma’s</h3>';
    if(!list.length)host.innerHTML+='<p class="muted">Je hebt nog geen eigen programma opgeslagen.</p>';
    else host.innerHTML+=list.map(function(r){return '<div class="routine-item" data-routine="'+r.id+'"><div><b>'+r.name+'</b><div class="muted">'+r.day+' · '+r.ids.length+' oefeningen · '+r.blockWeeks+' weken</div></div><button class="btn dark routine-start" type="button">Openen</button></div>'}).join("");
    function openRoutine(routine){
      var previous={customProgram:state.customProgram,activeRoutineId:state.activeRoutineId,goal:state.goal,programMode:state.programMode,current:current};state.customProgram=routine;state.activeRoutineId=routine.id;current=routine.goal;state.goal=current;state.programMode="saved";if(!persist()){state.customProgram=previous.customProgram;state.activeRoutineId=previous.activeRoutineId;state.goal=previous.goal;state.programMode=previous.programMode;current=previous.current;return}document.querySelectorAll(".page").forEach(function(page){page.classList.toggle("active",page.id==="builder")});document.querySelectorAll("[data-page]").forEach(function(btn){btn.classList.toggle("active",btn.dataset.page==="builder")});
      document.querySelectorAll("[data-goal]").forEach(function(btn){btn.classList.toggle("selected",btn.dataset.goal===current)});
      document.getElementById("level").value=routine.level||"beginner";document.getElementById("equipment").value=routine.equipment||"home";document.getElementById("frequency").value=routine.frequency||"2";document.getElementById("blockWeeks").value=routine.blockWeeks||"4";
      renderPlan();scrollToProgramTop();
    }
    Array.from(host.querySelectorAll(".sample-start")).forEach(function(button){
      button.onclick=function(){var sample=samples.find(function(item){return item.id===button.closest("[data-sample]").dataset.sample});var copy=Object.assign({},sample,{id:"routine-"+Date.now(),sample:false,createdAt:new Date().toISOString()});state.routines=state.routines||[];state.routines.push(copy);openRoutine(copy);toast("Voorbeeld toegevoegd aan Mijn programma’s.")};
    });
    Array.from(host.querySelectorAll(".routine-start")).forEach(function(button){button.onclick=function(){var routine=list.find(function(item){return item.id===button.closest("[data-routine]").dataset.routine});if(routine)openRoutine(routine)}});
  }
  var originalRoutineLibrary=renderRoutineLibrary;
  function renderTrainingSchedule(){
    var host=document.getElementById("savedRoutines");if(!host)return;
    var routines=Array.isArray(state.routines)?state.routines.filter(function(r){return !r.sample}):[];
    if(!routines.length)return;
    var maxWeeks=Math.min(52,Math.max(1,Math.max.apply(null,routines.map(function(r){var weeks=parseInt(r.blockWeeks,10);return Number.isFinite(weeks)&&weeks>0?weeks:4}))));
    var history=Array.isArray(state.workoutHistory)?state.workoutHistory:[];
    var html='<div class="schedule-shell"><div class="eyebrow" style="color:#c8ed75">JOUW TRAININGSBLOK</div><h2 style="margin:5px 0;color:#fff">Trainingsschema</h2><p style="color:#aab8b0;font-size:13px">Open een week om je trainingen te bekijken. Je trainingsregistraties worden automatisch aan je voortgang gekoppeld.</p><div class="schedule-tabs"><span class="active">Schema</span><span>Overzicht</span></div>';
    for(var week=1;week<=maxWeeks;week++){
      var entries=[];
      routines.forEach(function(r){if(week>(Number(r.blockWeeks)||4))return;var start=Date.parse(r.createdAt||new Date().toISOString()),from=start+(week-1)*604800000,to=from+604800000;var done=history.filter(function(s){return s.routineId===r.id&&Date.parse(s.date)>=from&&Date.parse(s.date)<to}).length;var icon=(EXERCISES[r.ids&&r.ids[0]]&&EXERCISES[r.ids[0]].icon)||"🏋️";entries.push({routine:r,done:done,icon:icon})});
      var completed=entries.filter(function(e){return e.done>0}).length;
      html+='<details class="schedule-week" '+(week===1?'open':'')+'><summary>Week '+week+'<small>'+completed+' van '+entries.length+' trainingsschema’s gestart</small></summary>';
      entries.forEach(function(e){var meta=[];if(e.routine.day&&e.routine.day!=="Flexibel")meta.push(e.routine.day);meta.push(e.routine.equipment==="full"?"Sportschool":e.routine.equipment==="home"?"Thuis met gewichten":"Elastieken/lichaamsgewicht");meta.push((e.routine.frequency||2)+"× per week");html+='<div class="schedule-session" data-schedule-routine="'+e.routine.id+'"><div class="schedule-thumb">'+e.icon+'</div><div style="min-width:0;flex:1"><b>'+e.routine.name+'</b><small>'+meta.join(" · ")+'</small><div class="schedule-progress">'+(e.done?e.done+" training(en) afgerond deze week":"Nog geen training geregistreerd deze week")+'</div></div><button type="button" class="schedule-open">Openen</button></div>'});
      html+='</details>';
    }
    html+='</div>';
    var old=host.querySelector(".schedule-shell");if(old)old.remove();host.insertAdjacentHTML("afterbegin",html);
    host.querySelectorAll(".schedule-open").forEach(function(btn){btn.onclick=function(){var id=btn.closest("[data-schedule-routine]").dataset.scheduleRoutine;var target=host.querySelector('[data-routine="'+id+'"] .routine-start');if(target)target.click()}});
  }
  renderRoutineLibrary=function(){originalRoutineLibrary();renderTrainingSchedule()};window.renderRoutineLibrary=renderRoutineLibrary;
  function scrollToProgramTop(){
    var target=document.getElementById("program");
    if(!target)return;
    target.style.scrollMarginTop="12px";
    target.scrollIntoView({behavior:"smooth",block:"start",inline:"nearest"});
  }
  function openRoutineDetails(ids){
    var old=document.getElementById("gnRoutineDetails");if(old)old.remove();
    var overlay=document.createElement("div");overlay.id="gnRoutineDetails";overlay.style.cssText="position:fixed;inset:0;z-index:100000;background:rgba(5,10,7,.82);display:flex;align-items:flex-end;justify-content:center;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:calc(env(safe-area-inset-top) + 12px) 12px calc(env(safe-area-inset-bottom) + 104px);touch-action:pan-y;";
    overlay.innerHTML='<section role="dialog" aria-modal="true" aria-labelledby="gnRoutineTitle" style="position:relative;flex:0 0 auto;width:100%;max-width:560px;max-height:calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 128px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;pointer-events:auto;background:#fff;color:#17231e;border-radius:22px;padding:22px 18px 18px;box-shadow:0 18px 60px #0008"><div style="width:42px;height:4px;border-radius:4px;background:#dce4dc;margin:0 auto 18px"></div><h2 id="gnRoutineTitle" style="font-size:21px;margin:0 0 7px">Geef je programma een naam</h2><p style="font-size:14px;color:#68756c;margin:0 0 18px">Je oefeningen zijn geselecteerd. Kies nu een naam en de dag waarop je wilt trainen.</p><label for="gnRoutineName" style="display:block;font-weight:750;font-size:13px;margin:0 0 6px">Naam van dit programma</label><input id="gnRoutineName" type="text" style="width:100%;box-sizing:border-box;border:1px solid #dce4dc;border-radius:11px;padding:14px;font:inherit;margin-bottom:16px"><label for="gnRoutineDay" style="display:block;font-weight:750;font-size:13px;margin:0 0 6px">Trainingsdag</label><select id="gnRoutineDay" style="width:100%;box-sizing:border-box;border:1px solid #dce4dc;border-radius:11px;padding:14px;background:white;font:inherit"><option>Maandag</option><option>Dinsdag</option><option>Woensdag</option><option>Donderdag</option><option>Vrijdag</option><option>Zaterdag</option><option>Zondag</option><option>Flexibel</option></select><div style="display:flex;gap:10px;margin-top:22px"><button type="button" data-cancel style="flex:1;padding:14px;border:1px solid #dce4dc;border-radius:12px;background:white;color:#24342a;font-weight:750">Terug</button><button type="button" data-confirm style="flex:1.4;padding:14px;border:0;border-radius:12px;background:#c8ed75;color:#173d2e;font-weight:850">Programma opslaan</button></div></section>';
    var previousBodyOverflow=document.body.style.overflow;
    document.body.style.overflow="hidden";
    function closeRoutineDialog(){if(!overlay.isConnected)return;overlay.remove();document.body.style.overflow=previousBodyOverflow}
    document.body.appendChild(overlay);
    var name=overlay.querySelector("#gnRoutineName"),day=overlay.querySelector("#gnRoutineDay");
    name.value=suggestRoutineName(ids);name.placeholder=name.value;day.value="Flexibel";
    overlay.querySelector("[data-cancel]").onclick=function(){closeRoutineDialog()};
    overlay.onclick=function(e){if(e.target===overlay)closeRoutineDialog()};
    overlay.querySelector("[data-confirm]").onclick=function(){
      var button=overlay.querySelector("[data-confirm]");
      if(button.disabled)return;
      var cleanIds=(ids||[]).filter(function(id,index,list){return EXERCISES[id]&&list.indexOf(id)===index});
      if(cleanIds.length<3||cleanIds.length>6){toast("Selecteer 3 tot 6 geldige oefeningen en probeer opnieuw.");return}
      var routine={id:"routine-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),name:name.value.trim()||suggestRoutineName(cleanIds),day:day.value||"Flexibel",goal:current,ids:cleanIds,level:document.getElementById("level").value,equipment:document.getElementById("equipment").value,frequency:document.getElementById("frequency").value,blockWeeks:String(Math.min(52,Math.max(1,parseInt(document.getElementById("blockWeeks").value,10)||6))),createdAt:new Date().toISOString()};
      var previousRoutines=(state.routines||[]).slice(),previousSelected=(state.selectedExerciseIds||[]).slice(),previousActive=state.activeRoutineId,previousCustom=state.customProgram,previousMode=state.programMode;
      button.disabled=true;button.textContent="Opslaan…";
      state.selectedExerciseIds=cleanIds;state.routines=previousRoutines.concat([routine]);state.activeRoutineId=routine.id;state.customProgram=routine;state.programMode="saved";
      if(!persist()){
        state.routines=previousRoutines;state.selectedExerciseIds=previousSelected;state.activeRoutineId=previousActive;state.customProgram=previousCustom;state.programMode=previousMode;
        button.disabled=false;button.textContent="Opnieuw proberen";toast("Programma niet opgeslagen. Controleer de opslagruimte of exporteer eerst een back-up.");return;
      }
      closeRoutineDialog();renderPlan();scrollToProgramTop();toast("Programma opgeslagen in je trainingsbibliotheek.");
    };
    setTimeout(function(){name.focus()},50);
  }
  function updateStickyProgramBar(){var bar=document.getElementById("stickyProgramBar");if(!bar)return;var selecting=state.programMode==="select",saved=state.programMode==="saved";bar.style.display=(selecting||saved)?"flex":"none";var selectedIds=Array.from(document.querySelectorAll("#exercises .exercise")).filter(function(card){var cb=card.querySelector(".exercise-enabled");return cb&&cb.checked}).map(function(card){return card.dataset.exercise});var count=selecting?selectedIds.length:(state.customProgram&&state.customProgram.ids?state.customProgram.ids.length:0);var label=bar.querySelector(".sticky-count"),button=bar.querySelector("button");label.textContent=selecting?count+" van 3–6 oefeningen geselecteerd":count+" oefeningen in jouw programma";button.textContent=selecting?"Creëer programma":"Start programma";button.disabled=selecting&&(count<3||count>6);button.onclick=function(){if(selecting){var ids=Array.from(document.querySelectorAll("#exercises .exercise")).filter(function(card){var cb=card.querySelector(".exercise-enabled");return cb&&cb.checked}).map(function(card){return card.dataset.exercise});if(ids.length<3||ids.length>6){toast("Selecteer minimaal 3 en maximaal 6 oefeningen.");return}openRoutineDetails(ids)}else if(saved){var previousSession=state.activeSession,previousMode=state.programMode;if(!state.activeSession||state.activeSession.routineId!==(state.customProgram&&state.customProgram.id)){state.activeSession={routineId:state.customProgram&&state.customProgram.id||"",routineName:state.customProgram&&state.customProgram.name||DB[current].title,goal:DB[current].title,startedAt:new Date().toISOString(),elapsedSeconds:0,runningSince:new Date().toISOString(),draft:{}}}else if(!state.activeSession.runningSince){state.activeSession.runningSince=new Date().toISOString()}state.programMode="training";if(!persist()){state.programMode=previousMode;state.activeSession=previousSession;toast("Training kon niet worden gestart omdat opslaan niet lukt.");return}renderPlan();scrollToProgramTop();toast("Training gestart. De tijd wordt bijgehouden.")}}};
  function ensureStickyProgramBar(){if(document.getElementById("stickyProgramBar"))return;var bar=document.createElement("div");bar.id="stickyProgramBar";bar.innerHTML='<span class="sticky-count">0 van 3–4 oefeningen geselecteerd</span><button type="button" class="btn" disabled>Creëer mijn programma</button>';document.body.appendChild(bar)}
  ensureStickyProgramBar();
  
  function addProgramActions(){var host=document.getElementById("exercises"),old=document.getElementById("programActions");if(old)old.remove();var box=document.createElement("div");box.id="programActions";box.className="program-actions";if(state.programMode==="saved"){var edit=document.createElement("button");edit.className="btn";edit.textContent="Selectie wijzigen";edit.onclick=function(){var previous={programMode:state.programMode,selectedExerciseIds:(state.selectedExerciseIds||[]).slice(),customProgram:state.customProgram};state.programMode="select";state.selectedExerciseIds=(state.customProgram&&state.customProgram.ids)||[];state.customProgram=null;if(!persist()){state.programMode=previous.programMode;state.selectedExerciseIds=previous.selectedExerciseIds;state.customProgram=previous.customProgram;return}renderPlan()};box.appendChild(edit)}else if(state.programMode==="training"){var label=document.createElement("span");label.className="muted";label.textContent="Training actief · registreer je uitgevoerde sets";box.appendChild(label);var stop=document.createElement("button");stop.className="btn";stop.textContent="Training verlaten";stop.onclick=function(){var previousSession=state.activeSession?JSON.parse(JSON.stringify(state.activeSession)):null,previousMode=state.programMode;if(state.activeSession&&state.activeSession.runningSince){state.activeSession.elapsedSeconds=(state.activeSession.elapsedSeconds||0)+Math.max(0,Math.floor((Date.now()-Date.parse(state.activeSession.runningSince))/1000));state.activeSession.runningSince=null}state.programMode="saved";if(!persist()){state.activeSession=previousSession;state.programMode=previousMode;return}renderPlan()};box.appendChild(stop)}if(box.children.length)host.appendChild(box)}
  document.getElementById("complete").onclick=function(){
    var date=new Date().toISOString(),saved=0,invalid=false,entries=[];
    document.querySelectorAll("#exercises .exercise[data-exercise]").forEach(function(card){
      var rows=Array.from(card.querySelectorAll(".setlog > .set-entry")),sets=[];
      rows.forEach(function(row){
        var done=row.querySelector(".set-done");if(done&&!done.checked)return;
        var weightEl=row.querySelector(".set-weight"),resistanceEl=row.querySelector(".set-resistance"),repsEl=row.querySelector(".set-reps"),durationEl=row.querySelector(".set-duration"),effortEl=row.querySelector(".effort-rating");
        var weightText=weightEl?weightEl.value.trim():"",resistance=resistanceEl?resistanceEl.value:"",repsText=repsEl?repsEl.value.trim():"",durationText=durationEl?durationEl.value.trim():"";
        if(weightText===""&&resistance===""&&repsText===""&&durationText==="")return;
        var weight=weightText===""?"":Number(weightText),reps=repsText===""?0:Number(repsText),duration=durationText===""?null:Number(durationText);
        if((weightText!==""&&(!Number.isFinite(weight)||weight<0))||(repsEl&&(!Number.isInteger(reps)||reps<1))||(durationEl&&(!Number.isFinite(duration)||duration<1))){invalid=true;return}
        var effort=effortEl?effortEl.value:"";if(!effort)effort="moderate";
        sets.push({weight:weight,resistance:resistance,reps:reps,duration:duration,effort:effort,loadRating:effort==="hard"?"heavy":effort==="easy"?"light":"right",repsRating:effort==="hard"?"hard":effort==="easy"?"easy":"right"});
      });
      if(sets.length){var last=sets[sets.length-1];entries.push({date:date,id:card.dataset.exercise,name:EXERCISES[card.dataset.exercise].name,sets:sets,loadRating:last.loadRating,repsRating:last.repsRating});}
    });
    if(state.programMode!=="training"){toast("Start eerst je trainingsprogramma.");return}
    if(invalid){toast("Controleer je sets: vul de gebruikte waarden en inspanning volledig in.");return}
    if(!entries.length){toast("Vink minimaal één uitgevoerde set aan met ✓. Alleen aangevinkte sets worden opgeslagen.");return}
    var active=state.activeSession||{},running=active.runningSince?Math.max(0,Math.floor((Date.now()-Date.parse(active.runningSince))/1000)):0,elapsed=Math.max(0,(active.elapsedSeconds||0)+running);
    var before={sessions:state.sessions,history:state.history.slice(),exerciseLogs:state.exerciseLogs.slice(),workoutHistory:state.workoutHistory.slice(),activeSession:state.activeSession,programMode:state.programMode};
    entries.forEach(function(entry){state.exerciseLogs.push(entry)});
    state.sessions=(state.sessions||0)+1;
    var session={id:"session-"+Date.now(),routineId:state.activeSession&&state.activeSession.routineId||state.activeRoutineId||"",routineName:state.activeSession&&state.activeSession.routineName||DB[current].title,goal:DB[current].title,date:date,startedAt:state.activeSession&&state.activeSession.startedAt||date,completedAt:date,durationSeconds:elapsed,exercises:entries};
    state.workoutHistory.unshift(session);
    state.history.unshift({date:new Date(date).toLocaleDateString("nl-NL"),goal:session.routineName,exercises:entries.length,durationSeconds:elapsed});
    state.activeSession=null;state.programMode="saved";
    if(!persist()){
      state.sessions=before.sessions;state.history=before.history;state.exerciseLogs=before.exerciseLogs;state.workoutHistory=before.workoutHistory;state.activeSession=before.activeSession;state.programMode=before.programMode;
      toast("Training niet afgerond. Je invoer blijft open; maak ruimte vrij of exporteer eerst een back-up.");return;
    }
    renderProgress();
    document.querySelectorAll("#exercises .set-weight,#exercises .set-reps,#exercises .set-duration,#exercises .set-resistance").forEach(function(input){input.value=""});
    renderPlan();toast("Training opgeslagen · "+formatDuration(elapsed)+". Je kunt de volledige training terugzien bij Mijn voortgang.");
  };
  function formatDuration(seconds){seconds=Math.max(0,Number(seconds)||0);var h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),s=seconds%60;return h?(h+" u "+m+" min"):m+" min "+s+" sec"}
  function renderWorkoutHistory(){
    var host=document.getElementById("history");if(!host)return;
    var sessions=Array.isArray(state.workoutHistory)?state.workoutHistory:[];
    var section=document.createElement("section");section.innerHTML="<h3 style='margin-top:22px'>Afgeronde trainingssessies</h3>";
    if(!sessions.length){section.innerHTML+='<p class="muted">Afgeronde trainingen met tijd en setgegevens verschijnen hier.</p>'}
    sessions.forEach(function(session){
      var detail=document.createElement("details");detail.className="workout-history-item";
      var date=new Date(session.date).toLocaleString("nl-NL",{dateStyle:"medium",timeStyle:"short"});
      var summary=document.createElement("summary");summary.innerHTML="<b>"+session.routineName+"</b><span class='muted'>"+date+" · "+formatDuration(session.durationSeconds)+" · "+session.exercises.length+" oefeningen</span>";detail.appendChild(summary);
      session.exercises.forEach(function(ex){var row=document.createElement("div");row.className="workout-history-exercise";var lines=ex.sets.map(function(set,index){var parts=["Set "+(index+1)];if(set.weight!==""&&set.weight!==undefined)parts.push(set.weight+" kg");if(set.resistance)parts.push("weerstand "+set.resistance);if(set.reps)parts.push(set.reps+" herh.");if(set.duration)parts.push(set.duration+" min/sec");parts.push(set.effort==="easy"?"makkelijk":set.effort==="hard"?"moeilijk":"goed");return parts.join(" · ")});row.innerHTML="<b>"+ex.name+"</b><small>"+lines.join("<br>")+"</small>";detail.appendChild(row)});
      section.appendChild(detail);
    });
    host.appendChild(section);
  }
  var oldProgress=renderProgress;
  renderProgress=function(){
    oldProgress();
    var host=document.getElementById("history");
    if(!host)return;
    renderWorkoutHistory();
    if(!state.exerciseLogs.length)return;
    var section=document.createElement("section");section.innerHTML="<h3 style='margin-top:22px'>Progressie per oefening</h3>";
    Array.from(new Set(state.exerciseLogs.map(function(l){return l.id}))).forEach(function(id){
      var logs=state.exerciseLogs.filter(function(l){return l.id===id}),last=logs[logs.length-1],prev=logs.length>1?logs[logs.length-2]:null;
      var line=document.createElement("div");line.className="log";
      line.innerHTML="<b>"+last.name+"</b><br><span class='muted'>Laatste: "+last.sets.map(function(z){return (z.weight?z.weight+" kg × ":"")+z.reps+" reps"}).join(" · ")+"</span>"+(prev?"<br><span class='muted'>Vorige: "+prev.sets.map(function(z){return (z.weight?z.weight+" kg × ":"")+z.reps+" reps"}).join(" · ")+"</span>":"");
      section.appendChild(line);
    });host.appendChild(section);
  };
  var generate=document.getElementById("generate");if(generate){generate.onclick=function(){var previous={programMode:state.programMode,customProgram:state.customProgram,selectedExerciseIds:(state.selectedExerciseIds||[]).slice()};generate.disabled=true;try{state.programMode="select";state.customProgram=null;state.selectedExerciseIds=[];renderPlan();decorate();updateStickyProgramBar();var program=document.getElementById("program");if(program)program.scrollIntoView({behavior:"smooth",block:"start"});if(!persist())toast("Je programma is opgebouwd, maar kon niet op dit apparaat worden opgeslagen. Exporteer je gegevens zodra dat weer lukt.");}catch(error){state.programMode=previous.programMode;state.customProgram=previous.customProgram;state.selectedExerciseIds=previous.selectedExerciseIds;console.error("GN program generation failed",error);try{renderPlan();decorate();updateStickyProgramBar()}catch(recoveryError){console.error("GN program recovery failed",recoveryError)}toast("Het programma kon niet worden opgebouwd. Je eerdere selectie is behouden. Probeer het opnieuw.");}finally{generate.disabled=false;}}};
  if(state.exerciseLogs.length)persist();renderRoutineLibrary();
  if(state.customProgram&&(state.programMode==="saved"||state.programMode==="training")){current=state.customProgram.goal||state.goal||current;var lv=document.getElementById("level"),eq=document.getElementById("equipment"),fq=document.getElementById("frequency");if(lv)lv.value=state.customProgram.level||lv.value;if(eq)eq.value=state.customProgram.equipment||eq.value;if(fq)fq.value=state.customProgram.frequency||fq.value;renderPlan()}else if(state.programMode==="select"){current=state.goal||current;renderPlan()}
})();

