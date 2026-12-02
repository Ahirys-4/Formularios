import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import {
    actualizarMedicamentoLocal,
    crearMedicamentoLocal,
    eliminarMedicamentoLocal,
    obtenerMedicamentosLocales,
    type MedicamentoLocal,
} from "../local-data";

export default function MedicamentoForm() {
  const router = useRouter();
  const formInicial: Omit<MedicamentoLocal, "id"> = {
    nombreComercial: "",
    nombreQuimico: "",
    categoria: "",
    presentacion: "",
    fCaducidad: "",
    fRegistro: "",
    cantidad: "",
    laboratorio: "",
    precio: "",
    concentracion: "",
    descripcion: "",
  };

  const [form, setForm] = useState(formInicial);
  const [medicamentos, setMedicamentos] = useState<MedicamentoLocal[]>([]);
  const [medicamentoId, setMedicamentoId] = useState<number | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(false);

  const aviso = (titulo: string, mensaje?: string) => {
    if (Platform.OS === "web") {
      window.alert(mensaje ? `${titulo}: ${mensaje}` : titulo);
    } else {
      Alert.alert(titulo, mensaje);
    }
  };

  const limpiar = () => {
    setMedicamentoId(null);
    setForm(formInicial);
  };

  const cargarMedicamentos = useCallback(async () => {
    setCargando(true);
    try {
      setMedicamentos(await obtenerMedicamentosLocales());
    } catch (error) {
      console.error(error);
      aviso("Error", "No se pudo cargar la lista de medicamentos");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    obtenerMedicamentosLocales()
      .then((datos) => setMedicamentos(datos))
      .catch((error) => {
        console.error(error);
        aviso("Error", "No se pudo cargar la lista de medicamentos");
      });
  }, []);

  const handleChange = (campo: keyof typeof form, valor: string) => {
    setForm((actual) => ({ ...actual, [campo]: valor }));
  };

  const handleGuardar = async () => {
    if (!form.nombreComercial.trim() || !form.categoria.trim()) {
      aviso(
        "Datos incompletos",
        "Nombre comercial y categoría son obligatorios",
      );
      return;
    }

    setCargando(true);
    try {
      const datos = Object.fromEntries(
        Object.entries(form).map(([clave, valor]) => [clave, valor.trim()]),
      ) as Omit<MedicamentoLocal, "id">;

      if (medicamentoId === null) {
        const nuevoMedicamento = await crearMedicamentoLocal(datos);
        setMedicamentos((actuales) => [...actuales, nuevoMedicamento]);
        aviso("Medicamento creado");
      } else {
        await actualizarMedicamentoLocal(medicamentoId, datos);
        setMedicamentos((actuales) =>
          actuales.map((medicamento) =>
            medicamento.id === medicamentoId
              ? { ...medicamento, ...datos }
              : medicamento,
          ),
        );
        aviso("Medicamento actualizado");
      }

      limpiar();
      setBusqueda("");
      await cargarMedicamentos();
    } catch (error) {
      console.error(error);
      aviso("Error", "No se pudo guardar el medicamento");
    } finally {
      setCargando(false);
    }
  };

  const seleccionarMedicamento = (medicamento: MedicamentoLocal) => {
    setMedicamentoId(medicamento.id);
    setForm({
      nombreComercial: medicamento.nombreComercial,
      nombreQuimico: medicamento.nombreQuimico,
      categoria: medicamento.categoria,
      presentacion: medicamento.presentacion,
      fCaducidad: medicamento.fCaducidad,
      fRegistro: medicamento.fRegistro,
      cantidad: medicamento.cantidad,
      laboratorio: medicamento.laboratorio,
      precio: medicamento.precio,
      concentracion: medicamento.concentracion,
      descripcion: medicamento.descripcion,
    });
  };

  const eliminarMedicamento = (medicamento: MedicamentoLocal) => {
    const confirmar = async () => {
      setCargando(true);
      try {
        await eliminarMedicamentoLocal(medicamento.id);
        setMedicamentos((actuales) =>
          actuales.filter((item) => item.id !== medicamento.id),
        );
        if (medicamentoId === medicamento.id) limpiar();
        aviso("Medicamento eliminado");
      } catch (error) {
        console.error(error);
        aviso("Error", "No se pudo eliminar el medicamento");
      } finally {
        setCargando(false);
      }
    };

    if (Platform.OS === "web") {
      if (window.confirm(`¿Eliminar ${medicamento.nombreComercial}?`)) {
        void confirmar();
      }
    } else {
      Alert.alert(
        "Eliminar medicamento",
        `¿Eliminar ${medicamento.nombreComercial}?`,
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Eliminar",
            style: "destructive",
            onPress: () => void confirmar(),
          },
        ],
      );
    }
  };

  const filtrados = medicamentos.filter((medicamento) => {
    const texto =
      `${medicamento.nombreComercial} ${medicamento.nombreQuimico} ${medicamento.categoria} ${medicamento.laboratorio}`.toLowerCase();
    return texto.includes(busqueda.trim().toLowerCase());
  });

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>MEDICAMENTOS</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.replace("/menu")}
        >
          <Text style={styles.backText}>MENÚ</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Buscar medicamento"
        value={busqueda}
        onChangeText={setBusqueda}
        placeholderTextColor="#7c6b8a"
      />

      <View style={styles.card}>
        <Text style={styles.formTitle}>
          {medicamentoId === null ? "Nuevo medicamento" : "Editar medicamento"}
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Nombre comercial"
          value={form.nombreComercial}
          onChangeText={(text) => handleChange("nombreComercial", text)}
          placeholderTextColor="#7c6b8a"
        />
        <TextInput
          style={styles.input}
          placeholder="Nombre químico"
          value={form.nombreQuimico}
          onChangeText={(text) => handleChange("nombreQuimico", text)}
          placeholderTextColor="#7c6b8a"
        />
        <TextInput
          style={styles.input}
          placeholder="Categoría"
          value={form.categoria}
          onChangeText={(text) => handleChange("categoria", text)}
          placeholderTextColor="#7c6b8a"
        />
        <TextInput
          style={styles.input}
          placeholder="Presentación"
          value={form.presentacion}
          onChangeText={(text) => handleChange("presentacion", text)}
          placeholderTextColor="#7c6b8a"
        />

        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.half]}
            placeholder="F. caducidad"
            value={form.fCaducidad}
            onChangeText={(text) => handleChange("fCaducidad", text)}
            placeholderTextColor="#7c6b8a"
          />
          <TextInput
            style={[styles.input, styles.half]}
            placeholder="F. registro"
            value={form.fRegistro}
            onChangeText={(text) => handleChange("fRegistro", text)}
            placeholderTextColor="#7c6b8a"
          />
        </View>

        <TextInput
          style={styles.input}
          placeholder="Unidad / cantidad"
          keyboardType="numeric"
          value={form.cantidad}
          onChangeText={(text) => handleChange("cantidad", text)}
          placeholderTextColor="#7c6b8a"
        />
        <TextInput
          style={styles.input}
          placeholder="Laboratorio"
          value={form.laboratorio}
          onChangeText={(text) => handleChange("laboratorio", text)}
          placeholderTextColor="#7c6b8a"
        />

        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.half]}
            placeholder="Precio"
            keyboardType="decimal-pad"
            value={form.precio}
            onChangeText={(text) => handleChange("precio", text)}
            placeholderTextColor="#7c6b8a"
          />
          <TextInput
            style={[styles.input, styles.half]}
            placeholder="Concentración"
            value={form.concentracion}
            onChangeText={(text) => handleChange("concentracion", text)}
            placeholderTextColor="#7c6b8a"
          />
        </View>

        <TextInput
          style={[styles.input, styles.textarea]}
          placeholder="Descripción"
          multiline
          numberOfLines={4}
          value={form.descripcion}
          onChangeText={(text) => handleChange("descripcion", text)}
          placeholderTextColor="#7c6b8a"
        />

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, styles.cancel]}
            onPress={limpiar}
          >
            <Text style={styles.buttonText}>Limpiar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.save]}
            onPress={handleGuardar}
            disabled={cargando}
          >
            {cargando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                {medicamentoId === null ? "Agregar" : "Actualizar"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Lista de medicamentos</Text>
        <TouchableOpacity onPress={cargarMedicamentos}>
          <Text style={styles.refresh}>Actualizar lista</Text>
        </TouchableOpacity>
      </View>

      {cargando && medicamentos.length === 0 ? (
        <ActivityIndicator size="large" color="#7c3aed" />
      ) : filtrados.length === 0 ? (
        <Text style={styles.empty}>No hay medicamentos registrados</Text>
      ) : (
        filtrados.map((medicamento) => (
          <View key={medicamento.id} style={styles.item}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{medicamento.nombreComercial}</Text>
              <Text style={styles.itemText}>
                {medicamento.categoria} · {medicamento.presentacion}
              </Text>
              {medicamento.laboratorio ? (
                <Text style={styles.itemText}>{medicamento.laboratorio}</Text>
              ) : null}
              {medicamento.cantidad ? (
                <Text style={styles.itemText}>
                  Cantidad: {medicamento.cantidad}
                </Text>
              ) : null}
            </View>
            <View style={styles.cardActions}>
              <TouchableOpacity
                style={[styles.smallAction, styles.edit]}
                onPress={() => seleccionarMedicamento(medicamento)}
              >
                <Text style={styles.smallActionText}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.smallAction, styles.delete]}
                onPress={() => eliminarMedicamento(medicamento)}
              >
                <Text style={styles.smallActionText}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    padding: 20,
    paddingTop: 24,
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
    padding: 16,
    marginTop: 0,
    marginBottom: 20,
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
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
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  backButton: {
    backgroundColor: "#141218",
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 42,
    justifyContent: "center",
  },
  backText: { color: "#fff", fontWeight: "bold" },
  sectionTitle: {
    color: "#111827",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
  },
  listHeader: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  refresh: { color: "#7c3aed", fontWeight: "bold", marginBottom: 12 },
  empty: { color: "#6b7280", textAlign: "center", marginTop: 30 },
  item: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  itemInfo: { flex: 1, paddingRight: 8 },
  itemName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 3,
  },
  itemText: { color: "#4b5563" },
  cardActions: { flexDirection: "row", gap: 6 },
  smallAction: {
    height: 38,
    borderRadius: 8,
    paddingHorizontal: 10,
    justifyContent: "center",
  },
  edit: { backgroundColor: "#2563eb" },
  delete: { backgroundColor: "#dc2626" },
  smallActionText: { color: "#fff", fontWeight: "bold", fontSize: 12 },
  formTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
});
