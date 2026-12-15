import React from "react";
import { View, Text, StyleSheet, ImageBackground } from "react-native";
import { font, spacing } from "@/components/ui/typography";
import { colors, radius } from "@/components/ui/theme";
import { ChangeBadge } from "@/components/ui/ChangeBadge";
import { formatCurrency, pctChange } from "@/lib/format";
import { formatWeekShort } from "@/lib/week-label";

export interface HeroMetrics {
  todaySales: number;
  todayProfit: number;
  yesterdaySales?: number;
  yesterdayProfit?: number;
  weekSales: number;
  weekProfit: number;
  lastWeekSales?: number;
  lastWeekProfit?: number;
  currentWeekKey: string;
}

const HERO_MUTED = colors.indigo[200]; // readable on the dark hero image

export function DashboardHero({ metrics }: { metrics: HeroMetrics }) {
  const m = metrics;
  const todayLabel = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" });

  return (
    <ImageBackground
      source={require("../../../assets/dashboard-hero.png")}
      style={s.hero}
      imageStyle={s.heroImage}
      resizeMode="cover"
    >
      {/* Today — primary */}
      <View style={{ gap: spacing.xs }}>
        <Text style={s.eyebrow}>TODAY · {todayLabel}</Text>
      </View>

      <View style={s.row}>
        <View style={s.block}>
          <Text style={s.label}>Sales</Text>
          <Text style={s.valueXL} adjustsFontSizeToFit numberOfLines={1}>
            {formatCurrency(m.todaySales)}
          </Text>
          <ChangeBadge tone="dark" pct={pctChange(m.todaySales, m.yesterdaySales)} vs="vs yesterday" />
        </View>
        <View style={s.dividerV} />
        <View style={s.block}>
          <Text style={s.label}>Profit</Text>
          <Text style={s.valueXL} adjustsFontSizeToFit numberOfLines={1}>
            {formatCurrency(m.todayProfit)}
          </Text>
          <ChangeBadge tone="dark" pct={pctChange(m.todayProfit, m.yesterdayProfit)} vs="vs yesterday" />
        </View>
      </View>

      {/* This week — secondary */}
      <View style={s.weekPanel}>
        <View style={s.weekHeader}>
          <Text style={s.weekTitle}>This week</Text>
          <Text style={s.weekRange}>{m.currentWeekKey ? formatWeekShort(m.currentWeekKey) : "—"}</Text>
        </View>
        <View style={s.row}>
          <View style={s.block}>
            <Text style={s.label}>Sales</Text>
            <Text style={s.valueM}>{formatCurrency(m.weekSales)}</Text>
            <ChangeBadge tone="dark" pct={pctChange(m.weekSales, m.lastWeekSales)} vs="vs last wk" />
          </View>
          <View style={s.block}>
            <Text style={s.label}>Profit</Text>
            <Text style={s.valueM}>{formatCurrency(m.weekProfit)}</Text>
            <ChangeBadge tone="dark" pct={pctChange(m.weekProfit, m.lastWeekProfit)} vs="vs last wk" />
          </View>
        </View>
      </View>
    </ImageBackground>
  );
}

const s = StyleSheet.create({
  hero: { padding: spacing["3xl"], gap: spacing.xl, overflow: "hidden", borderRadius: radius.xl },
  heroImage: { borderRadius: radius.xl },

  eyebrow: { fontSize: font.xs, fontWeight: font.bold, color: HERO_MUTED, letterSpacing: 0.8 },

  row: { flexDirection: "row", alignItems: "flex-start", gap: spacing.lg },
  block: { flex: 1, gap: spacing.sm },
  dividerV: { width: 1, backgroundColor: "rgba(199,210,254,0.35)", alignSelf: "stretch" },

  label: { fontSize: font.sm, fontWeight: font.semibold, color: HERO_MUTED, letterSpacing: 0.3 },
  valueXL: { fontSize: font.hero, fontWeight: font.extrabold, color: "#fff", letterSpacing: -0.5 },
  valueM: { fontSize: font["2xl"], fontWeight: font.extrabold, color: "#fff" },

  weekPanel: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  weekHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  weekTitle: { fontSize: font.md, fontWeight: font.bold, color: "#fff" },
  weekRange: { fontSize: font.sm, color: HERO_MUTED },
});
