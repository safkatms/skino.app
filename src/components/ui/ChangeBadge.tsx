import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors } from './theme';
import { font } from './typography';

const HERO_MUTED = colors.indigo[200];

interface Props {
  pct: number | null | undefined;
  /** Optional trailing context, e.g. "vs last week". */
  vs?: string;
  /** "light" = pill on white surfaces; "dark" = plain text on dark hero. */
  tone?: 'light' | 'dark';
}

export function ChangeBadge({ pct, vs, tone = 'light' }: Props) {
  if (pct == null) return null;
  const up = pct >= 0;
  const fg =
    tone === 'dark' ? (up ? colors.green[400] : colors.red[400]) : up ? colors.green[600] : colors.red[500];
  const label = `${up ? 'Up' : 'Down'} ${Math.abs(pct)} percent${vs ? ` ${vs}` : ''}`;

  return (
    <View style={styles.row} accessible accessibilityLabel={label}>
      <View style={[styles.pill, tone === 'light' && { backgroundColor: up ? colors.green[50] : colors.red[50] }]}>
        <Feather name={up ? 'arrow-up-right' : 'arrow-down-right'} size={12} color={fg} />
        <Text style={[styles.pct, { color: fg }]}>{Math.abs(pct)}%</Text>
      </View>
      {vs ? <Text style={[styles.vs, tone === 'dark' && styles.vsDark]}>{vs}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 6 },
  pct: { fontSize: font.xs, fontWeight: font.bold },
  vs: { fontSize: font.xs, color: colors.gray[500] },
  vsDark: { color: HERO_MUTED },
});
