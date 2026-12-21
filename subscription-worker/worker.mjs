const domains = ["chatgpt.com","openai.com","oaistatic.com","oaiusercontent.com","chat.com","featuregates.org","statsig.com","statsigapi.net","chatgpt.livekit.cloud","turn.livekit.cloud"];
const headers = {"Content-Type":"text/plain; charset=utf-8","X-Content-Type-Options":"nosniff"};
const reply = (body,status=200,privateResponse=false) => new Response(body,{status,headers:{...headers,"Cache-Control":privateResponse?"private, no-store":"public, max-age=300"}});
async function sameToken(a,b) {
 if(typeof a!=="string"||typeof b!=="string"||!(/^[a-f0-9]{64}$/.test(a)&&/^[a-f0-9]{64}$/.test(b))) return false;
 const digest=async x=>new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(x)));
 const [x,y]=await Promise.all([digest(a),digest(b)]); let d=0; for(let i=0;i<x.length;i++)d|=x[i]^y[i]; return d===0;
}
const mirror = {"\/loon\/Manga\/Manga.plugin":"https://raw.githubusercontent.com/der035/Loon-/main/Manga/Manga.plugin"};
const profiles = {
 "/private/lingling/qx/profile.conf":["LINGLING_PROFILES","qx/profile.conf","LINGLING_QX_TOKEN"],
 "/private/lingling/qx/nodes.txt":["LINGLING_PROFILES","qx/nodes.txt","LINGLING_QX_TOKEN"],
 "/private/lingling/loon/profile.lcf":["LINGLING_PROFILES","loon/profile.lcf","LINGLING_LOON_TOKEN"],
 "/private/lingling/loon/nodes.txt":["LINGLING_PROFILES","loon/nodes.txt","LINGLING_LOON_TOKEN"],
 "/private/albert/qx/profile.conf":["ALBERT_PROFILES","qx/profile.conf","ALBERT_QX_TOKEN"],
 "/private/albert/qx/nodes.txt":["ALBERT_PROFILES","qx/nodes.txt","ALBERT_QX_TOKEN"],
 "/private/albert/loon/profile.lcf":["ALBERT_PROFILES","loon/profile.lcf","ALBERT_LOON_TOKEN"],
 "/private/albert/loon/nodes.txt":["ALBERT_PROFILES","loon/nodes.txt","ALBERT_LOON_TOKEN"]
};
const tokenNames = [...new Set(Object.values(profiles).map(p=>p[2]))];
export default {async fetch(request,env={}) {
 const u=new URL(request.url);
 if(!["GET","HEAD"].includes(request.method))return reply("Method not allowed",405,true);
 if(u.pathname==="/")return reply("AA Subscriptions\n/qx/chatgpt.list\n/loon/chatgpt.list\n/loon/Manga/Manga.plugin\n");
 if(u.pathname==="/qx/chatgpt.list")return reply(domains.map(d=>"host-suffix, "+d+", openAI").concat("host, challenges.cloudflare.com, openAI").join("\n")+"\n");
 if(u.pathname==="/loon/chatgpt.list")return reply(domains.map(d=>"DOMAIN-SUFFIX,"+d).concat("DOMAIN,challenges.cloudflare.com").join("\n")+"\n");
 if(Object.hasOwn(profiles,u.pathname)){
  const [binding,key,tokenName] = profiles[u.pathname];
  const expected=env[tokenName];
  if(!await sameToken(u.searchParams.get("t"),expected))return reply("Not found",404,true);
  if(tokenNames.some(n=>n!==tokenName&&env[n]===expected))return reply("Not found",404,true);
  if(!env[binding])return reply("Not found",404,true);
  const data=await env[binding].get(key);
  return data===null?reply("Not found",404,true):reply(request.method==="HEAD"?null:data,200,true);
 }
 if(Object.hasOwn(mirror,u.pathname)){
  try{
   const upstream=await fetch(mirror[u.pathname],{redirect:"error",signal:AbortSignal.timeout(10000)});
   if(!upstream.ok)return reply("Upstream unavailable",502,true);
   const data=await upstream.text();
   if(!data||data.length>524288||/^\s*<html/i.test(data))return reply("Invalid resource",502,true);
   return reply(request.method==="HEAD"?null:data);
  }catch{return reply("Upstream unavailable",502,true);}
 }
 return reply("Not found",404,true);
}};