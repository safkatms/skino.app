import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors, metricColors, radius, semantic, type MetricKey } from "../ui/theme";
import { font, spacing } from "@/components/ui/typography";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ChangeBadge } from "@/components/ui/ChangeBadge";
import { formatCurrency } from "@/lib/format";

type Period = "week" | "lastWeek" | "month" | "alltime";

export interface PeriodMetrics {
  sales: number;
  profit: number;
  returned: number;
  marketing: number;
  netProfit: number;
  actualProfit?: number;
  payments?: number;
  salesChange?: number | null;
  profitChange?: number | null;
}

interface PerformanceOverviewProps {
  week: PeriodMetrics;
  lastWeek: PeriodMetrics;
  month: PeriodMetrics;
  alltime: PeriodMetrics;
}

const PERIODS: { key: Period; label: string }[] = [
  { key: "week", label: "Week" },
  { key: "lastWeek", label: "Last Week" },
  { key: "month", label: "Month" },
  { key: "alltime", label: "All Time" },
];

function StatCard({ metric, label, value, change }: { metric: MetricKey; label: string; value?: number; change?: number | null }) {
  const m = metricColors[metric];
  return (
    <View style={s.statCard}>
      <View style={s.statTop}>
        <View style={[s.statIcon, { backgroundColor: m.bg }]}>
          <Feather name={m.icon} size={14} color={m.color} />
        </View>
        <ChangeBadge pct={change} />
      </View>
      <Text style={s.statLabel}>{label}</Text>
      <Text style={[s.statValue, { color: m.color }]} numberOfLines={1} adjustsFontSizeToFit>
        {formatCurrency(value)}
      </Text>
    </View>
  );
}

export function PerformanceOverview({ week, lastWeek, month, alltime }: PerformanceOverviewProps) {
  const [period, setPeriod] = useState<Period>("week");
  const metrics = { week, lastWeek, month, alltime }[period];
  const showPayments = metrics.payments != null;

  return (
    <Card title="Performance Overview" subtitle="Compare periods at a glance">
      <SegmentedControl options={PERIODS} value={period} onChange={setPeriod} />

      {/* Net profit — the headline figure for the period */}
      <View style={s.netBanner}>
        <View style={s.netIcon}>
          <Feather name="trending-up" size={18} color={colors.green[600]} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.netLabel}>Net Profit</Text>
          <Text style={s.netSub}>Profit after marketing</Text>
        </View>
        <Text style={s.netValue} numberOfLines={1} adjustsFontSizeToFit>
          {formatCurrency(metrics.netProfit)}
        </Text>
      </View>

      <View style={s.grid}>
        <StatCard metric="sales" label="Sales" value={metrics.sales} change={metrics.salesChange} />
        <StatCard metric="profit" label="Profit (30%)" value={metrics.profit} change={metrics.profitChange} />
        {showPayments && <StatCard metric="collected" label="Collected" value={metrics.payments} />}
        {showPayments && <StatCard metric="actualProfit" label="Actual Profit" value={metrics.actualProfit} />}
        <StatCard metric="returned" label="Returned" value={metrics.returned} />
        <StatCard metric="marketing" label="Marketing" value={metrics.marketing} />
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10 },
  statCard: {
    width: "48.5%",
    borderRadius: radius.md + 2,
    borderWidth: 1,
    borderColor: semantic.border,
    padding: spacing.lg,
  },
  statTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  statIcon: { width: 30, height: 30, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  statLabel: { fontSize: font.xs, fontWeight: font.semibold, color: semantic.text.muted, marginBottom: 3 },
  statValue: { fontSize: font["3xl"], fontWeight: font.extrabold, letterSpacing: -0.3 },

  netBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: radius.md + 2,
    backgroundColor: colors.green[50],
    borderWidth: 1,
    borderColor: colors.green[200],
    padding: 13,
  },
  netIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: semantic.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  netLabel: { fontSize: font.md, fontWeight: font.bold, color: colors.green[800] },
  netSub: { fontSize: font.xs, color: colors.green[700], marginTop: 1 },
  netValue: { fontSize: font["4xl"], fontWeight: font.extrabold, color: colors.green[700], letterSpacing: -0.4, maxWidth: "50%" },
});
