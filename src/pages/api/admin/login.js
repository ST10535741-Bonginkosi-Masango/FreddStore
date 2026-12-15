import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "cloudflare:workers";
export const prerender = false;
function json(data,status=200,headers={}){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers}});}
function signature(secret,expires){return createHmac("sha256",secret).update("freddstore-admin:"+expires).digest("hex");}
export async function POST({request}){
 try{
  if(request.headers.get("origin")!==new URL(request.url).origin)return json({error:"Request could not be verified."},403);
  const secret=String(env.BOOKING_ADMIN_TOKEN||"");
  if(secret.length<32)return json({error:"Admin access has not been configured on this Worker."},503);
  const type=(request.headers.get("content-type")||"").split(";")[0].trim().toLowerCase();
  if(type!=="application/json")return json({error:"JSON requests are required."},415);
  const raw=await request.text();if(raw.length>2000)return json({error:"Request too large."},413);
  let body;try{body=JSON.parse(raw);}catch{return json({error:"Invalid request."},400);}
  const candidate=typeof body?.token==="string"?body.token:"";
  const a=Buffer.from(candidate),b=Buffer.from(secret);
  if(a.length!==b.length||!timingSafeEqual(a,b))return json({error:"Invalid admin token."},401);
  const expires=String(Math.floor(Date.now()/1000)+28800),value=expires+"."+signature(secret,expires);
  return json({success:true},200,{"Set-Cookie":"__Host-freddstore-admin="+value+"; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=28800"});
 }catch(error){console.error("Admin login error:",error);return json({error:"Admin login failed."},500);}
}
