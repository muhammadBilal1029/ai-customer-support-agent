import {NextRequest,NextResponse} from "next/server";
import {clearSession,config} from "../session";
export async function POST(req:NextRequest){
 const c=config();const token=req.cookies.get("sp_access")?.value;
 if(c&&token){try{await fetch(c.url+"/auth/v1/logout",{method:"POST",headers:{apikey:c.key,Authorization:"Bearer "+token},signal:AbortSignal.timeout(5000)})}catch{}}
 const res=NextResponse.json({ok:true});clearSession(res);return res;
}
