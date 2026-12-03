import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// UI Components
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

// MD Components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// Config + Table
import configData from "config/config";
import DataTable from "examples/Tables/DataTable";

export default function PortfolioAllocationReport() {
  const location = useLocation();
  const navigate = useNavigate();

  const rating = location.state?.rating || null;
  const SERVER_URL = configData.SERVER_URL;

  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);

  const fetchData = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${SERVER_URL}analytics/portfolio_allocation_report/${rating}`
      );

      if (!response.ok) throw new Error("Request failed");

      const json = await response.json();
      setRecords(json.records || []);
    } catch (error) {
      console.error("Portfolio report error:", error);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (rating) fetchData();
  }, [rating]);

  const columns = [
    { Header: "CP ID", accessor: "cpid" },
    { Header: "Issue Date", accessor: "cpissuedate" },
    { Header: "Maturity Date", accessor: "cpmaturitydate" },
    {
      Header: "Amount",
      accessor: "cpamount",
      Cell: ({ value }) => `₹${value.toLocaleString()}`,
    },
    { Header: "Discount Rate (%)", accessor: "cpdiscountrate" },
    { Header: "Tenure (Days)", accessor: "cptenure" },
    { Header: "Currency", accessor: "cpcurrency" },
    { Header: "CP Status", accessor: "cpstatus" },
  ];

  return (
    <MDBox py={3}>
      <MDBox display="flex" gap={1} mb={2}>
        <IconButton onClick={() => navigate(-1)}>
          <ArrowBackIcon />
        </IconButton>
        <MDTypography variant="h4">
          Portfolio Allocation Report
        </MDTypography>
      </MDBox>

      <Card>
        <MDBox p={3}>
          <MDTypography variant="button" color="secondary">
            Filter: <strong>{rating}</strong>
          </MDTypography>
        </MDBox>

        {loading ? (
          <MDBox py={5} display="flex" justifyContent="center">
            <CircularProgress />
          </MDBox>
        ) : records.length > 0 ? (
          <DataTable
            table={{ columns, rows: records }}
            entriesPerPage
            showTotalEntries
            canSearch
          />
        ) : (
          <MDBox py={5} textAlign="center">
            <MDTypography variant="h6" color="text">
              ❌ No CP found for rating <strong>{rating}</strong>
            </MDTypography>
          </MDBox>
        )}
      </Card>
    </MDBox>
  );
}
