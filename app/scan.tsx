import type { BarcodeScanningResult } from "expo-camera";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as SecureStore from "expo-secure-store";
import { useEffect, useRef, useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { api } from "../lib/api";

export default async function Scan() {
  const [perm, requestPermission] = useCameraPermissions();
  const handledRef = useRef<string | null>(null);
  const [active, setActive] = useState(true);

  const token = await SecureStore.getItemAsync("accessToken");
    if (!token) {
        Alert.alert("Greška", "Niste prijavljeni (nema access tokena).");
        setActive(true);
        return;
    }

  useEffect(() => {
    if (!perm?.granted) requestPermission();
  }, [perm]);

  const onScanned = async (res: BarcodeScanningResult) => {
  if (!active) return;
  const slug = res.data?.trim();
  if (!slug || handledRef.current === slug) return;

  setActive(false);
  handledRef.current = slug;

  try {
    const r = await api.post("/shipments/scan/pickup", { qrSlug: slug }, { headers: { Authorization: `Bearer ${token}` } });
    // očekujemo 200/201 + neki JSON (npr. { ok:true, shipment:{...} })
    Alert.alert("OK", `Skenirano: ${slug}\nStatus: ${r.status}`);
  } catch (e: any) {
    // Prikaži poruku sa servera ako postoji
    const msg =
      e?.response?.data?.message ||
      e?.response?.data?.error ||
      e?.message ||
      "Neuspjelo skeniranje";
    Alert.alert("Greška", msg);
  } finally {
    setTimeout(() => setActive(true), 1200);
  }
};

  if (!perm) return <View />;

  if (!perm.granted) {
    return (
      <View style={{ flex:1, alignItems:"center", justifyContent:"center", gap:8 }}>
        <Text>Potrebna je dozvola za kameru.</Text>
        <Pressable onPress={requestPermission}
          style={{ padding:12, backgroundColor:"#2563eb", borderRadius:10 }}>
          <Text style={{ color:"#fff" }}>Dozvoli kameru</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex:1 }}>
      <CameraView
        style={{ flex:1 }}
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={active ? onScanned : undefined}
      />
      <View style={{
        position:"absolute", bottom:24, left:0, right:0,
        alignItems:"center", justifyContent:"center"
      }}>
        <Pressable onPress={() => setActive((v)=>!v)}
          style={{ paddingVertical:12, paddingHorizontal:16, backgroundColor:"#111827", borderRadius:12 }}>
          <Text style={{ color:"#fff", fontWeight:"600" }}>
            {active ? "Pauziraj skeniranje" : "Nastavi skeniranje"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
