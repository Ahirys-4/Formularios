import { useRouter } from "expo-router";
import { useEffect, useState } from "react";

import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";

// INTERFACES DE COPOMEX

interface CopomexResponse {
  cp: string;
  tipo_asentamiento: string;
  municipio: string;
  estado: string;
  ciudad: string;
  pais: string;
  asentamiento: string[] | string;
}

interface CopomexApiResponse {
  error?: boolean;
  error_message?: string;
  response: CopomexResponse;
}

export default function App() {

  const router = useRouter();

  // ESTADOS

  const [token, setToken] = useState<string>("pruebas");
  const [codigoPostal, setCodigoPostal] = useState<string>("");

  const [cpResponse, setCpResponse] = useState<string>("");

  const [colonias, setColonias] = useState<string[]>([]);
  const [coloniaSeleccionada, setColoniaSeleccionada] = useState<string>("");

  const [mostrarColonias, setMostrarColonias] = useState<boolean>(false);

  const [tipoAsentamiento, setTipoAsentamiento] = useState<string>("");
  const [municipio, setMunicipio] = useState<string>("");
  const [estado, setEstado] = useState<string>("");
  const [ciudad, setCiudad] = useState<string>("");
  const [pais, setPais] = useState<string>("");

  const [cargando, setCargando] = useState<boolean>(false);

  // CONSULTAR CODIGO POSTAL

  const informacionCP = async (): Promise<void> => {

    if (!/^\d{5}$/.test(codigoPostal.trim())) {
      Alert.alert(
        "Validación",
        "Ingresa un código postal válido de 5 dígitos."
      );
      return;
    }

    if (!token.trim()) {
      Alert.alert(
        "Validación",
        "Ingresa tu token COPOMEX."
      );
      return;
    }

    setCargando(true);

    // LIMPIAR INFORMACION ANTERIOR

    setCpResponse("");
    setColonias([]);
    setColoniaSeleccionada("");
    setMostrarColonias(false);

    setTipoAsentamiento("");
    setMunicipio("");
    setEstado("");
    setCiudad("");
    setPais("");

    try {

      const url =
        `https://api.copomex.com/query/info_cp/${codigoPostal.trim()}` +
        `?token=${encodeURIComponent(token.trim())}&type=simplified`;

      const respuesta = await fetch(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      });

      const copomex: CopomexApiResponse = await respuesta.json();

      if (!respuesta.ok || copomex.error) {
        throw new Error(
          copomex.error_message ||
          "No fue posible consultar el código postal."
        );
      }

      const datos = copomex.response;

      // MOSTRAR RESULTADOS

      setCpResponse(datos.cp || "");
      setTipoAsentamiento(datos.tipo_asentamiento || "");
      setMunicipio(datos.municipio || "");
      setEstado(datos.estado || "");
      setCiudad(datos.ciudad || "");
      setPais(datos.pais || "");

      // OBTENER COLONIAS

      const listaColonias: string[] = Array.isArray(datos.asentamiento)
        ? datos.asentamiento
        : datos.asentamiento
          ? [datos.asentamiento]
          : [];

      setColonias(listaColonias);

      if (listaColonias.length > 0) {
        setColoniaSeleccionada(listaColonias[0]);
      }

      Alert.alert(
        "Consulta exitosa",
        "La información del código postal se obtuvo correctamente."
      );

    } catch (error: unknown) {

      const mensaje = error instanceof Error
        ? error.message
        : "Ocurrió un error al consultar COPOMEX.";

      Alert.alert("Error de consulta", mensaje);

    } finally {

      setCargando(false);

    }
  };

  // COMPONENTE PARA MOSTRAR RESULTADOS

  const CampoResultado = ({
    titulo,
    valor,
  }: {
    titulo: string;
    valor: string;
  }) => (

    <View style={styles.campo}>

      <Text style={styles.label}>
        {titulo}
      </Text>

      <TextInput
        style={styles.inputResultado}
        value={valor}
        editable={false}
        placeholder="Sin información"
      />

    </View>
  );

  // INTERFAZ

  return (

    <ScrollView
      style={styles.contenedor}
      contentContainerStyle={styles.contenido}
      keyboardShouldPersistTaps="handled"
    >

      {/* TITULO */}

      <Text style={styles.titulo}>
        CONSULTA DE CÓDIGO POSTAL
      </Text>

      <Text style={styles.subtitulo}>
        API COPOMEX 
      </Text>

      {/* TOKEN */}

      <View style={styles.campo}>

        <Text style={styles.label}>
          Token COPOMEX:
        </Text>

        <TextInput
          style={styles.input}
          value={token}
          onChangeText={setToken}
          placeholder="Ingresa tu token"
          autoCapitalize="none"
        />

      
      </View>

      {/* CODIGO POSTAL */}

      <View style={styles.campo}>

        <Text style={styles.label}>
          Código Postal:
        </Text>

        <TextInput
          style={styles.input}
          value={codigoPostal}
          onChangeText={setCodigoPostal}
          placeholder="Ejemplo: 74120"
          keyboardType="numeric"
          maxLength={5}
        />

      </View>

      {/* BOTON CONSULTAR */}

      <TouchableOpacity
        style={[
          styles.boton,
          cargando && styles.botonDeshabilitado,
        ]}
        onPress={informacionCP}
        disabled={cargando}
      >

        {cargando ? (

          <ActivityIndicator color="#FFFFFF" />

        ) : (

          <Text style={styles.textoBoton}>
            Obtener información
          </Text>

        )}

      </TouchableOpacity>

      {/* RESULTADOS */}

      <Text style={styles.tituloResultados}>
        INFORMACIÓN OBTENIDA
      </Text>

      <CampoResultado
        titulo="Código Postal:"
        valor={cpResponse}
      />

      {/* SELECTOR DE COLONIAS */}

      <View style={styles.campo}>

        <Text style={styles.label}>
          Colonias:
        </Text>

        <TouchableOpacity
          style={styles.selector}
          onPress={() => setMostrarColonias(!mostrarColonias)}
          disabled={colonias.length === 0}
        >

          <Text style={styles.textoSelector}>
            {coloniaSeleccionada || "Seleccione una colonia"}
          </Text>

          <Text style={styles.flecha}>
            {mostrarColonias ? "▲" : "▼"}
          </Text>

        </TouchableOpacity>

        {/* LISTA DESPLEGABLE */}

        {mostrarColonias && (

          <View style={styles.listaColonias}>

            {colonias.map((colonia, index) => (

              <TouchableOpacity
                key={`${colonia}-${index}`}
                style={[
                  styles.itemColonia,
                  coloniaSeleccionada === colonia &&
                  styles.itemSeleccionado,
                ]}
                onPress={() => {
                  setColoniaSeleccionada(colonia);
                  setMostrarColonias(false);
                }}
              >

                <Text style={styles.textoColonia}>
                  {colonia}
                </Text>

              </TouchableOpacity>

            ))}

          </View>

        )}

        {colonias.length === 0 && (

          <Text style={styles.ayuda}>
            Realiza una consulta para obtener las colonias.
          </Text>

        )}

      </View>

      <CampoResultado
        titulo="Tipo de asentamiento:"
        valor={tipoAsentamiento}
      />

      <CampoResultado
        titulo="Municipio:"
        valor={municipio}
      />

      <CampoResultado
        titulo="Estado:"
        valor={estado}
      />

      <CampoResultado
        titulo="Ciudad:"
        valor={ciudad}
      />

      <CampoResultado
        titulo="País:"
        valor={pais}
      />

     

    </ScrollView>

  );
}

// ESTILOS

const styles = StyleSheet.create({

  contenedor: {
    flex: 1,
    backgroundColor: "#F2F2F2",
  },

  contenido: {
    padding: 20,
    paddingTop: 45,
    paddingBottom: 40,
  },

  titulo: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#202020",
    marginBottom: 8,
  },

  subtitulo: {
    fontSize: 14,
    textAlign: "center",
    color: "#666666",
    marginBottom: 25,
  },

  campo: {
    marginBottom: 16,
  },

  label: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#333333",
    marginBottom: 7,
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderRadius: 7,
    padding: 12,
    fontSize: 16,
    color: "#333333",
  },

  inputResultado: {
    backgroundColor: "#E5E5E5",
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderRadius: 7,
    padding: 11,
    fontSize: 15,
    color: "#333333",
  },

  ayuda: {
    fontSize: 12,
    color: "#666666",
    marginTop: 5,
  },

  boton: {
    backgroundColor: "#1769AA",
    padding: 15,
    borderRadius: 7,
    alignItems: "center",
    marginTop: 5,
    marginBottom: 20,
  },

  botonDeshabilitado: {
    opacity: 0.6,
  },

  textoBoton: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  tituloResultados: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1769AA",
    marginTop: 10,
    marginBottom: 15,
  },

  selector: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderRadius: 7,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  textoSelector: {
    fontSize: 15,
    color: "#333333",
    flex: 1,
  },

  flecha: {
    fontSize: 12,
    color: "#1769AA",
    marginLeft: 10,
  },

  listaColonias: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderRadius: 7,
    marginTop: 5,
    maxHeight: 220,
  },

  itemColonia: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
  },

  itemSeleccionado: {
    backgroundColor: "#DCEBFA",
  },

  textoColonia: {
    fontSize: 15,
    color: "#333333",
  },

  

});