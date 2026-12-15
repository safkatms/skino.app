import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors, radius, semantic } from './theme';
import { font } from './typography';
import { getApiErrorMessage } from '@/lib/api-error';

type IconName = React.ComponentProps<typeof Feather>['name'];

interface EmptyStateProps {
  icon?: IconName;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Render inside a bordered white card (for use on gray screen backgrounds). */
  card?: boolean;
}

export function EmptyState({ icon = 'inbox', title, body, actionLabel, onAction, card }: EmptyStateProps) {
  return (
    <View style={[styles.wrap, card && styles.card]}>
      <View style={styles.iconCircle}>
        <Feather name={icon} size={22} color={colors.gray[500]} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {body ? <Text style={styles.body}>{body}</Text> : null}
      {actionLabel && onAction ? (
        <ActionButton label={actionLabel} onPress={onAction} variant="outline" />
      ) : null}
    </View>
  );
}

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  retrying?: boolean;
  title?: string;
}

export function ErrorState({ error, onRetry, retrying, title = "Couldn't load data" }: ErrorStateProps) {
  return (
    <View style={[styles.wrap, styles.card, styles.errorCard]} accessibilityRole="alert">
      <View style={[styles.iconCircle, { backgroundColor: colors.red[50] }]}>
        <Feather name="wifi-off" size={22} color={colors.red[500]} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{getApiErrorMessage(error)}</Text>
      {onRetry ? (
        <ActionButton label="Try again" icon="refresh-cw" onPress={onRetry} loading={retrying} />
      ) : null}
    </View>
  );
}

function ActionButton({
  label,
  icon,
  onPress,
  loading,
  variant = 'solid',
}: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  loading?: boolean;
  variant?: 'solid' | 'outline';
}) {
  const fg = variant === 'solid' ? colors.white : semantic.brand;
  return (
    <TouchableOpacity
      style={[styles.action, variant === 'solid' ? styles.actionSolid : styles.actionOutline, loading && { opacity: 0.6 }]}
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityState={{ busy: !!loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={fg} />
      ) : (
        <>
          {icon ? <Feather name={icon} size={15} color={fg} /> : null}
          <Text style={[styles.actionText, { color: fg }]}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 8, paddingVertical: 40, paddingHorizontal: 24 },
  card: {
    backgroundColor: semantic.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: semantic.border,
  },
  errorCard: { margin: 16 },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: { fontSize: font.xl, fontWeight: font.bold, color: colors.gray[800], textAlign: 'center' },
  body: { fontSize: font.base, color: semantic.text.muted, textAlign: 'center', lineHeight: 19 },
  action: {
    marginTop: 8,
    minWidth: 160,
    minHeight: 46,
    paddingHorizontal: 20,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionSolid: { backgroundColor: semantic.brand },
  actionOutline: { borderWidth: 1.5, borderColor: semantic.brand, backgroundColor: semantic.surface },
  actionText: { fontSize: 14, fontWeight: '700' },
});
