import React, { useState, useEffect } from 'react';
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
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Alert,
    Chip,
    TextField,
    Autocomplete,
    Grid
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CancelIcon from '@mui/icons-material/Cancel';
import DeleteIcon from '@mui/icons-material/Delete';
import ventaService from '../services/ventaService';
import clienteService from '../services/clienteService';
import productoService from '../services/productoService';
import type { VentaResponse, VentaRequest, Cliente, Producto } from '../types';

interface DetalleVentaForm {
    producto: Producto | null;
    cantidad: number;
    subtotal: number;
}

const VentasPage: React.FC = () => {
    const [ventas, setVentas] = useState<VentaResponse[]>([]);
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [productos, setProductos] = useState<Producto[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [openDialog, setOpenDialog] = useState<boolean>(false);
    const [openDetalleDialog, setOpenDetalleDialog] = useState<boolean>(false);
    const [ventaSeleccionada, setVentaSeleccionada] = useState<VentaResponse | null>(null);
    const [clienteSeleccionado, setClienteSeleccionado] = useState<Cliente | null>(null);
    const [detalles, setDetalles] = useState<DetalleVentaForm[]>([]);
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');

    useEffect(() => {
        cargarVentas();
        cargarClientes();
        cargarProductos();
    }, []);

    const cargarVentas = async () => {
        try {
            setLoading(true);
            const response = await ventaService.getAll();
            setVentas(response.data);
        } catch (err) {
            setError('Error al cargar ventas');
        } finally {
            setLoading(false);
        }
    };

    const cargarClientes = async () => {
        try {
            const response = await clienteService.getActivos();
            setClientes(response.data);
        } catch (err) {
            console.error('Error al cargar clientes', err);
        }
    };

    const cargarProductos = async () => {
        try {
            const response = await productoService.getActivos();
            setProductos(response.data);
        } catch (err) {
            console.error('Error al cargar productos', err);
        }
    };

    const handleOpenDialog = () => {
        setClienteSeleccionado(null);
        setDetalles([]);
        setOpenDialog(true);
        setError('');
        setSuccess('');
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setClienteSeleccionado(null);
        setDetalles([]);
    };

    const handleAgregarDetalle = () => {
        setDetalles([...detalles, { producto: null, cantidad: 1, subtotal: 0 }]);
    };

    const handleEliminarDetalle = (index: number) => {
        const nuevosDetalles = detalles.filter((_, i) => i !== index);
        setDetalles(nuevosDetalles);
    };

    const handleProductoChange = (index: number, producto: Producto | null) => {
        const nuevosDetalles = [...detalles];
        nuevosDetalles[index].producto = producto;
        if (producto) {
            nuevosDetalles[index].subtotal = producto.precio * nuevosDetalles[index].cantidad;
        }
        setDetalles(nuevosDetalles);
    };

    const handleCantidadChange = (index: number, cantidad: number) => {
        const nuevosDetalles = [...detalles];
        nuevosDetalles[index].cantidad = cantidad;
        if (nuevosDetalles[index].producto) {
            nuevosDetalles[index].subtotal = nuevosDetalles[index].producto!.precio * cantidad;
        }
        setDetalles(nuevosDetalles);
    };

    const calcularTotal = (): number => {
        return detalles.reduce((total, detalle) => total + detalle.subtotal, 0);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!clienteSeleccionado) {
            setError('Debe seleccionar un cliente');
            return;
        }

        if (detalles.length === 0) {
            setError('Debe agregar al menos un producto');
            return;
        }

        const detallesValidos = detalles.every(d => d.producto && d.cantidad > 0);
        if (!detallesValidos) {
            setError('Todos los detalles deben tener un producto y cantidad válida');
            return;
        }

        try {
            const ventaRequest: VentaRequest = {
                clienteId: clienteSeleccionado.id!,
                detalles: detalles.map(d => ({
                    productoId: d.producto!.id!,
                    cantidad: d.cantidad
                }))
            };

            await ventaService.create(ventaRequest);
            setSuccess('Venta creada exitosamente');
            handleCloseDialog();
            cargarVentas();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al crear la venta');
        }
    };

    const handleVerDetalle = (venta: VentaResponse) => {
        setVentaSeleccionada(venta);
        setOpenDetalleDialog(true);
    };

    const handleCancelarVenta = async (id: number) => {
        if (window.confirm('¿Está seguro de cancelar esta venta?')) {
            try {
                await ventaService.cancelar(id);
                setSuccess('Venta cancelada exitosamente');
                cargarVentas();
            } catch (err) {
                setError('Error al cancelar la venta');
            }
        }
    };

    const getEstadoColor = (estado: string) => {
        switch (estado) {
            case 'COMPLETADA':
                return 'success';
            case 'PENDIENTE':
                return 'warning';
            case 'CANCELADA':
                return 'error';
            default:
                return 'default';
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">
                    Ventas
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleOpenDialog}
                >
                    Nueva Venta
                </Button>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
                    {success}
                </Alert>
            )}

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell><strong>Número</strong></TableCell>
                            <TableCell><strong>Fecha</strong></TableCell>
                            <TableCell><strong>Cliente</strong></TableCell>
                            <TableCell><strong>Usuario</strong></TableCell>
                            <TableCell align="right"><strong>Total</strong></TableCell>
                            <TableCell align="center"><strong>Estado</strong></TableCell>
                            <TableCell align="center"><strong>Acciones</strong></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={7} align="center">
                                    Cargando...
                                </TableCell>
                            </TableRow>
                        ) : ventas.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} align="center">
                                    No hay ventas disponibles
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
                                    <TableCell align="right">${venta.total.toFixed(2)}</TableCell>
                                    <TableCell align="center">
                                        <Chip 
                                            label={venta.estado}
                                            color={getEstadoColor(venta.estado)}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <IconButton
                                            color="primary"
                                            onClick={() => handleVerDetalle(venta)}
                                            size="small"
                                        >
                                            <VisibilityIcon />
                                        </IconButton>
                                        {venta.estado === 'COMPLETADA' && (
                                            <IconButton
                                                color="error"
                                                onClick={() => handleCancelarVenta(venta.id)}
                                                size="small"
                                            >
                                                <CancelIcon />
                                            </IconButton>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Dialog para Nueva Venta */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="lg" fullWidth>
                <DialogTitle>Nueva Venta</DialogTitle>
                <form onSubmit={handleSubmit}>
                    <DialogContent>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            <Autocomplete
                                options={clientes}
                                getOptionLabel={(option) => `${option.nombre} ${option.apellido || ''} - ${option.dni || ''}`}
                                value={clienteSeleccionado}
                                onChange={(_, newValue) => setClienteSeleccionado(newValue)}
                                renderInput={(params) => (
                                    <TextField {...params} label="Cliente" required />
                                )}
                            />

                            <Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                    <Typography variant="h6">Productos</Typography>
                                    <Button
                                        variant="outlined"
                                        startIcon={<AddIcon />}
                                        onClick={handleAgregarDetalle}
                                        size="small"
                                    >
                                        Agregar Producto
                                    </Button>
                                </Box>

                                {detalles.map((detalle, index) => (
                                    <Paper key={index} sx={{ p: 2, mb: 2 }}>
                                        <Grid container spacing={2} alignItems="center">
                                            <Grid size = {{xs:12, sm:5}}>
                                                <Autocomplete
                                                    options={productos}
                                                    getOptionLabel={(option) => `${option.nombre} - $${option.precio}`}
                                                    value={detalle.producto}
                                                    onChange={(_, newValue) => handleProductoChange(index, newValue)}
                                                    renderInput={(params) => (
                                                        <TextField {...params} label="Producto" size="small" />
                                                    )}
                                                />
                                            </Grid>
                                            <Grid size = {{ xs:12, sm:3}}>
                                                <TextField
                                                    fullWidth
                                                    label="Cantidad"
                                                    type="number"
                                                    size="small"
                                                    value={detalle.cantidad}
                                                    onChange={(e) => handleCantidadChange(index, parseInt(e.target.value) || 0)}
                                                    inputProps={{ min: 1 }}
                                                />
                                            </Grid>
                                            <Grid size = {{xs:12, sm:3}}>
                                                <TextField
                                                    fullWidth
                                                    label="Subtotal"
                                                    size="small"
                                                    value={`$${detalle.subtotal.toFixed(2)}`}
                                                    InputProps={{ readOnly: true }}
                                                />
                                            </Grid>
                                            <Grid size= {{xs:12, sm:1}}>
                                                <IconButton
                                                    color="error"
                                                    onClick={() => handleEliminarDetalle(index)}
                                                    size="small"
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Grid>
                                        </Grid>
                                    </Paper>
                                ))}
                            </Box>

                            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <Typography variant="h5">
                                    Total: ${calcularTotal().toFixed(2)}
                                </Typography>
                            </Box>
                        </Box>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCloseDialog}>
                            Cancelar
                        </Button>
                        <Button type="submit" variant="contained" disabled={detalles.length === 0}>
                            Crear Venta
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            {/* Dialog para Ver Detalle de Venta */}
            <Dialog 
                open={openDetalleDialog} 
                onClose={() => setOpenDetalleDialog(false)} 
                maxWidth="md" 
                fullWidth
            >
                <DialogTitle>Detalle de Venta</DialogTitle>
                <DialogContent>
                    {ventaSeleccionada && (
                        <Box>
                            <Grid container spacing={2} sx={{ mb: 3 }}>
                                <Grid size = {{xs:6}}>
                                    <Typography><strong>Número:</strong> {ventaSeleccionada.numeroVenta}</Typography>
                                    <Typography><strong>Cliente:</strong> {ventaSeleccionada.clienteNombre}</Typography>
                                    <Typography><strong>Usuario:</strong> {ventaSeleccionada.usuarioNombre}</Typography>
                                </Grid>
                                <Grid size = {{xs:6}} >
                                    <Typography><strong>Fecha:</strong> {new Date(ventaSeleccionada.fecha).toLocaleString('es-ES')}</Typography>
                                    <Typography><strong>Estado:</strong> {ventaSeleccionada.estado}</Typography>
                                    <Typography variant="h6"><strong>Total: ${ventaSeleccionada.total.toFixed(2)}</strong></Typography>
                                </Grid>
                            </Grid>

                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell><strong>Producto</strong></TableCell>
                                            <TableCell align="center"><strong>Cantidad</strong></TableCell>
                                            <TableCell align="right"><strong>Precio Unit.</strong></TableCell>
                                            <TableCell align="right"><strong>Subtotal</strong></TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {ventaSeleccionada.detalles.map((detalle) => (
                                            <TableRow key={detalle.id}>
                                                <TableCell>{detalle.productoNombre}</TableCell>
                                                <TableCell align="center">{detalle.cantidad}</TableCell>
                                                <TableCell align="right">${detalle.precioUnitario.toFixed(2)}</TableCell>
                                                <TableCell align="right">${detalle.subtotal.toFixed(2)}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDetalleDialog(false)}>
                        Cerrar
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default VentasPage;