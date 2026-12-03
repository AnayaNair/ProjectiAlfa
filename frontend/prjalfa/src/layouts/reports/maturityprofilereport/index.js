import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// UI Framework
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

// MD Components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DataTable from "examples/Tables/DataTable";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";

import configData from "config/config";

export default function MaturityProfileReport() {
  const location = useLocation();
  const navigate = useNavigate();
  const SERVER_URL = configData.serverUrl;

  const maturityRange = location.state?.maturity || null;

  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);

    const fetchData = async () => {
        try {
            setLoading(true);

            const url = `${SERVER_URL}analytics/maturity_profile_report?range=${encodeURIComponent(maturityRange)}`;
            const response = await fetch(url);

            if (!response.ok) throw new Error("Failed to fetch maturity report");

            const json = await response.json();
            console.log("API Response:", json);

            setRecords(json.data || []);

        } catch (err) {
            console.error("Maturity report fetch error:", err);
            setRecords([]);
        } finally {
            setLoading(false);
        }
    };

  useEffect(() => {
    if (maturityRange) fetchData();
  }, [maturityRange]);

  // Table Columns
  const columns = [
  { Header: "Investor", accessor: "invname" },
  { Header: "CP ID", accessor: "issid" },
  {
    Header: "Face Value (₹)",
    accessor: "cptotalvalue",
    Cell: ({ value }) => value ? `₹${Number(value).toLocaleString()}` : "—"
  },
  {
    Header: "Discount Rate (%)",
    accessor: "cpdiscountrate",
    Cell: ({ value }) => value ? `${value}%` : "—"
  },
  {
    Header: "Maturity Date",
    accessor: "cpmaturitydate",
    Cell: ({ value }) => value ? value.split("T")[0] : "—"
  },
  {
    Header: "Months Remaining",
    accessor: "months_remaining",
    Cell: ({ value }) => value ?? "—"
  }
];


  return (
    <DashboardLayout>
      <DashboardNavbar />

      <MDBox py={3}>
        {/* Header with Back Button */}
        <MDBox display="flex" gap={1} mb={2}>
          <IconButton onClick={() => navigate(-1)}>
            <ArrowBackIcon />
          </IconButton>
          <MDTypography variant="h4">Maturity Profile Report</MDTypography>
        </MDBox>

        <Card>
          <MDBox p={3}>
            <MDTypography variant="button" color="secondary">
              Maturity Range: <strong>{maturityRange}</strong>
            </MDTypography>
          </MDBox>

          {loading ? (
            <MDBox py={5} display="flex" justifyContent="center">
              <CircularProgress />
            </MDBox>
          ) : records.length ? (
            <DataTable
              table={{ columns, rows: records }}
              entriesPerPage
              showTotalEntries
              canSearch
            />
          ) : (
            <MDBox py={5} textAlign="center">
              <MDTypography variant="h6" color="text">
                🚫 No CPs found under: <strong>{maturityRange}</strong>
              </MDTypography>
            </MDBox>
          )}
        </Card>
      </MDBox>
    </DashboardLayout>
  );
}
