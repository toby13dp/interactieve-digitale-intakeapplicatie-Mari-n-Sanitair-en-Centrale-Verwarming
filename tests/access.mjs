import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import worker from "../cloudflare/worker.mjs";
if (!globalThis.crypto) globalThis.crypto=webcrypto;
const pair=await crypto.subtle.generateKey({name:"RSASSA-PKCS1-v1_5",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["sign","verify"]);
const jwk={...await crypto.subtle.exportKey("jwk",pair.publicKey),kid:"local-test"};
const issuer="https://test.cloudflareaccess.com",aud="test-audience";
const now=Math.floor(Date.now()/1000);
const b64=x=>Buffer.from(x).toString("base64url");
async function token(overrides={},headerOverrides={}){
  const header=b64(JSON.stringify({alg:"RS256",kid:jwk.kid,...headerOverrides}));
  const payload=b64(JSON.stringify({iss:issuer,aud:[aud],exp:now+600,nbf:now-5,email:"test@example.invalid",type:"app",...overrides}));
  const data=header+"."+payload;
  const signature=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",pair.privateKey,new TextEncoder().encode(data));
  return data+"."+b64(signature);
}
const originalFetch=globalThis.fetch;
globalThis.fetch=async url=>{
  assert.equal(String(url),issuer+"/cdn-cgi/access/certs");
  return Response.json({keys:[jwk]});
};
let assetCalls=0;
const env={TEAM_DOMAIN:issuer,POLICY_AUD:aud,ASSETS:{async fetch(req){assetCalls++;return new Response(new URL(req.url).pathname)}}};
const req=(path,t,method="GET")=>new Request("https://intake.example.invalid"+path,{method,headers:t?{"Cf-Access-Jwt-Assertion":t}:{}});
const valid=await token();
try{
  for(const path of ["/","/index.html","/assets/app.js","/data/Marien_Mastervragenlijst.html","/service-worker.js"]){
    assert.equal((await worker.fetch(req(path),env)).status,403);
  }
  assert.equal((await worker.fetch(req("/",valid),{...env,POLICY_AUD:""})).status,403);
  for(const t of ["invalid",await token({aud:["wrong"]}),await token({iss:"https://other.cloudflareaccess.com"}),await token({exp:now-1}),await token({nbf:now+120}),await token({email:""}),await token({type:"org"}),await token({}, {alg:"none"}),valid.split(".").slice(0,2).join(".")+"."+b64(new Uint8Array(256))]){
    assert.equal((await worker.fetch(req("/",t),env)).status,403);
  }
  assert.equal(assetCalls,0);
  const good=await worker.fetch(req("/",valid),env);
  assert.equal(good.status,200);
  assert.equal(await good.text(),"/index.html");
  assert.equal(good.headers.get("Cache-Control"),"private, no-store");
  assert.equal((await worker.fetch(req("/assets/app.js",valid),env)).status,200);
  assert.equal((await worker.fetch(req("/",valid,"POST"),env)).status,405);
  console.log("Access tests geslaagd; echte lokale RSA-handtekeningen, gesimuleerde Cloudflare-omgeving, geen netwerkverkeer.");
}finally{globalThis.fetch=originalFetch;}
