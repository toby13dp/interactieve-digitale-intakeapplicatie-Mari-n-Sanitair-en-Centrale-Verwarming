"use strict";
const CACHE = "marien-intake-v2-access-20261205";
const ASSETS = ["./","./index.html","./assets/app.js","./assets/css/main-marien-typografie-1.css","./assets/css/intake.css","./assets/css/fonts.css","./assets/icon.svg","./manifest.webmanifest","./data/Marien_Mastervragenlijst.html"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>Promise.all(ASSETS.map(async path=>{const url=new URL(path,self.registration.scope);const response=await fetch(url,{credentials:"same-origin",redirect:"error",cache:"no-store"});if(!response.ok||new URL(response.url).origin!==self.location.origin)throw Error("Geen geautoriseerde offline cache");await cache.put(url,response)}))).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("marien-intake-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=="GET"||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 const allow=ASSETS.some(path=>new URL(path,self.registration.scope).href===url.href);
 if(!allow&&req.mode!=="navigate")return;
 event.respondWith(fetch(req).then(response=>{if(response.ok&&allow&&!response.redirected&&new URL(response.url).origin===self.location.origin){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(req,copy)))}return response}).catch(async()=>{if(self.navigator.onLine!==false)return new Response("Verbinding of toegang niet beschikbaar. Meld opnieuw aan.",{status:503,headers:{"Content-Type":"text/plain;charset=utf-8"}});return await caches.match(req)|| (req.mode==="navigate"?await caches.match(new URL("./index.html",self.registration.scope).href):null)||new Response("Offline",{status:503,headers:{"Content-Type":"text/plain"}})}));
});