# EstigiaGaming - Plataforma E-Commerce Fullstack (Evaluación Parcial 3 - DSY1104)

Tienda online de hardware y periféricos gamer desarrollada bajo arquitectura Fullstack desacoplada con **Next.js 16 (React 19)**, **Bootstrap 5.3**, API REST en **Spring Boot 3.4 (Java 17)**, seguridad stateless con **Spring Security + JWT + BCrypt**, persistencia relacional en **MySQL 8** y documentación interactiva **OpenAPI 3 / Swagger UI**.

**Autor:** Ignacio Isaí Henríquez Galleguillos  
**Asignatura / Sección:** DSY1104 Desarrollo Fullstack II — Sección 011D (Duoc UC)

---

## Arquitectura y Stack Tecnológico

* **Frontend (Puerto 3000):** Next.js 16, React 19, Bootstrap 5.3, consumo asíncrono con Fetch API (`async/await`) y persistencia de sesión JWT en `localStorage`.
* **Backend API REST (Puerto 8080):** Java 17, Spring Boot 3.4, Spring Web, Spring Data JPA / Hibernate (`@Transactional`).
* **Seguridad y Control de Acceso (RBAC):** Spring Security 6, tokens **JWT (HMAC-SHA256)** y cifrado de contraseñas con **BCrypt** para los roles `ADMINISTRADOR`, `VENDEDOR` y `CLIENTE`.
* **Base de Datos (Puerto 3306):** MySQL 8 / MariaDB (`estigiagaming_db`) con 5 entidades normalizadas (`usuarios`, `categorias`, `productos`, `boletas`, `detalle_boletas`).
* **Documentación y Pruebas:** SpringDoc OpenAPI 3 / Swagger UI y pruebas unitarias con Jasmine + Karma.

---

## Requisitos Previos

* **Node.js** (v18 o superior) y **npm**
* **Java JDK 17** y **Maven**
* **MySQL 8** o **MariaDB** activo en el puerto `3306`

---

## Instalación y Ejecución del Proyecto

### 1. Base de Datos MySQL
Asegúrate de tener el servicio de MySQL iniciado y crea la base de datos si aún no existe (las tablas y datos semilla se inicializan automáticamente al arrancar el backend):
```sql
CREATE DATABASE IF NOT EXISTS estigiagaming_db;
```

### 2. Iniciar el Backend API REST (Puerto 8080)
Desde la carpeta del proyecto backend Spring Boot, ejecuta:
```bash
./mvnw spring-boot:run
```
*(En Windows PowerShell o CMD también puedes usar `mvnw.cmd spring-boot:run` o iniciar desde tu IDE).*

### 3. Instalar Dependencias e Iniciar el Frontend (Puerto 3000)
En una segunda terminal, dentro de la carpeta del proyecto frontend:
```bash
npm install
npm run dev
```
Si tienes problemas para iniciar `npm run dev` en el puerto `3000` (puerto predeterminado), puedes levantar el servidor en otro puerto disponible:
```bash
npm run dev -- -p 5000
```

### 4. Ejecutar Pruebas Unitarias (Jasmine y Karma)
```bash
npm test
```

---

## URLs Principales del Sistema

* **Tienda Online (Frontend):** `http://localhost:3000`
* **Panel Administrativo / Vendedor:** `http://localhost:3000/admin`
* **API REST Base (`/api/v1`):** `http://localhost:8080/api/v1`
* **Documentación Interactiva Swagger UI:** `http://localhost:8080/swagger-ui.html`
* **Contrato OpenAPI JSON:** `http://localhost:8080/v3/api-docs`

---

## Credenciales de Prueba (Base de Datos MySQL)

| Rol | Usuario | Correo Electrónico | Contraseña | Permisos |
| :--- | :--- | :--- | :--- | :--- |
| **ADMINISTRADOR** | Ignacio Isaí Henríquez | `ign.henriquezg@duoc.cl` | `admin123` | Control total CRUD (Productos, Categorías, Usuarios, Órdenes/Boletas). |
| **VENDEDOR** | Maximiliano Pérez | `max.perez@gmail.com` | `vend123` | Consulta de inventario (solo lectura), stock crítico y boletas. |
| **CLIENTE** | Mauricio Gomes Garcia | `mauri03gomes@gmail.com` | `cliente1` | Catálogo, carrito de compras, checkout y emisión de boleta. |

---

## Documentación y Anexos (`Anexos/`)

En la carpeta `Anexos/` del repositorio se encuentran los entregables formales de la Evaluación Parcial 3:
1. `Ignacio Henriquez - 011D - DSY1104 Evaluación Parcial 3 - Anexo 2 Documentación APIs e Integración.docx` — Arquitectura, modelo relacional, seguridad JWT, endpoints REST, evidencias Swagger y Links de Referencia.
2. `Ignacio Henriquez - 011D - DSY1104 Evaluación Parcial 3 - Anexo 3 Documentación APIs.xlsx` — Matriz técnica de endpoints REST, payloads JSON y códigos de respuesta HTTP.
3. `Ignacio Henriquez - 011D - DSY1104 Evaluación Parcial 3 - Anexo 4 ERS-Especificacion de Requisitos del software V3.docx` — Especificación IEEE 830, matriz de roles RBAC, trazabilidad y Links de Referencia Fullstack.
4. `Ignacio Henriquez - 011D - DSY1104 Evaluación Parcial 3 - Anexo 4 Manual de usuario.docx` — Guía operativa paso a paso para los perfiles Cliente, Vendedor y Administrador.