import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "cloudflare:workers";
export const prerender = false;
const transitions={requested:["reviewing","accepted","declined","cancelled"],reviewing:["accepted","declined","cancelled"],accepted:["fulfilled","cancelled"],declined:[],fulfilled:[],cancelled:[]};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});}
function authorized(request,secret){
 if(secret.length<32)return false;
 const cookie=request.headers.get("cookie")||"",value=cookie.split(";").map(v=>v.trim()).find(v=>v.startsWith("__Host-freddstore-admin="))?.slice("__Host-freddstore-admin=".length)||"";
 const [expires,provided]=value.split("."),expiry=Number(expires);
 if(!/^\d{10}$/.test(expires||"")||expiry<=Math.floor(Date.now()/1000)||!provided||!/^[a-f0-9]{64}$/.test(provided))return false;
 const expected=createHmac("sha256",secret).update("freddstore-admin:"+expires).digest("hex");
 const a=Buffer.from(provided),b=Buffer.from(expected);
 return a.length===b.length&&timingSafeEqual(a,b);
}
export async function GET({request}){
 const secret=String(env.BOOKING_ADMIN_TOKEN||"");
 if(!authorized(request,secret))return json({error:"Admin authentication required."},401);
 const db=env.freddstore_orders;if(!db)return json({error:"Booking database unavailable."},503);
 const params=new URL(request.url).searchParams;
 const offsetText=params.get("offset")||"0",offset=Number(offsetText);
 if(!/^\d{1,6}$/.test(offsetText)||!Number.isSafeInteger(offset)||offset>100000)return json({error:"Invalid page offset."},400);
 const status=params.get("status")||"all";
 if(status!=="all"&&!Object.hasOwn(transitions,status))return json({error:"Invalid booking status."},400);
 const query=status==="all"
  ? db.prepare("SELECT id,product_name,quantity,customer_name,customer_email,customer_phone,customer_message,status,created_at,updated_at FROM booking_requests ORDER BY created_at DESC,id DESC LIMIT 50 OFFSET ?").bind(offset)
  : db.prepare("SELECT id,product_name,quantity,customer_name,customer_email,customer_phone,customer_message,status,created_at,updated_at FROM booking_requests WHERE status=? ORDER BY created_at DESC,id DESC LIMIT 50 OFFSET ?").bind(status,offset);
 const result=await query.all();
 return json({bookings:result.results||[],offset,nextOffset:(result.results||[]).length===50?offset+50:null});
}
export async function PATCH({request}){
 if(request.headers.get("origin")!==new URL(request.url).origin)return json({error:"Request could not be verified."},403);
 const secret=String(env.BOOKING_ADMIN_TOKEN||"");
 if(!authorized(request,secret))return json({error:"Admin authentication required."},401);
 if(request.headers.get("origin")!==new URL(request.url).origin)return json({error:"Request could not be verified."},403);
 const type=(request.headers.get("content-type")||"").split(";")[0].trim().toLowerCase();
 if(type!=="application/json")return json({error:"JSON requests are required."},415);
 const raw=await request.text();if(raw.length>2000)return json({error:"Request too large."},413);
 let body;try{body=JSON.parse(raw);}catch{return json({error:"Invalid request."},400);}
 const reference=typeof body?.reference==="string"?body.reference:"",next=body?.status;
 if(!/^[0-9A-F-]{36}$/.test(reference)||!Object.hasOwn(transitions,next))return json({error:"Invalid booking update."},400);
 const db=env.freddstore_orders;if(!db)return json({error:"Booking database unavailable."},503);
 const current=await db.prepare("SELECT status FROM booking_requests WHERE id=?").bind(reference).first();
 if(!current)return json({error:"Booking request not found."},404);
 if(!transitions[current.status]?.includes(next))return json({error:"That status change is not allowed."},409);
 const result=await db.prepare("UPDATE booking_requests SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status=?").bind(next,reference,current.status).run();
 if(result.meta?.changes!==1)return json({error:"Booking status changed elsewhere. Refresh and try again."},409);
 return json({success:true,reference,status:next});
}
