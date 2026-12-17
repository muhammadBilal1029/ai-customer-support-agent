import {NextRequest,NextResponse} from "next/server";
import {authenticated,setSession} from "../../auth/session";
export const dynamic="force-dynamic";
export async function POST(req:NextRequest){
 const auth=await authenticated(req);if(!auth)return NextResponse.json({error:"Please sign in"},{status:401});
 const base=process.env.AI_SERVICE_URL || "https://supportpilot-ai-service.vercel.app";if(!base)return NextResponse.json({error:"AI service is not configured (AI_SERVICE_URL)"},{status:503});
 let b:Record<string,unknown>;try{b=await req.json()}catch{return NextResponse.json({error:"Invalid JSON"},{status:400})}
 if(typeof b.organization_id!=="string"||!/^[0-9a-f-]{36}$/i.test(b.organization_id))return NextResponse.json({error:"Invalid organization"},{status:400});
 try{const r=await fetch(base.replace(/\/$/,"")+"/tenant/index",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+auth.token},body:JSON.stringify({organization_id:b.organization_id}),cache:"no-store",signal:AbortSignal.timeout(55000)});
 const d=await r.json();const res=NextResponse.json(r.ok?d:{error:typeof d.detail==="string"?d.detail:"Indexing failed"},{status:r.status});if(auth.session)setSession(res,auth.session);return res}
 catch{return NextResponse.json({error:"AI service unavailable or indexing timed out. Retry."},{status:503})}
}
