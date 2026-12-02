import { useColorScheme as useRNColorScheme } from "react-native";

/**
 * Devuelve el esquema actual del sistema en web.
 */
export function useColorScheme() {
  return useRNColorScheme();
}
