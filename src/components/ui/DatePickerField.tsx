import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Pressable,
  StyleSheet,
} from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors } from "./theme";
import { formatYmd, fromYmd, toYmd } from "@/lib/week-label";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
// Business weeks run Sat → Fri, so the calendar starts on Saturday
const WEEKDAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

interface Props {
  label: string;
  value: string | null; // YYYY-MM-DD
  onChange: (ymd: string) => void;
  minDate?: string | null; // YYYY-MM-DD
  maxDate?: string | null; // YYYY-MM-DD
  placeholder?: string;
}

export function DatePickerField({
  label,
  value,
  onChange,
  minDate,
  maxDate,
  placeholder = "Select date",
}: Props) {
  const [open, setOpen] = useState(false);
  const initial = value ? fromYmd(value) : new Date();
  const [view, setView] = useState({ y: initial.getFullYear(), m: initial.getMonth() });

  const openPicker = () => {
    const d = value ? fromYmd(value) : new Date();
    setView({ y: d.getFullYear(), m: d.getMonth() });
    setOpen(true);
  };

  const cells = useMemo(() => {
    const first = new Date(view.y, view.m, 1);
    const offset = (first.getDay() + 1) % 7; // Sat = 0
    const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
    const out: (string | null)[] = Array(offset).fill(null);
    for (let d = 1; d <= daysInMonth; d++) out.push(toYmd(new Date(view.y, view.m, d)));
    while (out.length % 7) out.push(null);
    return out;
  }, [view]);

  const shiftMonth = (delta: number) =>
    setView(({ y, m }) => {
      const d = new Date(y, m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const today = toYmd(new Date());

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity style={styles.trigger} onPress={openPicker} activeOpacity={0.7}>
        <Feather name="calendar" size={15} color={colors.gray[400]} />
        <Text style={[styles.triggerText, !value && styles.placeholder]} numberOfLines={1}>
          {value ? formatYmd(value) : placeholder}
        </Text>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text style={styles.sheetTitle}>{label}</Text>

            <View style={styles.monthRow}>
              <TouchableOpacity style={styles.navBtn} onPress={() => shiftMonth(-1)}>
                <Feather name="chevron-left" size={18} color={colors.gray[700]} />
              </TouchableOpacity>
              <Text style={styles.monthText}>
                {MONTHS[view.m]} {view.y}
              </Text>
              <TouchableOpacity style={styles.navBtn} onPress={() => shiftMonth(1)}>
                <Feather name="chevron-right" size={18} color={colors.gray[700]} />
              </TouchableOpacity>
            </View>

            <View style={styles.grid}>
              {WEEKDAYS.map((w) => (
                <Text key={w} style={styles.weekday}>
                  {w}
                </Text>
              ))}
              {cells.map((ymd, i) => {
                if (!ymd) return <View key={`e${i}`} style={styles.cell} />;
                const disabled =
                  (!!minDate && ymd < minDate) || (!!maxDate && ymd > maxDate);
                const selected = ymd === value;
                const isToday = ymd === today;
                return (
                  <TouchableOpacity
                    key={ymd}
                    style={styles.cell}
                    disabled={disabled}
                    onPress={() => {
                      onChange(ymd);
                      setOpen(false);
                    }}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.day,
                        isToday && styles.dayToday,
                        selected && styles.daySelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          disabled && styles.dayTextDisabled,
                          selected && styles.dayTextSelected,
                        ]}
                      >
                        {+ymd.slice(8, 10)}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.todayBtn}
              onPress={() => {
                const d = new Date();
                setView({ y: d.getFullYear(), m: d.getMonth() });
              }}
            >
              <Text style={styles.todayBtnText}>Go to today</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 6, flex: 1 },
  label: { fontSize: 12, fontWeight: "600", color: colors.gray[500] },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray[200],
    backgroundColor: colors.gray[50],
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  triggerText: { fontSize: 14, color: colors.gray[900], flex: 1, fontWeight: "600" },
  placeholder: { color: colors.gray[400], fontWeight: "400" },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 28,
  },
  sheetTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.gray[400],
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
  },
  monthRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.gray[100],
    alignItems: "center",
    justifyContent: "center",
  },
  monthText: { fontSize: 15, fontWeight: "800", color: colors.gray[900] },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  weekday: {
    width: `${100 / 7}%`,
    textAlign: "center",
    fontSize: 11,
    fontWeight: "700",
    color: colors.gray[400],
    paddingVertical: 6,
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  day: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  dayToday: { borderWidth: 1, borderColor: colors.indigo[300] },
  daySelected: { backgroundColor: colors.indigo[600], borderColor: colors.indigo[600] },
  dayText: { fontSize: 14, color: colors.gray[900], fontWeight: "500" },
  dayTextDisabled: { color: colors.gray[300] },
  dayTextSelected: { color: "#fff", fontWeight: "800" },
  todayBtn: { alignSelf: "center", marginTop: 10, padding: 6 },
  todayBtnText: { fontSize: 13, fontWeight: "700", color: colors.indigo[600] },
});
