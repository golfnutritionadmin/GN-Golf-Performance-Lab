
(function(global){
"use strict";
var KEY="gnGolfLab02",SCHEMA_VERSION=2;
function defaults(){return {schemaVersion:SCHEMA_VERSION,sessions:0,history:[],metrics:[],goal:"speed",workoutHistory:[],exerciseLogs:[],routines:[],assessments:[],golfImports:[],profile:{},activeSession:null}}
function isObject(value){return !!value&&typeof value==="object"&&!Array.isArray(value)}
function normalize(value){
 if(!isObject(value))throw new Error("Gegevens moeten een JSON-object zijn.");
 var result=Object.assign(defaults(),value);
 ["history","metrics","workoutHistory","exerciseLogs","routines","assessments","golfImports"].forEach(function(key){if(!Array.isArray(result[key]))result[key]=[]});
 result.sessions=Number.isFinite(Number(result.sessions))?Math.max(0,Number(result.sessions)):0;
 result.profile=isObject(result.profile)?result.profile:{};
 result.activeSession=isObject(result.activeSession)?result.activeSession:null;
 result.schemaVersion=SCHEMA_VERSION;
 if(typeof result.goal!=="string"||!result.goal)result.goal="speed";
 return result;
}
function validateBackup(value){
 if(!isObject(value))throw new Error("Ongeldig back-upbestand: het bestand bevat geen gegevensobject.");
 if(!Array.isArray(value.history)||!Array.isArray(value.metrics))throw new Error("Ongeldig back-upbestand: basisgeschiedenis of metingen ontbreken.");
 ["workoutHistory","exerciseLogs","routines","assessments","golfImports"].forEach(function(key){if(value[key]!==undefined&&!Array.isArray(value[key]))throw new Error("Ongeldige gegevens in onderdeel: "+key)});
 if(value.activeSession!==undefined&&value.activeSession!==null&&!isObject(value.activeSession))throw new Error("Ongeldige actieve trainingssessie.");
 return normalize(value);
}
function load(){
 try{var raw=global.localStorage.getItem(KEY);return raw?normalize(JSON.parse(raw)):defaults()}
 catch(error){global.console&&console.error("GN storage load failed",error);return defaults()}
}
function save(value){
 try{var normalized=normalize(value);global.localStorage.setItem(KEY,JSON.stringify(normalized));return true}
 catch(error){global.console&&console.error("GN storage save failed",error);return false}
}
function parseBackup(text){
 var parsed;try{parsed=JSON.parse(String(text))}catch(error){throw new Error("Het bestand is geen geldige JSON-back-up.")}
 return validateBackup(parsed);
}
function download(value){
 var normalized=normalize(value),blob=new Blob([JSON.stringify(normalized,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),anchor=document.createElement("a");
 var date=new Date().toISOString().slice(0,10);
 anchor.href=url;anchor.download="gn-golf-performance-backup-"+date+".json";anchor.click();
 setTimeout(function(){URL.revokeObjectURL(url)},1500);
}
global.GNStorage={key:KEY,schemaVersion:SCHEMA_VERSION,defaults:defaults,normalize:normalize,load:load,save:save,parseBackup:parseBackup,download:download};
})(window);
