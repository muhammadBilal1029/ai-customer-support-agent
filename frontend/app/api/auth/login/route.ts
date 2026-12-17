import {NextRequest,NextResponse} from "next/server";
import {config,setSession} from "../session";
export async function POST(req:NextRequest){
 const c=config();if(!c)return NextResponse.json({error:"Authentication is not configured."},{status:503});
 let b:unknown;try{b=await req.json()}catch{return NextResponse.json({error:"Invalid request."},{status:400})}
 const v=b as Record<string,unknown>;const email=typeof v?.email==="string"?v.email.trim():"";const password=typeof v?.password==="string"?v.password:"";
 if(!email||!password||email.length>254||password.length>256)return NextResponse.json({error:"Invalid credentials."},{status:400});
 try{const r=await fetch(c.url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:c.key,"Content-Type":"application/json"},body:JSON.stringify({email,password}),cache:"no-store",signal:AbortSignal.timeout(10000)});
 if(!r.ok)return NextResponse.json({error:r.status===429?"Too many attempts. Try again later.":"Incorrect credentials or email not confirmed."},{status:r.status===429?429:401});
 const data=await r.json();if(!data.access_token||!data.refresh_token)return NextResponse.json({error:"Authentication failed."},{status:502});
 const res=NextResponse.json({ok:true});setSession(res,data);return res;
 }catch{return NextResponse.json({error:"Login temporarily unavailable."},{status:503})}
}
