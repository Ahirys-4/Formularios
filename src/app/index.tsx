import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Alert,
    Image,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { iniciarSesionLocal } from "../local-data";

export default function Login() {
  const router = useRouter();
  const [correo, setCorreo] = useState("ahirysdairacanoestrada@gmail.com");
  const [contrasena, setContrasena] = useState("123456");

  const iniciarSesion = async () => {
    if (!correo.trim() || !contrasena) {
      Alert.alert("Datos incompletos", "Ingresa correo y contraseña");
      return;
    }

    const usuario = await iniciarSesionLocal(correo, contrasena);
    if (!usuario) {
      const mensaje = "Correo o contraseña incorrectos";
      if (Platform.OS === "web") window.alert(mensaje);
      else Alert.alert("Error", mensaje);
      return;
    }

    router.replace("/menu");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>INICIAR SESIÓN</Text>
      <Image source={require("@/assets/images/logo.png")} style={styles.logo} />
      <TextInput
        style={styles.input}
        placeholder="Correo"
        value={correo}
        onChangeText={setCorreo}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        secureTextEntry
        value={contrasena}
        onChangeText={setContrasena}
      />
      <TouchableOpacity style={styles.button} onPress={iniciarSesion}>
        <Text style={styles.buttonText}>INICIAR SESIÓN</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: { width: 100, height: 100, borderRadius: 60 },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#faf9f9",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 30,
    color: "#0b0b0b",
  },
  input: {
    width: "100%",
    height: 50,
    borderColor: "#030303",
    borderWidth: 1,
    marginBottom: 15,
    paddingHorizontal: 15,
    backgroundColor: "#deabeb",
  },
  button: {
    backgroundColor: "#b57ae6",
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
    width: "100%",
    height: 50,
    justifyContent: "center",
    marginTop: 10,
  },
  buttonText: { color: "#0d0d0d", fontSize: 18, fontWeight: "bold" },
});
