import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Alert,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { crearUsuarioLocal } from "../local-data";

const aviso = (titulo: string, mensaje?: string) => {
  if (Platform.OS === "web") {
    window.alert(mensaje ? `${titulo}: ${mensaje}` : titulo);
  } else {
    Alert.alert(titulo, mensaje);
  }
};

export default function UsuarioForm() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState("");
  const [contrasena, setContrasena] = useState("");

  const limpiar = () => {
    setNombre("");
    setApellidos("");
    setCorreo("");
    setTelefono("");
    setContrasena("");
  };

  const handleGuardar = async () => {
    if (!nombre.trim() || !correo.trim() || !contrasena.trim()) {
      aviso("Error", "Nombre, correo y contraseña son obligatorios");
      return;
    }

    try {
      await crearUsuarioLocal({
        nombre: nombre.trim(),
        apellidos: apellidos.trim(),
        correo: correo.trim(),
        telefono: telefono.trim(),
        contrasena: contrasena.trim(),
      });

      aviso("Usuario guardado!");
      limpiar();
      router.push("/menu");
    } catch (error) {
      const mensaje =
        error instanceof Error
          ? error.message
          : "No se pudo guardar el usuario";
      aviso("Error", mensaje);
      console.error(error);
    }
  };

  const handleCancelar = () => {
    limpiar();
    router.push("/menu");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Registro de Usuarios</Text>

      <TextInput
        style={styles.input}
        placeholder="Nombre"
        value={nombre}
        onChangeText={setNombre}
      />
      <TextInput
        style={styles.input}
        placeholder="Apellidos"
        value={apellidos}
        onChangeText={setApellidos}
      />
      <TextInput
        style={styles.input}
        placeholder="Correo electrónico"
        keyboardType="email-address"
        autoCapitalize="none"
        value={correo}
        onChangeText={setCorreo}
      />
      <TextInput
        style={styles.input}
        placeholder="Teléfono"
        keyboardType="phone-pad"
        value={telefono}
        onChangeText={setTelefono}
      />
      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        secureTextEntry
        value={contrasena}
        onChangeText={setContrasena}
      />

      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.button, styles.cancel]}
          onPress={handleCancelar}
        >
          <Text style={styles.buttonText}>Cancelar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.save]}
          onPress={handleGuardar}
        >
          <Text style={styles.buttonText}>Guardar Usuario</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#E8EBF8FF",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
    color: "#020F15FF",
  },
  input: {
    width: "100%",
    height: 50,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
    backgroundColor: "#fff",
  },
  row: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
  },
  button: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  cancel: { backgroundColor: "#000", marginRight: 10 },
  save: { backgroundColor: "#7c3aed", marginLeft: 10 },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});
