// Run with Node.js 20+: node tests/check.mjs
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
async function verify(app,source,sw){
let tests=0;
function check(condition,label){if(!condition)throw Error("FAIL: "+label);tests++}
new Function(app);new Function(sw);check(true,"JavaScript syntax");
const ids=[...source.matchAll(/class="question" data-id="([^"]+)"/g)].map(m=>m[1]);check(ids.length===2009&&new Set(ids).size===2009,"2009 unique question IDs");
check((source.match(/class="chapter" id="c\d+"/g)||[]).length===36,"36 chapters");
check((source.match(/Indien niet aangeboden: sla de rest van deze fiche over\./g)||[]).length===66,"66 gate questions");
const core=new Function(app.split("\n(function boot")[0]+"\nreturn core()")();
const qs=[{id:"31.01.01",text:"Aangeboden?",isGate:true,chapter:"c31",section:"Fiche"},{id:"31.01.02",text:"Welke uitvoering?",gate:"31.01.01",chapter:"c31",section:"Fiche"},{id:"31.01.03",text:"Interne informatie?",gate:"31.01.01",chapter:"c31",section:"Fiche"}];
const ch={id:"c31",title:"Testhoofdstuk",questions:qs,sections:[{title:"Fiche",questions:qs}]};
const s={version:1,id:"test-local-only",answers:{[qs[0].id]:{status:"answered",choice:"Niet aangeboden"},[qs[1].id]:{status:"answered",text:"Eerder antwoord"},[qs[2].id]:{status:"internal",text:"VERTROUWELIJK"}},sent:{},outbox:{},last:qs[0].id,updated:1,consent:true};
check(core.stats(qs,s).excluded===2&&core.stats(qs,s).total===1,"conditional exclusion");
s.answers[qs[0].id].choice="Partner";check(core.stats(qs,s).total===3,"restore conditional questions");
check(!core.snapshot(ch,s).includes("VERTROUWELIJK"),"private text omitted");
const elements=new Map();const node=()=>({textContent:"",innerHTML:"",hidden:false,setAttribute(){},addEventListener(){},focus(){}});
const document={getElementById(id){if(!elements.has(id))elements.set(id,node());return elements.get(id)},querySelector(){return node()},addEventListener(){}};
const storage=new Map(),localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
const navigator={onLine:false},window={scrollTo(){},addEventListener(){}},sandbox={crypto:{randomUUID:()=>"test-token"}};
let requests=[],mode=200;const fetch=async(url,opts)=>{requests.push({url,body:JSON.parse(opts.body)});if(mode===0)throw Error("Network");return {ok:mode===200,status:mode,json:async()=>mode===200?{ok:true}:{errors:[{message:"Test"}]}}};
class AC{constructor(){this.signal={}}abort(){}}
const instrumented=app.replace(/init\(\);\s*\}\)\(\);\s*$/,'globalThis.__test={setup(c,s){chapters=[c];all=c.questions;byId=new Map(all.map(q=>[q.id,q]));state=s;lastAttempt=0;activeChapter=c.id;currentView="home";sending=false;lockPending=false},getState:()=>state,enqueue,flush,change,review,buildPayload,chapterCard};\n})();');
check(instrumented!==app,"instrumentation");
new Function("document","window","navigator","globalThis","localStorage","fetch","confirm","setTimeout","clearTimeout","AbortController",instrumented)(document,window,navigator,sandbox,localStorage,fetch,()=>true,()=>1,()=>{},AC);
const a=sandbox.__test;a.setup(ch,s);
check(a.chapterCard(ch).includes("data-section=")&&!a.chapterCard(ch).includes("Welke uitvoering?"),"lazy navigation");
await a.enqueue(ch);check(s.outbox.c31?.status==="queued"&&requests.length===0,"offline queue");
check(!s.outbox.c31.payload.message.includes("VERTROUWELIJK")&&s.outbox.c31.payload.message.includes("\n"),"email payload privacy and actual newlines");
navigator.onLine=true;await a.flush();check(requests.length===1&&s.sent.c31?.version===1&&!s.outbox.c31,"mock acceptance");
check(requests[0].url==="https://formspree.io/f/xaejwgbr","configured endpoint");
await a.enqueue(ch);check(requests.length===1&&!s.outbox.c31,"no duplicate for unchanged chapter");
navigator.onLine=false;a.change(qs[1],{text:"Gewijzigd",status:"answered"});await a.enqueue(ch);check(s.outbox.c31?.version===2,"revision version");
a.change(qs[1],{text:"Intern gewijzigd",status:"internal"});check(s.outbox.c31?.status==="stale","stale queue stopped");
delete s.outbox.c31;await a.enqueue(ch);navigator.onLine=true;mode=429;a.setup(ch,s);await a.flush();check(s.outbox.c31?.status==="failed"&&s.sent.c31.version===1,"rate limit keeps draft");
s.outbox.c31.status="queued";mode=0;a.setup(ch,s);await a.flush();check(s.outbox.c31?.status==="uncertain","unknown outcome prevents automatic retry");
return tests;
}
const count=await verify(read("assets/app.js"),read("data/Marien_Mastervragenlijst.html"),read("service-worker.js"));
console.log(count+" controles geslaagd. Geen echte e-mail verzonden.");
