import api from './api';
import type{ Categoria } from '../types';
import type{ AxiosResponse } from 'axios';

const categoriaService = {
    getAll: (): Promise<AxiosResponse<Categoria[]>> => 
        api.get<Categoria[]>('/categorias'),
    
    getActivas: (): Promise<AxiosResponse<Categoria[]>> => 
        api.get<Categoria[]>('/categorias/activas'),
    
    getById: (id: number): Promise<AxiosResponse<Categoria>> => 
        api.get<Categoria>(`/categorias/${id}`),
    
    create: (categoria: Categoria): Promise<AxiosResponse<Categoria>> => 
        api.post<Categoria>('/categorias', categoria),
    
    update: (id: number, categoria: Categoria): Promise<AxiosResponse<Categoria>> => 
        api.put<Categoria>(`/categorias/${id}`, categoria),
    
    delete: (id: number): Promise<AxiosResponse<void>> => 
        api.delete<void>(`/categorias/${id}`)
};

export default categoriaService;