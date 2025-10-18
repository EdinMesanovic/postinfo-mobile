import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";

export default function Home() {
  return (
    <View style={{ flex:1, alignItems:"center", justifyContent:"center", gap:16 }}>
      <Text style={{ fontSize:22, fontWeight:"600" }}>PostInfo Mobile</Text>

      <Link href="/login" asChild>
        <Pressable style={{ padding:14, backgroundColor:"#111827", borderRadius:10 }}>
          <Text style={{ color:"#fff", fontWeight:"600" }}>Prijava</Text>
        </Pressable>
      </Link>

      <Link href="/scan" asChild>
        <Pressable style={{ padding:14, backgroundColor:"#2563eb", borderRadius:10 }}>
          <Text style={{ color:"#fff", fontWeight:"600" }}>Skeniraj QR</Text>
        </Pressable>
      </Link>
    </View>
  );
}
