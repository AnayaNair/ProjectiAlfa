import { useState, useEffect, useRef } from "react";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import moment from "moment";

// Material Dashboard 3 PRO React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import configData from "config/config.js";

// Layout
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// AG Grid
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";

// Register AG Grid modules
ModuleRegistry.registerModules([AllCommunityModule]);

function MaturitySchedule() {
  const [loading, setLoading] = useState(true);
  const [scheduleData, setScheduleData] = useState([]);
  const gridRef = useRef();
  const SERVER_URL = configData.serverUrl;

  useEffect(() => {
    const fetchMaturities = async () => {
      try {
        const url = SERVER_URL + "analytics/get_issuances";
        const response = await fetch(url, {
          method: "GET",
          headers: { accept: "application/json" },
        });

        if (!response.ok) throw Error(response.statusText);

        const jsondata = await response.json();
        if (jsondata) {
          const objdata = jsondata.map((prop) => {
            return {
              cpId: prop.cpId,
              org: prop.invname,
              amount: prop.cpAmount,
              currency: prop.cpCurrency,
              issued: moment(prop.cpIssueDate).format("YYYY-MM-DD"),
              maturity: moment(prop.cpMaturityDate).format("YYYY-MM-DD"),
              tenure: prop.cpTenure,
              status: prop.cpstatus,
            };
          });

          // Sort by maturity date
          objdata.sort(
            (a, b) => new Date(a.maturity).getTime() - new Date(b.maturity).getTime()
          );
          setScheduleData(objdata);
        }
      } catch (err) {
        console.error("Error fetching maturity data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMaturities();
  }, []);

  // Column definitions
  const columnDefs = [
    {
      field: "cpId",
      headerName: "CP ID",
      width: 200,
      pinned: "left",
    },
    {
      field: "org",
      headerName: "Organization",
      width: 200,
    },
    {
      field: "amount",
      headerName: "Amount",
      width: 140,
      valueFormatter: (params) =>
        params.value ? params.value.toLocaleString() : "N/A",
    },
    { field: "currency", headerName: "CUR", width: 100 },
    {
      field: "issued",
      headerName: "Issued",
      width: 140,
    },
    {
      field: "maturity",
      headerName: "Maturity",
      width: 140,
      cellStyle: (params) => {
        const today = new Date();
        const matDate = new Date(params.value);
        if (matDate < today) return { color: "red", fontWeight: "bold" };
        if (matDate <= moment().add(7, "days").toDate())
          return { color: "orange", fontWeight: "bold" };
        return { color: "green", fontWeight: "bold" };
      },
    },
    { field: "tenure", headerName: "Days", width: 100 },
    { field: "status", headerName: "Status", width: 120 },
  ];

  const defaultColDef = {
    sortable: true,
    filter: true,
    resizable: true,
    floatingFilter: true,
  };

  // Export to CSV
  const exportToCSV = () => {
    if (gridRef.current) {
      gridRef.current.api.exportDataAsCsv({
        fileName: `maturity-schedule-${new Date()
          .toISOString()
          .split("T")[0]}.csv`,
      });
    }
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox my={3}>
        <MDBox
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
          mb={2}
        >
          <MDBox>
            <MDTypography variant="h4" fontWeight="medium">
              Maturity Schedule
            </MDTypography>
            <MDTypography variant="body2" color="text" sx={{ mt: 1 }}>
              Upcoming CP maturities ({scheduleData.length} records)
            </MDTypography>
          </MDBox>
          <MDBox>
            <MDButton variant="outlined" color="dark" onClick={exportToCSV}>
              <Icon>description</Icon>&nbsp;export csv
            </MDButton>
          </MDBox>
        </MDBox>

        {loading ? (
          <MDBox
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight="400px"
          >
            <MDTypography variant="h6">Loading maturity schedule...</MDTypography>
          </MDBox>
        ) : (
          <Card>
            <MDBox
              className="ag-theme-quartz"
              sx={{ height: 800, width: "100%", p: 2 }}
            >
              {/* <AgGridReact
                ref={gridRef}
                rowData={scheduleData}
                columnDefs={columnDefs}
                defaultColDef={defaultColDef}
                animateRows={true}
                pagination={true}
                paginationPageSize={25}
              /> */}
              <AgGridReact
                              ref={gridRef}
                              theme="legacy"
                              rowData={scheduleData}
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

export default MaturitySchedule;
