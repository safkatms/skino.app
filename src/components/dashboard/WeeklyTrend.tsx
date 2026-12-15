import React, { useCallback, useMemo, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, LayoutChangeEvent } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { useRouter } from "expo-router";
import { LineChart } from "react-native-gifted-charts";
import { colors, metricColors, radius, semantic } from "../ui/theme";
import { font, spacing } from "@/components/ui/typography";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { EmptyState } from "@/components/ui/States";
import { formatCompact, formatCurrency } from "@/lib/format";
import { formatWeekRange, formatWeekStart } from "@/lib/week-label";

export interface WeeklySummary {
  weekKey: string;
  label: string;
  sales: number;
  profit: number;
  marketing: number;
  netProfit: number;
  returned: number;
  payments: number;
  actualProfit: number;
  due: number;
}

interface WeeklyTrendProps {
  weeks: WeeklySummary[];
}

type SeriesKey = "sales" | "profit" | "netProfit";
type Range = "8" | "12" | "all";

const SERIES: { key: SeriesKey; label: string; color: string; fillEnd: string }[] = [
  { key: "sales", label: "Sales", color: colors.gray[900], fillEnd: colors.gray[50] },
  { key: "profit", label: "Profit", color: colors.indigo[500], fillEnd: colors.indigo[50] },
  { key: "netProfit", label: "Net Profit", color: colors.green[500], fillEnd: colors.green[50] },
];

const ATH_COLOR = colors.amber[500];

export function WeeklyTrend({ weeks: allWeeks }: WeeklyTrendProps) {
  const router = useRouter();
  const [range, setRange] = useState<Range>("12");
  const [visible, setVisible] = useState<Record<SeriesKey, boolean>>({
    sales: true,
    profit: true,
    netProfit: true,
  });
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [chartWidth, setChartWidth] = useState(0);

  const weeks = useMemo(
    () => (range === "all" ? allWeeks : allWeeks.slice(-Number(range))),
    [allWeeks, range],
  );

  const highestWeekKey = useMemo(
    () => allWeeks.reduce((a, b) => (b.sales > a.sales ? b : a), allWeeks[0])?.weekKey,
    [allWeeks],
  );

  const activeSeries = SERIES.filter((s) => visible[s.key]);
  const many = weeks.length > 8;

  const toggleSeries = (key: SeriesKey) => {
    setVisible((v) => {
      const next = { ...v, [key]: !v[key] };
      // keep at least one series on
      return Object.values(next).some(Boolean) ? next : v;
    });
  };

  const changeRange = (r: Range) => {
    setRange(r);
    setSelectedIdx(null);
  };

  const datasets = useMemo(
    () =>
      activeSeries.map((s, si) =>
        weeks.map((w) => {
          const isAth = s.key === "sales" && w.weekKey === highestWeekKey;
          return {
            value: w[s.key],
            // only the first visible series carries x-axis labels
            label: si === 0 ? formatWeekStart(w.weekKey) : undefined,
            hideDataPoint: many && !isAth,
            ...(isAth
              ? {
                  customDataPoint: () => <View style={styles.athDot} />,
                }
              : null),
          };
        }),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [weeks, highestWeekKey, many, visible],
  );

  const onLayout = (e: LayoutChangeEvent) => setChartWidth(e.nativeEvent.layout.width);

  const handlePointer = useCallback(
    ({ pointerIndex }: { pointerIndex: number }) => {
      if (pointerIndex >= 0) setSelectedIdx((prev) => (prev === pointerIndex ? prev : pointerIndex));
    },
    [],
  );

  if (!allWeeks.length) {
    return (
      <EmptyState card icon="bar-chart-2" title="No trend data" body="Weekly performance will appear here." />
    );
  }

  const selected = selectedIdx != null ? weeks[selectedIdx] : null;
  const yLabelWidth = 44;
  // spacing so the visible range fits without scrolling when possible
  const pointSpacing =
    chartWidth > 0 ? Math.max(28, (chartWidth - yLabelWidth - 24) / Math.max(weeks.length - 1, 1)) : 40;

  const seriesProps: Record<string, unknown> = {};
  activeSeries.forEach((s, i) => {
    const n = i + 1;
    seriesProps[n === 1 ? "data" : `data${n}`] = datasets[i];
    seriesProps[`color${n}`] = s.color;
    seriesProps[`startFillColor${n}`] = s.color;
    seriesProps[`endFillColor${n}`] = s.fillEnd;
    seriesProps[`startOpacity${n}`] = 0.18;
    seriesProps[`endOpacity${n}`] = 0;
    seriesProps[`dataPointsColor${n}`] = s.color;
  });

  return (
    <Card
      title="Performance Trend"
      subtitle="Drag across the chart to inspect a week"
      gap={12}
    >
      {/* Range + series toggles */}
      <SegmentedControl
        size="sm"
        tone="soft"
        value={range}
        onChange={changeRange}
        options={[
          { key: "8", label: "8W" },
          { key: "12", label: "12W" },
          { key: "all", label: "All" },
        ]}
      />

      <View style={styles.legend}>
        {SERIES.map((s) => {
          const on = visible[s.key];
          return (
            <TouchableOpacity
              key={s.key}
              style={[styles.chip, on && { borderColor: s.color, backgroundColor: semantic.surface }]}
              onPress={() => toggleSeries(s.key)}
              activeOpacity={0.7}
              accessibilityRole="switch"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`Show ${s.label}`}
            >
              <View style={[styles.chipDot, { backgroundColor: on ? s.color : colors.gray[300] }]} />
              <Text style={[styles.chipText, !on && styles.chipTextOff]}>{s.label}</Text>
            </TouchableOpacity>
          );
        })}
        {visible.sales && (
          <View style={styles.athLegend}>
            <View style={styles.athDotSmall} />
            <Text style={styles.chipText}>All-time high</Text>
          </View>
        )}
      </View>

      {/* Chart */}
      <View onLayout={onLayout} style={styles.chartContainer}>
        {chartWidth > 0 && (
          <LineChart
            key={`${range}-${activeSeries.map((s) => s.key).join()}`}
            {...(seriesProps as any)}
            areaChart
            curved
            isAnimated
            animationDuration={500}
            height={170}
            width={chartWidth - yLabelWidth - 8}
            spacing={pointSpacing}
            initialSpacing={12}
            endSpacing={12}
            noOfSections={4}
            scrollToEnd
            yAxisLabelWidth={yLabelWidth}
            formatYLabel={(label: string) => formatCompact(Number(label))}
            yAxisThickness={0}
            xAxisThickness={1}
            xAxisColor={colors.gray[100]}
            rulesColor={colors.gray[100]}
            rulesType="solid"
            yAxisTextStyle={styles.axisText}
            xAxisLabelTextStyle={[styles.axisText, { width: 44, marginLeft: -10 }]}
            dataPointsRadius={3}
            getPointerProps={handlePointer}
            pointerConfig={{
              pointerStripColor: colors.gray[300],
              pointerStripWidth: 1,
              pointerStripUptoDataPoint: false,
              strokeDashArray: [4, 4],
              pointerColor: semantic.brand,
              radius: 4,
              activatePointersOnLongPress: false,
              autoAdjustPointerLabelPosition: true,
              persistPointer: true,
              pointerLabelWidth: 150,
              pointerLabelHeight: 30 + activeSeries.length * 18,
              pointerLabelComponent: (_items: unknown, _sec: unknown, idx: number) => {
                const w = weeks[idx];
                if (!w) return null;
                return (
                  <View style={styles.tooltip}>
                    <Text style={styles.tooltipTitle}>{formatWeekStart(w.weekKey)}</Text>
                    {activeSeries.map((s) => (
                      <View key={s.key} style={styles.tooltipRow}>
                        <View style={[styles.chipDot, { backgroundColor: s.color }]} />
                        <Text style={styles.tooltipLabel}>{s.label}</Text>
                        <Text style={styles.tooltipValue}>{formatCompact(w[s.key])}</Text>
                      </View>
                    ))}
                  </View>
                );
              },
            }}
          />
        )}
      </View>

      {/* Selected week detail */}
      {selected && (
        <View style={styles.details}>
          <View style={styles.detailsHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.detailsTitle}>{formatWeekRange(selected.weekKey)}</Text>
              <View style={styles.badgeRow}>
                {selected.weekKey === highestWeekKey && (
                  <View style={styles.badgeHighest}>
                    <Text style={styles.badgeHighestText}>↑ All-time high</Text>
                  </View>
                )}
                {selected.weekKey === allWeeks[allWeeks.length - 1]?.weekKey && (
                  <View style={styles.badgeCurrent}>
                    <Text style={styles.badgeCurrentText}>Current week</Text>
                  </View>
                )}
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setSelectedIdx(null)}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Close week details"
            >
              <Feather name="x" size={16} color={colors.gray[500]} />
            </TouchableOpacity>
          </View>

          <View style={styles.detailsGrid}>
            {(
              [
                ["sales", "Sales", selected.sales],
                ["profit", "Profit", selected.profit],
                ["netProfit", "Net Profit", selected.netProfit],
                ["returned", "Returned", selected.returned],
                ["marketing", "Marketing", selected.marketing],
                ["collected", "Collected", selected.payments],
              ] as const
            ).map(([key, label, value]) => (
              <View key={key} style={styles.detailItem}>
                <View style={[styles.detailIcon, { backgroundColor: metricColors[key].bg }]}>
                  <Feather name={metricColors[key].icon} size={12} color={metricColors[key].color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.detailLabel}>{label}</Text>
                  <Text style={[styles.detailValue, { color: metricColors[key].color }]}>
                    {formatCurrency(value)}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {selected.due > 0 && (
            <View style={styles.dueRow}>
              <Feather name="alert-circle" size={14} color={colors.red[500]} />
              <Text style={styles.dueLabel}>Outstanding due</Text>
              <Text style={styles.dueValue}>{formatCurrency(selected.due)}</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.viewLink}
            onPress={() => router.push(`/(app)/sales/entries/${selected.weekKey}` as any)}
            accessibilityRole="link"
          >
            <Text style={styles.viewLinkText}>View entries</Text>
            <Feather name="arrow-right" size={14} color={semantic.brand} />
          </TouchableOpacity>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    minHeight: 32,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.gray[200],
    backgroundColor: colors.gray[50],
  },
  chipDot: { width: 8, height: 8, borderRadius: 2 },
  chipText: { fontSize: font.xs, fontWeight: font.semibold, color: colors.gray[700] },
  chipTextOff: { color: colors.gray[400], textDecorationLine: "line-through" },
  athLegend: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 4 },
  athDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: ATH_COLOR,
    borderWidth: 2,
    borderColor: colors.white,
  },
  athDotSmall: { width: 9, height: 9, borderRadius: 5, backgroundColor: ATH_COLOR },

  chartContainer: { marginHorizontal: -4, minHeight: 210, overflow: "hidden" },
  axisText: { color: colors.gray[500], fontSize: 10 },

  tooltip: {
    backgroundColor: colors.gray[900],
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 3,
  },
  tooltipTitle: { color: colors.white, fontSize: font.xs, fontWeight: font.bold },
  tooltipRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  tooltipLabel: { color: colors.gray[300], fontSize: font.xs, flex: 1 },
  tooltipValue: { color: colors.white, fontSize: font.xs, fontWeight: font.bold },

  badgeRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: spacing.sm, flexWrap: "wrap" },
  badgeHighest: {
    backgroundColor: colors.amber[100],
    borderRadius: 5,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: colors.amber[200],
  },
  badgeHighestText: { fontSize: font.xs, fontWeight: font.extrabold, color: colors.amber[700] },
  badgeCurrent: {
    backgroundColor: colors.indigo[50],
    borderRadius: 5,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: colors.indigo[200],
  },
  badgeCurrentText: { fontSize: font.xs, fontWeight: font.bold, color: colors.indigo[600] },

  details: {
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: semantic.border,
    backgroundColor: colors.gray[50],
  },
  detailsHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 },
  detailsTitle: { fontSize: font.md, fontWeight: font.extrabold, color: colors.gray[800] },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: radius.sm + 2,
    backgroundColor: semantic.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: semantic.border,
  },
  detailsGrid: { flexDirection: "row", flexWrap: "wrap", rowGap: 10 },
  detailItem: { width: "50%", flexDirection: "row", alignItems: "center", gap: 8, paddingRight: 6 },
  detailIcon: { width: 28, height: 28, borderRadius: radius.sm, alignItems: "center", justifyContent: "center" },
  detailLabel: { fontSize: font.xs, color: semantic.text.muted },
  detailValue: { fontSize: font.base, fontWeight: font.extrabold, marginTop: 1 },
  dueRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: semantic.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  dueLabel: { flex: 1, fontSize: font.sm, fontWeight: font.semibold, color: colors.red[500] },
  dueValue: { fontSize: font.md, fontWeight: font.black, color: colors.red[500] },
  viewLink: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 40,
    borderRadius: radius.md,
    backgroundColor: colors.indigo[50],
  },
  viewLinkText: { fontSize: font.base, fontWeight: font.bold, color: semantic.brand },
});
