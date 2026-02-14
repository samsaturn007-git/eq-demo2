import { NextResponse } from "next/server";
import { requireApiBusinessContext } from "@/lib/api-helpers";

export async function GET() {
  const auth = await requireApiBusinessContext();

  if (!auth.ok) {
    return auth.error;
  }

  const fallback = [
    {
      id: "team-1",
      business_id: auth.context.businessId,
      user_id: auth.context.userId,
      name: "Workspace Owner",
      email: "owner@equator.demo",
      role: "owner",
      status: "active",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: "team-2",
      business_id: auth.context.businessId,
      user_id: null,
      name: "Growth Operator",
      email: "growth@equator.demo",
      role: "admin",
      status: "active",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: "team-3",
      business_id: auth.context.businessId,
      user_id: null,
      name: "Support Lead",
      email: "support@equator.demo",
      role: "member",
      status: "invited",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  const { data, error } = await auth.context.supabase
    .from("team_members")
    .select("id,business_id,user_id,name,email,role,status,created_at,updated_at")
    .eq("business_id", auth.context.businessId)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ members: fallback, source: "demo", warning: error.message });
  }

  const rows = data ?? [];

  return NextResponse.json({
    members: rows.length > 0 ? rows : fallback,
    source: rows.length > 0 ? "live" : "demo"
  });
}
