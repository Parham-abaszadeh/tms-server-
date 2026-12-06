import DashboardOverview from "@/components/dashboard/DashboardOverview";
import DailyDriversList from "@/components/dashboard/DailyDriversList";
import DeliveryScene from "@/components/dashboard/DeliveryScene";

export default function DashboardPage() {
  return (
    <main className="main-content dash-page">

      <DeliveryScene />

      <DashboardOverview />

      <DailyDriversList />

    </main>
  );
}
