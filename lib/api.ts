// api.ts
import axios from "axios";
import * as SecureStore from "expo-secure-store";

export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL ?? "https://bingopostaapi.edinmesan.ba/api/v1",
  headers: { "Content-Type": "application/json" },
});

// helper za čitanje tokena iz raznih formata
function pickToken(obj: any, keys: string[]) {
  for (const k of keys) {
    if (obj && typeof obj === "object" && obj[k]) return obj[k];
  }
  return undefined;
}

export async function login(username: string, password: string) {
  // (opcionalno) log da potvrdimo baseURL
  console.log("API baseURL:", api.defaults.baseURL);

  const { data } = await api.post("/auth/login", { username, password });

  // Prihvati više mogućih naziva polja
  const accessToken =
    pickToken(data, ["accessToken", "token", "access_token", "jwt"]) ??
    pickToken(data?.data, ["accessToken", "token", "access_token", "jwt"]);

  const refreshToken =
    pickToken(data, ["refreshToken", "refresh_token"]) ??
    pickToken(data?.data, ["refreshToken", "refresh_token"]);

  if (!accessToken || !refreshToken) {
    console.log("Login response:", JSON.stringify(data));
    throw new Error("Nema tokena u odgovoru");
  }

  await SecureStore.setItemAsync("accessToken", accessToken);
  await SecureStore.setItemAsync("refreshToken", refreshToken);

  return data.user ?? data.profile ?? null;
}

export async function logout() {
  await SecureStore.deleteItemAsync("accessToken");
  await SecureStore.deleteItemAsync("refreshToken");
}
