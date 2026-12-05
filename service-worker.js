"use strict";
const CACHE = "marien-intake-v1-20261205";
const ASSETS = ["./","./index.html","./assets/app.js","./assets/css/main-marien-typografie-1.css","./assets/css/intake.css","./assets/css/fonts.css","./assets/icon.svg","./manifest.webmanifest","./data/Marien_Mastervragenlijst.html"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("marien-intake-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=="GET"||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 const allow=ASSETS.some(path=>new URL(path,self.registration.scope).href===url.href);
 if(!allow&&req.mode!=="navigate")return;
 event.respondWith(fetch(req).then(response=>{if(response.ok&&allow){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(req,copy)))}return response}).catch(async()=>await caches.match(req)|| (req.mode==="navigate"?await caches.match(new URL("./index.html",self.registration.scope).href):null)||new Response("Offline",{status:503,headers:{"Content-Type":"text/plain"}})));
});