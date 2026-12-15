import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors, radius, semantic } from './theme';
import { font } from './typography';

export interface SegmentOption<T extends string> {
  key: T;
  label: string;
  icon?: React.ComponentProps<typeof Feather>['name'];
}

interface Props<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (key: T) => void;
  /** "solid" = filled brand pill (default); "soft" = white pill on gray track. */
  tone?: 'solid' | 'soft';
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  tone = 'solid',
  size = 'md',
  style,
}: Props<T>) {
  return (
    <View style={[styles.track, tone === 'soft' && styles.trackSoft, style]} accessibilityRole="tablist">
      {options.map((o) => {
        const active = o.key === value;
        const fg = active ? (tone === 'solid' ? colors.white : semantic.brand) : semantic.text.muted;
        return (
          <TouchableOpacity
            key={o.key}
            style={[
              styles.item,
              size === 'sm' && styles.itemSm,
              active && (tone === 'solid' ? styles.activeSolid : styles.activeSoft),
            ]}
            onPress={() => onChange(o.key)}
            activeOpacity={0.7}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
          >
            {o.icon && <Feather name={o.icon} size={14} color={fg} />}
            <Text style={[styles.label, size === 'sm' && styles.labelSm, { color: fg }, active && styles.labelActive]}>
              {o.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: semantic.border,
    backgroundColor: semantic.surface,
    borderRadius: radius.md,
    padding: 3,
    gap: 2,
  },
  trackSoft: { backgroundColor: colors.gray[100], borderColor: colors.gray[100] },
  item: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 6,
    borderRadius: radius.sm + 1,
  },
  itemSm: { minHeight: 32 },
  activeSolid: { backgroundColor: semantic.brand },
  activeSoft: {
    backgroundColor: semantic.surface,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  label: { fontSize: font.sm, fontWeight: font.semibold },
  labelSm: { fontSize: font.xs },
  labelActive: { fontWeight: font.bold },
});
