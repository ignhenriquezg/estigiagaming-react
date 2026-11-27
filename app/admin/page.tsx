"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  obtenerProductosAPI,
  obtenerUsuariosAPI,
  obtenerOrdenesAPI,
  obtenerUsuarioSesion,
  esAdministrador,
  esVendedor
} from "../../data/datosEstigia";

export default function AdminInicioPage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<any>(null);
  const [totalProductos, setTotalProductos] = useState(0);
  const [totalCriticos, setTotalCriticos] = useState(0);
  const [totalUsuarios, setTotalUsuarios] = useState(0);
  const [totalOrdenes, setTotalOrdenes] = useState(0);

  useEffect(() => {
    const sesion = obtenerUsuarioSesion();
    if (!sesion || (!esAdministrador(sesion) && !esVendedor(sesion))) {
      router.push("/");
      return;
    }
    setUsuario(sesion);

    obtenerProductosAPI()
      .then(prods => {
        setTotalProductos(prods.length);
        setTotalCriticos(prods.filter((p: any) => p.stock <= p.stockCritico).length);
      })
      .catch(() => {});

    obtenerOrdenesAPI()
      .then(ords => setTotalOrdenes(ords.length))
      .catch(() => {});

    if (esAdministrador(sesion)) {
      obtenerUsuariosAPI()
        .then(users => setTotalUsuarios(users.length))
        .catch(() => {});
    }
  }, [router]);

  if (!usuario) return null;

  const admin = esAdministrador(usuario);

  return (
    <main className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 text-white fw-bold">
          {admin ? "Panel de Control del Administrador" : "Panel de Control del Vendedor"}
        </h1>
        <span className="badge bg-secondary p-2">Rol: {usuario.rol}</span>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <div className="tarjeta-caja text-center p-4">
            <h2 className="h6 text-secondary">COMPRAS / ÓRDENES</h2>
            <p className="fs-2 text-primary fw-bold mb-0">{totalOrdenes}</p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="tarjeta-caja text-center p-4">
            <h2 className="h6 text-secondary">PRODUCTOS EN TIENDA</h2>
            <p className="fs-2 text-warning fw-bold mb-0">{totalProductos}</p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="tarjeta-caja text-center p-4">
            <h2 className="h6 text-secondary">EN STOCK CRÍTICO</h2>
            <p className="fs-2 text-danger fw-bold mb-0">{totalCriticos}</p>
          </div>
        </div>
        {admin && (
          <div className="col-md-3">
            <div className="tarjeta-caja text-center p-4">
              <h2 className="h6 text-secondary">USUARIOS REGISTRADOS</h2>
              <p className="fs-2 text-white fw-bold mb-0">{totalUsuarios}</p>
            </div>
          </div>
        )}
      </div>

      <div className="tarjeta-caja p-4">
        <h3 className="h5 text-white mb-3">Menú de Gestión</h3>
        <div className="d-flex gap-3 flex-wrap">
          <Link href="/admin/productos" className="boton-rojo">
            Ver lista de productos
          </Link>
          <Link href="/admin/boletas" className="boton-dorado">
            Ver Boletas / Órdenes
          </Link>

          {admin && (
            <>
              <Link href="/admin/productos/nuevo" className="boton-dorado">
                + Nuevo producto
              </Link>
              <Link href="/admin/categorias" className="boton-rojo">
                Categorías
              </Link>
              <Link href="/admin/usuarios" className="boton-rojo">
                Ver lista de usuarios
              </Link>
              <Link href="/admin/usuarios/nuevo" className="boton-dorado">
                + Nuevo usuario
              </Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}