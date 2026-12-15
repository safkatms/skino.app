import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  Pressable,
  StyleSheet,
} from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors } from "./theme";
import { formatWeekRange } from "@/lib/week-label";

interface Props {
  label?: string;
  weekKeys: string[];
  value: string[];
  onChange: (keys: string[]) => void;
  loading?: boolean;
}

export function MultiWeekPicker({
  label = "Weeks",
  weekKeys,
  value,
  onChange,
  loading,
}: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string[]>(value);

  const openPicker = () => {
    setDraft(value);
    setOpen(true);
  };

  const toggle = (key: string) =>
    setDraft((d) => (d.includes(key) ? d.filter((k) => k !== key) : [...d, key]));

  const allSelected = weekKeys.length > 0 && draft.length === weekKeys.length;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity style={styles.trigger} onPress={openPicker} activeOpacity={0.7}>
        <Feather name="layers" size={15} color={colors.gray[400]} />
        <Text style={[styles.triggerText, !value.length && styles.placeholder]}>
          {value.length
            ? `${value.length} week${value.length !== 1 ? "s" : ""} selected`
            : loading
              ? "Loading weeks…"
              : "Tap to select weeks"}
        </Text>
        <Feather name="chevron-down" size={16} color={colors.gray[400]} />
      </TouchableOpacity>

      {value.length > 0 && (
        <View style={styles.chips}>
          {[...value]
            .sort((a, b) => b.localeCompare(a))
            .map((k) => (
              <View key={k} style={styles.chip}>
                <Text style={styles.chipText}>{formatWeekRange(k)}</Text>
                <TouchableOpacity
                  onPress={() => onChange(value.filter((v) => v !== k))}
                  hitSlop={8}
                >
                  <Feather name="x" size={12} color={colors.indigo[600]} />
                </TouchableOpacity>
              </View>
            ))}
        </View>
      )}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{label}</Text>
              <TouchableOpacity
                onPress={() => setDraft(allSelected ? [] : [...weekKeys])}
                disabled={!weekKeys.length}
              >
                <Text style={styles.selectAll}>{allSelected ? "Clear all" : "Select all"}</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={weekKeys}
              keyExtractor={(k) => k}
              style={{ flexGrow: 0 }}
              ListEmptyComponent={
                <Text style={styles.empty}>{loading ? "Loading…" : "No weeks on record"}</Text>
              }
              renderItem={({ item }) => {
                const checked = draft.includes(item);
                return (
                  <TouchableOpacity
                    style={[styles.option, checked && styles.optionSelected]}
                    onPress={() => toggle(item)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.checkbox, checked && styles.checkboxOn]}>
                      {checked && <Feather name="check" size={13} color="#fff" />}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.optionText, checked && styles.optionTextSelected]}>
                        {formatWeekRange(item)}
                      </Text>
                      <Text style={styles.optionSub}>{item}</Text>
                    </View>
                  </TouchableOpacity>
                );
              }}
            />

            <TouchableOpacity
              style={styles.doneBtn}
              onPress={() => {
                onChange(draft);
                setOpen(false);
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.doneText}>
                Done{draft.length ? ` (${draft.length})` : ""}
              </Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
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
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 2 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.indigo[50],
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chipText: { fontSize: 11, fontWeight: "600", color: colors.indigo[700] },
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
    maxHeight: "75%",
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.gray[400],
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  selectAll: { fontSize: 13, fontWeight: "700", color: colors.indigo[600] },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  optionSelected: { backgroundColor: colors.indigo[50] },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.gray[300],
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: { backgroundColor: colors.indigo[600], borderColor: colors.indigo[600] },
  optionText: { fontSize: 14, color: colors.gray[900], fontWeight: "500" },
  optionTextSelected: { color: colors.indigo[700], fontWeight: "700" },
  optionSub: { fontSize: 10, color: colors.gray[400], marginTop: 1 },
  empty: { textAlign: "center", color: colors.gray[400], paddingVertical: 24 },
  doneBtn: {
    marginTop: 14,
    backgroundColor: colors.indigo[600],
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },
  doneText: { color: "#fff", fontWeight: "700", fontSize: 14 },
});
