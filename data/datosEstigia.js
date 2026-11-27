import baseDatos from "../db.json";

export const API_URL = "http://localhost:8080/api/v1";

export const PRODUCTOS_BASE = baseDatos.productos;
export const CATEGORIAS_BASE = baseDatos.categorias;
export const USUARIOS_BASE = baseDatos.usuarios;
export const BLOGS_BASE = baseDatos.blogs;
export const ORDENES_BASE = baseDatos.ordenes;

export function obtenerComunasPorRegion(region) {
  if (region === "Metropolitana") {
    return ["Santiago", "Lo Prado", "Pudahuel", "Maipú", "Cerrillos", "Providencia", "Las Condes"];
  } else if (region === "Valparaiso") {
    return ["Valparaíso", "Viña del Mar", "Quilpué", "Villa Alemana"];
  } else if (region === "Biobio") {
    return ["Concepción", "Talcahuano", "San Pedro de la Paz", "Chiguayante"];
  }
  return [];
}

// ==========================================
// GESTIÓN DE SESIÓN JWT Y ROLES (PERSISTENTE)
// ==========================================
export function guardarUsuarioSesion(usuario, token = null) {
  if (typeof window === "undefined") return;
  if (usuario) {
    localStorage.setItem("estigia_sesion", JSON.stringify(usuario));
    if (token) {
      localStorage.setItem("estigia_token", token);
    }
  } else {
    localStorage.removeItem("estigia_sesion");
    localStorage.removeItem("estigia_token");
  }
  window.dispatchEvent(new Event("cambioCarrito"));
}

export function obtenerUsuarioSesion() {
  if (typeof window === "undefined") return null;
  let guardado = localStorage.getItem("estigia_sesion");
  if (guardado) {
    return JSON.parse(guardado);
  }
  return null;
}

export function obtenerTokenSesion() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("estigia_token");
}

export function esAdministrador(usuario) {
  return Boolean(usuario && usuario.rol && usuario.rol.toUpperCase().startsWith("ADMIN"));
}

export function esVendedor(usuario) {
  return Boolean(usuario && usuario.rol && usuario.rol.toUpperCase().startsWith("VEND"));
}

export function esCliente(usuario) {
  return Boolean(usuario && usuario.rol && usuario.rol.toUpperCase().startsWith("CLI"));
}

function headersAuth(conJson = true) {
  const headers = {};
  if (conJson) {
    headers["Content-Type"] = "application/json";
  }
  const token = obtenerTokenSesion();
  if (token) {
    headers["Authorization"] = "Bearer " + token;
  }
  return headers;
}

// ==========================================
// AUTENTICACIÓN CON BACKEND (JWT)
// ==========================================
export async function loginAPI(correo, clave) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ correo, clave })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Credenciales incorrectas.");
  }
  guardarUsuarioSesion(data.usuario, data.token);
  return data;
}

export async function registerAPI(nuevoUsuario) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(nuevoUsuario)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Error al registrar usuario.");
  }
  return data;
}

// ==========================================
// PRODUCTOS (GET, POST, DELETE)
// ==========================================
function normalizarProducto(p) {
  return {
    ...p,
    categoria: typeof p.categoria === "object" && p.categoria !== null ? p.categoria.nombre : p.categoria
  };
}

export function obtenerProductos() {
  if (typeof window === "undefined") return PRODUCTOS_BASE;
  let guardados = localStorage.getItem("estigia_productos");
  return guardados ? JSON.parse(guardados) : PRODUCTOS_BASE;
}

export async function obtenerProductosAPI() {
  const res = await fetch(`${API_URL}/productos`);
  if (!res.ok) throw new Error("Error al obtener productos");
  const lista = await res.json();
  const normalizados = lista.map(normalizarProducto);
  if (typeof window !== "undefined") {
    localStorage.setItem("estigia_productos", JSON.stringify(normalizados));
  }
  return normalizados;
}

export async function crearProductoCRUD(nuevoProducto) {
  const payload = {
    ...nuevoProducto,
    categoriaNombre: nuevoProducto.categoria,
    categoria: null
  };
  const res = await fetch(`${API_URL}/productos`, {
    method: "POST",
    headers: headersAuth(true),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "No autorizado o error al crear producto.");
  }
  return await obtenerProductosAPI();
}

export async function eliminarProductoCRUD(id) {
  const res = await fetch(`${API_URL}/productos/${id}`, {
    method: "DELETE",
    headers: headersAuth(false)
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "No autorizado o error al eliminar producto.");
  }
  return await obtenerProductosAPI();
}

// ==========================================
// CATEGORÍAS (GET, POST, DELETE)
// ==========================================
export function obtenerCategorias() {
  if (typeof window === "undefined") return CATEGORIAS_BASE;
  let guardadas = localStorage.getItem("estigia_categorias");
  return guardadas ? JSON.parse(guardadas) : CATEGORIAS_BASE;
}

export async function obtenerCategoriasAPI() {
  const res = await fetch(`${API_URL}/categorias`);
  if (!res.ok) throw new Error("Error al obtener categorías");
  const lista = await res.json();
  if (typeof window !== "undefined") {
    localStorage.setItem("estigia_categorias", JSON.stringify(lista));
  }
  return lista;
}

export async function crearCategoriaCRUD(nuevaCategoria) {
  const res = await fetch(`${API_URL}/categorias`, {
    method: "POST",
    headers: headersAuth(true),
    body: JSON.stringify(nuevaCategoria)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "No autorizado o error al crear categoría.");
  }
  return await obtenerCategoriasAPI();
}

export async function eliminarCategoriaCRUD(id) {
  const res = await fetch(`${API_URL}/categorias/${id}`, {
    method: "DELETE",
    headers: headersAuth(false)
  });
  if (!res.ok) {
    throw new Error("No autorizado o error al eliminar categoría.");
  }
  return await obtenerCategoriasAPI();
}

// ==========================================
// USUARIOS (GET, POST, DELETE - ADMIN)
// ==========================================
export function obtenerUsuarios() {
  if (typeof window === "undefined") return USUARIOS_BASE;
  let guardados = localStorage.getItem("estigia_usuarios");
  return guardados ? JSON.parse(guardados) : USUARIOS_BASE;
}

export async function obtenerUsuariosAPI() {
  const res = await fetch(`${API_URL}/usuarios`, {
    headers: headersAuth(false)
  });
  if (!res.ok) throw new Error("No autorizado para listar usuarios.");
  const lista = await res.json();
  if (typeof window !== "undefined") {
    localStorage.setItem("estigia_usuarios", JSON.stringify(lista));
  }
  return lista;
}

export async function crearUsuarioCRUD(nuevoUsuario) {
  const res = await fetch(`${API_URL}/usuarios`, {
    method: "POST",
    headers: headersAuth(true),
    body: JSON.stringify(nuevoUsuario)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Error al crear usuario.");
  }
  return await obtenerUsuariosAPI();
}

export async function eliminarUsuarioCRUD(id) {
  const res = await fetch(`${API_URL}/usuarios/${id}`, {
    method: "DELETE",
    headers: headersAuth(false)
  });
  if (!res.ok) {
    throw new Error("No autorizado o error al eliminar usuario.");
  }
  return await obtenerUsuariosAPI();
}

// ==========================================
// CARRITO DE COMPRAS
// ==========================================
export function obtenerCarrito() {
  if (typeof window === "undefined") return [];
  let guardado = localStorage.getItem("estigia_carrito");
  return guardado ? JSON.parse(guardado) : [];
}

export function guardarCarrito(carrito) {
  if (typeof window === "undefined") return;
  localStorage.setItem("estigia_carrito", JSON.stringify(carrito));
  window.dispatchEvent(new Event("cambioCarrito"));
}

export function agregarAlCarritoCRUD(producto) {
  let carrito = obtenerCarrito();
  let encontrado = false;
  let precioReal = producto.enOferta ? producto.precioOferta : producto.precio;

  carrito.forEach(item => {
    if (String(item.id) === String(producto.id)) {
      item.cantidad = item.cantidad + 1;
      encontrado = true;
    }
  });

  if (!encontrado) {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: precioReal,
      imagen: producto.imagen,
      cantidad: 1
    });
  }

  guardarCarrito(carrito);
  return carrito;
}

export function restarDelCarritoCRUD(id) {
  let carrito = obtenerCarrito();
  let nuevoCarrito = [];

  carrito.forEach(item => {
    if (String(item.id) === String(id)) {
      if (item.cantidad > 1) {
        item.cantidad = item.cantidad - 1;
        nuevoCarrito.push(item);
      }
    } else {
      nuevoCarrito.push(item);
    }
  });

  guardarCarrito(nuevoCarrito);
  return nuevoCarrito;
}

export function eliminarDelCarritoCRUD(id) {
  let carrito = obtenerCarrito();
  let nuevoCarrito = carrito.filter(item => String(item.id) !== String(id));
  guardarCarrito(nuevoCarrito);
  return nuevoCarrito;
}

export function vaciarCarritoCRUD() {
  guardarCarrito([]);
  return [];
}

export function calcularTotal(carrito) {
  let total = 0;
  carrito.forEach(item => {
    total = total + item.precio * item.cantidad;
  });
  return total;
}

// ==========================================
// BOLETAS / ÓRDENES (GET, POST)
// ==========================================
function normalizarBoleta(b) {
  return {
    ...b,
    nombre: b.nombreCliente || b.nombre,
    apellidos: b.apellidosCliente || b.apellidos,
    correo: b.correoCliente || b.correo,
    items: (b.items || []).map(it => ({
      id: it.producto ? it.producto.id : it.id,
      nombre: it.producto ? it.producto.nombre : it.nombre,
      precio: it.precioUnitario || it.precio,
      imagen: it.producto ? it.producto.imagen : it.imagen,
      cantidad: it.cantidad
    }))
  };
}

export function obtenerOrdenes() {
  if (typeof window === "undefined") return ORDENES_BASE;
  let guardadas = localStorage.getItem("estigia_ordenes");
  return guardadas ? JSON.parse(guardadas) : ORDENES_BASE;
}

export async function obtenerOrdenesAPI() {
  const res = await fetch(`${API_URL}/boletas`, {
    headers: headersAuth(false)
  });
  if (!res.ok) throw new Error("No autorizado para ver boletas.");
  const lista = await res.json();
  const normalizadas = lista.map(normalizarBoleta);
  if (typeof window !== "undefined") {
    localStorage.setItem("estigia_ordenes", JSON.stringify(normalizadas));
  }
  return normalizadas;
}

export async function guardarOrdenCompraAPI(datosOrden, carrito) {
  const payload = {
    nombreCliente: datosOrden.nombre,
    apellidosCliente: datosOrden.apellidos,
    correoCliente: datosOrden.correo,
    calle: datosOrden.calle,
    departamento: datosOrden.departamento,
    region: datosOrden.region,
    comuna: datosOrden.comuna,
    indicaciones: datosOrden.indicaciones,
    estado: datosOrden.estado,
    items: carrito.map(item => ({
      cantidad: item.cantidad,
      producto: { id: Number(item.id) }
    }))
  };

  const res = await fetch(`${API_URL}/boletas`, {
    method: "POST",
    headers: headersAuth(true),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Error al registrar la boleta en el servidor.");
  }
  const boletaNormalizada = normalizarBoleta(data);
  if (typeof window !== "undefined") {
    localStorage.setItem("estigia_ultima_orden", JSON.stringify(boletaNormalizada));
  }
  return boletaNormalizada;
}

export function obtenerUltimaOrden() {
  if (typeof window === "undefined") return null;
  let guardada = localStorage.getItem("estigia_ultima_orden");
  return guardada ? JSON.parse(guardada) : ORDENES_BASE[0];
}