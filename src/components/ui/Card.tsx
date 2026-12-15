import React from 'react';
import { View, Text, StyleSheet, ViewProps } from 'react-native';
import { radius, semantic } from './theme';
import { font } from './typography';

interface CardProps extends ViewProps {
  title?: string;
  subtitle?: string;
  /** Rendered at the right of the title row (action, badge…). */
  right?: React.ReactNode;
  /** Inner padding; pass 0 for edge-to-edge content (e.g. charts). */
  padding?: number;
  gap?: number;
}

export function Card({ title, subtitle, right, padding = 16, gap = 14, style, children, ...rest }: CardProps) {
  return (
    <View style={[styles.card, { padding, gap }, style]} {...rest}>
      {(title || right) && (
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            {title && (
              <Text style={styles.title} accessibilityRole="header">
                {title}
              </Text>
            )}
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          </View>
          {right}
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: semantic.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: semantic.border,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontSize: font.xl, fontWeight: font.extrabold, color: semantic.text.primary },
  subtitle: { fontSize: font.sm, color: semantic.text.muted, marginTop: 2 },
});
