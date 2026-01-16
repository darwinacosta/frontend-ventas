import React, { useState } from 'react';
import {
    Box,
    Button,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Alert,
    Card,
    CardContent,
    Grid,
    Divider
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DescriptionIcon from '@mui/icons-material/Description';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ventaService from '../services/ventaService';
import type{ VentaResponse } from '../types';

const ReportesPage: React.FC = () => {
    const [fechaInicio, setFechaInicio] = useState<string>('');
    const [fechaFin, setFechaFin] = useState<string>('');
    const [ventas, setVentas] = useState<VentaResponse[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [reporteGenerado, setReporteGenerado] = useState<boolean>(false);

    const handleBuscar = async () => {
        if (!fechaInicio || !fechaFin) {
            setError('Debe seleccionar fecha de inicio y fin');
            return;
        }

        try {
            setLoading(true);
            setError('');
            
            const inicio = new Date(fechaInicio).toISOString();
            const fin = new Date(fechaFin + 'T23:59:59').toISOString();
            
            const response = await ventaService.getByFechas(inicio, fin);
            setVentas(response.data);
            setReporteGenerado(true);
        } catch (err) {
            setError('Error al cargar el reporte');
        } finally {
            setLoading(false);
        }
    };

    const calcularTotalVentas = (): number => {
        return ventas
            .filter(v => v.estado === 'COMPLETADA')
            .reduce((total, venta) => total + venta.total, 0);
    };

    const calcularCantidadVentas = (): number => {
        return ventas.filter(v => v.estado === 'COMPLETADA').length;
    };

    const calcularPromedioVenta = (): number => {
        const cantidad = calcularCantidadVentas();
        return cantidad > 0 ? calcularTotalVentas() / cantidad : 0;
    };

    const calcularVentasCanceladas = (): number => {
        return ventas.filter(v => v.estado === 'CANCELADA').length;
    };

    const agruparVentasPorDia = () => {
        const ventasPorDia: { [key: string]: { cantidad: number; total: number } } = {};

        ventas
            .filter(v => v.estado === 'COMPLETADA')
            .forEach(venta => {
                const fecha = new Date(venta.fecha).toLocaleDateString('es-ES');
                if (!ventasPorDia[fecha]) {
                    ventasPorDia[fecha] = { cantidad: 0, total: 0 };
                }
                ventasPorDia[fecha].cantidad++;
                ventasPorDia[fecha].total += venta.total;
            });

        return Object.entries(ventasPorDia).map(([fecha, datos]) => ({
            fecha,
            cantidad: datos.cantidad,
            total: datos.total
        }));
    };

    const handleExportarPDF = () => {
        // Aquí puedes implementar la lógica para exportar a PDF
        alert('Función de exportar a PDF en desarrollo');
    };

    const handleExportarExcel = () => {
        // Aquí puedes implementar la lógica para exportar a Excel
        alert('Función de exportar a Excel en desarrollo');
    };

    const handleBuscarHoy = () => {
        const hoy = new Date().toISOString().split('T')[0];
        setFechaInicio(hoy);
        setFechaFin(hoy);
    };

    const handleBuscarSemana = () => {
        const hoy = new Date();
        const inicioSemana = new Date(hoy);
        inicioSemana.setDate(hoy.getDate() - 7);
        
        setFechaInicio(inicioSemana.toISOString().split('T')[0]);
        setFechaFin(hoy.toISOString().split('T')[0]);
    };

    const handleBuscarMes = () => {
        const hoy = new Date();
        const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        
        setFechaInicio(inicioMes.toISOString().split('T')[0]);
        setFechaFin(hoy.toISOString().split('T')[0]);
    };

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Reportes de Ventas
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                    {error}
                </Alert>
            )}

            {/* Filtros */}
            <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                    Seleccionar Período
                </Typography>
                <Grid container spacing={2} alignItems="center">
                    <Grid size ={{xs:12, sm:6}} >
                        <TextField
                            fullWidth
                            label="Fecha Inicio"
                            type="date"
                            value={fechaInicio}
                            onChange={(e) => setFechaInicio(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid size ={{xs:12, sm:6}} >
                        <TextField
                            fullWidth
                            label="Fecha Fin"
                            type="date"
                            value={fechaFin}
                            onChange={(e) => setFechaFin(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid size ={{xs:12, sm:6}} >
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                            <Button
                                variant="outlined"
                                size="small"
                                onClick={handleBuscarHoy}
                            >
                                Hoy
                            </Button>
                            <Button
                                variant="outlined"
                                size="small"
                                onClick={handleBuscarSemana}
                            >
                                Última Semana
                            </Button>
                            <Button
                                variant="outlined"
                                size="small"
                                onClick={handleBuscarMes}
                            >
                                Este Mes
                            </Button>
                            <Button
                                variant="contained"
                                startIcon={<SearchIcon />}
                                onClick={handleBuscar}
                                disabled={loading}
                            >
                                {loading ? 'Buscando...' : 'Buscar'}
                            </Button>
                        </Box>
                    </Grid>
                </Grid>
            </Paper>

            {/* Estadísticas Generales */}
            {reporteGenerado && (
                <>
                    <Grid container spacing={3} sx={{ mb: 3 }}>
                        <Grid size ={{xs:12, sm:6, md:3}} >
                            <Card>
                                <CardContent>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                        <AttachMoneyIcon color="primary" sx={{ mr: 1 }} />
                                        <Typography color="textSecondary" variant="subtitle2">
                                            Total Ventas
                                        </Typography>
                                    </Box>
                                    <Typography variant="h4">
                                        ${calcularTotalVentas().toFixed(2)}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>

                        <Grid size ={{xs:12, sm:6, md:3}} >
                            <Card>
                                <CardContent>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                        <ShoppingCartIcon color="success" sx={{ mr: 1 }} />
                                        <Typography color="textSecondary" variant="subtitle2">
                                            Cantidad de Ventas
                                        </Typography>
                                    </Box>
                                    <Typography variant="h4">
                                        {calcularCantidadVentas()}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>

                        <Grid size ={{xs:12, sm:6, md:3}} >
                            <Card>
                                <CardContent>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                        <TrendingUpIcon color="warning" sx={{ mr: 1 }} />
                                        <Typography color="textSecondary" variant="subtitle2">
                                            Promedio por Venta
                                        </Typography>
                                    </Box>
                                    <Typography variant="h4">
                                        ${calcularPromedioVenta().toFixed(2)}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>

                        <Grid size ={{xs:12, sm:6, md:3}} >
                            <Card>
                                <CardContent>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                        <Typography color="textSecondary" variant="subtitle2">
                                            Ventas Canceladas
                                        </Typography>
                                    </Box>
                                    <Typography variant="h4" color="error">
                                        {calcularVentasCanceladas()}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>

                    {/* Botones de Exportación */}
                    <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                        <Button
                            variant="outlined"
                            startIcon={<PictureAsPdfIcon />}
                            onClick={handleExportarPDF}
                        >
                            Exportar PDF
                        </Button>
                        <Button
                            variant="outlined"
                            startIcon={<DescriptionIcon />}
                            onClick={handleExportarExcel}
                        >
                            Exportar Excel
                        </Button>
                    </Box>

                    {/* Tabla de Ventas por Día */}
                    <Typography variant="h6" gutterBottom>
                        Ventas por Día
                    </Typography>
                    <TableContainer component={Paper} sx={{ mb: 3 }}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell><strong>Fecha</strong></TableCell>
                                    <TableCell align="center"><strong>Cantidad de Ventas</strong></TableCell>
                                    <TableCell align="right"><strong>Total</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {agruparVentasPorDia().map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{item.fecha}</TableCell>
                                        <TableCell align="center">{item.cantidad}</TableCell>
                                        <TableCell align="right">
                                            <strong>${item.total.toFixed(2)}</strong>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                <TableRow>
                                    <TableCell colSpan={2}>
                                        <strong>TOTAL GENERAL</strong>
                                    </TableCell>
                                    <TableCell align="right">
                                        <strong style={{ fontSize: '1.2em', color: '#1976d2' }}>
                                            ${calcularTotalVentas().toFixed(2)}
                                        </strong>
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <Divider sx={{ my: 3 }} />

                    {/* Tabla Detallada de Todas las Ventas */}
                    <Typography variant="h6" gutterBottom>
                        Detalle de Ventas
                    </Typography>
                    <TableContainer component={Paper}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell><strong>Número</strong></TableCell>
                                    <TableCell><strong>Fecha y Hora</strong></TableCell>
                                    <TableCell><strong>Cliente</strong></TableCell>
                                    <TableCell><strong>Usuario</strong></TableCell>
                                    <TableCell align="right"><strong>Total</strong></TableCell>
                                    <TableCell align="center"><strong>Estado</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {ventas.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center">
                                            No hay ventas en el período seleccionado
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    ventas.map((venta) => (
                                        <TableRow key={venta.id}>
                                            <TableCell>{venta.numeroVenta}</TableCell>
                                            <TableCell>
                                                {new Date(venta.fecha).toLocaleString('es-ES')}
                                            </TableCell>
                                            <TableCell>{venta.clienteNombre}</TableCell>
                                            <TableCell>{venta.usuarioNombre}</TableCell>
                                            <TableCell align="right">
                                                ${venta.total.toFixed(2)}
                                            </TableCell>
                                            <TableCell align="center">
                                                <Box
                                                    sx={{
                                                        px: 1,
                                                        py: 0.5,
                                                        borderRadius: 1,
                                                        backgroundColor: 
                                                            venta.estado === 'COMPLETADA' ? '#4caf50' :
                                                            venta.estado === 'CANCELADA' ? '#f44336' : '#ff9800',
                                                        color: 'white',
                                                        display: 'inline-block',
                                                        fontSize: '0.75rem'
                                                    }}
                                                >
                                                    {venta.estado}
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </>
            )}

            {!reporteGenerado && (
                <Paper sx={{ p: 5, textAlign: 'center' }}>
                    <Typography variant="h6" color="textSecondary">
                        Seleccione un período y presione "Buscar" para generar el reporte
                    </Typography>
                </Paper>
            )}
        </Box>
    );
};

export default ReportesPage;