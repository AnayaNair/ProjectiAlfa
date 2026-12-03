// PortfolioDashboard.jsx
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import MDBox from "components/MDBox";
import React, { useState } from "react";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { Doughnut, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
} from "chart.js";

ChartJS.register(Title, Tooltip, Legend, CategoryScale, LinearScale, BarElement, ArcElement);

// KPI Card (light theme)
const KpiCard = ({ title, value }) => (
  <Card
    sx={{
      p: 1,
      height: "100%",
      bgcolor: "background.paper",
      borderRadius: 3,
      boxShadow: 3,
    }}
  >
    <CardContent sx={{ py: 1, "&:last-child": { pb: 1 } }}>
      <Typography variant="caption" color="text.secondary">
        {title}
      </Typography>
      <Typography variant="h6" fontWeight="bold" color="primary">
        {value}
      </Typography>
    </CardContent>
  </Card>
);

export default function DashboardMain() {
  const [issuerFilter, setIssuerFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const maturityTable = [
    { id: "CP001", issuer: "Reliance", rating: "A1+", maturity: "2025-09-15", days: 18, amount: 30000000 },
    { id: "CP002", issuer: "HDFC Ltd", rating: "A1", maturity: "2025-10-05", days: 38, amount: 25000000 },
    { id: "CP003", issuer: "Tata Capital", rating: "A1+", maturity: "2025-10-20", days: 53, amount: 15000000 },
    { id: "CP004", issuer: "Aditya Birla Finance", rating: "A2+", maturity: "2025-11-01", days: 65, amount: 20000000 },
  ];

  const filteredTable = maturityTable.filter((row) => {
    const maturityDate = new Date(row.maturity);
    return (
      (!issuerFilter || row.issuer === issuerFilter) &&
      (!ratingFilter || row.rating === ratingFilter) &&
      (!startDate || maturityDate >= startDate) &&
      (!endDate || maturityDate <= endDate)
    );
  });

  const totalValue = filteredTable.reduce((sum, r) => sum + r.amount, 0);
  const avgYield = "7.2%";
  const avgMaturity =
    filteredTable.length > 0
      ? `${Math.round(filteredTable.reduce((sum, r) => sum + r.days, 0) / filteredTable.length)} days`
      : "-";

  const allocationData = {
    labels: filteredTable.map((r) => r.issuer),
    datasets: [
      {
        data: filteredTable.map((r) => r.amount),
        backgroundColor: ["#1976d2", "#9c27b0", "#ff9800", "#4caf50"],
      },
    ],
  };

  const ratingData = {
    labels: [...new Set(filteredTable.map((r) => r.rating))],
    datasets: [
      {
        label: "Count",
        data: [...new Set(filteredTable.map((r) => r.rating))].map(
          (rating) => filteredTable.filter((r) => r.rating === rating).length
        ),
        backgroundColor: ["#1976d2", "#9c27b0", "#ff9800"],
      },
    ],
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox my={2}>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <Box sx={{ p: 3, bgcolor: "grey.50", borderRadius: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold", color: "text.primary" }}>
              📊 Portfolio Summary
            </Typography>

            {/* Filters */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Issuer</InputLabel>
                  <Select value={issuerFilter} onChange={(e) => setIssuerFilter(e.target.value)}>
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="Reliance">Reliance</MenuItem>
                    <MenuItem value="HDFC Ltd">HDFC Ltd</MenuItem>
                    <MenuItem value="Tata Capital">Tata Capital</MenuItem>
                    <MenuItem value="Aditya Birla Finance">Aditya Birla Finance</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Rating</InputLabel>
                  <Select value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)}>
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="A1+">A1+</MenuItem>
                    <MenuItem value="A1">A1</MenuItem>
                    <MenuItem value="A2+">A2+</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={3}>
                <DatePicker
                  label="Start Date"
                  value={startDate}
                  onChange={(newValue) => setStartDate(newValue)}
                  renderInput={(params) => <TextField {...params} fullWidth size="small" />}
                />
              </Grid>

              <Grid item xs={12} md={3}>
                <DatePicker
                  label="End Date"
                  value={endDate}
                  onChange={(newValue) => setEndDate(newValue)}
                  renderInput={(params) => <TextField {...params} fullWidth size="small" />}
                />
              </Grid>
            </Grid>

            {/* KPIs */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={6} md={3}>
                <KpiCard title="Portfolio Value" value={`₹ ${(totalValue / 10000000).toFixed(2)} Cr`} />
              </Grid>
              <Grid item xs={6} md={3}>
                <KpiCard title="No. of CPs" value={filteredTable.length} />
              </Grid>
              <Grid item xs={6} md={3}>
                <KpiCard title="Average Yield" value={avgYield} />
              </Grid>
              <Grid item xs={6} md={3}>
                <KpiCard title="Avg Maturity" value={avgMaturity} />
              </Grid>
            </Grid>

            {/* Charts */}
            <Grid container spacing={2}>
  <Grid item xs={12} md={6}>
    <Card sx={{ height: 320, borderRadius: 3, boxShadow: 3 }}>
      <CardContent sx={{ height: "100%" }}>
        <Typography variant="body2" gutterBottom>
          Allocation by Issuer
        </Typography>
        <Box sx={{ height: 240 }}>
          <Doughnut
            data={allocationData}
            options={{
              maintainAspectRatio: false,
              plugins: { legend: { position: "bottom" } },
            }}
          />
        </Box>
      </CardContent>
    </Card>
  </Grid>

  <Grid item xs={12} md={6}>
    <Card sx={{ height: 320, borderRadius: 3, boxShadow: 3 }}>
      <CardContent sx={{ height: "100%" }}>
        <Typography variant="body2" gutterBottom>
          Rating Distribution
        </Typography>
        <Box sx={{ height: 240 }}>
          <Bar
            data={ratingData}
            options={{
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: { y: { beginAtZero: true } },
            }}
          />
        </Box>
      </CardContent>
    </Card>
  </Grid>
</Grid>

            {/* Table */}
            <Box sx={{ mt: 3 }}>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: "bold" }}>
                📅 Upcoming Maturities
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>CP ID</TableCell>
                    <TableCell>Issuer</TableCell>
                    <TableCell>Rating</TableCell>
                    <TableCell>Maturity</TableCell>
                    <TableCell align="right">Days Left</TableCell>
                    <TableCell align="right">Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredTable.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.id}</TableCell>
                      <TableCell>{row.issuer}</TableCell>
                      <TableCell>{row.rating}</TableCell>
                      <TableCell>{row.maturity}</TableCell>
                      <TableCell align="right">{row.days}</TableCell>
                      <TableCell align="right">₹ {(row.amount / 10000000).toFixed(2)} Cr</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Box>
        </LocalizationProvider>
      </MDBox>
    </DashboardLayout>
  );
}
