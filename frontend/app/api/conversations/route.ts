import {NextRequest,NextResponse} from "next/server";
import {authenticated,setSession} from "../auth/session";
export const dynamic="force-dynamic";
const base=()=> (process.env.AI_SERVICE_URL||"https://supportpilot-ai-service.vercel.app").replace(/\/+$/,"");
export async function GET(req:NextRequest){
 const auth=await authenticated(req);if(!auth)return NextResponse.json({error:"Please sign in"},{status:401});
 const org=req.nextUrl.searchParams.get("organization_id");const conversation=req.nextUrl.searchParams.get("conversation_id");
 if(!org||!/^[0-9a-f-]{36}$/i.test(org)||(conversation&&!/^[0-9a-f-]{36}$/i.test(conversation)))return NextResponse.json({error:"Invalid organization or conversation"},{status:400});
 try{const u=new URL(base()+"/tenant/conversations");u.searchParams.set("organization_id",org);if(conversation)u.searchParams.set("conversation_id",conversation);
 const r=await fetch(u,{headers:{Authorization:"Bearer "+auth.token},cache:"no-store",signal:AbortSignal.timeout(18000)});const d=await r.json();const res=NextResponse.json(r.ok?d:{error:typeof d.detail==="string"?d.detail:"Unable to load conversations"},{status:r.status});if(auth.session)setSession(res,auth.session);return res}
 catch{return NextResponse.json({error:"Inbox service unavailable"},{status:503})}
}
export async function PATCH(req:NextRequest){
 const auth=await authenticated(req);if(!auth)return NextResponse.json({error:"Please sign in"},{status:401});
 let b:Record<string,unknown>;try{b=await req.json()}catch{return NextResponse.json({error:"Invalid JSON"},{status:400})}
 if(typeof b.organization_id!=="string"||!/^[0-9a-f-]{36}$/i.test(b.organization_id)||typeof b.conversation_id!=="string"||!/^[0-9a-f-]{36}$/i.test(b.conversation_id)||!["open","needs_human","closed"].includes(String(b.status)))return NextResponse.json({error:"Invalid conversation update"},{status:400});
 try{const r=await fetch(base()+"/tenant/conversations",{method:"PATCH",headers:{"Content-Type":"application/json",Authorization:"Bearer "+auth.token},body:JSON.stringify(b),cache:"no-store",signal:AbortSignal.timeout(15000)});const d=await r.json();const res=NextResponse.json(r.ok?d:{error:typeof d.detail==="string"?d.detail:"Unable to update conversation"},{status:r.status});if(auth.session)setSession(res,auth.session);return res}
 catch{return NextResponse.json({error:"Inbox service unavailable"},{status:503})}
}

export async function DELETE(req:NextRequest){
 const auth=await authenticated(req);if(!auth)return NextResponse.json({error:"Please sign in"},{status:401});
 const org=req.nextUrl.searchParams.get("organization_id");const conversation=req.nextUrl.searchParams.get("conversation_id");
 if(!org||!/^[0-9a-f-]{36}$/i.test(org)||!conversation||!/^[0-9a-f-]{36}$/i.test(conversation))return NextResponse.json({error:"Invalid organization or conversation"},{status:400});
 try{const u=new URL(base()+"/tenant/conversations");u.searchParams.set("organization_id",org);u.searchParams.set("conversation_id",conversation);
 const r=await fetch(u,{method:"DELETE",headers:{Authorization:"Bearer "+auth.token},cache:"no-store",signal:AbortSignal.timeout(18000)});const d=await r.json();const res=NextResponse.json(r.ok?d:{error:typeof d.detail==="string"?d.detail:"Unable to delete conversation"},{status:r.status});if(auth.session)setSession(res,auth.session);return res}
 catch{return NextResponse.json({error:"Inbox service unavailable"},{status:503})}
}
