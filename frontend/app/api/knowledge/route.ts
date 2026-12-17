import {NextRequest,NextResponse} from "next/server";
import {authenticated,config,setSession} from "../auth/session";
export const dynamic="force-dynamic";
const table="business_knowledge_documents";
function respond(data:unknown,status:number,session:Awaited<ReturnType<typeof authenticated>>){const res=NextResponse.json(data,{status});if(session?.session)setSession(res,session.session);return res;}
async function context(req:NextRequest){const auth=await authenticated(req);const cfg=config();return {auth,cfg};}
export async function GET(req:NextRequest){
 const {auth,cfg}=await context(req);if(!auth||!cfg)return NextResponse.json({error:"Not authenticated"},{status:401});
 const org=req.nextUrl.searchParams.get("organization_id");
 if(!org||!/^[a-f\d-]{36}$/i.test(org))return respond({error:"Invalid organization"},400,auth);
 try{const u=new URL(cfg.url+"/rest/v1/"+table);u.searchParams.set("select","id,organization_id,filename,status,created_at");u.searchParams.set("organization_id","eq."+org);u.searchParams.set("order","created_at.desc");u.searchParams.set("limit","100");
 const r=await fetch(u,{headers:{apikey:cfg.key,Authorization:"Bearer "+auth.token},cache:"no-store",signal:AbortSignal.timeout(10000)});
 if(!r.ok)return respond({error:"Could not load documents. Ensure the SQL migration has been run."},503,auth);
 return respond({documents:await r.json()},200,auth);
 }catch{return respond({error:"Document service unavailable"},503,auth)}
}
export async function POST(req:NextRequest){
 const {auth,cfg}=await context(req);if(!auth||!cfg)return NextResponse.json({error:"Not authenticated"},{status:401});
 let body:unknown;try{body=await req.json()}catch{return respond({error:"Invalid JSON"},400,auth)}
 if(!body||typeof body!=="object")return respond({error:"Invalid document"},400,auth);
 const b=body as Record<string,unknown>;const org=b.organization_id;const filename=b.filename;const content=b.content;
 if(typeof org!=="string"||!/^[a-f\d-]{36}$/i.test(org)||typeof filename!=="string"||filename.length<1||filename.length>160||!filename.toLowerCase().endsWith(".txt")||typeof content!=="string"||!content.trim()||content.length>50000)return respond({error:"Upload a nonempty .txt file (maximum 50,000 characters)."},400,auth);
 try{const r=await fetch(cfg.url+"/rest/v1/"+table,{method:"POST",headers:{apikey:cfg.key,Authorization:"Bearer "+auth.token,"Content-Type":"application/json",Prefer:"return=representation"},body:JSON.stringify({organization_id:org,filename,content,content_type:"text/plain",status:"uploaded",created_by:auth.user.id}),signal:AbortSignal.timeout(12000),cache:"no-store"});
 if(!r.ok)return respond({error:r.status===403?"You do not have permission to upload for this organization.":"Upload failed. Check database setup and permissions."},r.status===403?403:503,auth);
 const rows=await r.json();return respond({document:rows[0]},201,auth);
 }catch{return respond({error:"Upload service unavailable"},503,auth)}
}
export async function DELETE(req:NextRequest){
 const {auth,cfg}=await context(req);if(!auth||!cfg)return NextResponse.json({error:"Not authenticated"},{status:401});
 let body:unknown;try{body=await req.json()}catch{return respond({error:"Invalid JSON"},400,auth)}
 const id=(body as Record<string,unknown>)?.id;
 if(typeof id!=="string"||!/^[a-f\d-]{36}$/i.test(id))return respond({error:"Invalid document ID"},400,auth);
 try{const u=new URL(cfg.url+"/rest/v1/"+table);u.searchParams.set("id","eq."+id);
 const r=await fetch(u,{method:"DELETE",headers:{apikey:cfg.key,Authorization:"Bearer "+auth.token,Prefer:"return=representation"},signal:AbortSignal.timeout(10000),cache:"no-store"});
 if(!r.ok)return respond({error:"Unable to delete document."},r.status===403?403:503,auth);
 const rows=await r.json();if(!rows.length)return respond({error:"Document not found or access denied"},404,auth);
 return respond({ok:true},200,auth);
 }catch{return respond({error:"Document service unavailable"},503,auth)}
}
