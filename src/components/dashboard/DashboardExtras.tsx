import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors, metricColors, radius, semantic } from "@/components/ui/theme";
import { font } from "@/components/ui/typography";
import { SkeletonBox, SkeletonGroup } from "@/components/ui/Skeleton";
import { formatCurrency } from "@/lib/format";

/** Red banner shown when last week still has an outstanding balance. */
export function DueAlert({ amount, onPress }: { amount: number; onPress: () => void }) {
  return (
    <TouchableOpacity
      style={s.due}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={`Last week has ${formatCurrency(amount)} outstanding. View entries.`}
    >
      <View style={s.dueIcon}>
        <Feather name="alert-circle" size={17} color={colors.red[500]} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.dueTitle}>Last week has {formatCurrency(amount)} outstanding</Text>
        <Text style={s.dueSub}>Tap to review entries and record a payment</Text>
      </View>
      <Feather name="chevron-right" size={18} color={colors.red[400]} />
    </TouchableOpacity>
  );
}

type IconName = React.ComponentProps<typeof Feather>["name"];

export interface QuickAction {
  label: string;
  icon: IconName;
  color: string;
  bg: string;
  onPress: () => void;
}

export function QuickActions({ actions }: { actions: QuickAction[] }) {
  return (
    <View style={s.qaRow}>
      {actions.map((a) => (
        <TouchableOpacity
          key={a.label}
          style={s.qa}
          onPress={a.onPress}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel={a.label}
        >
          <View style={[s.qaIcon, { backgroundColor: a.bg }]}>
            <Feather name={a.icon} size={18} color={a.color} />
          </View>
          <Text style={s.qaLabel} numberOfLines={1}>
            {a.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export const defaultQuickActionColors = {
  sale: { color: metricColors.profit.color, bg: metricColors.profit.bg },
  payment: { color: metricColors.collected.color, bg: metricColors.collected.bg },
  report: { color: colors.gray[700], bg: colors.gray[100] },
};

export function DashboardSkeleton() {
  return (
    <SkeletonGroup style={s.skWrap}>
      <SkeletonBox w="100%" h={250} r={radius.xl} />
      <View style={s.qaRow}>
        {[0, 1, 2].map((i) => (
          <SkeletonBox key={i} w="31%" h={76} r={radius.lg} />
        ))}
      </View>
      <View style={s.skCard}>
        <SkeletonBox w="55%" h={14} />
        <SkeletonBox w="100%" h={40} r={radius.md} />
        <SkeletonBox w="100%" h={60} r={radius.md} />
        <View style={s.skGrid}>
          {[0, 1, 2, 3].map((i) => (
            <SkeletonBox key={i} w="48.5%" h={84} r={radius.md} />
          ))}
        </View>
      </View>
      <SkeletonBox w="100%" h={280} r={radius.xl} />
    </SkeletonGroup>
  );
}

const s = StyleSheet.create({
  due: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.red[50],
    borderWidth: 1,
    borderColor: colors.red[200],
  },
  dueIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: semantic.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  dueTitle: { fontSize: font.base, fontWeight: font.bold, color: colors.red[700] },
  dueSub: { fontSize: font.xs, color: colors.red[600], marginTop: 1 },

  qaRow: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  qa: {
    flex: 1,
    alignItems: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: radius.lg,
    backgroundColor: semantic.surface,
    borderWidth: 1,
    borderColor: semantic.border,
  },
  qaIcon: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  qaLabel: { fontSize: font.sm, fontWeight: font.semibold, color: colors.gray[700] },

  skWrap: { padding: 16, gap: 12 },
  skCard: {
    backgroundColor: semantic.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: semantic.border,
    padding: 16,
    gap: 12,
  },
  skGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10 },
});
