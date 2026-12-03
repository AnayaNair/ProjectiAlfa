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
import React, { useState, useEffect } from 'react';
// @mui material components
import Grid from "@mui/material/Grid";
import Tooltip from "@mui/material/Tooltip";
import Icon from "@mui/material/Icon";
import { Link } from "react-router-dom";

// Material Dashboard 3 PRO React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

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

import configData from "config/config.js"

import SalesByCountry from "layouts/dashboards/analytics/components/SalesByCountry";
import GenericSalesByCountry from "../analytics/components/GenericSalesByCountry";
// Data
import reportsBarChartData from "layouts/dashboards/analytics/data/reportsBarChartData";
import reportsLineChartData from "layouts/dashboards/analytics/data/reportsLineChartData";
import investorVerticalBarChartData from "layouts/dashboards/investor/data/investorVerticalBarChartData";
import mixedChartData from "layouts/pages/charts/data/mixedChartData";
import investorDoughnutChartData from "layouts/dashboards/investor/data/investorDoughnutChartData";
import pieChartData from "layouts/pages/charts/data/pieChartData";
import radarChartData from "layouts/pages/charts/data/radarChartData";
import { useNavigate } from "react-router-dom";
import configs from "examples/Charts/RadarChart/configs";

function Investor() {
  const SERVER_URL = configData.serverUrl;
  const navigate = useNavigate();
  // const { sales, tasks } = reportsLineChartData;
  const [sales, setSales] = useState({
    labels: [],
    datasets: { label: "CP Amount (Total)", data: [] },
  });
  const [investorChartData, setInvestorChartData] = useState({
    labels: [],
    datasets: { label: "", data: [] }
  });
  const [tasks, setTasks] = useState({
    labels: [],
    datasets: { label: "Total CP Amount (Lakhs)", data: [] },
  });
  const [totalInvestments, setTotalInvestments] = useState({
    total: "₹0.0Cr",
    percentage: { color: "success", amount: "+0%", label: "portfolio value" }
  });
  const [averageYield, setAverageYield] = useState({
    count: "0.00%",
    percentage: {
      color: "success",
      amount: "+0%",
      label: "from last quarter",
    },
  });
  const [averageMaturity, setAverageMaturity] = useState({
    count: "0 days",
    percentage: {
      color: "info",
      amount: "AAA: 0%",
      label: "credit rating mix",
    },
  });
  const [monthlyReturns, setMonthlyReturns] = useState({
    count: "₹0.0Cr",
    percentage: {
      color: "success",
      amount: "+0%",
      label: "this month",
    },
  });
  const [chartData, setChartData] = useState([]);

  const [mixedChartDataSet, setMixedChartDataSet] = useState({
    labels: [],
    datasets: [],
  });


  const [secInvChartData, setSecInvChartData] = useState([]);

  const [maturityData, setMaturityData] = useState({});
  const [radarChartData, setRadarChartData] = useState({});


  const fetchMonthlyReturns = async () => {
    try {
      const url = SERVER_URL + "analytics/monthly_returns";
      const response = await fetch(url, {
        method: "GET",
        headers: { accept: "application/json" },
      });

      if (!response.ok) throw Error(response.statusText);

      const jsondata = await response.json();
      console.log("Monthly Returns response:", jsondata);

      if (jsondata.monthlyReturns) {
        setMonthlyReturns({
          count: jsondata.monthlyReturns,
          percentage: {
            color: jsondata.trendColor || "success",
            amount: jsondata.change || "+0%",
            label: jsondata.trend || "this month",
          },
        });
      }
    } catch (error) {
      console.error("Error fetching monthly returns:", error);
      setMonthlyReturns({
        count: "₹0.0Cr",
        percentage: { color: "error", amount: "0%", label: "unavailable" },
      });
    }
  };

  const fetchInvestorPortfolio = async () => {
    try {
      const response = await fetch(SERVER_URL + "analytics/investor_portfolio");
      if (!response.ok) throw new Error(response.statusText);

      const json = await response.json();

      const labels = json.labels;
      const data = json.datasets.data;

      setInvestorChartData({
        labels,
        datasets: { label: "Investor CP Value", data },
        options: {
          onClick: (event, elements) => {
            if (elements.length > 0) {
              const barIndex = elements[0].index;
              const investor = labels[barIndex]; // investor name
              // navigate("/layouts/reports/investor", {
              //   state: { investor },
              // });
              // navigate("/layouts/data-management/investorsubscriptionlog");
              navigate("/layouts/reports/investorreport", {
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
                  const value = data[idx];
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
      console.error("Error fetching investor portfolio:", err);
    }
  };

  // const fetchPortfolioSummary = async (setReportsBarChartData) => {
  //   try {
  //     const url = SERVER_URL + "analytics/portfolio_summary"; // your FastAPI endpoint
  //     const response = await fetch(url, {
  //       method: "GET",
  //       headers: { accept: "application/json" },
  //     });

  //     if (!response.ok) throw Error(response.statusText);

  //     const jsondata = await response.json();
  //     console.log("Portfolio response:", jsondata);

  //     if (jsondata.type === "portfolio" && Array.isArray(jsondata.data)) {
  //       const labels = jsondata.data.map((item) => item.cpid); // or use issuedate YYYY-MM
  //       const data = jsondata.data.map((item) => item.investedAmount);

  //       setReportsBarChartData({
  //         labels,
  //         datasets: { label: "Invested Amount", data },
  //       });
  //     }
  //   } catch (error) {
  //     console.error("Error fetching portfolio returns:", error);

  //     // fallback empty chart
  //     setReportsBarChartData({
  //       labels: [],
  //       datasets: { label: "Invested Amount", data: [] },
  //     });
  //   }
  // };

  const fetchYieldTrackingCP = async (setSales) => {
    try {
      const url = SERVER_URL + "analytics/yield_tracking_cpamount";
      const response = await fetch(url, {
        method: "GET",
        headers: { accept: "application/json" },
      });

      if (!response.ok) throw Error(response.statusText);

      const jsondata = await response.json();
      console.log("Yield Tracking (CP Amount) response:", jsondata);

      if (jsondata.type === "yield_tracking" && jsondata.chart) {
        setSales(jsondata.chart);
      }
    } catch (error) {
      console.error("Error fetching yield tracking cpamount:", error);
      setSales({ labels: [], datasets: { label: "CP Amount (Total)", data: [] } });
    }
  };

  const fetchMarketOpportunities = async (setTasks) => {
    try {
      const url = SERVER_URL + "analytics/market_opportunities"; // your Python API
      const response = await fetch(url, {
        method: "GET",
        headers: { accept: "application/json" },
      });

      if (!response.ok) throw Error(response.statusText);

      const jsondata = await response.json();
      console.log("Market Opportunities response:", jsondata);

      if (jsondata.type === "market_opportunities" && jsondata.chart) {
        setTasks(jsondata.chart);
      }
    } catch (error) {
      console.error("Error fetching market opportunities:", error);
      setTasks({ labels: [], datasets: { label: "Total CP Amount (Lakhs)", data: [] } });
    }
  };

  const fetchTotalInvestments = async (setTotalInvestments) => {
    try {
      const url = SERVER_URL + "analytics/total_investments";
      const response = await fetch(url, {
        method: "GET",
        headers: { accept: "application/json" },
      });

      if (!response.ok) throw Error(response.statusText);

      const jsondata = await response.json();
      console.log("Total Investments response:", jsondata);

      if (jsondata.type === "total_investments") {
        setTotalInvestments({
          total: `₹${jsondata.total}Cr`,
          percentage: jsondata.percentage
        });
      }
    } catch (error) {
      console.error("Error fetching total investments:", error);
      setTotalInvestments({
        total: "₹0.0Cr",
        percentage: { color: "success", amount: "+0%", label: "portfolio value" }
      });
    }
  };

  const fetchAverageYield = async () => {
    try {
      const url = SERVER_URL + "analytics/average_yield";
      const response = await fetch(url, {
        method: "GET",
        headers: { accept: "application/json" },
      });

      if (!response.ok) throw Error(response.statusText);

      const jsondata = await response.json();
      console.log("Average Yield response:", jsondata);

      if (jsondata.avgYield) {
        setAverageYield({
          count: jsondata.avgYield, // e.g. "7.45%"
          percentage: {
            color: jsondata.trendColor || "success",
            amount: jsondata.change || "+0%",
            label: jsondata.trend || "from last quarter",
          },
        });
      }
    } catch (error) {
      console.error("Error fetching average yield:", error);
      setAverageYield({
        count: "0.00%",
        percentage: { color: "error", amount: "0%", label: "unavailable" },
      });
    }
  };

  const fetchAverageMaturity = async () => {
    try {
      const url = SERVER_URL + "analytics/average_maturity";
      const response = await fetch(url, {
        method: "GET",
        headers: { accept: "application/json" },
      });

      if (!response.ok) throw Error(response.statusText);

      const jsondata = await response.json();
      console.log("Average Maturity response:", jsondata);

      if (jsondata.avgMaturity) {
        setAverageMaturity({
          count: jsondata.avgMaturity, // e.g. "42 days"
          percentage: {
            color: jsondata.trendColor || "info",
            amount: jsondata.creditMix || "AAA: 0%",
            label: "credit rating mix",
          },
        });
      }
    } catch (error) {
      console.error("Error fetching average maturity:", error);
      setAverageMaturity({
        count: "0 days",
        percentage: { color: "error", amount: "N/A", label: "unavailable" },
      });
    }
  };

  const fetchPortfolioAllocation = async () => {
    try {
      const url = SERVER_URL + "analytics/portfolio_allocation";
      const response = await fetch(url, {
        method: "GET",
        headers: { accept: "application/json" },
      });

      if (!response.ok) throw Error(response.statusText);

      const jsondata = await response.json();
      console.log("Portfolio Allocation response:", jsondata);

      if (jsondata.type === "portfolio_allocation") {
        // Transform into VerticalBarChart format
        const labels = jsondata.data.map((item) => item.rating);
        const values = jsondata.data.map((item) =>
          (item.value / 1e7).toFixed(2) // convert to Cr
        );
        const data = {
          labels,
          datasets: [
            {
              label: "Investment (₹ Cr)",
              data: values,
              color: "success",
            },
          ],
          options: {
            onClick: (evt, elements, chart) => {
              if (!elements.length) return;
              const index = elements[0].index;
              const label = chart.data.labels[index];
              // navigate(`layouts/reports/subscription/${label}`);
              navigate("/layouts/data-management/cpanalysisreport");
            },
          },
        };

        setChartData(data);
      }
    } catch (error) {
      console.error("Error fetching portfolio allocation:", error);
      setChartData([]);
    }
  };


  const fetchReturnAnalysis = async () => {
    try {
      const url = SERVER_URL + "analytics/return_analysis";
      const response = await fetch(url);
      const jsondata = await response.json();

      if (jsondata.type === "return_analysis") {
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        const labels = jsondata.data.map(d => {
          const parts = d.month.split("-");
          return monthNames[parseInt(parts[1], 10) - 1]; // "2025-04" -> "Apr"
        });

        const fundReturns = jsondata.data.map(d => (d.fund_return || 5)); // placeholder for zero
        const benchmarkReturns = jsondata.data.map(d => d.benchmark_return);

        const chartData = {
          labels,
          datasets: [
            {
              chartType: "thin-bar",
              label: "Fund Return",
              color: "success",
              data: fundReturns,
            },
            {
              chartType: "gradient-line",
              label: "Benchmark",
              color: "primary",
              data: benchmarkReturns,
            },
          ],
        };

        setMixedChartDataSet(chartData);
      }
    } catch (err) {
      console.error("Error fetching return analysis:", err);
      setMixedChartDataSet({ labels: [], datasets: [] });
    }
  };


  const fetchSectorInvestment = async () => {
    try {
      const url = SERVER_URL + "analytics/sector_investment";
      const response = await fetch(url, {
        method: "GET",
        headers: { accept: "application/json" },
      });

      if (!response.ok) throw Error(response.statusText);

      const jsondata = await response.json();
      console.log("Sector Investment response:", jsondata);

      const labels = jsondata.labels;
      const values = jsondata.datasets.data;

      const data = {
        labels,
        datasets: {
          label: jsondata.datasets.label,
          backgroundColors: ["info", "success", "primary", "warning", "error"],
          data: values,
        },
      };

      setSecInvChartData(data);
    } catch (error) {
      console.error("Error fetching sector investment:", error);
      setSecInvChartData({});
    }
  };

  const fetchMaturityProfile = async () => {
    try {
      const url = SERVER_URL + "analytics/maturity_profile";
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
            "info", "success", "primary", "warning"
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
              // navigate("/layouts/reports/subscription", { state: { country } });
              // navigate("/layouts/reports/maturityprofilereport", { state: { maturity: labels[sliceIndex] } });
              navigate("/layouts/reports/maturityprofilereport", { state: { maturity: labels[sliceIndex] } });
            }
          },
          onHover: (event, elements) => {
            // 👇 changes cursor to pointer only if hovering over a slice
            event.native.target.style.cursor = elements.length ? "pointer" : "default";
          },
        },
      };

      setMaturityData(chartData);
    } catch (error) {
      console.error("Error fetching maturity profile:", error);
      setMaturityData({});
    }
  };

  const fetchRiskReturn = async () => {
    try {
      const url = SERVER_URL + "analytics/risk_return_profile";
      const response = await fetch(url, { headers: { accept: "application/json" } });

      if (!response.ok) throw Error(response.statusText);

      const jsondata = await response.json();
      console.log("Risk Return response:", jsondata);

      setRadarChartData({
        labels: jsondata.labels,
        datasets: jsondata.datasets,
        options: {
          onClick: (evt, elements, chart) => {
            if (!elements.length) return;
            const index = elements[0].index;
            const sector = chart.data.labels[index];
            navigate(`/layouts/reports/subscription`);
          },
        },
      });


    } catch (error) {
      console.error("Error fetching risk-return profile:", error);
      setRadarChartData({});
    }
  };
  // Action buttons for investment management
  const actionButtons = (
    <>
      <Tooltip title="Portfolio Analysis" placement="bottom">
        <MDTypography
          variant="body1"
          color="primary"
          lineHeight={1}
          sx={{ cursor: "pointer", mx: 3 }}
        >
          <Icon color="inherit">analytics</Icon>
        </MDTypography>
      </Tooltip>
      <Tooltip title="Investment Strategy" placement="bottom">
        <MDTypography
          variant="body1"
          color="info"
          lineHeight={1}
          sx={{ cursor: "pointer", mx: 3 }}
        >
          <Icon color="inherit">trending_up</Icon>
        </MDTypography>
      </Tooltip>
    </>
  );

  useEffect(() => {
    fetchInvestorPortfolio();
    fetchYieldTrackingCP(setSales);
    fetchMarketOpportunities(setTasks);
    fetchTotalInvestments(setTotalInvestments);
    fetchAverageYield();
    fetchAverageMaturity();
    fetchMonthlyReturns();
    fetchPortfolioAllocation();
    fetchReturnAnalysis();
    fetchSectorInvestment();
    fetchMaturityProfile();
    fetchRiskReturn();
  }, []);
  const chartConfig = configs(
    radarChartData.labels || [],
    radarChartData.datasets || [],
    {
      onClick: (evt, elements, chart) => {

        if (!elements.length) return;
        const index = elements[0].index;
        const sector = chart.data.labels[index];
        navigate(`/layouts/reports/subscription`);
      },
    }
  );

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox py={3}>
        <MDBox mb={3}>
          <MDTypography variant="h4" fontWeight="bold">
            CP Investment Portfolio Dashboard
          </MDTypography>
          <MDTypography
            variant="button"
            fontWeight="regular"
            sx={{ fontSize: "16px", color: "#737373" }}
          >
            Track commercial paper investments, portfolio performance, and market opportunities in real-time.
          </MDTypography>
        </MDBox>
        <MDBox>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6} lg={4}>
              <MDBox mb={3}>
                <ReportsBarChart
                  color="success"
                  title="Portfolio Returns"
                  description="Investment performance trends"
                  date="updated 15 min ago"
                  chart={investorChartData}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6} lg={4}>
              <MDBox mb={3}>
                <ReportsLineChart
                  color="primary"
                  title="Yield Tracking"
                  description={
                    <>
                      (<strong>+7.2%</strong>) average portfolio yield.
                    </>
                  }
                  date="updated 5 min ago"
                  chart={sales}
                  extraOptions={{
                    onClick: (event, elements) => {
                      if (elements.length > 0) {
                        const index = elements[0].index;
                        const selectedMonth = sales.labels[index]; // "Jun 25"
                        // navigate to report page with month filter
                        navigate("/layouts/reports/yieldtrackingreport", { state: { month: selectedMonth } });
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
                  title="Market Opportunities"
                  description="New CP investment opportunities"
                  date="live market data"
                  chart={tasks}
                  extraOptions={{
                    onClick: (event, elements) => {
                      if (elements.length > 0) {
                        const index = elements[0].index;
                        const selectedMonth = tasks.labels[index]; // "Jun 25"
                        // navigate to report page with month filter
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
                    icon="account_balance_wallet"
                    title="Total Investments"
                    count={totalInvestments.total}      // dynamic total
                    percentage={totalInvestments.percentage}  // dynamic percentage
                  />
                </MDBox>
              </Link>
            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <Link to="/layouts/reports/subscription" style={{ textDecoration: "none" }}>
                <MDBox mb={1.5}>
                  <ComplexStatisticsCard
                    icon="percent"
                    title="Average Yield"
                    count={averageYield.count}
                    percentage={averageYield.percentage}
                  />
                </MDBox>
              </Link>
            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <MDBox mb={1.5}>
                <Link to="/layouts/reports/subscription" style={{ textDecoration: "none" }}>
                  <ComplexStatisticsCard
                    icon="timer"
                    title="Avg. Maturity"
                    count={averageMaturity.count}
                    percentage={averageMaturity.percentage}
                  />
                </Link>
              </MDBox>

            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <MDBox mb={1.5}>
                <Link to="/layouts/reports/subscription" style={{ textDecoration: "none" }}>
                  <ComplexStatisticsCard
                    icon="trending_up"
                    title="Monthly Returns"
                    count={monthlyReturns.count}
                    percentage={monthlyReturns.percentage}
                  />
                </Link>
              </MDBox>
            </Grid>
          </Grid>
        </MDBox>
        <MDBox mt={4}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <MDBox mb={3}>
                <MDTypography variant="h5" fontWeight="medium">
                  Investment Analytics & Performance
                </MDTypography>
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6}>
              <MDBox mb={1.5}>
                <VerticalBarChart
                  icon={{ color: "success", component: "bar_chart" }}
                  title="Portfolio Allocation"
                  height="20rem"
                  description="Investment distribution by rating"
                  chart={chartData}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6}>
              <MDBox mb={1.5}>
                <MixedChart
                  icon={{ color: "primary", component: "show_chart" }}
                  title="Return Analysis"
                  height="20rem"
                  description="Monthly returns vs market benchmark"
                  chart={mixedChartDataSet}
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
                  icon={{ color: "info", component: "pie_chart" }}
                  title="Sector Allocation"
                  height="20rem"
                  description="Investment by industry sector"
                  chart={secInvChartData}
                  extraOptions={{
                    onClick: (evt, elements, chart) => {
                      if (!elements.length) return;
                      const index = elements[0].index;
                      const label = chart.data.labels[index];
                      const value = chart.data.datasets[0].data[index];
                      navigate("/layouts/reports/sectorinvestmentreport", { state: { sector: label } });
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
                  icon={{ color: "warning", component: "schedule" }}
                  title="Maturity Profile"
                  height="20rem"
                  description="Investment by maturity periods"
                  chart={maturityData}

                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={4}>
              <MDBox mb={1.5}>
                <RadarChart
                  icon={{ color: "success", component: "assessment" }}
                  title="Risk-Return Profile"
                  height="20rem"
                  description="Portfolio risk vs return analysis"
                  chart={radarChartData}  // this comes directly from API now
                  extraOptions={chartConfig.options}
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
                  Investment Performance by Region & Market
                </MDTypography>
              </MDBox>
            </Grid>
            <SalesByCountry /> */}
             <GenericSalesByCountry
                          url={SERVER_URL + "analytics/investment_performance_region_market"}
                          title="Investment Performance by Region & Market"
                          description="Investor region & sector-wise commercial paper performance"
                        />
          </Grid>
        </MDBox>
      </MDBox>

    </DashboardLayout>
  );
}

export default Investor;
