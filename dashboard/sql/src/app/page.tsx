import DashboardClient, { DashboardData } from "@/components/DashboardClient";
import { queryDashboardData } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Page() {
  const initialData = (await queryDashboardData({
    month: "all",
    category: "all",
    discount: "all",
    priceTier: "all",
  })) as DashboardData;

  return <DashboardClient initialData={initialData} />;
}
