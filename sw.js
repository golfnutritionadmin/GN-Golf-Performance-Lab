const CACHE="gn-golf-lab-109";
const FILES=["/","/manifest.webmanifest","/icon.svg","/exercise-library.js","/gn-workout.js","/gn-storage.js","/gn-platform.js","/gn-planner.js","/gn-dashboard.js","/gn-profile-optional.js","/gn-profile.js","/gn-exercise-library-ui.js","/gn-golf-import.js","/gn-assessments.js","/gn-programs.js","/gn-core.js","/gn-program-selection.js","/gn-analysis.js","/gn-manual-metrics.js"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET"||new URL(request.url).origin!==self.location.origin)return;
  event.respondWith(fetch(new Request(request,{cache:"no-cache"})).then(response=>{
    if(response&&response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}
    return response;
  }).catch(()=>caches.match(request).then(cached=>cached||(request.mode==="navigate"?caches.match("/"):undefined))));
});
