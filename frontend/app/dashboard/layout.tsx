import type {ReactNode} from "react";import {cookies} from "next/headers";import {redirect} from "next/navigation";
export const dynamic="force-dynamic";
export default async function DashboardLayout({children}:{children:ReactNode}){const jar=await cookies();if(!jar.get("sp_access")?.value&&!jar.get("sp_refresh")?.value)redirect("/login");return <>{children}</>}
