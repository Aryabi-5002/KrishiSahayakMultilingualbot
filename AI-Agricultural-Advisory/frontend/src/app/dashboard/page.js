"use client";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import WelcomeCard from "@/components/dashboard/WelcomeCard";
import QuickActions from "../../components/dashboard/QuickActions";
import RecentConversations from "../../components/dashboard/RecentConversations";

export default function DashboardPage() {
  return (
    <DashboardLayout>

      <WelcomeCard />

      <QuickActions />

      <RecentConversations />

    </DashboardLayout>
  );
}