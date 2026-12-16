import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

registerHooks({resolve(specifier,context,next){if(specifier==="cloudflare:workers")return{url:"data:text/javascript,export const env = {}",shortCircuit:true};return next(specifier,context);}});
const {env}=await import("cloudflare:workers");
const {POST:createBooking}=await import("../src/pages/api/bookings.js");
const {GET:getBooking}=await import("../src/pages/api/bookings/[reference].js");
const {POST:adminLogin}=await import("../src/pages/api/admin/login.js");
const {GET:listBookings,PATCH:updateBooking}=await import("../src/pages/api/admin/bookings.js");
const origin="https://freddstore.example";
function setup(){
 const db=new DatabaseSync(":memory:");
 db.exec(readFileSync(new URL("../migrations/0006_create_booking_requests.sql",import.meta.url),"utf8"));
 env.BOOKING_ADMIN_TOKEN="admin-secret-value-that-is-at-least-32-chars";\n env.BOOKING_REQUESTS_ENABLED="true";
 env.freddstore_orders={prepare(sql){const stmt=db.prepare(sql);return{bind(...args){return{first:()=>stmt.get(...args),all:()=>({results:stmt.all(...args)}),run:()=>({meta:stmt.run(...args)})};}};}};
 return db;
}
const valid={product:"freddflow",quantity:2,name:"Test Customer",email:"CUSTOMER@example.test",phone:"+27 82 123 4567",message:"Please send details.",consent:true};
const defaultKey="11111111-1111-4111-8111-111111111111";
function post(body,headers={}){return createBooking({request:new Request(origin,{method:"POST",headers:{origin,"Content-Type":"application/json","Idempotency-Key":defaultKey,...headers},body:JSON.stringify(body)})});}
test("booking endpoint stays closed unless the owner explicitly enables requests",async()=>{\n env.BOOKING_REQUESTS_ENABLED="false";\n const response=await post(valid);\n assert.equal(response.status,503);\n assert.match((await response.json()).error,/not accepting order requests yet/i);\n});\ntest("valid request stores server-owned product data and issues a private guest credential",async()=>{
 const db=setup(),response=await post(valid);assert.equal(response.status,201);
 const {reference}=await response.json();assert.match(reference,/^[0-9A-F-]{36}$/);
 const cookie=response.headers.get("set-cookie");assert.match(cookie,/^__Host-freddstore-booking=/);assert.match(cookie,/HttpOnly/);assert.match(cookie,/Secure/);
 const row=db.prepare("SELECT * FROM booking_requests WHERE id=?").get(reference);
 assert.equal(row.product_name,"FreddFlow");assert.equal(row.quantity,2);assert.equal(row.customer_email,"customer@example.test");assert.equal(row.status,"requested");assert.ok(row.consent_at);
 const token=cookie.split("=")[1].split(".")[1].split(";")[0];assert.notEqual(row.access_token_hash,token);
});
test("retries with the same key return one booking and reject changed details",async()=>{
 const db=setup(),key="22222222-2222-4222-8222-222222222222";
 const first=await post(valid,{"Idempotency-Key":key}),firstData=await first.json();
 const retry=await post(valid,{"Idempotency-Key":key}),retryData=await retry.json();
 assert.equal(first.status,201);assert.equal(retry.status,200);assert.equal(retryData.reference,firstData.reference);
 assert.equal(db.prepare("SELECT count(*) AS n FROM booking_requests").get().n,1);
 assert.equal((await post({...valid,quantity:3},{"Idempotency-Key":key})).status,409);
});
test("invalid products, quantities, contact details, honeypot and cross-origin requests are rejected",async()=>{
 setup();for(const body of [{...valid,product:"unknown"},{...valid,quantity:0},{...valid,quantity:21},{...valid,email:"bad"},{...valid,phone:"123"},{...valid,website:"spam"}])assert.equal((await post(body)).status,400);
 assert.equal((await post(valid,{origin:"https://attacker.example"})).status,403);
 assert.equal((await post(valid,{"Idempotency-Key":"invalid"})).status,400);
});
test("content type and request size are enforced",async()=>{
 setup();const wrong=await createBooking({request:new Request(origin,{method:"POST",headers:{origin,"Content-Type":"text/plain"},body:"{}"})});assert.equal(wrong.status,415);
 const huge=await createBooking({request:new Request(origin,{method:"POST",headers:{origin,"Content-Type":"application/json"},body:JSON.stringify({...valid,message:"x".repeat(9000)})})});assert.equal(huge.status,413);
});
test("only the same browser holding the guest credential can read its booking",async()=>{
 setup();const response=await post(valid),{reference}=await response.json(),cookie=response.headers.get("set-cookie").split(";")[0];
 const request=value=>getBooking({request:new Request(origin,{headers:value?{cookie:value}:{}}),params:{reference}});
 assert.equal((await request("")).status,404);
 assert.equal((await request("__Host-freddstore-booking=00000000-0000-4000-8000-000000000000."+"0".repeat(64))).status,404);
 const result=await request(cookie);assert.equal(result.status,200);const booking=await result.json();
 assert.equal(booking.product,"FreddFlow");assert.equal(booking.quantity,2);assert.equal(booking.status,"requested");
 assert.match(booking.message,/not a completed purchase or payment/);assert.ok(!JSON.stringify(booking).includes(valid.email));
});

test("admin dashboard requires a configured secret, protects customer records and enforces status transitions",async()=>{
 const db=setup();
 const booking=await post(valid),{reference}=await booking.json();
 const login=await adminLogin({request:new Request(origin,{method:"POST",headers:{origin,"Content-Type":"application/json"},body:JSON.stringify({token:env.BOOKING_ADMIN_TOKEN})})});
 assert.equal(login.status,200);const adminCookie=login.headers.get("set-cookie").split(";")[0];
 assert.match(login.headers.get("set-cookie"),/HttpOnly/);assert.match(login.headers.get("set-cookie"),/SameSite=Strict/);
 const denied=await listBookings({request:new Request(origin)});assert.equal(denied.status,401);
 const listed=await listBookings({request:new Request(origin,{headers:{cookie:adminCookie}})});
 assert.equal(listed.status,200);const data=await listed.json();assert.equal(data.bookings.length,1);assert.equal(data.bookings[0].customer_email,valid.email.toLowerCase());
 const update=await updateBooking({request:new Request(origin,{method:"PATCH",headers:{origin,cookie:adminCookie,"Content-Type":"application/json"},body:JSON.stringify({reference,status:"reviewing"})})});
 assert.equal(update.status,200);assert.equal((await update.json()).status,"reviewing");
 const invalid=await updateBooking({request:new Request(origin,{method:"PATCH",headers:{origin,cookie:adminCookie,"Content-Type":"application/json"},body:JSON.stringify({reference,status:"requested"})})});
 assert.equal(invalid.status,409);assert.equal(db.prepare("SELECT status FROM booking_requests WHERE id=?").get(reference).status,"reviewing");
});
