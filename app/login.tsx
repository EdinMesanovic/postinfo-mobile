import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { api } from "../lib/api";

export default function Login() {
  const [username, setU] = useState("");
  const [password, setP] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    try {
      setLoading(true);
      const r = await api.post("/auth/login", { username, password });
      const token = r.data?.accessToken;
      if (!token) throw new Error("Nema tokena u odgovoru.");
      await SecureStore.setItemAsync("authToken", token);
      Alert.alert("Uspjeh", "Prijavljeni ste.");
      router.replace("/scan");
    } catch (e: any) {
      Alert.alert("Greška", e?.message ?? "Neuspjela prijava.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex:1, justifyContent:"center", padding:20, gap:12 }}>
      <Text style={{ fontSize:22, fontWeight:"600", marginBottom:6 }}>Prijava</Text>

      <TextInput
        placeholder="Korisničko ime"
        autoCapitalize="none"
        value={username}
        onChangeText={setU}
        style={{ borderWidth:1, borderColor:"#e5e7eb", padding:12, borderRadius:10 }}
      />

      <TextInput
        placeholder="Lozinka"
        secureTextEntry
        value={password}
        onChangeText={setP}
        style={{ borderWidth:1, borderColor:"#e5e7eb", padding:12, borderRadius:10 }}
      />

      <Pressable disabled={loading} onPress={submit}
        style={{ padding:14, backgroundColor:"#111827", borderRadius:10, opacity: loading?0.7:1 }}>
        <Text style={{ color:"#fff", textAlign:"center", fontWeight:"600" }}>
          {loading ? "Prijava..." : "Prijavi se"}
        </Text>
      </Pressable>
    </View>
  );
}
