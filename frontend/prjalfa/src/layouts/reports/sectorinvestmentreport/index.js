import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";

// UI
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

// MD Components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import DataTable from "examples/Tables/DataTable";
import configData from "config/config";
import { useParams } from "react-router-dom";

export default function SectorInvestmentReport() {
  const location = useLocation();
  const navigate = useNavigate();
  const SERVER_URL = configData.serverUrl;
  const sector = location.state?.sector || null;
  // const { sector } = useParams();
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);

  const fetchData = async () => {
    try {
      setLoading(true);
    
      const response = await fetch(`${SERVER_URL}analytics/sector_investment_report/${sector}`);

      if (!response.ok) throw new Error("Failed to fetch sector report");

      const json = await response.json();
      setRecords(json.records || []);
    } catch (err) {
      console.error("Sector report error:", err);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!sector) return console.warn("❌ No sector found in state, navigation missing.");
        fetchData();
  }, [sector]);

  const columns = [
    { Header: "Organization", accessor: "organization" },
    { Header: "Investor", accessor: "investor" },
    { Header: "Sector", accessor: "sector" },
    { Header: "CP ID", accessor: "cpid" },
    { Header: "Issue Date", accessor: "issue_date" },
    { Header: "Maturity Date", accessor: "maturity_date" },
    {
      Header: "Amount (₹)",
      accessor: "cpamount",
      Cell: ({ value }) => `₹${value.toLocaleString()}`,
    },
    { Header: "Rate (%)", accessor: "rate" },
    { Header: "Currency", accessor: "currency" },
    {
      Header: "Subscribed Amount",
      accessor: "subscribed_amount",
      Cell: ({ value }) => `₹${value.toLocaleString()}`,
    },
  ];

  return (
      <DashboardLayout>
          <DashboardNavbar />
          <MDBox py={3}>
              <MDBox display="flex" gap={1} mb={2}>
                  <IconButton onClick={() => navigate(-1)}>
                      <ArrowBackIcon />
                  </IconButton>
                  <MDTypography variant="h4">
                      Sector Investment Report
                  </MDTypography>
              </MDBox>

              <Card>
                  <MDBox p={3}>
                      <MDTypography variant="button" color="secondary">
                          Sector: <strong>{sector}</strong>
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
                              🚫 No investment found for sector: <strong>{sector}</strong>
                          </MDTypography>
                      </MDBox>
                  )}
              </Card>
          </MDBox>
      </DashboardLayout>
  );
}
