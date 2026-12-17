import {NextRequest,NextResponse} from "next/server";
import {authenticated,setSession} from "../../auth/session";
export const dynamic="force-dynamic";
export async function POST(req:NextRequest){
 const auth=await authenticated(req);if(!auth)return NextResponse.json({error:"Please sign in"},{status:401});
 const base=process.env.AI_SERVICE_URL || "https://supportpilot-ai-service.vercel.app";if(!base)return NextResponse.json({error:"AI service is not configured (AI_SERVICE_URL)"},{status:503});
 let b:Record<string,unknown>;try{b=await req.json()}catch{return NextResponse.json({error:"Invalid JSON"},{status:400})}
 if(typeof b.organization_id!=="string"||!/^[0-9a-f-]{36}$/i.test(b.organization_id)||typeof b.message!=="string"||!b.message.trim()||b.message.length>2000)return NextResponse.json({error:"Invalid message or organization"},{status:400});
 try{const r=await fetch(base.replace(/\/$/,"")+"/tenant/chat",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+auth.token},body:JSON.stringify({organization_id:b.organization_id,message:b.message}),cache:"no-store",signal:AbortSignal.timeout(25000)});
 const d=await r.json();const res=NextResponse.json(r.ok?d:{error:typeof d.detail==="string"?d.detail:"AI request failed"},{status:r.status});if(auth.session)setSession(res,auth.session);return res}
 catch{return NextResponse.json({error:"AI service unavailable. Try again."},{status:503})}
}
