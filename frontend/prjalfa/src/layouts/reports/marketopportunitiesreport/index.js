import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// Material UI
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

// MD Components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// Config
import configData from "config/config";

// Table
import DataTable from "examples/Tables/DataTable";

function MarketOpportunitiesReport() {
  const location = useLocation();
  const navigate = useNavigate();

  const month = location.state?.month || null;

  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);

  const SERVER_URL = configData.serverUrl;

  const fetchMarketOpportunityReport = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${SERVER_URL}analytics/market_opportunities_report?month=${month}`
      );

      if (!response.ok) throw new Error("Failed to fetch data");

      const json = await response.json();
      setRecords(json.records || []);
    } catch (error) {
      console.error("Error fetching subscription report:", error);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (month) fetchMarketOpportunityReport();
  }, [month]);

  // Table Columns
  const columns = [
    { Header: "CP ID", accessor: "cpid", width: "15%" },
    { Header: "Issued Date", accessor: "cpissuedate", width: "15%" },
    { Header: "Maturity Date", accessor: "cpmaturitydate", width: "15%" },
    {
      Header: "Amount",
      accessor: "cpamount",
      width: "15%",
      Cell: ({ value }) => `₹${value.toLocaleString()}`,
    },
    { Header: "Discount Rate (%)", accessor: "cpdiscountrate", width: "10%" },
    { Header: "Tenure (Days)", accessor: "cptenure", width: "10%" },
    { Header: "Currency", accessor: "cpcurrency", width: "10%" },
    { Header: "Status", accessor: "cpstatus", width: "10%" },
  ];

  return (
    <MDBox py={3}>
      <MDBox mb={2} display="flex" alignItems="center" gap={1}>
        <IconButton onClick={() => navigate(-1)}>
          <ArrowBackIcon />
        </IconButton>
        <MDTypography variant="h4">Market Opportunities Report</MDTypography>
      </MDBox>

      <Card>
        <MDBox p={3}>
          <MDTypography variant="subtitle2" color="secondary">
            📅 Month: <strong>{month}</strong>
          </MDTypography>
        </MDBox>

        {loading ? (
          <MDBox py={5} display="flex" justifyContent="center">
            <CircularProgress />
          </MDBox>
        ) : records.length > 0 ? (
          <DataTable table={{ columns, rows: records }} entriesPerPage={true} showTotalEntries={true} />
        ) : (
          <MDBox py={5} display="flex" justifyContent="center">
            <MDTypography variant="h6" color="text">
              ❌ No CP records found for <strong>{month}</strong>
            </MDTypography>
          </MDBox>
        )}
      </Card>
    </MDBox>
  );
}

export default MarketOpportunitiesReport;
