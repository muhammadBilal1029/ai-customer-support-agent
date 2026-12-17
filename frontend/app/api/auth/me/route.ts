import {NextRequest,NextResponse} from "next/server";
import {authenticated,config,setSession,clearSession} from "../session";
export async function GET(req:NextRequest){
 const auth=await authenticated(req);if(!auth)return NextResponse.json({error:"Not authenticated"},{status:401});
 const c=config()!;
 try{
 const r=await fetch(c.url+"/rest/v1/organization_members?select=role,organizations(id,name,slug,chatbots(id,name,is_active))&user_id=eq."+encodeURIComponent(auth.user.id),{headers:{apikey:c.key,Authorization:"Bearer "+auth.token},cache:"no-store",signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw new Error("Organization lookup failed");
 const memberships=await r.json();
 const res=NextResponse.json({email:auth.user.email,memberships});if(auth.session)setSession(res,auth.session);return res;
 }catch{const res=NextResponse.json({error:"Unable to load workspace."},{status:503});if(auth.session)setSession(res,auth.session);return res;}
}
