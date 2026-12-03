import { useState, useEffect, useRef } from "react";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Divider from "@mui/material/Divider";
import moment from "moment";

// Material Dashboard components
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

function RedemptionHistory() {
  const [loading, setLoading] = useState(true);
  const [redemptionData, setRedemptionData] = useState([]);
  const [menu, setMenu] = useState(null);
  const [typeFilter, setTypeFilter] = useState("");
  const gridRef = useRef();
  const SERVER_URL = configData.serverUrl;

  // Fetch data from API
  useEffect(() => {
    const fetchRedemptions = async () => {
      try {
        const url = SERVER_URL + "reports/listredemption"; // your API endpoint
        const response = await fetch(url, { method: "GET" });
        if (!response.ok) throw Error(response.statusText);

        const jsondata = await response.json();
        if (jsondata) {
          const objdata = jsondata.map((row) => ({
            redid: row.redid,
            cpid: row.cpid,
            redamount: Number(row.redamount),
            reddate: moment(row.reddate).format("YYYY-MM-DD"),
            redtype: row.redtype, // use redtype instead of status
            redpenalty: Number(row.redpenalty),
            redfinamount: Number(row.redfinamount),
            redtransferinvid: row.redtransferinvid,
            redtransferamt: Number(row.redtransferamt),
            redtransfercpid: row.redtransfercpid,
            redmaturitydate: moment(row.redmaturitydate).format("YYYY-MM-DD"),
            cpAmount: Number(row.cpAmount),
            cpCurrency: row.cpCurrency,
            cpMaturityDate: moment(row.cpMaturityDate).format("YYYY-MM-DD"),
            issuer: row.issName,
          }));
          setRedemptionData(objdata);
        }
      } catch (err) {
        console.error("Error fetching redemption history:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRedemptions();
  }, []);

  // Filter functions
  const openMenu = (event) => setMenu(event.currentTarget);
  const closeMenu = () => setMenu(null);
  const handleTypeFilter = (type) => {
    setTypeFilter(type);
    closeMenu();
  };
  const clearFilter = () => {
    setTypeFilter("");
    closeMenu();
  };
  const getFilteredData = () => {
    if (!typeFilter) return redemptionData;
    return redemptionData.filter((r) => r.redtype === typeFilter);
  };

  // Render filter menu
  const renderMenu = (
    <Menu
      anchorEl={menu}
      anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      transformOrigin={{ vertical: "top", horizontal: "left" }}
      open={Boolean(menu)}
      onClose={closeMenu}
      keepMounted
    >
      <MenuItem onClick={() => handleTypeFilter("Full")}>Full</MenuItem>
      <MenuItem onClick={() => handleTypeFilter("Partial")}>Partial</MenuItem>
      <MenuItem onClick={() => handleTypeFilter("Transfer")}>Transfer</MenuItem>
      <Divider sx={{ margin: "0.5rem 0" }} />
      <MenuItem onClick={clearFilter}>
        <MDTypography variant="button" color="error" fontWeight="regular">
          Remove Filter
        </MDTypography>
      </MenuItem>
    </Menu>
  );

  // Column definitions
  const columnDefs = [
    { field: "redid", headerName: "Redemption ID", width: 140, pinned: "left" },
    { field: "cpid", headerName: "CP ID", width: 140 },
    {
      field: "redamount",
      headerName: "Amount",
      width: 140,
      valueFormatter: (params) =>
        params.value ? params.value.toLocaleString() : "N/A",
    },
    { field: "cpCurrency", headerName: "CUR", width: 100 },
    { field: "reddate", headerName: "Redemption Date", width: 140 },
    {
      field: "redtype",
      headerName: "Redemption Type",
      width: 160,
      cellStyle: (params) => {
        switch (params.value) {
          case "Full":
            return { color: "#4caf50", fontWeight: "bold" };
          case "Partial":
            return { color: "#ff9800", fontWeight: "bold" };
          case "Transfer":
            return { color: "#2196f3", fontWeight: "bold" };
          default:
            return { fontWeight: "bold" };
        }
      },
    },
    {
      field: "redpenalty",
      headerName: "Penalty",
      width: 120,
      valueFormatter: (params) =>
        params.value ? params.value.toLocaleString() : "-",
    },
    {
      field: "redfinamount",
      headerName: "Final Amount",
      width: 140,
      valueFormatter: (params) =>
        params.value ? params.value.toLocaleString() : "-",
    },
    { field: "redtransferinvid", headerName: "Transfer Inv ID", width: 140 },
    {
      field: "redtransferamt",
      headerName: "Transfer Amount",
      width: 140,
      valueFormatter: (params) =>
        params.value ? params.value.toLocaleString() : "-",
    },
    { field: "redtransfercpid", headerName: "Transfer CP ID", width: 140 },
    { field: "redmaturitydate", headerName: "Maturity Date", width: 140 },
    { field: "issuer", headerName: "Issuer", width: 180 },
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
        fileName: `redemption-history-${new Date()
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
              Redemption History
            </MDTypography>
            <MDTypography variant="body2" color="text" sx={{ mt: 1 }}>
              {typeFilter
                ? `Showing type: ${typeFilter} (${getFilteredData().length})`
                : `All redemptions (${redemptionData.length})`}
            </MDTypography>
          </MDBox>
          <MDBox display="flex" alignItems="center">
            <MDButton
              variant={menu ? "contained" : "outlined"}
              color="dark"
              onClick={openMenu}
            >
              Filter Type&nbsp;
              <Icon>keyboard_arrow_down</Icon>
            </MDButton>
            {renderMenu}
            <MDBox ml={1}>
              <MDButton variant="outlined" color="dark" onClick={exportToCSV}>
                <Icon>description</Icon>&nbsp;Export CSV
              </MDButton>
            </MDBox>
          </MDBox>
        </MDBox>

        {loading ? (
          <MDBox
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight="400px"
          >
            <MDTypography variant="h6">
              Loading redemption history...
            </MDTypography>
          </MDBox>
        ) : (
          <Card>
            <MDBox
              className="ag-theme-quartz"
              sx={{ height: 800, width: "100%", p: 2 }}
            >
             
              <AgGridReact
                                            ref={gridRef}
                                            theme="legacy"
                                            rowData={getFilteredData()}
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

export default RedemptionHistory;
