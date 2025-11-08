import React, { useEffect, useState } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Chip
} from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import InventoryIcon from '@mui/icons-material/Inventory';
import PeopleIcon from '@mui/icons-material/People';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import api from '../config/api';

interface Stats {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  totalRevenue: number;
}

interface RevenueData {
  date: string;
  revenue: number;
  orderCount: number;
}

interface TopProduct {
  productId: number;
  productName: string;
  brand: string;
  image: string;
  totalQuantity: number;
  totalRevenue: number;
}

interface UserStats {
  newUsers: number;
  totalUsers: number;
  usersWithOrders: number;
  usersByDate: Array<{ date: string; count: number }>;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats>({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalRevenue: 0
  });
  const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('month');

  useEffect(() => {
    loadAllData();
  }, [period]);

  const loadAllData = async () => {
    try {
      setLoading(true);
      
      // Load dashboard overview
      const overviewRes = await api.get('/analytics/dashboard');
      setStats({
        totalProducts: overviewRes.data.totals.products,
        totalOrders: overviewRes.data.totals.orders,
        totalUsers: overviewRes.data.totals.users,
        totalRevenue: overviewRes.data.totals.revenue
      });

      // Load revenue over time
      const revenueRes = await api.get('/analytics/revenue', {
        params: { period }
      });
      setRevenueData(revenueRes.data.data || []);

      // Load top products
      const productsRes = await api.get('/analytics/top-products', {
        params: { limit: 10 }
      });
      setTopProducts(productsRes.data.products || []);

      // Load user statistics
      const usersRes = await api.get('/analytics/users', {
        params: { period }
      });
      setUserStats(usersRes.data);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const getWeekNumber = (date: Date): number => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      
      if (period === 'day') {
        return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
      } else if (period === 'week') {
        const weekNum = getWeekNumber(date);
        return `W${weekNum}/${date.getMonth() + 1}`;
      } else {
        return date.toLocaleDateString('vi-VN', { month: 'short', year: 'numeric' });
      }
    } catch (e) {
      return dateString;
    }
  };

  const exportToExcel = () => {
    const workbook = XLSX.utils.book_new();
    
    // Revenue sheet
    const revenueSheet = XLSX.utils.json_to_sheet(
      revenueData.map(item => ({
        'Ngày': formatDate(item.date),
        'Doanh thu': item.revenue,
        'Số đơn hàng': item.orderCount
      }))
    );
    XLSX.utils.book_append_sheet(workbook, revenueSheet, 'Doanh thu');

    // Top products sheet
    const productsSheet = XLSX.utils.json_to_sheet(
      topProducts.map(item => ({
        'Sản phẩm': item.productName,
        'Thương hiệu': item.brand,
        'Số lượng bán': item.totalQuantity,
        'Doanh thu': item.totalRevenue
      }))
    );
    XLSX.utils.book_append_sheet(workbook, productsSheet, 'Sản phẩm bán chạy');

    XLSX.writeFile(workbook, `BaoCao_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(16);
    doc.text('BÁO CÁO THỐNG KÊ', 105, 15, { align: 'center' });
    doc.setFontSize(12);
    doc.text(`Ngày xuất: ${new Date().toLocaleDateString('vi-VN')}`, 105, 25, { align: 'center' });

    // Revenue chart area
    let yPos = 35;
    doc.setFontSize(14);
    doc.text('Doanh thu theo thời gian', 14, yPos);
    
    yPos += 10;
    doc.setFontSize(10);
    revenueData.slice(0, 15).forEach((item, index) => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 15;
      }
      doc.text(`${formatDate(item.date)}: ${formatPrice(item.revenue)} (${item.orderCount} đơn)`, 14, yPos);
      yPos += 7;
    });

    // Top products
    if (yPos > 250) {
      doc.addPage();
      yPos = 15;
    } else {
      yPos += 10;
    }
    doc.setFontSize(14);
    doc.text('Top sản phẩm bán chạy', 14, yPos);
    
    yPos += 10;
    doc.setFontSize(10);
    topProducts.slice(0, 10).forEach((item) => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 15;
      }
      doc.text(`${item.productName}: ${item.totalQuantity} sản phẩm - ${formatPrice(item.totalRevenue)}`, 14, yPos);
      yPos += 7;
    });

    doc.save(`BaoCao_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const StatCard = ({ title, value, icon, color }: any) => (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="h6">
              {title}
            </Typography>
            <Typography variant="h4">
              {typeof value === 'number' && title.includes('Doanh thu') ? formatPrice(value) : value.toLocaleString('vi-VN')}
            </Typography>
          </Box>
          <Box sx={{ color, fontSize: 40 }}>{icon}</Box>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Đang tải...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Dashboard</Typography>
        <Box display="flex" gap={2}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Chu kỳ</InputLabel>
            <Select
              value={period}
              label="Chu kỳ"
              onChange={(e) => setPeriod(e.target.value as 'day' | 'week' | 'month')}
            >
              <MenuItem value="day">Theo ngày</MenuItem>
              <MenuItem value="week">Theo tuần</MenuItem>
              <MenuItem value="month">Theo tháng</MenuItem>
            </Select>
          </FormControl>
          <Button variant="outlined" onClick={exportToExcel}>
            Xuất Excel
          </Button>
          <Button variant="outlined" onClick={exportToPDF}>
            Xuất PDF
          </Button>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tổng sản phẩm"
            value={stats.totalProducts}
            icon={<InventoryIcon fontSize="inherit" />}
            color="#1976d2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tổng đơn hàng"
            value={stats.totalOrders}
            icon={<ShoppingCartIcon fontSize="inherit" />}
            color="#2e7d32"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tổng người dùng"
            value={stats.totalUsers}
            icon={<PeopleIcon fontSize="inherit" />}
            color="#ed6c02"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tổng doanh thu"
            value={stats.totalRevenue}
            icon={<AttachMoneyIcon fontSize="inherit" />}
            color="#d32f2f"
          />
        </Grid>
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Revenue Chart */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Doanh thu theo thời gian
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData} margin={{ top: 5, right: 30, left: 20, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={formatDate}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  interval={0}
                />
                <YAxis 
                  yAxisId="revenue"
                  orientation="left"
                  tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                  label={{ value: 'Doanh thu (VND)', angle: -90, position: 'insideLeft' }}
                />
                <YAxis 
                  yAxisId="orders"
                  orientation="right"
                  tickFormatter={(value) => value.toString()}
                  label={{ value: 'Số đơn hàng', angle: 90, position: 'insideRight' }}
                />
                <Tooltip 
                  formatter={(value: number, name: string) => {
                    if (name === 'Doanh thu') {
                      return formatPrice(value);
                    }
                    return `${value} đơn`;
                  }}
                  labelFormatter={formatDate}
                />
                <Legend />
                <Line 
                  yAxisId="revenue"
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#1976d2" 
                  name="Doanh thu"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line 
                  yAxisId="orders"
                  type="monotone" 
                  dataKey="orderCount" 
                  stroke="#2e7d32" 
                  name="Số đơn hàng"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* User Statistics */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Thống kê người dùng
            </Typography>
            {userStats && (
              <Box>
                <Box mb={2}>
                  <Typography variant="body2" color="textSecondary">
                    Người dùng mới ({period === 'day' ? 'hôm nay' : period === 'week' ? 'tuần này' : 'tháng này'})
                  </Typography>
                  <Typography variant="h4" color="primary">
                    {userStats.newUsers}
                  </Typography>
                </Box>
                <Box mb={2}>
                  <Typography variant="body2" color="textSecondary">
                    Tổng người dùng
                  </Typography>
                  <Typography variant="h5">
                    {userStats.totalUsers}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="textSecondary">
                    Người dùng có đơn hàng
                  </Typography>
                  <Typography variant="h5">
                    {userStats.usersWithOrders}
                  </Typography>
                </Box>
                {userStats.usersByDate && userStats.usersByDate.length > 0 && (
                  <Box mt={3}>
                    <Typography variant="subtitle2" gutterBottom>
                      Người dùng mới (30 ngày gần nhất)
                    </Typography>
                    <ResponsiveContainer width="100%" height={150}>
                      <BarChart data={userStats.usersByDate}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date" 
                          tickFormatter={formatDate}
                          angle={-45}
                          textAnchor="end"
                          height={60}
                        />
                        <YAxis />
                        <Tooltip labelFormatter={formatDate} />
                        <Bar dataKey="count" fill="#ed6c02" name="Người dùng mới" />
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                )}
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Top Products */}
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Top 10 sản phẩm bán chạy
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Hình ảnh</TableCell>
                    <TableCell>Sản phẩm</TableCell>
                    <TableCell>Thương hiệu</TableCell>
                    <TableCell align="right">Số lượng bán</TableCell>
                    <TableCell align="right">Doanh thu</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topProducts.map((product, index) => (
                    <TableRow key={product.productId}>
                      <TableCell>
                        <Avatar 
                          src={product.image} 
                          alt={product.productName}
                          variant="rounded"
                          sx={{ width: 50, height: 50 }}
                        >
                          {product.productName.charAt(0)}
                        </Avatar>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body1" fontWeight="medium">
                          {product.productName}
                        </Typography>
                        <Chip 
                          label={`#${index + 1}`} 
                          size="small" 
                          color="primary"
                          sx={{ mt: 0.5 }}
                        />
                      </TableCell>
                      <TableCell>{product.brand}</TableCell>
                      <TableCell align="right">
                        <Typography variant="body1" fontWeight="bold">
                          {product.totalQuantity.toLocaleString('vi-VN')}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body1" fontWeight="bold" color="primary">
                          {formatPrice(product.totalRevenue)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
