const publicPaths = new Set(["/","/qx/chatgpt.list","/loon/chatgpt.list","/loon/Manga/Manga.plugin"]);
const privatePaths = new Set(
  ["lingling","albert"].flatMap(person => ["qx","loon"].flatMap(app => [
    "/private/"+person+"/"+app+"/"+(app==="qx"?"profile.conf":"profile.lcf"),
    "/private/"+person+"/"+app+"/nodes.txt"
  ]))
);
function deny(status=404) {
  return new Response("Not found",{status,headers:{"Cache-Control":"private, no-store","Content-Type":"text/plain; charset=utf-8"}});
}
export default {
  async fetch(request,env) {
    const path=new URL(request.url).pathname;
    if(!["GET","HEAD"].includes(request.method))return deny(405);
    if(!publicPaths.has(path)&&!privatePaths.has(path))return deny();
    if(!env.SUBSCRIPTIONS)return deny(503);
    const response=await env.SUBSCRIPTIONS.fetch(request);
    if(privatePaths.has(path)){
      const headers=new Headers(response.headers);
      headers.set("Cache-Control","private, no-store");
      return new Response(response.body,{status:response.status,headers});
    }
    return response;
  }
};
