import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import ProtectedRoute from './utils/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';
import Login from './components/auth/login';
import Dashboard from './pages/Dashboard';
import ProductosPage from './pages/ProductosPage';
import ClientesPage from './pages/ClientesPage';
import VentasPage from './pages/VentasPage';
import CategoriasPage from './pages/CategoriasPage';
import ReportesPage from './pages/ReportesPage';

const theme = createTheme({
    palette: {
        primary: {
            main: '#1976d2',
        },
        secondary: {
            main: '#dc004e',
        },
    },
});

const App: React.FC = () => {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <AuthProvider>
                <Router>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute>
                                    <MainLayout>
                                        <Dashboard />
                                    </MainLayout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/productos"
                            element={
                                <ProtectedRoute>
                                    <MainLayout>
                                        <ProductosPage />
                                    </MainLayout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/clientes"
                            element={
                                <ProtectedRoute>
                                    <MainLayout>
                                        <ClientesPage />
                                    </MainLayout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/ventas"
                            element={
                                <ProtectedRoute>
                                    <MainLayout>
                                        <VentasPage />
                                    </MainLayout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/categorias"
                            element={
                                <ProtectedRoute>
                                    <MainLayout>
                                        <CategoriasPage />
                                    </MainLayout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/reportes"
                            element={
                                <ProtectedRoute>
                                    <MainLayout>
                                        <ReportesPage />
                                    </MainLayout>
                                </ProtectedRoute>
                            }
                        />
                        <Route path="/" element={<Navigate to="/login" replace />} />
                    </Routes>
                </Router>
            </AuthProvider>
        </ThemeProvider>
    );
};

export default App;