import { cp, mkdir, rm, stat } from "node:fs/promises";
import { resolve, dirname } from "node:path";
const files = ["index.html","manifest.webmanifest","service-worker.js","assets/app.js","assets/icon.svg","assets/css","data/Marien_Mastervragenlijst.html"];
const dist = resolve("dist");
await rm(dist, { recursive:true, force:true });
await mkdir(dist, { recursive:true });
for (const path of files) {
  const info = await stat(path);
  const target = resolve(dist,path);
  await mkdir(dirname(target), {recursive:true});
  await cp(path,target,{recursive:info.isDirectory()});
}
console.log("Intakebestanden voorbereid in dist/. Geen exports of ontwikkelbestanden gepubliceerd.");
