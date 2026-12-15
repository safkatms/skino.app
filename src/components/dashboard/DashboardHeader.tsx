import React from "react";
import { Image, StyleSheet } from "react-native";
import { ScreenHeader, IconButton } from "@/components/ui/ScreenHeader";

interface DashboardHeaderProps {
  onLogoutPress?: () => void;
}

export function DashboardHeader({ onLogoutPress }: DashboardHeaderProps) {
  return (
    <ScreenHeader
      left={
        <Image
          source={require("../../../assets/skinfo-170x80.webp")}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="Skinfo"
        />
      }
      right={<IconButton icon="log-out" label="Log out" onPress={onLogoutPress} />}
    />
  );
}

const styles = StyleSheet.create({
  logo: { width: 112, height: 36 },
});
