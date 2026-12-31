(function(root){
"use strict";
function buildPool(slots, exercises, equipment, level, restricted, previous){
 var seen=[],pool=[],old=Array.isArray(previous)?previous:[];
 function eligible(id){var ex=exercises&&exercises[id];return !!(ex&&Array.isArray(ex.equipment)&&ex.equipment.indexOf(equipment)>=0&&!(level==="beginner"&&ex.level==="advanced")&&!(restricted&&(ex.highImpact||ex.explosive)))}
 var max=0;(slots||[]).forEach(function(slot){max=Math.max(max,(slot.options||[]).length)});
 for(var index=0;index<max;index++){
  (slots||[]).forEach(function(slot){
   var id=(slot.options||[])[index];
   if(id&&eligible(id)&&seen.indexOf(id)<0){seen.push(id);pool.push(id)}
  });
 }
 /* Keep a user's valid swap in its original role; otherwise fall back to the
    first eligible option for that role. Never preserve an unavailable item. */
 var result=pool.map(function(base,index){
  var slot=(slots||[]).find(function(item){return (item.options||[]).indexOf(base)>=0});
  var candidate=old[index];
  if(slot&&candidate&&(slot.options||[]).indexOf(candidate)>=0&&eligible(candidate))return candidate;
  return base;
 });
 return result.filter(function(id,index,list){return list.indexOf(id)===index&&eligible(id)});
}
root.GNProgramSelection={buildPool:buildPool};
})(window);
