import api from './api';
import type{ VentaRequest, VentaResponse } from '../types';
import type{ AxiosResponse } from 'axios';

const ventaService = {
    getAll: (): Promise<AxiosResponse<VentaResponse[]>> => 
        api.get<VentaResponse[]>('/ventas'),
    
    getById: (id: number): Promise<AxiosResponse<VentaResponse>> => 
        api.get<VentaResponse>(`/ventas/${id}`),
    
    getByNumero: (numeroVenta: string): Promise<AxiosResponse<VentaResponse>> => 
        api.get<VentaResponse>(`/ventas/numero/${numeroVenta}`),
    
    getByFechas: (inicio: string, fin: string): Promise<AxiosResponse<VentaResponse[]>> => 
        api.get<VentaResponse[]>(`/ventas/fechas?inicio=${inicio}&fin=${fin}`),
    
    create: (venta: VentaRequest): Promise<AxiosResponse<VentaResponse>> => 
        api.post<VentaResponse>('/ventas', venta),
    
    cancelar: (id: number): Promise<AxiosResponse<void>> => 
        api.put<void>(`/ventas/${id}/cancelar`)
};

export default ventaService;