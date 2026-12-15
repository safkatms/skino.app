import React, { useState } from "react";
import { View, ScrollView, RefreshControl, Alert as RNAlert } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { api } from "@/lib/axios";
import { logout } from "@/lib/auth";
import { useAuthStore } from "@/store/auth.store";
import { semantic } from "@/components/ui/theme";
import { ErrorState } from "@/components/ui/States";
import { pctChange } from "@/lib/format";
import type { ApiResponse } from "@/types/api";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardHero } from "@/components/dashboard/DashboardHero";
import { PerformanceOverview, type PeriodMetrics } from "@/components/dashboard/PerformanceOverview";
import { WeeklySummary, WeeklyTrend } from "@/components/dashboard/WeeklyTrend";
import {
  DashboardSkeleton,
  DueAlert,
  QuickActions,
  defaultQuickActionColors,
} from "@/components/dashboard/DashboardExtras";

interface Metrics {
  sales: number;
  profit: number;
  payments?: number;
  returned: number;
  marketing: number;
  netProfit: number;
  actualProfit?: number;
}
interface LastWeekMetrics extends Metrics {
  payments: number;
  due: number;
}
interface DashboardData {
  currentWeekKey: string;
  lastWeekKey: string;
  today: Metrics;
  yesterday: Metrics;
  week: Metrics;
  lastWeek: LastWeekMetrics;
  month: Metrics;
  total: Metrics;
}

const toPeriod = (m: Metrics, extra?: Partial<PeriodMetrics>): PeriodMetrics => ({
  sales: m.sales ?? 0,
  profit: m.profit ?? 0,
  returned: m.returned ?? 0,
  marketing: m.marketing ?? 0,
  netProfit: m.netProfit ?? 0,
  actualProfit: m.actualProfit,
  payments: m.payments,
  ...extra,
});

export default function DashboardScreen() {
  const router = useRouter();
  const { setAuthenticated } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<DashboardData>>("/sales/dashboard");
      return res.data.data!;
    },
  });

  const { data: weeklyChartData, refetch: refetchChart } = useQuery({
    queryKey: ["sales", "summary", "weekly", "chart"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<WeeklySummary[]>>("/sales/summary/weekly");
      return [...(res.data.data ?? [])].reverse();
    },
  });

  const refetchAll = () => Promise.all([refetch(), refetchChart()]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetchAll();
    setRefreshing(false);
  };

  const handleLogout = () => {
    RNAlert.alert("Log out?", "You'll need to sign in again to view your sales.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          await logout();
          setAuthenticated(false);
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: semantic.bg }}>
      <DashboardHeader onLogoutPress={handleLogout} />

      {isLoading && !data ? (
        <DashboardSkeleton />
      ) : error && !data ? (
        <ErrorState error={error} onRetry={refetchAll} retrying={isFetching} />
      ) : data ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[semantic.brand]} />
          }
        >
          {data.lastWeek.due > 0 && (
            <DueAlert
              amount={data.lastWeek.due}
              onPress={() => router.push(`/(app)/sales/entries/${data.lastWeekKey}` as any)}
            />
          )}

          <DashboardHero
            metrics={{
              todaySales: data.today.sales,
              todayProfit: data.today.profit,
              yesterdaySales: data.yesterday?.sales,
              yesterdayProfit: data.yesterday?.profit,
              weekSales: data.week.sales,
              weekProfit: data.week.profit,
              lastWeekSales: data.lastWeek.sales,
              lastWeekProfit: data.lastWeek.profit,
              currentWeekKey: data.currentWeekKey,
            }}
          />

          <QuickActions
            actions={[
              {
                label: "Add entry",
                icon: "plus-circle",
                ...defaultQuickActionColors.sale,
                onPress: () => router.push("/(app)/sales/add" as any),
              },
              {
                label: "Weekly",
                icon: "calendar",
                ...defaultQuickActionColors.payment,
                onPress: () => router.push("/(app)/sales/weekly" as any),
              },
              {
                label: "Report",
                icon: "file-text",
                ...defaultQuickActionColors.report,
                onPress: () => router.push("/(app)/sales/report" as any),
              },
            ]}
          />

          <PerformanceOverview
            week={toPeriod(data.week, {
              salesChange: pctChange(data.week.sales, data.lastWeek.sales),
              profitChange: pctChange(data.week.profit, data.lastWeek.profit),
            })}
            lastWeek={toPeriod(data.lastWeek)}
            month={toPeriod(data.month)}
            alltime={toPeriod(data.total)}
          />

          {weeklyChartData && <WeeklyTrend weeks={weeklyChartData} />}
        </ScrollView>
      ) : null}
    </View>
  );
}
