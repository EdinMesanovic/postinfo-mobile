// app/_layout.tsx
import { Redirect, Stack, useSegments } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const segments = useSegments();

  useEffect(() => {
    let alive = true;
    (async () => {
      const t = await SecureStore.getItemAsync("accessToken");
      if (!alive) return;
      setAuthed(!!t);
      setReady(true);
    })();
    return () => { alive = false; };
  }, []);

  if (!ready) {
    return (
      <View style={{ flex:1, alignItems:"center", justifyContent:"center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  const isOnLogin = segments[0] === "login";
  if (!authed && !isOnLogin) {
    return <Redirect href="/login" />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerTitleAlign: "center" }}>
        {/* Ove rute moraju postojati kao fajlovi: app/index.tsx, app/login.tsx, app/scan.tsx */}
        <Stack.Screen name="index" options={{ title: "PostInfo Mobile" }} />
        <Stack.Screen name="login" options={{ title: "Prijava" }} />
        <Stack.Screen name="scan" options={{ title: "Skeniraj QR" }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
