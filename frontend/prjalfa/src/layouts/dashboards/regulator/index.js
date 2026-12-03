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

// Data
import reportsBarChartData from "layouts/dashboards/analytics/data/reportsBarChartData";
import reportsLineChartData from "layouts/dashboards/analytics/data/reportsLineChartData";
import regulatorVerticalBarChartData from "layouts/dashboards/regulator/data/regulatorVerticalBarChartData";
import mixedChartData from "layouts/pages/charts/data/mixedChartData";
import regulatorDoughnutChartData from "layouts/dashboards/regulator/data/regulatorDoughnutChartData";
import pieChartData from "layouts/pages/charts/data/pieChartData";
import radarChartData from "layouts/pages/charts/data/radarChartData";

function Regulator() {
  const { sales, tasks } = reportsLineChartData;

  // Action buttons for regulatory oversight
  const actionButtons = (
    <>
      <Tooltip title="Compliance Check" placement="bottom">
        <MDTypography
          variant="body1"
          color="primary"
          lineHeight={1}
          sx={{ cursor: "pointer", mx: 3 }}
        >
          <Icon color="inherit">verified</Icon>
        </MDTypography>
      </Tooltip>
      <Tooltip title="Generate Report" placement="bottom">
        <MDTypography
          variant="body1"
          color="info"
          lineHeight={1}
          sx={{ cursor: "pointer", mx: 3 }}
        >
          <Icon color="inherit">assessment</Icon>
        </MDTypography>
      </Tooltip>
    </>
  );

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox py={3}>
        <MDBox mb={3}>
          <MDTypography variant="h4" fontWeight="bold">
            CP Regulatory Oversight Dashboard
          </MDTypography>
          <MDTypography
            variant="button"
            fontWeight="regular"
            sx={{ fontSize: "16px", color: "#737373" }}
          >
            Monitor commercial paper market compliance, risk assessment, and regulatory oversight activities.
          </MDTypography>
        </MDBox>
        <MDBox>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6} lg={4}>
              <MDBox mb={3}>
                <ReportsBarChart
                  color="warning"
                  title="Compliance Violations"
                  description="Monthly compliance tracking"
                  date="updated 1 hour ago"
                  chart={reportsBarChartData}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6} lg={4}>
              <MDBox mb={3}>
                <ReportsLineChart
                  color="error"
                  title="Market Risk Levels"
                  description={
                    <>
                      (<strong>-8%</strong>) risk reduction this quarter.
                    </>
                  }
                  date="updated 30 min ago"
                  chart={sales}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6} lg={4}>
              <MDBox mb={3}>
                <ReportsLineChart
                  color="info"
                  title="Regulatory Audits"
                  description="Completed audits and inspections"
                  date="real-time monitoring"
                  chart={tasks}
                />
              </MDBox>
            </Grid>
          </Grid>
        </MDBox>
        <MDBox mt={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6} lg={3}>
              <MDBox mb={1.5}>
                <ComplexStatisticsCard
                  icon="security"
                  title="Compliant Issuers"
                  count="1,847"
                  percentage={{
                    color: "success",
                    amount: "+2%",
                    label: "compliance rate: 98.2%",
                  }}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <MDBox mb={1.5}>
                <ComplexStatisticsCard
                  icon="report_problem"
                  title="Risk Alerts"
                  count="23"
                  percentage={{
                    color: "warning",
                    amount: "-15%",
                    label: "from last month",
                  }}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <MDBox mb={1.5}>
                <ComplexStatisticsCard
                  icon="gavel"
                  title="Regulatory Actions"
                  count="8"
                  percentage={{
                    color: "error",
                    amount: "+3",
                    label: "this quarter",
                  }}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <MDBox mb={1.5}>
                <ComplexStatisticsCard
                  icon="shield"
                  title="Market Stability"
                  count="94.5%"
                  percentage={{
                    color: "success",
                    amount: "+1.2%",
                    label: "stability index",
                  }}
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
                  Regulatory Analytics & Market Oversight
                </MDTypography>
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6}>
              <MDBox mb={1.5}>
                <VerticalBarChart
                  icon={{ color: "warning", component: "policy" }}
                  title="Compliance Status"
                  height="20rem"
                  description="Issuer compliance across regulations"
                  chart={regulatorVerticalBarChartData}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6}>
              <MDBox mb={1.5}>
                <MixedChart
                  icon={{ color: "error", component: "trending_down" }}
                  title="Risk Trend Analysis"
                  height="20rem"
                  description="Market risk levels and violation trends"
                  chart={mixedChartData}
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
                  icon={{ color: "info", component: "account_balance" }}
                  title="Issuer Categories"
                  height="20rem"
                  description="Regulated entity distribution"
                  chart={regulatorDoughnutChartData}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={4}>
              <MDBox mb={1.5}>
                <PieChart
                  icon={{ color: "warning", component: "warning" }}
                  title="Risk Distribution"
                  height="20rem"
                  description="Risk levels across CP market"
                  chart={pieChartData}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={4}>
              <MDBox mb={1.5}>
                <RadarChart
                  icon={{ color: "error", component: "security" }}
                  title="Market Health Index"
                  height="20rem"
                  description="Overall market stability metrics"
                  chart={radarChartData}
                />
              </MDBox>
            </Grid>
          </Grid>
        </MDBox>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Regulator;
