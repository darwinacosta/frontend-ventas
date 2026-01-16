// Usuario y Autenticación
export interface Usuario {
    id: number;
    username: string;
    nombre: string;
    email: string;
    rol: Rol;
    activo: boolean;
}

// Usar tipos de unión en lugar de enum
export type Rol = 'ADMIN' | 'VENDEDOR' | 'CAJERO';

export interface LoginRequest {
    username: string;
    password: string;
}

export interface LoginResponse {
    token: string;
    tipo: string;
    username: string;
    nombre: string;
    rol: string;
}

// Categoría
export interface Categoria {
    id?: number;
    nombre: string;
    descripcion?: string;
    activo?: boolean;
}

// Producto
export interface Producto {
    id?: number;
    codigo: string;
    nombre: string;
    descripcion?: string;
    precio: number;
    stock: number;
    stockMinimo?: number;
    categoria: Categoria;
    activo?: boolean;
}

// Cliente
export interface Cliente {
    id?: number;
    nombre: string;
    apellido?: string;
    dni?: string;
    telefono?: string;
    email?: string;
    direccion?: string;
    activo?: boolean;
}

// Venta
export interface VentaRequest {
    clienteId: number;
    detalles: DetalleVentaRequest[];
}

export interface DetalleVentaRequest {
    productoId: number;
    cantidad: number;
}

export interface VentaResponse {
    id: number;
    numeroVenta: string;
    clienteNombre: string;
    usuarioNombre: string;
    fecha: string;
    total: number;
    estado: EstadoVenta;
    detalles: DetalleVentaResponse[];
}

export interface DetalleVentaResponse {
    id: number;
    productoNombre: string;
    cantidad: number;
    precioUnitario: number;
    subtotal: number;
}

// Usar tipos de unión en lugar de enum
export type EstadoVenta = 'PENDIENTE' | 'COMPLETADA' | 'CANCELADA';