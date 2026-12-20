import {NextRequest,NextResponse} from "next/server";
export const dynamic="force-dynamic";
const base=()=> (process.env.AI_SERVICE_URL||"https://supportpilot-ai-service.vercel.app").replace(/\/+$/, "");
export async function GET(req:NextRequest,{params}:{params:Promise<{id:string}>}) {
 const {id}=await params;if(!/^[0-9a-f-]{36}$/i.test(id))return NextResponse.json({error:"Invalid assistant"},{status:400});
 const visitor=req.nextUrl.searchParams.get("visitor_id");
 try{const endpoint=visitor&&/^[0-9a-f-]{36}$/i.test(visitor)?base()+"/public/chat/history/"+id+"?visitor_id="+visitor:base()+"/public/chatbots/"+id;
 const r=await fetch(endpoint,{cache:"no-store",signal:AbortSignal.timeout(12000)});const d=await r.json();return NextResponse.json(d,{status:r.status})}
 catch{return NextResponse.json({error:"Assistant unavailable"},{status:503})}
}
export async function POST(req:NextRequest,{params}:{params:Promise<{id:string}>}) {
 const {id}=await params;if(!/^[0-9a-f-]{36}$/i.test(id))return NextResponse.json({error:"Invalid assistant"},{status:400});
 let b:Record<string,unknown>;try{b=await req.json()}catch{return NextResponse.json({error:"Invalid JSON"},{status:400})}
 if(typeof b.message!=="string"||!b.message.trim()||b.message.length>2000)return NextResponse.json({error:"Enter a message up to 2,000 characters."},{status:400});
 const origin=typeof b.origin==="string"?b.origin:(req.headers.get("origin")||req.headers.get("referer")||"");
 try{const r=await fetch(base()+"/public/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chatbot_id:id,message:b.message,conversation_id:typeof b.conversation_id==="string"?b.conversation_id:null,visitor_id:typeof b.visitor_id==="string"&&/^[0-9a-f-]{36}$/i.test(b.visitor_id)?b.visitor_id:null,origin}),cache:"no-store",signal:AbortSignal.timeout(35000)});const d=await r.json();return NextResponse.json(d,{status:r.status})}
 catch{return NextResponse.json({error:"Support is temporarily unavailable. Try again."},{status:503})}
}
