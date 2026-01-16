import api from './api';
import type{ Producto } from '../types';
import type{ AxiosResponse } from 'axios';

const productoService = {
    getAll: (): Promise<AxiosResponse<Producto[]>> => 
        api.get<Producto[]>('/productos'),
    
    getActivos: (): Promise<AxiosResponse<Producto[]>> => 
        api.get<Producto[]>('/productos/activos'),
    
    getById: (id: number): Promise<AxiosResponse<Producto>> => 
        api.get<Producto>(`/productos/${id}`),
    
    getByCodigo: (codigo: string): Promise<AxiosResponse<Producto>> => 
        api.get<Producto>(`/productos/codigo/${codigo}`),
    
    buscarPorNombre: (nombre: string): Promise<AxiosResponse<Producto[]>> => 
        api.get<Producto[]>(`/productos/buscar?nombre=${nombre}`),
    
    create: (producto: Producto): Promise<AxiosResponse<Producto>> => 
        api.post<Producto>('/productos', producto),
    
    update: (id: number, producto: Producto): Promise<AxiosResponse<Producto>> => 
        api.put<Producto>(`/productos/${id}`, producto),
    
    delete: (id: number): Promise<AxiosResponse<void>> => 
        api.delete<void>(`/productos/${id}`)
};

export default productoService;