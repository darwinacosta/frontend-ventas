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
    Chip
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import categoriaService from '../services/categoriaService';
import type { Categoria } from '../types';

const CategoriasPage: React.FC = () => {
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [openDialog, setOpenDialog] = useState<boolean>(false);
    const [editMode, setEditMode] = useState<boolean>(false);
    const [currentCategoria, setCurrentCategoria] = useState<Categoria>({
        nombre: '',
        descripcion: '',
        activo: true
    });
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');

    useEffect(() => {
        cargarCategorias();
    }, []);

    const cargarCategorias = async () => {
        try {
            setLoading(true);
            const response = await categoriaService.getAll();
            setCategorias(response.data);
        } catch (err) {
            setError('Error al cargar categorías');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDialog = (categoria?: Categoria) => {
        if (categoria) {
            setCurrentCategoria(categoria);
            setEditMode(true);
        } else {
            setCurrentCategoria({
                nombre: '',
                descripcion: '',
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
        setCurrentCategoria({
            nombre: '',
            descripcion: '',
            activo: true
        });
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setCurrentCategoria({
            ...currentCategoria,
            [name]: value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            if (editMode && currentCategoria.id) {
                await categoriaService.update(currentCategoria.id, currentCategoria);
                setSuccess('Categoría actualizada exitosamente');
            } else {
                await categoriaService.create(currentCategoria);
                setSuccess('Categoría creada exitosamente');
            }
            handleCloseDialog();
            cargarCategorias();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al guardar la categoría');
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('¿Está seguro de eliminar esta categoría?')) {
            try {
                await categoriaService.delete(id);
                setSuccess('Categoría eliminada exitosamente');
                cargarCategorias();
            } catch (err) {
                setError('Error al eliminar la categoría');
            }
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">
                    Categorías
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                >
                    Nueva Categoría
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
                            <TableCell><strong>Nombre</strong></TableCell>
                            <TableCell><strong>Descripción</strong></TableCell>
                            <TableCell align="center"><strong>Estado</strong></TableCell>
                            <TableCell align="center"><strong>Acciones</strong></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center">
                                    Cargando...
                                </TableCell>
                            </TableRow>
                        ) : categorias.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center">
                                    No hay categorías disponibles
                                </TableCell>
                            </TableRow>
                        ) : (
                            categorias.map((categoria) => (
                                <TableRow key={categoria.id}>
                                    <TableCell>{categoria.nombre}</TableCell>
                                    <TableCell>{categoria.descripcion}</TableCell>
                                    <TableCell align="center">
                                        <Chip 
                                            label={categoria.activo ? 'Activo' : 'Inactivo'}
                                            color={categoria.activo ? 'success' : 'default'}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <IconButton
                                            color="primary"
                                            onClick={() => handleOpenDialog(categoria)}
                                            size="small"
                                        >
                                            <EditIcon />
                                        </IconButton>
                                        <IconButton
                                            color="error"
                                            onClick={() => categoria.id && handleDelete(categoria.id)}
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

            {/* Dialog para Crear/Editar Categoría */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {editMode ? 'Editar Categoría' : 'Nueva Categoría'}
                </DialogTitle>
                <form onSubmit={handleSubmit}>
                    <DialogContent>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <TextField
                                fullWidth
                                label="Nombre"
                                name="nombre"
                                value={currentCategoria.nombre}
                                onChange={handleChange}
                                required
                            />
                            <TextField
                                fullWidth
                                label="Descripción"
                                name="descripcion"
                                value={currentCategoria.descripcion || ''}
                                onChange={handleChange}
                                multiline
                                rows={3}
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

export default CategoriasPage;