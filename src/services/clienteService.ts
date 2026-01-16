import api from './api';
import type{ Cliente } from '../types';
import type{ AxiosResponse } from 'axios';

const clienteService = {
    getAll: (): Promise<AxiosResponse<Cliente[]>> => 
        api.get<Cliente[]>('/clientes'),
    
    getActivos: (): Promise<AxiosResponse<Cliente[]>> => 
        api.get<Cliente[]>('/clientes/activos'),
    
    getById: (id: number): Promise<AxiosResponse<Cliente>> => 
        api.get<Cliente>(`/clientes/${id}`),
    
    buscarPorNombre: (nombre: string): Promise<AxiosResponse<Cliente[]>> => 
        api.get<Cliente[]>(`/clientes/buscar?nombre=${nombre}`),
    
    create: (cliente: Cliente): Promise<AxiosResponse<Cliente>> => 
        api.post<Cliente>('/clientes', cliente),
    
    update: (id: number, cliente: Cliente): Promise<AxiosResponse<Cliente>> => 
        api.put<Cliente>(`/clientes/${id}`, cliente),
    
    delete: (id: number): Promise<AxiosResponse<void>> => 
        api.delete<void>(`/clientes/${id}`)
};

export default clienteService;