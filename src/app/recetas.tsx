import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

type Med = {
  medicamento: string;
  dosis: string;
  frecuencia: string;
  duracion: string;
  via: string;
};

const medVacio: Med = {
  medicamento: "",
  dosis: "",
  frecuencia: "",
  duracion: "",
  via: "",
};

export default function RecetaForm() {
  const router = useRouter();

  const [paciente, setPaciente] = useState("");
  const [fecha, setFecha] = useState("");
  const [diagnostico, setDiagnostico] = useState("");
  const [indicaciones, setIndicaciones] = useState("");

  const [med, setMed] = useState<Med>(medVacio);
  const [medicamentos, setMedicamentos] = useState<Med[]>([]);

  const handleMed = (campo: keyof Med, valor: string) => {
    setMed({ ...med, [campo]: valor });
  };

  const handleAgregarMed = () => {
    if (!med.medicamento.trim()) {
      alert("Escribe el nombre del medicamento");
      return;
    }
    setMedicamentos([...medicamentos, med]);
    setMed(medVacio);
  };

  const handleQuitarMed = (index: number) => {
    setMedicamentos(medicamentos.filter((_, i) => i !== index));
  };

  const limpiar = () => {
    setPaciente("");
    setFecha("");
    setDiagnostico("");
    setIndicaciones("");
    setMed(medVacio);
    setMedicamentos([]);
  };

  const handleGuardar = () => {
    console.log({ paciente, fecha, diagnostico, indicaciones, medicamentos });
    alert("Receta guardada!");
    limpiar();
    router.push("/menu");
  };

  const handleCancelar = () => {
    limpiar();
    router.push("/menu");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Registro de Recetas</Text>

      <Image
        source={require("@/assets/images/farmaco.png")}
        style={styles.logo}
      />

      <View style={styles.card}>
        <TextInput
          style={styles.input}
          placeholder="Nombre del Paciente"
          placeholderTextColor="#5b21b6"
          value={paciente}
          onChangeText={setPaciente}
        />

        <TextInput
          style={styles.input}
          placeholder="Fecha de Registro"
          placeholderTextColor="#5b21b6"
          value={fecha}
          onChangeText={setFecha}
        />

        <TextInput
          style={styles.input}
          placeholder="Diagnóstico"
          placeholderTextColor="#5b21b6"
          value={diagnostico}
          onChangeText={setDiagnostico}
        />

        <TextInput
          style={[styles.input, styles.textarea]}
          placeholder="Indicaciones Generales"
          placeholderTextColor="#5b21b6"
          multiline
          numberOfLines={4}
          value={indicaciones}
          onChangeText={setIndicaciones}
        />

        <TextInput
          style={styles.input}
          placeholder="Medicamento"
          placeholderTextColor="#5b21b6"
          value={med.medicamento}
          onChangeText={(t) => handleMed("medicamento", t)}
        />

        <TextInput
          style={styles.input}
          placeholder="Dosis"
          placeholderTextColor="#5b21b6"
          value={med.dosis}
          onChangeText={(t) => handleMed("dosis", t)}
        />

        <TextInput
          style={styles.input}
          placeholder="Frecuencia"
          placeholderTextColor="#5b21b6"
          value={med.frecuencia}
          onChangeText={(t) => handleMed("frecuencia", t)}
        />

        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.half]}
            placeholder="Duración"
            placeholderTextColor="#5b21b6"
            value={med.duracion}
            onChangeText={(t) => handleMed("duracion", t)}
          />
          <TextInput
            style={[styles.input, styles.half]}
            placeholder="Vía"
            placeholderTextColor="#5b21b6"
            value={med.via}
            onChangeText={(t) => handleMed("via", t)}
          />
        </View>

        <TouchableOpacity style={styles.addButton} onPress={handleAgregarMed}>
          <Text style={styles.buttonText}>+ Agregar Medicamento</Text>
        </TouchableOpacity>

        {medicamentos.length > 0 && (
          <View style={styles.list}>
            <Text style={styles.section}>
              Medicamentos agregados ({medicamentos.length})
            </Text>
            {medicamentos.map((m, i) => (
              <View key={i} style={styles.item}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{m.medicamento}</Text>
                  <Text style={styles.itemText}>
                    {[m.dosis, m.frecuencia, m.duracion, m.via]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => handleQuitarMed(i)}>
                  <Text style={styles.remove}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        <View style={styles.buttonRow}>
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
            <Text style={styles.buttonText}>Guardar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    padding: 20,
    paddingTop: 50,
    backgroundColor: "#F7F7FB",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 20,
    textAlign: "center",
  },
  logo: {
    width: 90,
    height: 90,
    backgroundColor: "#fff",
    zIndex: 2,
    resizeMode: "contain",
  },
  card: {
    width: "100%",
    backgroundColor: "#26222e",
    borderRadius: 24,
    padding: 20,
    paddingTop: 60,
    marginTop: -45,
    marginBottom: 30,
    elevation: 6,
  },
  section: {
    color: "#f3e3f7",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 5,
    marginBottom: 12,
  },
  input: {
    width: "100%",
    height: 50,
    backgroundColor: "#f3e3f7",
    borderColor: "#9ca3af",
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 15,
    marginBottom: 15,
    color: "#3b0764",
    fontSize: 16,
  },
  half: {
    width: "48%",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  textarea: {
    height: 100,
    textAlignVertical: "top",
    paddingTop: 12,
  },
  addButton: {
    height: 50,
    borderRadius: 12,
    backgroundColor: "#7c3aed",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  list: {
    marginBottom: 10,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3a3444",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  itemTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  itemText: {
    color: "#d8c7e8",
    fontSize: 14,
    marginTop: 2,
  },
  remove: {
    color: "#f87171",
    fontSize: 20,
    fontWeight: "bold",
    paddingHorizontal: 8,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  button: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  cancel: {
    backgroundColor: "#000",
    marginRight: 10,
  },
  save: {
    backgroundColor: "#6d3fbf",
    marginLeft: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
