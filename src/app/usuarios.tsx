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
    actualizarUsuarioLocal,
    crearUsuarioLocal,
    eliminarUsuarioLocal,
    obtenerUsuariosLocales,
} from "../local-data";

type Usuario = {
  id?: number | string;
  id_usuario?: number | string;
  nombre?: string;
  apellidos?: string;
  correo?: string;
  telefono?: string;
};

const aviso = (titulo: string, mensaje?: string) => {
  if (Platform.OS === "web") {
    window.alert(mensaje ? `${titulo}: ${mensaje}` : titulo);
  } else {
    Alert.alert(titulo, mensaje);
  }
};

export default function UsuariosCrud() {
  const router = useRouter();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [usuarioId, setUsuarioId] = useState<number | string | null>(null);
  const [nombre, setNombre] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(false);

  const limpiar = () => {
    setUsuarioId(null);
    setNombre("");
    setApellidos("");
    setCorreo("");
    setTelefono("");
    setContrasena("");
  };

  const obtenerUsuarios = useCallback(async () => {
    setCargando(true);
    try {
      const data = await obtenerUsuariosLocales();
      setUsuarios(data);
    } catch (error) {
      console.error(error);
      aviso("Error", "No se pudo cargar la lista de usuarios");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    obtenerUsuariosLocales()
      .then((data) => setUsuarios(data))
      .catch((error) => {
        console.error(error);
        aviso("Error", "No se pudo cargar la lista de usuarios");
      });
  }, []);

  const seleccionarUsuario = (usuario: Usuario) => {
    setUsuarioId(usuario.id ?? usuario.id_usuario ?? null);
    setNombre(usuario.nombre ?? "");
    setApellidos(usuario.apellidos ?? "");
    setCorreo(usuario.correo ?? "");
    setTelefono(usuario.telefono ?? "");
    setContrasena("");
  };

  const guardar = async () => {
    if (!nombre.trim() || !correo.trim()) {
      aviso("Datos incompletos", "Nombre y correo son obligatorios");
      return;
    }

    if (usuarioId === null && !contrasena.trim()) {
      aviso(
        "Datos incompletos",
        "La contraseña es obligatoria para crear un usuario",
      );
      return;
    }

    setCargando(true);
    try {
      const creando = usuarioId === null;
      const datos = {
        nombre: nombre.trim(),
        apellidos: apellidos.trim(),
        correo: correo.trim(),
        telefono: telefono.trim(),
        contrasena: contrasena.trim(),
      };

      if (creando) {
        await crearUsuarioLocal(datos);
      } else {
        const datosActualizados = contrasena.trim()
          ? datos
          : {
              nombre: datos.nombre,
              apellidos: datos.apellidos,
              correo: datos.correo,
              telefono: datos.telefono,
            };
        await actualizarUsuarioLocal(Number(usuarioId), datosActualizados);
      }

      aviso(creando ? "Usuario creado" : "Usuario actualizado");
      limpiar();
      await obtenerUsuarios();
    } catch (error) {
      console.error(error);
      aviso("Error", "No se pudo guardar el usuario");
    } finally {
      setCargando(false);
    }
  };

  const eliminar = (usuario: Usuario) => {
    const id = usuario.id ?? usuario.id_usuario;
    if (id === undefined) {
      aviso("Error", "El usuario no tiene un identificador válido");
      return;
    }

    const confirmar = async () => {
      setCargando(true);
      try {
        await eliminarUsuarioLocal(Number(id));

        aviso("Usuario eliminado");
        if (usuarioId === id) limpiar();
        await obtenerUsuarios();
      } catch (error) {
        console.error(error);
        aviso("Error", "No se pudo eliminar el usuario");
      } finally {
        setCargando(false);
      }
    };

    if (Platform.OS === "web") {
      if (window.confirm(`¿Eliminar a ${usuario.nombre ?? "este usuario"}?`))
        void confirmar();
    } else {
      Alert.alert(
        "Eliminar usuario",
        `¿Eliminar a ${usuario.nombre ?? "este usuario"}?`,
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

  const usuariosFiltrados = usuarios.filter((usuario) => {
    const texto =
      `${usuario.nombre ?? ""} ${usuario.apellidos ?? ""} ${usuario.correo ?? ""}`.toLowerCase();
    return texto.includes(busqueda.trim().toLowerCase());
  });

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>USUARIOS</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.replace("/menu")}
        >
          <Text style={styles.backText}>MENÚ</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Buscar usuario por nombre o correo"
        value={busqueda}
        onChangeText={setBusqueda}
      />

      <View style={styles.form}>
        <Text style={styles.sectionTitle}>
          {usuarioId === null ? "Nuevo usuario" : "Editar usuario"}
        </Text>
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
          placeholder={
            usuarioId === null ? "Contraseña" : "Nueva contraseña (opcional)"
          }
          secureTextEntry
          value={contrasena}
          onChangeText={setContrasena}
        />

        <View style={styles.row}>
          <TouchableOpacity
            style={[styles.action, styles.clear]}
            onPress={limpiar}
          >
            <Text style={styles.actionText}>Limpiar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.action, styles.save]}
            onPress={guardar}
            disabled={cargando}
          >
            {cargando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.actionText}>
                {usuarioId === null ? "Agregar" : "Actualizar"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Lista de usuarios</Text>
        <TouchableOpacity onPress={obtenerUsuarios}>
          <Text style={styles.refresh}>Actualizar lista</Text>
        </TouchableOpacity>
      </View>

      {cargando && usuarios.length === 0 ? (
        <ActivityIndicator size="large" color="#7c3aed" />
      ) : usuariosFiltrados.length === 0 ? (
        <Text style={styles.empty}>No hay usuarios para mostrar</Text>
      ) : (
        usuariosFiltrados.map((usuario, index) => (
          <View
            key={String(usuario.id ?? usuario.id_usuario ?? index)}
            style={styles.card}
          >
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>
                {usuario.nombre} {usuario.apellidos}
              </Text>
              <Text style={styles.cardText}>{usuario.correo}</Text>
              {usuario.telefono ? (
                <Text style={styles.cardText}>{usuario.telefono}</Text>
              ) : null}
            </View>
            <View style={styles.cardActions}>
              <TouchableOpacity
                style={[styles.smallAction, styles.edit]}
                onPress={() => seleccionarUsuario(usuario)}
              >
                <Text style={styles.smallActionText}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.smallAction, styles.delete]}
                onPress={() => eliminar(usuario)}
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
    padding: 20,
    paddingTop: 40,
    backgroundColor: "#E8EBF8FF",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: { fontSize: 28, fontWeight: "bold", color: "#020F15FF" },
  backButton: {
    backgroundColor: "#141218",
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 42,
    justifyContent: "center",
  },
  backText: { color: "#fff", fontWeight: "bold" },
  input: {
    width: "100%",
    height: 50,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  form: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#111827",
  },
  row: { flexDirection: "row", gap: 10 },
  action: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  clear: { backgroundColor: "#111827" },
  save: { backgroundColor: "#7c3aed" },
  actionText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  refresh: { color: "#7c3aed", fontWeight: "bold", marginBottom: 12 },
  empty: { textAlign: "center", color: "#6b7280", marginTop: 30 },
  card: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  cardInfo: { flex: 1, paddingRight: 8 },
  cardName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 3,
  },
  cardText: { color: "#4b5563" },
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
});
