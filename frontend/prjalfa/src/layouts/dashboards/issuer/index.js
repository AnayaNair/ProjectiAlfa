/**
=========================================================
* Material Dashboard 3 PRO React - v2.3.0
=========================================================

* Product Page: https://www.creative-tim.com/product/material-dashboard-pro-react
* Copyright 2024 Creative Tim (https://www.creative-tim.com)

Coded by www.creative-tim.com

 =========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

// @mui material components
import Grid from "@mui/material/Grid";
import Tooltip from "@mui/material/Tooltip";
import Icon from "@mui/material/Icon";
import React, { useState, useEffect } from 'react';
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

// Material Dashboard 3 PRO React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import configData from "config/config.js"
// Material Dashboard 3 PRO React examples
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import ReportsBarChart from "examples/Charts/BarCharts/ReportsBarChart";
import ReportsLineChart from "examples/Charts/LineCharts/ReportsLineChart";
import ComplexStatisticsCard from "examples/Cards/StatisticsCards/ComplexStatisticsCard";
import DefaultDoughnutChart from "examples/Charts/DoughnutCharts/DefaultDoughnutChart";
import PieChart from "examples/Charts/PieChart";
import VerticalBarChart from "examples/Charts/BarCharts/VerticalBarChart";
import MixedChart from "examples/Charts/MixedChart";
import RadarChart from "examples/Charts/RadarChart";

// Anaytics dashboard components
import SalesByCountry from "layouts/dashboards/analytics/components/SalesByCountry";
import GenericSalesByCountry from "../analytics/components/GenericSalesByCountry";

// Data
import reportsBarChartData from "layouts/dashboards/analytics/data/reportsBarChartData";
import reportsLineChartData from "layouts/dashboards/analytics/data/reportsLineChartData";
import verticalBarChartData from "layouts/pages/charts/data/verticalBarChartData";
import mixedChartData from "layouts/pages/charts/data/mixedChartData";
import defaultDoughnutChartData from "layouts/pages/charts/data/defaultDoughnutChartData";
import pieChartData from "layouts/pages/charts/data/pieChartData";
import radarChartData from "layouts/pages/charts/data/radarChartData";


function Issuer() {
  const SERVER_URL = configData.serverUrl;
  const { sales, tasks } = reportsLineChartData;
  const navigate = useNavigate();

  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [{ label: "CP Volume", data: [] }],
  });


  const [subChartData, setSubChartData] = useState({
    labels: [],
    datasets: { label: "Subscriptions", data: [] },
  });

  const [cpUpcomingMaturitiesChartData, setCPUpcomingMaturitiesChartData] = useState({
    labels: [],
    datasets: { label: "Maturities", data: [] },
  });

  const [cpTotalIssuedData, setCPTotalIssuedData] = useState({
    count: 0,
    percentage: { color: "success", amount: "+0%", label: "live count on chain" },
  });

  const [totalValue, setTotalValue] = useState("₹0");
  const [percentage, setPercentage] = useState({ color: "success", amount: "0%", label: "" });


  const [cpMaturingData, setCPMaturingData] = useState({
    count: 0,
    percentage: { color: "warning", amount: "₹0 Cr", label: "redemption value" },
  });

  const [cpRedeemedData, setCPRedeemedData] = useState({
    count: 0,
    percentage: { color: "success", amount: "0%", label: "redemption rate" },
  });


  const [verticalBarChartsData, setVerticalBarChartsData] = useState({
    labels: [],
    datasets: [{ label: "Count of CPs", data: [] }],
  });

  const [timelineData, setTimelineData] = useState({
    labels: [],
    datasets: [],
  });

   const [sectorData, setSectorData] = useState({
    labels: [],
    datasets: [],
  });

  const [pieChartData, setPieChartData] = useState({});
  
  const [radarChartData, setRadarChartData] = useState({});
  

  const fetchCPVolData = async () => {
    try {
      const res = await fetch(SERVER_URL + "issuer/cp_volume_over_time");
      if (!res.ok) throw new Error("Failed to fetch CP volume data");
      const data = await res.json();

      const labels = data.labels;
      const values = data.datasets[0].data;

      setChartData({
        labels,
        datasets: { label: data.datasets[0].label, data: values },
        options: {
          onClick: (event, elements) => {
            if (elements.length > 0) {
              const barIndex = elements[0].index;
              const investor = labels[barIndex]; // investor name
              navigate("/layouts/reports/subscription", {
                state: { investor },
              });
            }
          },
          onHover: (event, elements) => {
            event.native.target.style.cursor = elements.length
              ? "pointer"
              : "default";
          },
          plugins: {
            tooltip: {
              callbacks: {
                label: function (tooltipItem) {
                  const idx = tooltipItem.dataIndex;
                  const value = values[idx];
                  return `Investor: ${labels[idx]}, Value: ₹${value.toLocaleString()}`;
                },
              },
            },
          },
          scales: {
            x: {
              ticks: {
                autoSkip: false,
                maxRotation: 30,
                minRotation: 0,
              },
            },
          },
        },
      });
    } catch (err) {
      console.error("Error fetching CP Volume:", err);
    }
  };

  const fetchSubData = async () => {
    try {
      const res = await fetch(SERVER_URL + "issuer/cp_subscriptions_trend");
      if (!res.ok) throw new Error("Failed to fetch subscription trend");
      const data = await res.json();

      console.log("Subscriptions API response:", data);

      setSubChartData({
        labels: data.labels,
        datasets: {
          label: data.datasets.label,
          data: data.datasets.data,
        },
      });
    } catch (err) {
      console.error("Error fetching subscription trend:", err);
    }
  };

  const fetchCPUpcomingMaturityData = async () => {
    try {
      const res = await fetch(SERVER_URL + "issuer/cp_upcoming_maturities");
      if (!res.ok) throw new Error("Failed to fetch maturities data");
      const data = await res.json();

      console.log("Upcoming maturities API:", data);

      setCPUpcomingMaturitiesChartData({
        labels: data.labels,
        datasets: {
          label: data.datasets.label,
          data: data.datasets.data,
        },
      });
    } catch (err) {
      console.error("Error fetching maturities:", err);
    }
  };

  const fetchCPTotalIssued = async () => {
    try {
      const res = await fetch(SERVER_URL + "issuer/cp_total_issued");
      if (!res.ok) throw new Error("Failed to fetch total CPs issued");
      const data = await res.json();

      console.log("Total CPs Issued API:", data);

      setCPTotalIssuedData({
        count: data.count,
        percentage: data.percentage,
      });
    } catch (err) {
      console.error("Error fetching total CPs issued:", err);
    }
  };
  const fetchTotalCPValue = async () => {
    try {
      const res = await fetch(SERVER_URL + "issuer/get_total_cp_value");
      if (!res.ok) throw new Error("Failed to fetch total CP value");
      const data = await res.json();

      const formattedValue = `₹${(data.total_value / 1e7).toFixed(1)} Cr`;

      setTotalValue(formattedValue);
      setPercentage({
        color: data.percentage_change >= 0 ? "success" : "error",
        amount: `${data.percentage_change >= 0 ? "+" : ""}${data.percentage_change}%`,
        label: data.label,
      });
    } catch (err) {
      console.error("Error fetching total CP value:", err);
    }
  };

  const fetchCPMaturingThisMonth = async () => {
    try {
      const res = await fetch(SERVER_URL + "issuer/cp_maturing_this_month");
      if (!res.ok) throw new Error("Failed to fetch maturities this month");
      const data = await res.json();

      console.log("Maturing This Month API:", data);

      setCPMaturingData({
        count: data.count,
        percentage: data.percentage,
      });
    } catch (err) {
      console.error("Error fetching maturities this month:", err);
    }
  };

  const fetchCPSuccessfullyRedeemed = async () => {
    try {
      const res = await fetch(SERVER_URL + "issuer/cp_successfully_redeemed");
      if (!res.ok) throw new Error("Failed to fetch redeemed CPs");
      const data = await res.json();

      console.log("Successfully Redeemed API:", data);

      setCPRedeemedData({
        count: data.count,
        percentage: data.percentage,
      });
    } catch (err) {
      console.error("Error fetching redeemed CPs:", err);
    }
  };

  const fetchCPsByStatus = async () => {
    try {
      const res = await fetch(SERVER_URL + "issuer/cp_by_status");
      if (!res.ok) throw new Error("Failed to fetch CPs by status");
      const data = await res.json();

      console.log("CPs by Status API:", data);

      setVerticalBarChartsData({
        labels: data.labels,
        datasets: data.datasets,
        options: {
          onClick: (event, elements) => {
            if (elements.length > 0) {
              const index = elements[0].index;
              const selectedStatus = data.labels[index];
              navigate("/layouts/reports/issuance", {
                state: { status: selectedStatus },
              });
            }
          },
          onHover: (event, elements) => {
            event.native.target.style.cursor = elements.length
              ? "pointer"
              : "default";
          },
        },
      });
    } catch (err) {
      console.error("Error fetching CPs by status:", err);
    }
  };
  const fetchCPTimelineData = async () => {
    try {
      const res = await fetch(SERVER_URL + "issuer/cp_timeline_analysis");
      if (!res.ok) throw new Error("Failed to fetch CP Timeline data");

      const data = await res.json();
      console.log("Timeline API:", data);

      setTimelineData({
        labels: data.labels,
        datasets: data.datasets,
        options: {
          onClick: (event, elements) => {
            if (elements.length > 0) {
              const index = elements[0].index;
              const selectedMonth = data.labels[index];
              navigate("/layouts/reports/timeline", {
                state: { month: selectedMonth },
              });
            }
          },
          onHover: (event, elements) => {
            event.native.target.style.cursor = elements.length
              ? "pointer"
              : "default";
          },
        },
      });
    } catch (err) {
      console.error("Error fetching CP Timeline data:", err);
    }
  };

  const fetchCPByIndustry = async () => {
    try {
      const res = await fetch(SERVER_URL + "issuer/cp_by_industry_sector");
      if (!res.ok) throw new Error("Failed to fetch CP by Industry Sector");
      const data = await res.json();
      console.log("Industry API:", data);

      setSectorData({
        labels: data.labels,
        datasets: data.datasets,
        options: {
          onClick: (event, elements) => {
            if (elements.length > 0) {
              const index = elements[0].index;
              const selectedSector = data.labels[index];
              // navigate("/layouts/reports/industry", {
              //   state: { sector: selectedSector },
              // });
              //  navigate("/layouts/data-management/cpanalysisreport");
              // const country = "India";
              // navigate("/layouts/reports/organizationlist", { state: { country } });
              navigate(`/layouts/reports/subscription`);
              
            }
          },
          onHover: (event, elements) => {
            event.native.target.style.cursor = elements.length
              ? "pointer"
              : "default";
          },
        },
      });
    } catch (err) {
      console.error("Error fetching Industry data:", err);
    }
  };

  const fetchMaturityDistribution  = async () => {
    try {
      const url = SERVER_URL + "issuer/maturity_distribution";
      const response = await fetch(url, {
        method: "GET",
        headers: { accept: "application/json" },
      });

      if (!response.ok) throw Error(response.statusText);

      const jsondata = await response.json();
      console.log("Maturity Profile response:", jsondata);

      const labels = jsondata.labels;
      const values = jsondata.datasets.data;

      const chartData = {
        labels,
        datasets: {
          label: jsondata.datasets.label,
          data: values,
          backgroundColors: [
            "warning", "success", "info", "primary"
            // "#ff9800", // warning
            // "#2196f3", // info
            // "#4caf50", // success
            // "#f44336", // error
          ],
        },
        options: {
          onClick: (event, elements) => {
            if (elements.length > 0) {
              const sliceIndex = elements[0].index;
              const country = labels[sliceIndex];
              navigate("/layouts/reports/subscription", { state: { country } });
            }
          },
          onHover: (event, elements) => {
            // 👇 changes cursor to pointer only if hovering over a slice
            event.native.target.style.cursor = elements.length ? "pointer" : "default";
          },
        },
      };

      setPieChartData(chartData);
    } catch (error) {
      console.error("Error fetching maturity profile:", error);
      setPieChartData({});
    }
  };

  const fetchCPRiskAssessment = async () => {
  try {
    const res = await fetch(SERVER_URL + "issuer/cp_risk_assessment");
    if (!res.ok) throw new Error("Failed to fetch risk assessment");

    const json = await res.json();

    setRadarChartData({
      labels: json.labels,
      datasets: [
        {
          label: json.datasets[0].label,
          color: json.datasets[0].color,
          data: json.datasets[0].data,
        },
      ],
      options: {
        plugins: {
          tooltip: {
            callbacks: {
              label: function (tooltipItem) {
                const idx = tooltipItem.dataIndex;
                const value = json.datasets[0].data[idx];
                return `${json.labels[idx]}: ${value}/10`;
              },
            },
          },
        },
      },
    });
  } catch (err) {
    console.error("Error fetching CP risk assessment:", err);
  }
};
  // Action buttons for CP management
  const actionButtons = (
    <>
      <Tooltip title="CP Details" placement="bottom">
        <MDTypography
          variant="body1"
          color="primary"
          lineHeight={1}
          sx={{ cursor: "pointer", mx: 3 }}
        >
          <Icon color="inherit">visibility</Icon>
        </MDTypography>
      </Tooltip>
      <Tooltip title="Track CP" placement="bottom">
        <MDTypography
          variant="body1"
          color="info"
          lineHeight={1}
          sx={{ cursor: "pointer", mx: 3 }}
        >
          <Icon color="inherit">track_changes</Icon>
        </MDTypography>
      </Tooltip>
    </>
  );

  useEffect(() => {
    fetchCPVolData();
    fetchSubData();
    fetchCPUpcomingMaturityData();
    fetchCPTotalIssued();
    fetchTotalCPValue();
    fetchCPMaturingThisMonth();
    fetchCPSuccessfullyRedeemed();
    fetchCPsByStatus();
    fetchCPTimelineData();
    fetchCPByIndustry();
    fetchMaturityDistribution();
    fetchCPRiskAssessment();
  }, []);
  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox py={3}>
        <MDBox mb={3}>
          <MDTypography variant="h4" fontWeight="bold">
            Commercial Paper Lifecycle Dashboard
          </MDTypography>
          <MDTypography
            variant="button"
            fontWeight="regular"
            sx={{ fontSize: "16px", color: "#737373" }}
          >
            Monitor CP issuances, subscriptions, maturities, and overall market performance in real-time.
          </MDTypography>
        </MDBox>
        <MDBox>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6} lg={4}>
              <MDBox mb={3}>
                <ReportsBarChart
                  color="info"
                  title="CP Volume Over Time"
                  description="Commercial Papers issued over time"
                  date="updated 30 min ago"
                  chart={chartData}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6} lg={4}>
              <MDBox mb={3}>
                <ReportsLineChart
                  color="success"
                  title="CP Subscriptions Trend"
                  description={
                    <>
                      (<strong>+18%</strong>) increase in subscriptions.
                    </>
                  }
                  date="updated 15 min ago"
                  chart={subChartData}
                  extraOptions={{
                    onClick: (event, elements) => {
                      if (elements.length > 0) {
                        const index = elements[0].index;
                        const selectedMonth = subChartData.labels[index]; // ✅ use state, not sales
                        navigate("/layouts/reports/subscription", { state: { month: selectedMonth } });
                      }
                    },
                    onHover: (event, elements) => {
                      event.native.target.style.cursor = elements.length ? "pointer" : "default";
                    },
                  }}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6} lg={4}>
              <MDBox mb={3}>
                <ReportsLineChart
                  color="warning"
                  title="Upcoming Maturities"
                  description="CPs maturing in next 30-90 days"
                  date="real-time data"
                  chart={cpUpcomingMaturitiesChartData}
                  extraOptions={{
                    onClick: (event, elements) => {
                      if (elements.length > 0) {
                        const index = elements[0].index;
                        const selectedMonth = cpUpcomingMaturitiesChartData.labels[index]; // ✅ use state, not sales
                        navigate("/layouts/reports/subscription", { state: { month: selectedMonth } });
                      }
                    },
                    onHover: (event, elements) => {
                      event.native.target.style.cursor = elements.length ? "pointer" : "default";
                    },
                  }}
                />
              </MDBox>
            </Grid>
          </Grid>
        </MDBox>
        <MDBox mt={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6} lg={3}>
              <Link to="/layouts/reports/subscription" style={{ textDecoration: "none" }}>
                <MDBox mb={1.5}>
                  <ComplexStatisticsCard
                    icon="receipt_long"
                    title="Total CPs Issued"
                    count={cpTotalIssuedData.count.toString()}
                    percentage={cpTotalIssuedData.percentage}
                  />
                </MDBox>
              </Link>
            </Grid>
            <Grid item xs={12} md={6} lg={3}>

              <MDBox mb={1.5} onClick={() => navigate("/layouts/reports/subscription")} sx={{ cursor: "pointer" }}>
                <ComplexStatisticsCard
                  icon="trending_up"
                  title="Total CP Value"
                  count={totalValue}
                  percentage={percentage}
                />
              </MDBox>

            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <MDBox mb={1.5} onClick={() => navigate("/layouts/reports/subscription")}>
                <ComplexStatisticsCard
                  icon="schedule"
                  title="Maturing This Month"
                  count={cpMaturingData.count}
                  percentage={cpMaturingData.percentage}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <MDBox mb={1.5} onClick={() => navigate("/layouts/reports/redemption")}>
                <ComplexStatisticsCard
                  icon="check_circle"
                  title="Successfully Redeemed"
                  count={cpRedeemedData.count}
                  percentage={cpRedeemedData.percentage}
                />
              </MDBox>
            </Grid>
          </Grid>
        </MDBox>
        <MDBox mt={4}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <MDBox mb={3}>
                <MDTypography variant="h5" fontWeight="medium">
                  CP Analytics & Status Distribution
                </MDTypography>
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6}>
              <MDBox mb={1.5}>
                <VerticalBarChart
                  icon={{ color: "info", component: "leaderboard" }}
                  title="CPs by Status"
                  height="20rem"
                  description="Breakdown by Issued, Subscribed, Matured, Redeemed, Defaulted"
                  chart={verticalBarChartsData}
                />
                {/* <VerticalBarChart
        icon={{ color: "info", component: "leaderboard" }}
        title="CPs by Status"
        height="20rem"
        description="Breakdown by Issued, Subscribed, Matured, Redeemed, Defaulted"
        chart={verticalBarChartData}
      /> */}
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6}>
              <MDBox mb={1.5}>
                <MixedChart
                  icon={{ color: "primary", component: "auto_graph" }}
                  title="CP Timeline Analysis"
                  height="20rem"
                  description="Issuance vs Maturity timeline with volume trends"
                  chart={timelineData}
                />
              </MDBox>
            </Grid>
          </Grid>
        </MDBox>
        <MDBox mt={4}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <MDBox mb={1.5}>
                <DefaultDoughnutChart
                  icon={{ color: "success", component: "donut_small" }}
                  title="CP by Industry Sector"
                  height="20rem"
                  description="Banking, Manufacturing, Energy, IT distribution"
                  chart={sectorData}
                  extraOptions={{
                    onClick: (evt, elements, chart) => {
                      if (!elements.length) return;
                      const index = elements[0].index;
                      const label = chart.data.labels[index];
                      const value = chart.data.datasets[0].data[index];
                      navigate(`/layouts/reports/organizationlist`);
                    },
                    onHover: (event, elements) => {
                      if (elements.length) {
                        event.native.target.style.cursor = "pointer";  // 👆 show hand
                      } else {
                        event.native.target.style.cursor = "default";  // 🔄 reset
                      }
                    },
                  }}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={4}>
              <MDBox mb={1.5}>
                <PieChart
                  icon={{ color: "warning", component: "pie_chart" }}
                  title="Maturity Distribution"
                  height="20rem"
                  description="7-day, 30-day, 90-day, 180-day CPs"
                  chart={pieChartData}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={4}>
              <MDBox mb={1.5}>
                <RadarChart
        icon={{ color: "error", component: "radar" }}
        title="CP Risk Assessment"
        height="20rem"
        description="Credit rating, liquidity, default risk analysis"
        chart={radarChartData}
      />
              </MDBox>
            </Grid>
          </Grid>
        </MDBox>
        <MDBox mt={4}>
          <Grid container spacing={3}>
            {/* <Grid item xs={12}>
              <MDBox mb={3}>
                <MDTypography variant="h5" fontWeight="medium">
                  CP Performance by Issuer Region & Sector
                </MDTypography>
              </MDBox>
            </Grid>
            <SalesByCountry /> */}
            <GenericSalesByCountry
              url={SERVER_URL + "issuer/cp_performance_region_sector"}
              title="CP Performance by Issuer Region & Sector"
              description="Issuer region & sector-wise commercial paper performance"
            />
          </Grid>
        </MDBox>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Issuer;
