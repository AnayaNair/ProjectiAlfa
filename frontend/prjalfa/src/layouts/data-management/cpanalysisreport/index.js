import { useState, useEffect, useRef } from "react";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import configData from "config/config.js";

import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";

ModuleRegistry.registerModules([AllCommunityModule]);

function CPAnalysisReport() {
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [investorFilter, setInvestorFilter] = useState("");

  const gridRef = useRef();
  const SERVER_URL = configData.serverUrl;

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (startDate) params.append("start_date", startDate);
      if (endDate) params.append("end_date", endDate);
      if (ratingFilter) params.append("rating", ratingFilter);
      if (investorFilter) params.append("investor", investorFilter);

      const url = `${SERVER_URL}reports/cp_analysis?${params.toString()}`;
      const response = await fetch(url);
      if (!response.ok) throw Error(response.statusText);

      const data = await response.json();

      // Map API data to AG Grid format
      const objData = data.map((row) => ({
        cpId: row.cpId,
        issuer: row.issName,
        investor: row.invName,
        amount: Number(row.cpAmount),
        currency: row.cpCurrency,
        issueDate: row.cpIssueDate,
        maturityDate: row.cpMaturityDate,
        rating: row.issCreditrating,
        discountRate: row.cpDiscountRate,
        tenure: row.cpTenure,
      }));

      setReportData(objData);
    } catch (err) {
      console.error("Error fetching CP Analysis report:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Optional: fetch default report on load
    fetchReport();
  }, []);

  const columnDefs = [
    { field: "cpId", headerName: "CP ID", width: 140 },
    { field: "issuer", headerName: "Issuer", width: 180 },
    { field: "investor", headerName: "Investor", width: 180 },
    {
      field: "amount",
      headerName: "Amount",
      width: 140,
      valueFormatter: (params) => (params.value ? params.value.toLocaleString() : "N/A"),
    },
    { field: "currency", headerName: "CUR", width: 100 },
    { field: "issueDate", headerName: "Issue Date", width: 140 },
    { field: "maturityDate", headerName: "Maturity Date", width: 140 },
    { field: "rating", headerName: "Rating", width: 120 },
    { field: "discountRate", headerName: "Discount Rate (%)", width: 140 },
    { field: "tenure", headerName: "Tenure (Days)", width: 120 },
  ];

  const defaultColDef = {
    sortable: true,
    filter: true,
    resizable: true,
    floatingFilter: true,
  };

  const exportToCSV = () => {
    if (gridRef.current) {
      gridRef.current.api.exportDataAsCsv({
        fileName: `cp-analysis-${new Date().toISOString().split("T")[0]}.csv`,
      });
    }
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox my={3}>
        <MDTypography variant="h4" fontWeight="medium" mb={2}>
          CP Issuance Analysis Report
        </MDTypography>

        {/* Filters */}
        <MDBox display="flex" gap={2} flexWrap="wrap" mb={2}>
          <TextField
            label="Start Date"
            type="date"
            value={startDate}
            InputLabelProps={{ shrink: true }}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <TextField
            label="End Date"
            type="date"
            value={endDate}
            InputLabelProps={{ shrink: true }}
            onChange={(e) => setEndDate(e.target.value)}
          />
          <TextField
            select
            label="Rating"
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            sx={{ minWidth: 120 }}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="AAA">AAA</MenuItem>
            <MenuItem value="AA+">AA+</MenuItem>
            <MenuItem value="AA">AA</MenuItem>
            <MenuItem value="AA-">AA-</MenuItem>
          </TextField>
          <TextField
            label="Investor"
            value={investorFilter}
            onChange={(e) => setInvestorFilter(e.target.value)}
            placeholder="Investor Name"
          />
          <MDButton variant="contained" color="dark" onClick={fetchReport}>
            Apply Filters
          </MDButton>
          <MDButton variant="outlined" color="dark" onClick={exportToCSV}>
            <Icon>description</Icon>&nbsp;Export CSV
          </MDButton>
        </MDBox>

        {loading ? (
          <MDBox display="flex" justifyContent="center" alignItems="center" minHeight="400px">
            <MDTypography variant="h6">Loading report...</MDTypography>
          </MDBox>
        ) : (
          <Card>
            <MDBox className="ag-theme-quartz" sx={{ height: 600, width: "100%", p: 2 }}>
              {/* <AgGridReact
                ref={gridRef}
                rowData={reportData}
                columnDefs={columnDefs}
                defaultColDef={defaultColDef}
                animateRows={true}
                pagination={true}
                paginationP
                ageSize={25}
              /> */}
              <AgGridReact
                              ref={gridRef}
                              theme="legacy"
                              rowData={reportData}
                              columnDefs={columnDefs}
                              defaultColDef={defaultColDef}
                              animateRows={true}
                              rowSelection={{ mode: 'multiRow' }}
                              pagination={true}
                              paginationPageSize={25}
                              suppressMenuHide={true}
                              enableCellTextSelection={true}
                              ensureDomOrder={true}
                            />
            </MDBox>
          </Card>
        )}
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default CPAnalysisReport;
