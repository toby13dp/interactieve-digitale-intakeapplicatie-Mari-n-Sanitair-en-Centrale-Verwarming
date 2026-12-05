// Fail closed: Access must issue a valid app token before any asset is served.
const jwksCache = new Map();
const decoder = new TextDecoder();
function decode(segment) {
  if (!/^[A-Za-z0-9_-]+$/.test(segment)) throw Error("Invalid base64url");
  const b64 = segment.replace(/-/g,"+").replace(/_/g,"/");
  return Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
}
function config(env) {
  const issuer = String(env.TEAM_DOMAIN || "").trim().replace(/\/$/,"");
  const aud = String(env.POLICY_AUD || "").trim();
  if (!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer) || !aud) return null;
  return {issuer,aud};
}
async function keys(issuer,refresh=false) {
  const existing=jwksCache.get(issuer);
  if (!refresh && existing && existing.expires>Date.now()) return existing.keys;
  const response=await fetch(issuer+"/cdn-cgi/access/certs",{redirect:"error",headers:{Accept:"application/json"}});
  if (!response.ok) throw Error("Key service unavailable");
  const data=await response.json();
  if (!Array.isArray(data.keys)) throw Error("Invalid JWKS");
  jwksCache.set(issuer,{keys:data.keys,expires:Date.now()+300000});
  return data.keys;
}
export async function authorized(request,env) {
  try {
    const settings=config(env);
    const token=request.headers.get("Cf-Access-Jwt-Assertion");
    if (!settings || !token || token.length>32768) return false;
    const parts=token.split(".");
    if (parts.length!==3) return false;
    const header=JSON.parse(decoder.decode(decode(parts[0])));
    const claims=JSON.parse(decoder.decode(decode(parts[1])));
    const now=Math.floor(Date.now()/1000);
    if (header.alg!=="RS256" || typeof header.kid!=="string" ||
        claims.iss!==settings.issuer || !Array.isArray(claims.aud) ||
        !claims.aud.includes(settings.aud) || !Number.isFinite(claims.exp) ||
        claims.exp<=now || (claims.nbf!==undefined && (!Number.isFinite(claims.nbf)||claims.nbf>now+30)) ||
        typeof claims.email!=="string" || !claims.email || claims.type!=="app") return false;
    let jwk=(await keys(settings.issuer)).find(k=>k.kid===header.kid && k.kty==="RSA");
    if (!jwk) jwk=(await keys(settings.issuer,true)).find(k=>k.kid===header.kid && k.kty==="RSA");
    if (!jwk) return false;
    const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,decode(parts[2]),new TextEncoder().encode(parts[0]+"."+parts[1]));
  } catch {return false;}
}
const headers={"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY"};
export default {
  async fetch(request,env) {
    if (!await authorized(request,env)) return new Response("Beveiligde Mariën-intake. Cloudflare Access is vereist.",{status:403,headers});
    if (!["GET","HEAD"].includes(request.method)) return new Response("Method not allowed",{status:405,headers});
    const url=new URL(request.url);
    if(url.pathname==="/") url.pathname="/index.html";
    const response=await env.ASSETS.fetch(new Request(url,request));
    const result=new Response(response.body,response);
    for(const [name,value] of Object.entries(headers)) result.headers.set(name,value);
    return result;
  }
};
