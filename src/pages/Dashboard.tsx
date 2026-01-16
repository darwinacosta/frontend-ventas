import React from 'react';
import { 
    Grid,
    Paper, 
    Typography, 
    Box 
} from '@mui/material';
import InventoryIcon from '@mui/icons-material/Inventory';
import PeopleIcon from '@mui/icons-material/People';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: React.ReactElement;
    color: string;
}

const StatCard = ({ title, value, icon, color }: StatCardProps) => {
  return (
    <Paper
      sx={{
        p: 3,
        display: 'flex',
        flexDirection: 'column',
        height: 140,
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography color="text.secondary" gutterBottom variant="overline">
            {title}
          </Typography>
          <Typography variant="h4" component="h2">
            {value}
          </Typography>
        </Box>

        <Box
          sx={{
            backgroundColor: color,
            borderRadius: 2,
            p: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </Box>
      </Box>
    </Paper>
  )
}

const Dashboard = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Total Productos"
            value="150"
            icon={<InventoryIcon sx={{ fontSize: 40, color: 'white' }} />}
            color="#1976d2"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Total Clientes"
            value="85"
            icon={<PeopleIcon sx={{ fontSize: 40, color: 'white' }} />}
            color="#2e7d32"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Ventas Hoy"
            value="24"
            icon={<ShoppingCartIcon sx={{ fontSize: 40, color: 'white' }} />}
            color="#ed6c02"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Ventas Total"
            value="$12,450"
            icon={<AttachMoneyIcon sx={{ fontSize: 40, color: 'white' }} />}
            color="#9c27b0"
          />
        </Grid>
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Bienvenido al Sistema de Ventas
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Utiliza el menú lateral para navegar entre las diferentes secciones del sistema.
          </Typography>
        </Paper>
      </Box>
    </Box>
  )
}

export default Dashboard

