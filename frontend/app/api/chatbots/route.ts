import {NextRequest,NextResponse} from "next/server";
import {authenticated,config,setSession} from "../auth/session";
export const dynamic="force-dynamic";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const domainPattern=/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;
type Auth=NonNullable<Awaited<ReturnType<typeof authenticated>>>;
function out(data:unknown,status:number,a:Auth){const r=NextResponse.json(data,{status});if(a.session)setSession(r,a.session);return r}
async function ctx(req:NextRequest){return {a:await authenticated(req),c:config()}}
function validOrg(v:unknown):v is string{return typeof v==="string"&&uuid.test(v)}
export async function GET(req:NextRequest){
 const {a,c}=await ctx(req);if(!a||!c)return NextResponse.json({error:"Please sign in"},{status:401});
 const org=req.nextUrl.searchParams.get("organization_id");if(!validOrg(org))return out({error:"Invalid organization"},400,a);
 try{const u=new URL(c.url+"/rest/v1/chatbots");u.searchParams.set("select","id,organization_id,name,description,welcome_message,is_active,primary_color,allowed_domains,created_at,updated_at");u.searchParams.set("organization_id","eq."+org);u.searchParams.set("order","created_at.asc");
 const r=await fetch(u,{headers:{apikey:c.key,Authorization:"Bearer "+a.token},cache:"no-store",signal:AbortSignal.timeout(10000)});if(!r.ok)return out({error:"Unable to load assistants. Run the latest database migration."},503,a);return out({chatbots:await r.json()},200,a)
 }catch{return out({error:"Assistant service unavailable"},503,a)}
}
export async function POST(req:NextRequest){
 const {a,c}=await ctx(req);if(!a||!c)return NextResponse.json({error:"Please sign in"},{status:401});
 let b:Record<string,unknown>;try{b=await req.json()}catch{return out({error:"Invalid JSON"},400,a)}
 const name=typeof b.name==="string"?b.name.trim():"";const org=b.organization_id;
 if(!validOrg(org)||name.length<2||name.length>120)return out({error:"Name must be 2–120 characters and organization is required."},400,a);
 const welcome=typeof b.welcome_message==="string"?b.welcome_message.trim():"Hello! I’m your AI support assistant. Ask me anything about our business, services, or policies.";
 const description=typeof b.description==="string"?b.description.trim():"";
 const color=typeof b.primary_color==="string"&&/^#[0-9a-f]{6}$/i.test(b.primary_color)?b.primary_color:"#6D5DFB";
 if(welcome.length>500||description.length>500)return out({error:"Description or welcome message is too long."},400,a);
 if(b.allowed_domains!==undefined&&(!Array.isArray(b.allowed_domains)||b.allowed_domains.length>30||!b.allowed_domains.every((v:unknown)=>typeof v==="string"&&domainPattern.test(v.trim()))))return out({error:"Enter valid domains only, such as example.com. You can add up to 30 domains."},400,a);
 const allowedDomains=[...new Set(((b.allowed_domains as string[]|undefined)||[]).map(v=>v.trim().toLowerCase()))];
 try{const r=await fetch(c.url+"/rest/v1/chatbots",{method:"POST",headers:{apikey:c.key,Authorization:"Bearer "+a.token,"Content-Type":"application/json",Prefer:"return=representation"},body:JSON.stringify({organization_id:org,name,welcome_message:welcome,description,primary_color:color,allowed_domains:allowedDomains}),cache:"no-store",signal:AbortSignal.timeout(10000)});if(!r.ok)return out({error:r.status===403?"Only workspace owners and admins can create assistants.":"Unable to create assistant."},r.status===403?403:503,a);return out({chatbot:(await r.json())[0]},201,a)
 }catch{return out({error:"Assistant service unavailable"},503,a)}
}
export async function PATCH(req:NextRequest){
 const {a,c}=await ctx(req);if(!a||!c)return NextResponse.json({error:"Please sign in"},{status:401});
 let b:Record<string,unknown>;try{b=await req.json()}catch{return out({error:"Invalid JSON"},400,a)}
 if(!validOrg(b.organization_id)||!validOrg(b.id))return out({error:"Invalid assistant or organization."},400,a);
 const patch:Record<string,unknown>={updated_at:new Date().toISOString()};
 if(typeof b.name==="string"&&b.name.trim().length>=2&&b.name.trim().length<=120)patch.name=b.name.trim();
 if(typeof b.welcome_message==="string"&&b.welcome_message.trim().length<=500)patch.welcome_message=b.welcome_message.trim();
 if(typeof b.description==="string"&&b.description.trim().length<=500)patch.description=b.description.trim();
 if(typeof b.is_active==="boolean")patch.is_active=b.is_active;
 if(b.allowed_domains!==undefined){if(!Array.isArray(b.allowed_domains)||b.allowed_domains.length>30||!b.allowed_domains.every((v:unknown)=>typeof v==="string"&&domainPattern.test(v.trim())))return out({error:"Enter valid domains only, such as example.com. You can add up to 30 domains."},400,a);patch.allowed_domains=[...new Set((b.allowed_domains as string[]).map(v=>v.trim().toLowerCase()))];}
 if(typeof b.primary_color==="string"&&/^#[0-9a-f]{6}$/i.test(b.primary_color))patch.primary_color=b.primary_color;
 if(Object.keys(patch).length===1)return out({error:"No valid changes supplied."},400,a);
 try{const u=new URL(c.url+"/rest/v1/chatbots");u.searchParams.set("id","eq."+b.id);u.searchParams.set("organization_id","eq."+b.organization_id);
 const r=await fetch(u,{method:"PATCH",headers:{apikey:c.key,Authorization:"Bearer "+a.token,"Content-Type":"application/json",Prefer:"return=representation"},body:JSON.stringify(patch),cache:"no-store",signal:AbortSignal.timeout(10000)});if(!r.ok)return out({error:"Unable to update assistant. Check your role and database migration."},r.status===403?403:503,a);const rows=await r.json();return out(rows.length?{chatbot:rows[0]}:{error:"Assistant not found."},rows.length?200:404,a)
 }catch{return out({error:"Assistant service unavailable"},503,a)}
}
export async function DELETE(req:NextRequest){
 const {a,c}=await ctx(req);if(!a||!c)return NextResponse.json({error:"Please sign in"},{status:401});
 let b:Record<string,unknown>;try{b=await req.json()}catch{return out({error:"Invalid JSON"},400,a)}
 if(!validOrg(b.organization_id)||!validOrg(b.id))return out({error:"Invalid assistant or organization."},400,a);
 try{const u=new URL(c.url+"/rest/v1/chatbots");u.searchParams.set("id","eq."+b.id);u.searchParams.set("organization_id","eq."+b.organization_id);
 const r=await fetch(u,{method:"DELETE",headers:{apikey:c.key,Authorization:"Bearer "+a.token,Prefer:"return=representation"},cache:"no-store",signal:AbortSignal.timeout(10000)});if(!r.ok)return out({error:"Unable to delete assistant. Check your role."},r.status===403?403:503,a);const rows=await r.json();return out(rows.length?{ok:true}:{error:"Assistant not found."},rows.length?200:404,a)
 }catch{return out({error:"Assistant service unavailable"},503,a)}
}
