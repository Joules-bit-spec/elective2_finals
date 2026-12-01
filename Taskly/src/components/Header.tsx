import React from "react";
import { View, Text, StyleSheet } from "react-native";
import COLORS from "../constants/theme";

export default function Header() {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>taskly.</Text>

      <View style={styles.avatar}>
        <Text style={styles.avatarText}>T</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  logo: {
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -1.5,
    color: COLORS.text,
  },

  avatar: {
    width: 37,
    height: 37,
    backgroundColor: COLORS.lightGreen,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: COLORS.text,
    fontWeight: "700",
  },
});
