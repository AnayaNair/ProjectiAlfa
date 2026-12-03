import React from "react";
import { useTheme } from "@mui/material/styles";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import MDBox from "components/MDBox";
import ComplexStatisticsCard from "examples/Cards/StatisticsCards/ComplexStatisticsCard";
import {
  Grid,
  Card,
  CardContent,
  CardHeader,
  Typography,
} from "@mui/material";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
  BarChart,
  Bar,
} from "recharts";

// Dummy Data
const cpStatusData = [
  { name: "Issued", value: 120 },
  { name: "Subscribed", value: 90 },
  { name: "Matured", value: 40 },
  { name: "Redeemed", value: 60 },
  { name: "Defaulted", value: 5 },
];

const cpVolumeData = [
  { date: "Jan", volume: 20 },
  { date: "Feb", volume: 35 },
  { date: "Mar", volume: 50 },
  { date: "Apr", volume: 45 },
  { date: "May", volume: 60 },
];

const upcomingMaturitiesData = [
  { period: "30 Days", value: 15 },
  { period: "60 Days", value: 25 },
  { period: "90 Days", value: 10 },
];

const cpIndustryAllocation = [
  { sector: "Banking", value: 40 },
  { sector: "IT", value: 30 },
  { sector: "Manufacturing", value: 20 },
  { sector: "Energy", value: 10 },
];

const cpYieldCurve = [
  { tenure: "30D", yield: 5.1 },
  { tenure: "60D", yield: 5.5 },
  { tenure: "90D", yield: 6.0 },
  { tenure: "180D", yield: 6.8 },
  { tenure: "365D", yield: 7.2 },
];

const topIssuers = [
  { issuer: "ABC Bank", volume: 150 },
  { issuer: "XYZ Corp", volume: 120 },
  { issuer: "TechSoft", volume: 100 },
  { issuer: "Global Energy", volume: 80 },
  { issuer: "FinServe", volume: 60 },
];

const redemptionSchedule = [
  { month: "Jan", Early: 10, OnTime: 30, Late: 5 },
  { month: "Feb", Early: 20, OnTime: 25, Late: 3 },
  { month: "Mar", Early: 15, OnTime: 35, Late: 2 },
  { month: "Apr", Early: 18, OnTime: 28, Late: 4 },
];

const COLORS = ["#42a5f5", "#66bb6a", "#ffca28", "#ef5350", "#ab47bc"];

export default function CPLifecycleDashboard() {
  const theme = useTheme();

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox my={2}>
        {/* === Top Statistics Cards === */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} md={6} lg={2.4}>
            <MDBox>
              <ComplexStatisticsCard
                icon="leaderboard"
                title="Investors"
                count="2,300"
                percentage={{
                  color: "success",
                  label: "Current (2024-25)",
                }}
              />
            </MDBox>
          </Grid>
          <Grid item xs={12} md={6} lg={2.4}>
            <MDBox>
              <ComplexStatisticsCard
                icon="weekend"
                title="Issuance"
                count={281}
                percentage={{
                  color: "success",
                  label: "Current (2024-25)",
                }}
              />
            </MDBox>
          </Grid>
          <Grid item xs={12} md={6} lg={2.4}>
            <MDBox>
              <ComplexStatisticsCard
                icon="store"
                title="Subscription"
                count="34k"
                percentage={{
                  color: "success",
                  label: "Current (2024-25)",
                }}
              />
            </MDBox>
          </Grid>
          <Grid item xs={12} md={6} lg={2.4}>
            <MDBox>
              <ComplexStatisticsCard
                icon="store"
                title="Redemption"
                count="34k"
                percentage={{
                  color: "success",
                  label: "Current (2024-25)",
                }}
              />
            </MDBox>
          </Grid>
          <Grid item xs={12} md={6} lg={2.4}>
            <MDBox>
              <ComplexStatisticsCard
                icon="person_add"
                title="Total CP"
                count="+91"
                percentage={{
                  color: "success",
                  label: "Current (2024-25)",
                }}
              />
            </MDBox>
          </Grid>
        </Grid>

        {/* === Dashboard Charts === */}
        <Grid container spacing={3}>
          {/* CP Allocation by Industry (Donut) */}
          <Grid item xs={12} sm={6} md={4}>
            <Card>
              <CardHeader title="CP Allocation by Industry" />
              <CardContent>
                <PieChart width={250} height={220}>
                  <Pie
                    data={cpIndustryAllocation}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {cpIndustryAllocation.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend layout="horizontal" verticalAlign="bottom" />
                </PieChart>
              </CardContent>
            </Card>
          </Grid>

          {/* CP Yield Curve (Line Chart) */}
          <Grid item xs={12} sm={6} md={4}>
            <Card>
              <CardHeader title="CP Yield Curve" />
              <CardContent>
                <LineChart width={300} height={220} data={cpYieldCurve}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="tenure" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="yield"
                    stroke="#42a5f5"
                    strokeWidth={2}
                  />
                </LineChart>
              </CardContent>
            </Card>
          </Grid>

          {/* Top Issuers (Horizontal Bar) */}
          <Grid item xs={12} sm={6} md={4}>
            <Card>
              <CardHeader title="Top 5 Issuers by Volume" />
              <CardContent>
                <BarChart
                  layout="vertical"
                  width={300}
                  height={220}
                  data={topIssuers}
                  margin={{ left: 60 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="issuer" />
                  <Tooltip />
                  <Bar dataKey="volume" fill="#66bb6a" />
                </BarChart>
              </CardContent>
            </Card>
          </Grid>

          {/* Redemption Schedule (Stacked Bar, Compact) */}
          <Grid item xs={12} sm={6} md={6}>
            <Card>
              <CardHeader title="CP Redemption Schedule" />
              <CardContent>
                <BarChart width={350} height={220} data={redemptionSchedule}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="Early" stackId="a" fill="#42a5f5" />
                  <Bar dataKey="OnTime" stackId="a" fill="#66bb6a" />
                  <Bar dataKey="Late" stackId="a" fill="#ef5350" />
                </BarChart>
              </CardContent>
            </Card>
          </Grid>

          {/* CPs by Status */}
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardHeader title="CPs by Status" />
              <CardContent>
                <PieChart width={220} height={220}>
                  <Pie
                    data={cpStatusData}
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    dataKey="value"
                  >
                    {cpStatusData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </CardContent>
            </Card>
          </Grid>

          {/* CP Volume Over Time */}
          <Grid item xs={12} sm={6} md={5}>
            <Card>
              <CardHeader title="CP Volume Over Time" />
              <CardContent>
                <AreaChart width={400} height={220} data={cpVolumeData}>
                  <defs>
                    <linearGradient
                      id="colorVolume"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#42a5f5" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#42a5f5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" />
                  <YAxis />
                  <CartesianGrid strokeDasharray="3 3" />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="volume"
                    stroke="#42a5f5"
                    fillOpacity={1}
                    fill="url(#colorVolume)"
                  />
                </AreaChart>
              </CardContent>
            </Card>
          </Grid>

          {/* Upcoming Maturities */}
          <Grid item xs={12} sm={6} md={4}>
            <Card>
              <CardHeader title="Upcoming Maturities" />
              <CardContent>
                <BarChart width={280} height={220} data={upcomingMaturitiesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#ab47bc" />
                </BarChart>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
    </DashboardLayout>
  );
}
