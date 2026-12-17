import { NextRequest, NextResponse } from "next/server";
const secure = process.env.NODE_ENV === "production";
export function config() { const url=process.env.SUPABASE_URL?.replace(/\/$/,"");const key=process.env.SUPABASE_PUBLISHABLE_KEY;return url&&key?{url,key}:null; }
export function setSession(res:NextResponse,session:{access_token:string;refresh_token:string;expires_in?:number}){
 res.cookies.set("sp_access",session.access_token,{httpOnly:true,secure,sameSite:"lax",path:"/",maxAge:Math.min(Math.max(session.expires_in||3600,60),3600)});
 res.cookies.set("sp_refresh",session.refresh_token,{httpOnly:true,secure,sameSite:"lax",path:"/",maxAge:60*60*24*7});
}
export function clearSession(res:NextResponse){for(const name of ["sp_access","sp_refresh"])res.cookies.set(name,"",{httpOnly:true,secure,sameSite:"lax",path:"/",maxAge:0});}
export async function authenticated(request:NextRequest){
 const c=config();if(!c)return null;
 let token=request.cookies.get("sp_access")?.value;
 const verify=async(t:string)=>{const r=await fetch(c.url+"/auth/v1/user",{headers:{apikey:c.key,Authorization:"Bearer "+t},cache:"no-store",signal:AbortSignal.timeout(8000)});return r.ok?await r.json():null;};
 try{
  if(token){const user=await verify(token);if(user?.id)return {user,token,session:null};}
  const refresh=request.cookies.get("sp_refresh")?.value;if(!refresh)return null;
  const r=await fetch(c.url+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:c.key,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:refresh}),cache:"no-store",signal:AbortSignal.timeout(8000)});
  if(!r.ok)return null;
  const session=await r.json();if(!session.access_token||!session.refresh_token)return null;
  const refreshedToken: string = session.access_token;const user=await verify(refreshedToken);return user?.id?{user,token:refreshedToken,session}:null;
 }catch{return null;}
}
