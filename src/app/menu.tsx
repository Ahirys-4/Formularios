import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Menu() {
  const router = useRouter();

  const opciones = [
    {
      label: "CATEGORIAS",
      color: "#7c3aed",
      icon: require("@/assets/images/categorias.png"),
      route: "/categorias",
    },
    {
      label: "MEDICAMENTOS",
      color: "#22c55e",
      icon: require("@/assets/images/medico.png"),
      route: "/medicamentos",
    },
    {
      label: "RECETAS",
      color: "#e11d6f",
      icon: require("@/assets/images/farmaco.png"),
      route: "/recetas",
    },
    {
      label: "USUARIOS",
      color: "#1d4ed8",
      icon: require("@/assets/images/us1.png"),
      route: "/usuarios",
    },
    {
      label: "SALIR",
      color: "#7c2d12",
      icon: require("@/assets/images/cerrar.png"),
      route: "/",
    },
  ];

  const handlePress = (route: string) => {
    if (route === "/") {
      router.replace("/"); 
    } else {
      router.push(route as any);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MENÚ DE OPCIONES</Text>

      {opciones.map((opcion, index) => (
        <TouchableOpacity
          key={index}
          style={[styles.button, { backgroundColor: opcion.color }]}
          onPress={() => handlePress(opcion.route)}
        >
          <Image source={opcion.icon} style={styles.icon} />
          <Text style={styles.buttonText}>{opcion.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#141218",
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 40,
    letterSpacing: 1,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    height: 70,
    borderRadius: 35,
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  icon: {
    width: 40,
    height: 40,
    marginRight: 15,
    resizeMode: "contain",
  },
  buttonText: {
    flex: 1,
    textAlign: "center",
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginRight: 40,
  },
});