import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, semantic } from './theme';
import { font } from './typography';

interface ScreenHeaderProps {
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  /** Replaces the title block (e.g. a logo). */
  left?: React.ReactNode;
  right?: React.ReactNode;
}

export function ScreenHeader({ title, subtitle, onBack, left, right }: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top, height: 64 + insets.top }]}>
      {onBack && <IconButton icon="arrow-left" label="Go back" onPress={onBack} />}
      <View style={[styles.center, onBack && styles.centerWithBack]}>
        {left ?? (
          <>
            {title ? (
              <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
                {title}
              </Text>
            ) : null}
            {subtitle ? (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </>
        )}
      </View>
      {right}
    </View>
  );
}

interface IconButtonProps {
  icon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  onPress?: () => void;
  color?: string;
}

/** 44×44 bordered icon button with an accessibility label. */
export function IconButton({ icon, label, onPress, color = colors.gray[600] }: IconButtonProps) {
  return (
    <TouchableOpacity
      style={styles.iconBtn}
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Feather name={icon} size={18} color={color} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    backgroundColor: semantic.surface,
    borderBottomWidth: 1,
    borderBottomColor: semantic.divider,
  },
  center: { flex: 1 },
  centerWithBack: {},
  title: { fontSize: font['2xl'], fontWeight: font.extrabold, color: semantic.text.primary },
  subtitle: { fontSize: font.sm, color: semantic.text.muted, marginTop: 1 },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.gray[50],
    borderWidth: 1,
    borderColor: semantic.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
