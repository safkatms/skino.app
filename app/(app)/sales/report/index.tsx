import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { useRouter } from "expo-router";
import { api } from "@/lib/axios";
import { Spinner } from "@/components/ui/Spinner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { DatePickerField } from "@/components/ui/DatePickerField";
import { MultiWeekPicker } from "@/components/ui/MultiWeekPicker";
import { SummaryCard, SummaryMetric } from "@/components/sales/SummaryCard";
import { getApiErrorMessage } from "@/lib/api-error";
import { useWeeks } from "@/hooks/use-weeks";
import { colors } from "@/components/ui/theme";
import { formatWeekRange, formatYmd, toYmd } from "@/lib/week-label";
import type { ApiResponse } from "@/types/api";

// ── Types ────────────────────────────────────────────────────────────────────

interface ReportTotals {
  sales: number;
  profit: number;
  payments: number;
  returned: number;
  marketing: number;
  netProfit: number;
  actualProfit: number;
  due: number;
}

interface ReportWeek extends ReportTotals {
  weekKey: string;
  label: string;
}

interface SalesReport {
  filter: { from: string; to: string } | { weekKeys: string[] };
  weekKeys: string[];
  weekCount: number;
  total: ReportTotals;
  weeks: ReportWeek[];
}

type Mode = "range" | "weeks";
type AppliedFilter =
  | { mode: "range"; from: string; to: string }
  | { mode: "weeks"; weekKeys: string[] };

// ── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (v: number) =>
  `৳${v.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

function buildMetrics(t: ReportTotals): SummaryMetric[] {
  return [
    { label: "Sales", icon: "shopping-cart", value: fmt(t.sales), color: colors.gray[900], hero: true },
    { label: "Profit (30%)", icon: "dollar-sign", value: fmt(t.profit), color: colors.indigo[600] },
    { label: "Collected", icon: "download", value: fmt(t.payments), color: colors.green[600] },
    { label: "Actual Profit", icon: "check-square", value: fmt(t.actualProfit), color: colors.indigo[600] },
    { label: "Returned", icon: "rotate-ccw", value: fmt(t.returned), color: colors.orange[500] },
    { label: "Marketing", icon: "radio", value: fmt(t.marketing), color: "#A855F7" },
    {
      label: "Due",
      icon: "file-text",
      value: fmt(Math.abs(t.due)),
      color: t.due > 0 ? colors.red[500] : colors.green[500],
    },
  ];
}

const PRESETS: { label: string; range: () => [Date, Date] }[] = [
  {
    label: "This month",
    range: () => {
      const n = new Date();
      return [new Date(n.getFullYear(), n.getMonth(), 1), n];
    },
  },
  {
    label: "Last month",
    range: () => {
      const n = new Date();
      return [
        new Date(n.getFullYear(), n.getMonth() - 1, 1),
        new Date(n.getFullYear(), n.getMonth(), 0),
      ];
    },
  },
  {
    label: "Last 3 months",
    range: () => {
      const n = new Date();
      return [new Date(n.getFullYear(), n.getMonth() - 2, 1), n];
    },
  },
  {
    label: "This year",
    range: () => {
      const n = new Date();
      return [new Date(n.getFullYear(), 0, 1), n];
    },
  },
];

// ── Screen ───────────────────────────────────────────────────────────────────

export default function SalesReportScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [mode, setMode] = useState<Mode>("range");
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [selectedWeeks, setSelectedWeeks] = useState<string[]>([]);
  const [applied, setApplied] = useState<AppliedFilter | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const { data: weekKeys = [], isLoading: weeksLoading } = useWeeks();

  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["sales", "report", applied],
    enabled: !!applied,
    queryFn: async () => {
      const params =
        applied!.mode === "range"
          ? { from: applied!.from, to: applied!.to }
          : { weekKeys: applied!.weekKeys.join(",") };
      const res = await api.get<ApiResponse<SalesReport>>("/sales/report", { params });
      return res.data.data;
    },
  });

  const canApply =
    mode === "range" ? !!from && !!to && from <= to : selectedWeeks.length > 0;

  const apply = () => {
    if (!canApply) return;
    setApplied(
      mode === "range"
        ? { mode: "range", from: from!, to: to! }
        : { mode: "weeks", weekKeys: [...selectedWeeks].sort() },
    );
  };

  const reset = () => {
    setFrom(null);
    setTo(null);
    setSelectedWeeks([]);
    setApplied(null);
  };

  const onRefresh = async () => {
    if (!applied) return;
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const filterLabel = !applied
    ? ""
    : applied.mode === "range"
      ? `${formatYmd(applied.from)} – ${formatYmd(applied.to)}`
      : `${applied.weekKeys.length} selected week${applied.weekKeys.length !== 1 ? "s" : ""}`;

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
          <Feather name="arrow-left" size={20} color={colors.gray[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sales Report</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.indigo[600]]}
          />
        }
      >
        {/* ── Filter card ─────────────────────────────────────────────── */}
        <View style={styles.filterCard}>
          <View style={styles.segment}>
            {(
              [
                { key: "range", label: "Date range", icon: "calendar" },
                { key: "weeks", label: "Select weeks", icon: "layers" },
              ] as const
            ).map((opt) => {
              const active = mode === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                  onPress={() => setMode(opt.key)}
                  activeOpacity={0.8}
                >
                  <Feather
                    name={opt.icon}
                    size={14}
                    color={active ? colors.indigo[600] : colors.gray[500]}
                  />
                  <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {mode === "range" ? (
            <>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.presets}
              >
                {PRESETS.map((p) => (
                  <TouchableOpacity
                    key={p.label}
                    style={styles.presetChip}
                    onPress={() => {
                      const [a, b] = p.range();
                      setFrom(toYmd(a));
                      setTo(toYmd(b));
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.presetText}>{p.label}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <View style={styles.dateRow}>
                <DatePickerField
                  label="From"
                  value={from}
                  maxDate={to}
                  onChange={setFrom}
                />
                <DatePickerField
                  label="To"
                  value={to}
                  minDate={from}
                  onChange={setTo}
                />
              </View>
              <Text style={styles.hint}>
                A Sat–Fri week is included if most of its days (its Tuesday) fall in these
                dates, the same rule as the monthly summary.
              </Text>
            </>
          ) : (
            <MultiWeekPicker
              weekKeys={weekKeys}
              value={selectedWeeks}
              onChange={setSelectedWeeks}
              loading={weeksLoading}
            />
          )}

          <View style={styles.actionRow}>
            <Button variant="ghost" onPress={reset} style={{ flex: 1 }}>
              Reset
            </Button>
            <Button
              onPress={apply}
              disabled={!canApply}
              loading={isFetching && !!applied}
              style={{ flex: 2 }}
            >
              Apply filter
            </Button>
          </View>
        </View>

        {/* ── Results ─────────────────────────────────────────────────── */}
        {!applied ? (
          <View style={styles.emptyState}>
            <Feather name="filter" size={28} color={colors.gray[300]} />
            <Text style={styles.emptyTitle}>Choose a filter</Text>
            <Text style={styles.emptySub}>
              Pick a date range or select weeks, then tap Apply filter.
            </Text>
          </View>
        ) : error ? (
          <Alert message={getApiErrorMessage(error)} />
        ) : !data ? (
          <View style={{ paddingVertical: 32 }}>
            <Spinner />
          </View>
        ) : data.weekCount === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="inbox" size={28} color={colors.gray[300]} />
            <Text style={styles.emptyTitle}>No entries found</Text>
            <Text style={styles.emptySub}>Nothing was recorded for {filterLabel}.</Text>
          </View>
        ) : (
          <>
            <Text style={styles.sectionTitle}>TOTAL</Text>
            <SummaryCard
              dateLabel={filterLabel}
              subLabel={`${data.weekCount} week${data.weekCount !== 1 ? "s" : ""} with entries`}
              settled={data.total.due <= 0}
              settledLabel="Cleared"
              metrics={buildMetrics(data.total)}
            />

            <Text style={styles.sectionTitle}>BY WEEK</Text>
            {data.weeks.map((w) => (
              <SummaryCard
                key={w.weekKey}
                dateLabel={formatWeekRange(w.weekKey)}
                subLabel={w.weekKey}
                settled={w.due <= 0}
                settledLabel="Cleared"
                onPress={() => router.push(`/(app)/sales/entries/${w.weekKey}` as any)}
                metrics={buildMetrics(w)}
              />
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F4F5F9" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  backBtn: { padding: 2 },
  headerTitle: { fontSize: 17, fontWeight: "800", color: colors.gray[900] },

  scrollContent: { padding: 16, gap: 10, paddingBottom: 40 },

  // Filter card
  filterCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: "#EEF0F5",
  },
  segment: {
    flexDirection: "row",
    backgroundColor: colors.gray[100],
    borderRadius: 12,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
    borderRadius: 9,
  },
  segmentBtnActive: {
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  segmentText: { fontSize: 13, fontWeight: "600", color: colors.gray[500] },
  segmentTextActive: { color: colors.indigo[600], fontWeight: "700" },

  presets: { gap: 8 },
  presetChip: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.indigo[200],
    backgroundColor: colors.indigo[50],
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  presetText: { fontSize: 12, fontWeight: "600", color: colors.indigo[700] },

  dateRow: { flexDirection: "row", gap: 10 },
  hint: { fontSize: 11, color: colors.gray[400], marginTop: -4 },

  actionRow: { flexDirection: "row", gap: 10 },

  // Results
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.gray[400],
    letterSpacing: 1.2,
    marginTop: 6,
    marginLeft: 4,
  },
  emptyState: {
    alignItems: "center",
    gap: 6,
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  emptyTitle: { fontSize: 15, fontWeight: "700", color: colors.gray[700] },
  emptySub: { fontSize: 13, color: colors.gray[400], textAlign: "center" },
});
