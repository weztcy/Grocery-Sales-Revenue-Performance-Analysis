import { NextRequest, NextResponse } from "next/server";
import { queryDashboardData } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const data = await queryDashboardData({
      month: searchParams.get("month") || "all",
      category: searchParams.get("category") || "all",
      discount: searchParams.get("discount") || "all",
      priceTier: searchParams.get("priceTier") || "all",
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error("Dashboard query failed:", error);
    return NextResponse.json(
      { error: "Gagal memuat data analitik." },
      { status: 500 }
    );
  }
}
