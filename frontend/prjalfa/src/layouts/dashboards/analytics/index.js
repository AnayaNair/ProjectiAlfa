import React, { useEffect, useState } from "react";
import PieChart from "examples/Charts/PieChart";
import { Link } from "react-router-dom";
// @mui material components
import Grid from "@mui/material/Grid";


// Material Dashboard components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// Material Dashboard examples
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import ComplexStatisticsCard from "examples/Cards/StatisticsCards/ComplexStatisticsCard";
import ReportsBarChart from "examples/Charts/BarCharts/ReportsBarChart";
import ReportsLineChart from "examples/Charts/LineCharts/ReportsLineChart";

// Data
import reportsBarChartData from "layouts/dashboards/analytics/data/reportsBarChartData";
import reportsLineChartData from "layouts/dashboards/analytics/data/reportsLineChartData";
import configData from "config/config.js";
import { useNavigate } from "react-router-dom";
import moment from "moment";
const THEME_COLORS = ["warning", "success", "info", "primary", "dark", "warning", "success", "secondary"];

function Analytics() {
  const { sales, tasks } = reportsLineChartData;
  const SERVER_URL = configData.serverUrl;
  const [organizations, setOrganizations] = useState(0);
  const [issuance, setIssuance] = useState(0);
  const [subscription, setSubscription] = useState(0);
  const [redemption, setRedemption] = useState(0);
  const navigate = useNavigate();
  const [pieData, setPieData] = useState({
    labels: [],
    datasets: { label: "Organizations by Country", backgroundColors: [], data: [] },
  });

  const [issuanceChartData, setIssuanceChartData] = useState({ labels: [], datasets: { label: "", data: [] } });
  const [subscriptionChartData, setSubscriptionChartData] = useState({
    labels: [],
    datasets: { label: "", data: [] },
  });

  const [redemptionChartData, setRedemptionChartData] = useState({
    labels: [],
    datasets: {
      label: "Redeemed Amount (₹ Lakhs)",
      data: [],
    },
  });

const fetchRedemptionData = async () => {
    try {
      const response = await fetch(SERVER_URL + "analytics/last5months_redemption", {
        method: "GET",
        headers: { accept: "application/json" },
      });

      if (!response.ok) throw new Error(response.statusText);
      const json = await response.json();

      if (json.type === "summary") {
        const labels = json.data.map(d => moment(d.month + "-01").format("MMM YY"));
        const data = json.data.map(d => d.total_amount_lakhs);

        setRedemptionChartData({
          labels,
          datasets: {
            label: "Redemptions",
            data,
          },
        });
      }
    } catch (error) {
      console.error("Error fetching last 5 months redemptions:", error);
      setRedemptionChartData({
        labels: [],
        datasets: { label: "Redemptions", data: [] },
      });
    }
  };

const fetchSubscriptionData = async () => {
  try {
    const response = await fetch(SERVER_URL + "analytics/last5months_subscription", {
      method: "GET",
      headers: { accept: "application/json" },
    });

    if (!response.ok) throw new Error(response.statusText);
    const json = await response.json();

    if (json.type === "summary") {
      const labels = json.data.map(d => moment(d.month + "-01").format("MMM YY"));
      const data = json.data.map(d => d.total_amount_lakhs);

      setSubscriptionChartData({
        labels,
        datasets: {
          label: "Subscriptions",
          data,
        },
        options: {
          responsive: true,
          plugins: {
            legend: { display: false },
          },
          interaction: { mode: "nearest", intersect: true },
          onClick: (event, elements) => {
            if (elements.length > 0) {
              const index = elements[0].index;
              const selectedMonth = json.data[index].month; // e.g., "2025-06"
              navigate("/layouts/reports/subscriptionlist", { state: { month: selectedMonth } });
            }
          },
          onHover: (event, elements) => {
            event.native.target.style.cursor = elements.length ? "pointer" : "default";
          },
        },
      });
    }
  } catch (error) {
    console.error("Error fetching last 5 months subscriptions:", error);
    setSubscriptionChartData({
      labels: [],
      datasets: { label: "Subscriptions", data: [] },
    });
  }
};





  const fetchIssuanceData = async () => {
  try {
    const response = await fetch(SERVER_URL + "analytics/last5months_issuance", {
      method: "GET",
      headers: { accept: "application/json" },
    });
    if (!response.ok) throw Error(response.statusText);

    const json = await response.json();
    if (json.type === "summary") {
      // X-axis labels (formatted months)
      const labels = json.data.map((d) =>
        moment(d.month + "-01").format("MMM YY")
      );

      // Y-axis values (lakhs)
      const data = json.data.map((d) => d.total_amount_lakhs);

      // Keep raw months for click mapping
      const rawMonths = json.data.map((d) => d.month);

      setIssuanceChartData({
        labels,
        datasets: { label: "Issuance (Lakhs)", data },
        options: {
          onClick: (event, elements) => {
            if (elements.length > 0) {
              const barIndex = elements[0].index;
              const month = rawMonths[barIndex]; // e.g. "2025-05"
              navigate("/layouts/reports/issuance", { state: { month } });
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
                  const count = json.data[idx].issuance_count;
                  const amount = json.data[idx].total_amount_lakhs;
                  return `Count: ${count}, Amount: ${amount} Lakhs`;
                },
              },
            },
          },
        },
      });
    }
  } catch (error) {
    console.error("Error fetching last 5 months issuance:", error);
    setIssuanceChartData({
      labels: [],
      datasets: { label: "Issuance", data: [] },
    });
  }
};



  //Fetch totals
  const fetchTotal = async () => {
    try {
      const url = SERVER_URL + "analytics/gettotals";
      const response = await fetch(url, {
        method: "GET",
        headers: { accept: "application/json" },
      });
      if (!response.ok) throw Error(response.statusText);

      const jsondata = await response.json();
      console.log("Totals response:", jsondata);

      if (Array.isArray(jsondata)) {
        jsondata.forEach((item) => {
          switch (item.label) {
            case "Organizations":

              setOrganizations(item.value);
              break;
            case "CP":
              setIssuance(item.value);
              break;
            case "Subscription":
              setSubscription(item.value);
              break;
            case "Redemption":
              setRedemption(item.value);
              break;
            default:
              break;
          }
        });
      }
    } catch (error) {
      console.error("Error fetching totals:", error);
      setOrganizations(0);
      setIssuance(0);
      setSubscription(0);
      setRedemption(0);
    }
  };

  // Fetch country-wise orgs
  const fetchPieChartData = async () => {
    try {
      const url = SERVER_URL + "analytics/orgs_by_country";
      const response = await fetch(url, {
        method: "GET",
        headers: { accept: "application/json" },
      });
      if (!response.ok) throw Error(response.statusText);

      const jsondata = await response.json();
      console.log("Pie chart response:", jsondata);

      if (jsondata.type === "summary") {
        const countries = jsondata.data.map((d) => d.country);
        const counts = jsondata.data.map((d) => d.count);

        setPieData({
          labels: countries,
          datasets: {
            label: "Organizations by Country",
            backgroundColors: countries.map((_, i) => THEME_COLORS[i % THEME_COLORS.length]),
            data: counts,
          },
          options: {
            onClick: (event, elements) => {
              if (elements.length > 0) {
                const sliceIndex = elements[0].index;
                const country = countries[sliceIndex];
                navigate("/layouts/reports/organizationlist", { state: { country } });
              }
            },
            onHover: (event, elements) => {
              // 👇 changes cursor to pointer only if hovering over a slice
              event.native.target.style.cursor = elements.length ? "pointer" : "default";
            },
          },
        });
      }
    } catch (error) {
      console.error("Error fetching pie chart data:", error);
      setPieData({
        labels: [],
        datasets: {
          label: "Organizations by Country",
          backgroundColors: [],
          data: [],
        },
      });
    }
  };



  useEffect(() => {
    fetchTotal();
    fetchPieChartData();
    fetchIssuanceData();
    fetchSubscriptionData();
    fetchRedemptionData();

  }, []);


  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pb={3}>
        {/* Header */}
        <MDBox mb={3} ml={1}>
          <MDTypography variant="h4" fontWeight="bold">
            Analytics
          </MDTypography>
        </MDBox>

        {/* Cards */}
        <MDBox>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6} lg={3}>
              {/* <ComplexStatisticsCard
                icon="leaderboard"
                title="Organizations"
                count={organizations}
                percentage={{ color: "success", amount: "+3%", label: "than last month" }}
                onClick={() => test}
                sx={{ cursor: "pointer" }} // 👈 makes it look clickable
              /> */}
              <Link to="/layouts/reports/organizationlist" style={{ textDecoration: "none" }}>
                <ComplexStatisticsCard
                  icon="leaderboard"
                  title="Investors Onboarded"
                  count={organizations}
                  percentage={{ color: "success", amount: "*", label: "unique investor entities" }}
                />
              </Link>
            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <Link to="/layouts/reports/issuance" style={{ textDecoration: "none" }}>
                <ComplexStatisticsCard
                  icon="weekend"
                  title="Total CP Issuances"
                  count={issuance}
                  percentage={{ color: "success", amount: "*", label: "All CP issuances " }}
                />
              </Link>

            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <Link to="/layouts/reports/subscription" style={{ textDecoration: "none" }}>
                <ComplexStatisticsCard
                  icon="store"
                  title="Total CPs Subscribed"
                  count={subscription}
                  percentage={{ color: "success", amount: "No", label: "of CPs invested in" }}
                />
              </Link>
            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <Link to="/layouts/reports/redemption" style={{ textDecoration: "none" }}>
                <ComplexStatisticsCard
                  icon="account_balance_wallet"
                  title="Redemption Count"
                  count={redemption}
                  percentage={{ color: "success", amount: "*", label: "All Redeemed CP Count" }}
                />
              </Link>
            </Grid>
          </Grid>
        </MDBox>

        <MDBox mt={4}>
          <Grid container spacing={3}>
            {/* Organizations by Country Pie */}
            <Grid item xs={12} md={6} lg={3}>
              <MDBox mb={1.5}>
                <PieChart
                  title="Investors by Country"
                  height="13rem"
                  description="Distribution of investors across countries"
                  chart={pieData}
                />
              </MDBox>
            </Grid>
            {/* Issued */}
            <Grid item xs={12} md={6} lg={3}>
              <ReportsBarChart
                color="success"
                title="Issued"
                description="Last 5 months issuance"
                date="Issuance in lakhs"
                chart={issuanceChartData}
              />
            </Grid>

            {/* Daily Active CP */}
            <Grid item xs={12} md={6} lg={3}>
              <ReportsLineChart
                color="success"
                title="Last 5 Months Subscriptions"
                description="Monthly subscription trends for active CPs."
                date="Subscriptions in lakhs"
                chart={subscriptionChartData}
                extraOptions={{
                  onClick: (event, elements) => {
                    if (elements.length > 0) {
                      const index = elements[0].index;
                      const selectedMonth = subscriptionChartData.labels[index]; // "Jun 25"
                      // navigate to report page with month filter
                      navigate("/layouts/reports/subscription", { state: { month: selectedMonth } });
                    }
                  },
                  onHover: (event, elements) => {
                    event.native.target.style.cursor = elements.length ? "pointer" : "default";
                  },
                }}
              />

            </Grid>

            {/* Redeemed */}
            <Grid item xs={12} md={6} lg={3}>
              <ReportsLineChart
                color="error"
                title="Redeemed"
                description="Total Redemption Amount (last 5 months)"
                date="just updated"
                chart={redemptionChartData}
                extraOptions={{
                  onClick: (event, elements) => {
                    if (elements.length > 0) {
                      const index = elements[0].index;
                      const selectedMonth = redemptionChartData.labels[index]; // "Sep 25"
                      navigate("/layouts/reports/redemption", { state: { month: selectedMonth } });
                    }
                  },
                  onHover: (event, elements) => {
                    event.native.target.style.cursor = elements.length ? "pointer" : "default";
                  },
                }}
              />
            </Grid>


          </Grid>
        </MDBox>
      </MDBox>
    </DashboardLayout>
  );
}

export default Analytics;
