import {NextRequest,NextResponse} from "next/server";
import {authenticated,config,setSession} from "../auth/session";
export const dynamic="force-dynamic";
const table="business_knowledge_entries";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Auth=NonNullable<Awaited<ReturnType<typeof authenticated>>>;
function response(data:unknown,status:number,auth:Auth){const r=NextResponse.json(data,{status});if(auth.session)setSession(r,auth.session);return r}
async function context(req:NextRequest){return {auth:await authenticated(req),cfg:config()}}
function headers(cfg:{key:string},auth:Auth,write=false):HeadersInit{return {apikey:cfg.key,Authorization:"Bearer "+auth.token,...(write?{"Content-Type":"application/json",Prefer:"return=representation"}:{})}}
export async function GET(req:NextRequest){
 const {auth,cfg}=await context(req);if(!auth||!cfg)return NextResponse.json({error:"Not authenticated"},{status:401});
 const org=req.nextUrl.searchParams.get("organization_id");if(!org||!uuid.test(org))return response({error:"Invalid organization"},400,auth);
 try{const u=new URL(cfg.url+"/rest/v1/"+table);u.searchParams.set("select","id,kind,title,content,created_at");u.searchParams.set("organization_id","eq."+org);u.searchParams.set("order","created_at.desc");u.searchParams.set("limit","200");
 const r=await fetch(u,{headers:headers(cfg,auth),cache:"no-store",signal:AbortSignal.timeout(10000)});if(!r.ok)return response({error:"Unable to load knowledge entries. Check database migration."},503,auth);return response({entries:await r.json()},200,auth)}
 catch{return response({error:"Knowledge service unavailable"},503,auth)}
}
export async function POST(req:NextRequest){
 const {auth,cfg}=await context(req);if(!auth||!cfg)return NextResponse.json({error:"Not authenticated"},{status:401});
 let b:Record<string,unknown>;try{b=await req.json()}catch{return response({error:"Invalid JSON"},400,auth)}
 const org=b?.organization_id,kind=b?.kind,title=typeof b?.title==="string"?b.title.trim():null,content=typeof b?.content==="string"?b.content.trim():null;
 if(typeof org!=="string"||!uuid.test(org)||!["faq","business_info"].includes(String(kind))||!title||title.length<2||title.length>180||!content||content.length>5000)return response({error:"Provide a valid business, type, title (2–180 characters), and answer (1–5000 characters)."},400,auth);
 try{const r=await fetch(cfg.url+"/rest/v1/"+table,{method:"POST",headers:headers(cfg,auth,true),body:JSON.stringify({organization_id:org,kind,title,content,created_by:auth.user.id}),cache:"no-store",signal:AbortSignal.timeout(10000)});if(!r.ok)return response({error:r.status===403?"Permission denied":"Unable to save entry"},r.status===403?403:503,auth);const rows=await r.json();return response({entry:rows[0]},201,auth)}
 catch{return response({error:"Knowledge service unavailable"},503,auth)}
}
export async function DELETE(req:NextRequest){
 const {auth,cfg}=await context(req);if(!auth||!cfg)return NextResponse.json({error:"Not authenticated"},{status:401});
 let b:Record<string,unknown>;try{b=await req.json()}catch{return response({error:"Invalid JSON"},400,auth)}
 if(typeof b?.id!=="string"||!uuid.test(b.id))return response({error:"Invalid entry ID"},400,auth);
 try{const u=new URL(cfg.url+"/rest/v1/"+table);u.searchParams.set("id","eq."+b.id);
 const r=await fetch(u,{method:"DELETE",headers:headers(cfg,auth,true),cache:"no-store",signal:AbortSignal.timeout(10000)});if(!r.ok)return response({error:"Unable to delete entry"},r.status===403?403:503,auth);const rows=await r.json();return response(rows.length?{ok:true}:{error:"Entry not found or access denied"},rows.length?200:404,auth)}
 catch{return response({error:"Knowledge service unavailable"},503,auth)}
}
