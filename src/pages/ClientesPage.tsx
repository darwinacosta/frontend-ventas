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
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Alert,
    Chip,
    InputAdornment
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import clienteService from '../services/clienteService';
import type { Cliente } from '../types';

const ClientesPage: React.FC = () => {
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [openDialog, setOpenDialog] = useState<boolean>(false);
    const [editMode, setEditMode] = useState<boolean>(false);
    const [currentCliente, setCurrentCliente] = useState<Cliente>({
        nombre: '',
        apellido: '',
        dni: '',
        telefono: '',
        email: '',
        direccion: '',
        activo: true
    });
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState<string>('');

    useEffect(() => {
        cargarClientes();
    }, []);

    const cargarClientes = async () => {
        try {
            setLoading(true);
            const response = await clienteService.getAll();
            setClientes(response.data);
        } catch (err) {
            setError('Error al cargar clientes');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDialog = (cliente?: Cliente) => {
        if (cliente) {
            setCurrentCliente(cliente);
            setEditMode(true);
        } else {
            setCurrentCliente({
                nombre: '',
                apellido: '',
                dni: '',
                telefono: '',
                email: '',
                direccion: '',
                activo: true
            });
            setEditMode(false);
        }
        setOpenDialog(true);
        setError('');
        setSuccess('');
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setCurrentCliente({
            nombre: '',
            apellido: '',
            dni: '',
            telefono: '',
            email: '',
            direccion: '',
            activo: true
        });
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setCurrentCliente({
            ...currentCliente,
            [name]: value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            if (editMode && currentCliente.id) {
                await clienteService.update(currentCliente.id, currentCliente);
                setSuccess('Cliente actualizado exitosamente');
            } else {
                await clienteService.create(currentCliente);
                setSuccess('Cliente creado exitosamente');
            }
            handleCloseDialog();
            cargarClientes();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al guardar el cliente');
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('¿Está seguro de eliminar este cliente?')) {
            try {
                await clienteService.delete(id);
                setSuccess('Cliente eliminado exitosamente');
                cargarClientes();
            } catch (err) {
                setError('Error al eliminar el cliente');
            }
        }
    };

    const clientesFiltrados = clientes.filter(cliente =>
        cliente.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (cliente.apellido?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (cliente.dni?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">
                    Clientes
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                >
                    Nuevo Cliente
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

            <Paper sx={{ p: 2, mb: 3 }}>
                <TextField
                    fullWidth
                    placeholder="Buscar por nombre, apellido o DNI..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        ),
                    }}
                />
            </Paper>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell><strong>Nombre</strong></TableCell>
                            <TableCell><strong>DNI</strong></TableCell>
                            <TableCell><strong>Teléfono</strong></TableCell>
                            <TableCell><strong>Email</strong></TableCell>
                            <TableCell><strong>Dirección</strong></TableCell>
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
                        ) : clientesFiltrados.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} align="center">
                                    No hay clientes disponibles
                                </TableCell>
                            </TableRow>
                        ) : (
                            clientesFiltrados.map((cliente) => (
                                <TableRow key={cliente.id}>
                                    <TableCell>
                                        {cliente.nombre} {cliente.apellido}
                                    </TableCell>
                                    <TableCell>{cliente.dni}</TableCell>
                                    <TableCell>{cliente.telefono}</TableCell>
                                    <TableCell>{cliente.email}</TableCell>
                                    <TableCell>{cliente.direccion}</TableCell>
                                    <TableCell align="center">
                                        <Chip 
                                            label={cliente.activo ? 'Activo' : 'Inactivo'}
                                            color={cliente.activo ? 'success' : 'default'}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <IconButton
                                            color="primary"
                                            onClick={() => handleOpenDialog(cliente)}
                                            size="small"
                                        >
                                            <EditIcon />
                                        </IconButton>
                                        <IconButton
                                            color="error"
                                            onClick={() => cliente.id && handleDelete(cliente.id)}
                                            size="small"
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Dialog para Crear/Editar Cliente */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle>
                    {editMode ? 'Editar Cliente' : 'Nuevo Cliente'}
                </DialogTitle>
                <form onSubmit={handleSubmit}>
                    <DialogContent>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <TextField
                                fullWidth
                                label="Nombre"
                                name="nombre"
                                value={currentCliente.nombre}
                                onChange={handleChange}
                                required
                            />
                            <TextField
                                fullWidth
                                label="Apellido"
                                name="apellido"
                                value={currentCliente.apellido || ''}
                                onChange={handleChange}
                            />
                            <TextField
                                fullWidth
                                label="DNI"
                                name="dni"
                                value={currentCliente.dni || ''}
                                onChange={handleChange}
                            />
                            <TextField
                                fullWidth
                                label="Teléfono"
                                name="telefono"
                                value={currentCliente.telefono || ''}
                                onChange={handleChange}
                            />
                            <TextField
                                fullWidth
                                label="Email"
                                name="email"
                                type="email"
                                value={currentCliente.email || ''}
                                onChange={handleChange}
                            />
                            <TextField
                                fullWidth
                                label="Dirección"
                                name="direccion"
                                value={currentCliente.direccion || ''}
                                onChange={handleChange}
                                multiline
                                rows={2}
                            />
                        </Box>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCloseDialog}>
                            Cancelar
                        </Button>
                        <Button type="submit" variant="contained">
                            {editMode ? 'Actualizar' : 'Crear'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </Box>
    );
};

export default ClientesPage;