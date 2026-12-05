// Run with Node.js 20+: node tests/check.mjs
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
async function verify(app,source,sw,index,original){
let tests=0;
function check(condition,label){if(!condition)throw Error("FAIL: "+label);tests++}
new Function(app);new Function(sw);check(true,"JavaScript-syntaxis");
const ids=[...source.matchAll(/class="question" data-id="([^"]+)"/g)].map(m=>m[1]);check(ids.length===2009&&new Set(ids).size===2009,"2009 unieke vraag-ID's");
check((source.match(/class="chapter" id="c\d+"/g)||[]).length===36,"36 hoofdstukken");
check((source.match(/Indien niet aangeboden: sla de rest van deze fiche over\./g)||[]).length===66,"66 conditionele fiches");
check(JSON.stringify(source.match(/<p class="qtext"[^>]*>[\s\S]*?<\/p>/g))===JSON.stringify(original.match(/<p class="qtext"[^>]*>[\s\S]*?<\/p>/g)),"originele vragen identiek");
check(!/formspree|outbox|enqueue|consent|verzendwachtrij|ENDPOINT|method:"POST"/i.test(app)&& (app.match(/\bfetch\(/g)||[]).length===1 && app.includes("fetch(SOURCE)"),"geen externe verzendlogica");
check(index.includes("connect-src 'self';")&&index.includes('content="noindex,nofollow"')&&source.includes('content="noindex,nofollow"'),"CSP en noindex op beide HTML-bestanden");
check(!/<script\b/i.test(source),"alleen-lezen bronbestand");
const core=new Function(app.split("\n(function boot")[0]+"\nreturn core()")();
const qs=[{id:"31.01.01",text:"Aangeboden?",isGate:true,chapter:"c31",section:"Fiche"},{id:"31.01.02",text:"Welke uitvoering?",gate:"31.01.01",chapter:"c31",section:"Fiche"},{id:"31.01.03",text:"Interne informatie?",gate:"31.01.01",chapter:"c31",section:"Fiche"}];
const ch={id:"c31",title:"Technische fiche — Sanitair",questions:qs,sections:[{title:"Fiche",questions:qs}]};
const s={version:1,id:"test-local-only",answers:{[qs[0].id]:{status:"answered",choice:"Niet aangeboden"},[qs[1].id]:{status:"answered",text:"Eerder antwoord"},[qs[2].id]:{status:"internal",text:"VERTROUWELIJK"}},exports:{},last:qs[0].id,updated:1};
check(core.stats(qs,s).excluded===2&&core.stats(qs,s).total===1,"conditionele uitsluiting");
s.answers[qs[0].id].choice="Partner";check(core.stats(qs,s).total===3,"herstel conditionele vragen");
check(!core.snapshot(ch,s).includes("VERTROUWELIJK"),"interne tekst uitgesloten");
const elements=new Map(),storage=new Map(),downloads=[],shares=[],blobs=new Map();
const node=()=>({textContent:"",innerHTML:"",hidden:false,setAttribute(){},addEventListener(){},focus(){}});
const document={getElementById(id){if(!elements.has(id))elements.set(id,node());return elements.get(id)},querySelector(){return node()},addEventListener(){},body:{append(){}},createElement(){return {href:"",download:"",click(){downloads.push({name:this.download,blob:blobs.get(this.href)})},remove(){}}}};
const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
const navigator={onLine:false,canShare:()=>true,share:async v=>{shares.push(v)}};
const window={scrollTo(){},addEventListener(){}},sandbox={crypto:{randomUUID:()=>"test-token"}};
class LocalURL{constructor(rel,base){this.pathname="/intake/"}static createObjectURL(blob){const id="blob:"+blobs.size;blobs.set(id,blob);return id}static revokeObjectURL(){}}
class LocalBlob{constructor(parts,options){this.text=parts.join("");this.type=options.type}}
class LocalFile extends LocalBlob{constructor(parts,name,options){super(parts,options);this.name=name}}
const instrumented=app.replace(/init\(\);\s*\}\)\(\);\s*$/,'globalThis.__test={setup(c,s){chapters=[c];all=c.questions;byId=new Map(all.map(q=>[q.id,q]));state=s;activeChapter=c.id;currentView="home"},getState:()=>state,change,chapterText,fileName,statusText,downloadChapter,shareChapter,exportText,exportJSON,chapterCard,review};\n})();');
check(instrumented!==app,"testinstrumentatie");
new Function("document","window","navigator","globalThis","localStorage","URL","location","Blob","File","confirm","setTimeout","clearTimeout","fetch",instrumented)(document,window,navigator,sandbox,localStorage,LocalURL,{href:"https://example.invalid/intake/"},LocalBlob,LocalFile,()=>true,()=>1,()=>{},()=>{throw Error("Onverwachte netwerkverbinding")});
const a=sandbox.__test;a.setup(ch,s);
check(a.fileName(ch)==="Marien-Intake-31-Technische-fiche-Sanitair.txt","bestandsnaam");
check(a.chapterText(ch,s).includes("31.01.02 — Welke uitvoering?")&&a.chapterText(ch,s).includes("Antwoord: Eerder antwoord")&&a.chapterText(ch,s).includes("\r\n"),"TXT met vragen en antwoorden");
check(!a.chapterText(ch,s).includes("VERTROUWELIJK")&&a.chapterText(ch,s).includes("Intern"),"TXT privacy");
a.downloadChapter(ch);check(downloads.length===1&&downloads[0].blob.text.charCodeAt(0)===0xFEFF&&a.statusText(ch)==="TXT-download gestart","offline download UTF-8 BOM en status");
a.change(qs[1],{text:"Gewijzigd",status:"answered"});check(a.statusText(ch)==="Gewijzigd sinds export","verouderde exportstatus");
await a.shareChapter(ch);check(shares.length===1&&shares[0].files[0].text.includes("Gewijzigd")&&a.statusText(ch)==="Deelactie voltooid","delen en status");
navigator.share=async()=>{const e=Error("cancel");e.name="AbortError";throw e};a.change(qs[1],{text:"Nieuwe versie",status:"answered"});await a.shareChapter(ch);check(a.statusText(ch)==="Gewijzigd sinds export","geannuleerd delen wijzigt status niet");
navigator.canShare=()=>false;await a.shareChapter(ch);check(a.statusText(ch)==="Gewijzigd sinds export","niet ondersteund delen");
a.exportText();check(downloads[1].name==="Marien-Intake-Volledig.txt"&&!downloads[1].blob.text.includes("VERTROUWELIJK"),"volledige TXT-export");
a.exportJSON();check(downloads[2].blob.text.includes("VERTROUWELIJK"),"JSON reservekopie behoudt interne tekst");
check(storage.size===1&&JSON.parse([...storage.values()][0]).answers[qs[1].id].text==="Nieuwe versie","lokale opslag");
return tests;
}
// Optionally pass the original main-branch source path to compare exact questions.
const source=read("data/Marien_Mastervragenlijst.html");
const original=process.argv[2]?readFileSync(process.argv[2],"utf8"):source;
const count=await verify(read("assets/app.js"),source,read("service-worker.js"),read("index.html"),original);
console.log(count+" controles geslaagd. Browser en deelmenu gesimuleerd; geen externe verbindingen.");
