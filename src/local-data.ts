import AsyncStorage from "@react-native-async-storage/async-storage";

export type UsuarioLocal = {
  id: number;
  nombre: string;
  apellidos: string;
  correo: string;
  telefono: string;
  contrasena: string;
};

export type MedicamentoLocal = {
  id: number;
  nombreComercial: string;
  nombreQuimico: string;
  categoria: string;
  presentacion: string;
  fCaducidad: string;
  fRegistro: string;
  cantidad: string;
  laboratorio: string;
  precio: string;
  concentracion: string;
  descripcion: string;
};

const STORAGE_KEY = "formularios_usuarios";
const MEDICAMENTOS_KEY = "formularios_medicamentos";

const usuariosIniciales: UsuarioLocal[] = [
  {
    id: 1,
    nombre: "Ahirys",
    apellidos: "Dairaca",
    correo: "ahirysdairacanoestrada@gmail.com",
    telefono: "",
    contrasena: "123456",
  },
];

export async function obtenerUsuariosLocales(): Promise<UsuarioLocal[]> {
  const guardado = await AsyncStorage.getItem(STORAGE_KEY);

  if (!guardado) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(usuariosIniciales));
    return usuariosIniciales.map((usuario) => ({ ...usuario }));
  }

  try {
    return JSON.parse(guardado) as UsuarioLocal[];
  } catch {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(usuariosIniciales));
    return usuariosIniciales.map((usuario) => ({ ...usuario }));
  }
}

export async function guardarUsuariosLocales(usuarios: UsuarioLocal[]) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(usuarios));
}

export async function crearUsuarioLocal(datos: Omit<UsuarioLocal, "id">) {
  const usuarios = await obtenerUsuariosLocales();
  const correo = datos.correo.trim().toLowerCase();

  if (
    usuarios.some((usuario) => usuario.correo.trim().toLowerCase() === correo)
  ) {
    throw new Error("Ya existe un usuario con ese correo");
  }

  const siguienteId = usuarios.reduce(
    (mayor, usuario) => Math.max(mayor, usuario.id),
    0,
  );
  const nuevoUsuario = { id: siguienteId + 1, ...datos };
  usuarios.push(nuevoUsuario);
  await guardarUsuariosLocales(usuarios);
  return nuevoUsuario;
}

export async function actualizarUsuarioLocal(
  id: number,
  datos: Partial<Omit<UsuarioLocal, "id">>,
) {
  const usuarios = await obtenerUsuariosLocales();
  const existe = usuarios.some((usuario) => usuario.id === id);

  if (!existe) throw new Error("El usuario no existe");

  if (datos.correo) {
    const correo = datos.correo.trim().toLowerCase();
    const correoDuplicado = usuarios.some(
      (usuario) =>
        usuario.id !== id && usuario.correo.trim().toLowerCase() === correo,
    );
    if (correoDuplicado) throw new Error("Ya existe un usuario con ese correo");
  }

  const usuariosActualizados = usuarios.map((usuario) =>
    usuario.id === id ? { ...usuario, ...datos } : usuario,
  );
  await guardarUsuariosLocales(usuariosActualizados);
}

export async function eliminarUsuarioLocal(id: number) {
  const usuarios = await obtenerUsuariosLocales();
  await guardarUsuariosLocales(usuarios.filter((usuario) => usuario.id !== id));
}

export async function iniciarSesionLocal(correo: string, contrasena: string) {
  const usuarios = await obtenerUsuariosLocales();
  return usuarios.find(
    (usuario) =>
      usuario.correo.trim().toLowerCase() === correo.trim().toLowerCase() &&
      usuario.contrasena === contrasena,
  );
}

export async function obtenerMedicamentosLocales(): Promise<
  MedicamentoLocal[]
> {
  const guardado = await AsyncStorage.getItem(MEDICAMENTOS_KEY);
  if (!guardado) return [];

  try {
    return JSON.parse(guardado) as MedicamentoLocal[];
  } catch {
    await AsyncStorage.setItem(MEDICAMENTOS_KEY, JSON.stringify([]));
    return [];
  }
}

export async function guardarMedicamentosLocales(
  medicamentos: MedicamentoLocal[],
) {
  await AsyncStorage.setItem(MEDICAMENTOS_KEY, JSON.stringify(medicamentos));
}

export async function crearMedicamentoLocal(
  datos: Omit<MedicamentoLocal, "id">,
) {
  const medicamentos = await obtenerMedicamentosLocales();
  const siguienteId = medicamentos.reduce(
    (mayor, medicamento) => Math.max(mayor, medicamento.id),
    0,
  );
  const nuevoMedicamento = { id: siguienteId + 1, ...datos };
  medicamentos.push(nuevoMedicamento);
  await guardarMedicamentosLocales(medicamentos);
  return nuevoMedicamento;
}

export async function actualizarMedicamentoLocal(
  id: number,
  datos: Partial<Omit<MedicamentoLocal, "id">>,
) {
  const medicamentos = await obtenerMedicamentosLocales();
  if (!medicamentos.some((medicamento) => medicamento.id === id)) {
    throw new Error("El medicamento no existe");
  }

  await guardarMedicamentosLocales(
    medicamentos.map((medicamento) =>
      medicamento.id === id ? { ...medicamento, ...datos } : medicamento,
    ),
  );
}

export async function eliminarMedicamentoLocal(id: number) {
  const medicamentos = await obtenerMedicamentosLocales();
  await guardarMedicamentosLocales(
    medicamentos.filter((medicamento) => medicamento.id !== id),
  );
}
