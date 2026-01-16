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
import productoService from '../services/productoService';
import categoriaService from '../services/categoriaService';
import type { Producto, Categoria } from '../types';

const ProductosPage: React.FC = () => {
    const [productos, setProductos] = useState<Producto[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [openDialog, setOpenDialog] = useState<boolean>(false);
    const [editMode, setEditMode] = useState<boolean>(false);
    const [currentProducto, setCurrentProducto] = useState<Producto>({
        codigo: '',
        nombre: '',
        descripcion: '',
        precio: 0,
        stock: 0,
        stockMinimo: 0,
        categoria: { nombre: '', descripcion: '' },
        activo: true
    });
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState<string>('');

    useEffect(() => {
        cargarProductos();
        cargarCategorias();
    }, []);

    const cargarProductos = async () => {
        try {
            setLoading(true);
            const response = await productoService.getAll();
            setProductos(response.data);
        } catch (err) {
            setError('Error al cargar productos');
        } finally {
            setLoading(false);
        }
    };

    const cargarCategorias = async () => {
        try {
            const response = await categoriaService.getAll();
            setCategorias(response.data);
        } catch (err) {
            console.error('Error al cargar categorías', err);
        }
    };

    const handleOpenDialog = (producto?: Producto) => {
        if (producto) {
            setCurrentProducto(producto);
            setEditMode(true);
        } else {
            setCurrentProducto({
                codigo: '',
                nombre: '',
                descripcion: '',
                precio: 0,
                stock: 0,
                stockMinimo: 0,
                categoria: categorias[0] || { nombre: '', descripcion: '' },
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
        setCurrentProducto({
            codigo: '',
            nombre: '',
            descripcion: '',
            precio: 0,
            stock: 0,
            stockMinimo: 0,
            categoria: { nombre: '', descripcion: '' },
            activo: true
        });
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setCurrentProducto({
            ...currentProducto,
            [name]: name === 'precio' || name === 'stock' || name === 'stockMinimo' 
                ? parseFloat(value) || 0 
                : value
        });
    };

    const handleCategoriaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const categoriaId = parseInt(e.target.value);
        const categoria = categorias.find(c => c.id === categoriaId);
        if (categoria) {
            setCurrentProducto({
                ...currentProducto,
                categoria: categoria
            });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            if (editMode && currentProducto.id) {
                await productoService.update(currentProducto.id, currentProducto);
                setSuccess('Producto actualizado exitosamente');
            } else {
                await productoService.create(currentProducto);
                setSuccess('Producto creado exitosamente');
            }
            handleCloseDialog();
            cargarProductos();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al guardar el producto');
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('¿Está seguro de eliminar este producto?')) {
            try {
                await productoService.delete(id);
                setSuccess('Producto eliminado exitosamente');
                cargarProductos();
            } catch (err) {
                setError('Error al eliminar el producto');
            }
        }
    };

    const handleSearch = async () => {
        if (searchTerm.trim() === '') {
            cargarProductos();
        } else {
            try {
                const response = await productoService.buscarPorNombre(searchTerm);
                setProductos(response.data);
            } catch (err) {
                setError('Error al buscar productos');
            }
        }
    };

    const productosFiltrados = productos.filter(producto =>
        producto.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        producto.codigo.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">
                    Productos
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                >
                    Nuevo Producto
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
                    placeholder="Buscar por nombre o código..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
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
                            <TableCell><strong>Código</strong></TableCell>
                            <TableCell><strong>Nombre</strong></TableCell>
                            <TableCell><strong>Categoría</strong></TableCell>
                            <TableCell align="right"><strong>Precio</strong></TableCell>
                            <TableCell align="center"><strong>Stock</strong></TableCell>
                            <TableCell align="center"><strong>Stock Mínimo</strong></TableCell>
                            <TableCell align="center"><strong>Estado</strong></TableCell>
                            <TableCell align="center"><strong>Acciones</strong></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={8} align="center">
                                    Cargando...
                                </TableCell>
                            </TableRow>
                        ) : productosFiltrados.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} align="center">
                                    No hay productos disponibles
                                </TableCell>
                            </TableRow>
                        ) : (
                            productosFiltrados.map((producto) => (
                                <TableRow key={producto.id}>
                                    <TableCell>{producto.codigo}</TableCell>
                                    <TableCell>{producto.nombre}</TableCell>
                                    <TableCell>{producto.categoria.nombre}</TableCell>
                                    <TableCell align="right">${producto.precio.toFixed(2)}</TableCell>
                                    <TableCell align="center">
                                        <Chip 
                                            label={producto.stock}
                                            color={producto.stock <= (producto.stockMinimo || 0) ? 'error' : 'success'}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell align="center">{producto.stockMinimo}</TableCell>
                                    <TableCell align="center">
                                        <Chip 
                                            label={producto.activo ? 'Activo' : 'Inactivo'}
                                            color={producto.activo ? 'success' : 'default'}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <IconButton
                                            color="primary"
                                            onClick={() => handleOpenDialog(producto)}
                                            size="small"
                                        >
                                            <EditIcon />
                                        </IconButton>
                                        <IconButton
                                            color="error"
                                            onClick={() => producto.id && handleDelete(producto.id)}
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

            {/* Dialog para Crear/Editar Producto */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle>
                    {editMode ? 'Editar Producto' : 'Nuevo Producto'}
                </DialogTitle>
                <form onSubmit={handleSubmit}>
                    <DialogContent>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <TextField
                                fullWidth
                                label="Código"
                                name="codigo"
                                value={currentProducto.codigo}
                                onChange={handleChange}
                                required
                            />
                            <TextField
                                fullWidth
                                label="Nombre"
                                name="nombre"
                                value={currentProducto.nombre}
                                onChange={handleChange}
                                required
                            />
                            <TextField
                                fullWidth
                                label="Descripción"
                                name="descripcion"
                                value={currentProducto.descripcion || ''}
                                onChange={handleChange}
                                multiline
                                rows={3}
                            />
                            <TextField
                                fullWidth
                                select
                                label="Categoría"
                                value={currentProducto.categoria.id || ''}
                                onChange={handleCategoriaChange}
                                SelectProps={{
                                    native: true,
                                }}
                                required
                            >
                                <option value="">Seleccione una categoría</option>
                                {categorias.map((categoria) => (
                                    <option key={categoria.id} value={categoria.id}>
                                        {categoria.nombre}
                                    </option>
                                ))}
                            </TextField>
                            <TextField
                                fullWidth
                                label="Precio"
                                name="precio"
                                type="number"
                                value={currentProducto.precio}
                                onChange={handleChange}
                                inputProps={{ step: '0.01', min: '0' }}
                                required
                            />
                            <TextField
                                fullWidth
                                label="Stock"
                                name="stock"
                                type="number"
                                value={currentProducto.stock}
                                onChange={handleChange}
                                inputProps={{ min: '0' }}
                                required
                            />
                            <TextField
                                fullWidth
                                label="Stock Mínimo"
                                name="stockMinimo"
                                type="number"
                                value={currentProducto.stockMinimo || 0}
                                onChange={handleChange}
                                inputProps={{ min: '0' }}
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

export default ProductosPage;