/**
=========================================================
* Material Dashboard 3 PRO React - v2.3.0
=========================================================

* Product Page: https://www.creative-tim.com/product/material-dashboard-pro-react
* Copyright 2024 Creative Tim (https://www.creative-tim.com)

Coded by www.creative-tim.com
=========================================================
*/

import { useState, useEffect, useRef } from "react";
import moment from "moment";
// @mui material components
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Divider from "@mui/material/Divider";

// Material Dashboard components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";

// Layout components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import configData from "config/config.json"

// AG Grid
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";

// Register AG Grid modules
ModuleRegistry.registerModules([AllCommunityModule]);

function CPIssuanceRegister() {
  const SERVER_URL = configData.serverUrl;
  const [menu, setMenu] = useState(null);
  const [issuanceData, setIssuanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const gridRef = useRef();

  // Fetch issuance data
  useEffect(() => {
    // get_issuance
    const fetchIssuanceData = async () => {
      try {
        var url = (SERVER_URL + 'analytics/get_issuances')
                const response = await fetch(url, {
                                   method: 'GET',
                                   headers: {
                                       accept: 'application/json',
                                   },
                               });
                               if (!response.ok) {
                                   throw Error(response.statusText);
                               }
                               const jsondata = await response.json();
                               if (jsondata != "") {
                                   const objdata =
                                       jsondata.map((prop, key) => {
                                           return {
                                               cpId: prop.cpId,
                                               issid: prop.issid,
                                               issName: prop.issName,
                                               issAddress: prop.issAddress,
                                               issCity: prop.issCity,
                                               issStates: prop.issStates,
                                               issCountry: prop.issCountry,
                                               issPincode: prop.issPincode,
                                               issPhoneno: prop.issPhoneno,
                                               issEmail: prop.issEmail,
                                               issCreditrating: prop.issCreditrating,
                                               issCreditratingAgency: prop.issCreditratingAgency,
                                               issAccountNumber: prop.issAccountNumber,
                                               issBankName: prop.issBankName,
                                               issIfscCode: prop.issIfscCode,
                                               cpAmount: prop.cpAmount,
                                               cpDiscountRate: prop.cpDiscountRate,
                                               cpissuedate: moment(prop.cpIssueDate).format('YYYY-MM-DD'),
                                               cpIssueDate: prop.cpIssueDate,
                                               cpMaturityDate: moment(prop.cpMaturityDate).format('YYYY-MM-DD'),//prop.cpMaturityDate,
                                               cpTenure: prop.cpTenure,
                                               cpCurrency: prop.cpCurrency,
                                               cptotalvalue: prop.cptotalvalue,
                                               cpStatus: prop.cpStatus,
                                               cpIssuancePurpose: prop.cpIssuancePurpose,
                                               cppaymentfreq: prop.cppaymentfreq,
                                               cppaymentterms: prop.cppaymentterms,
        
                                           }
                                       });
                                       setIssuanceData(objdata);
        
                                }
        
        
      } catch (error) {
        console.error("Error fetching issuance data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchIssuanceData();
  }, []);

  // Export to CSV
  const exportToCSV = () => {
    if (gridRef.current) {
      gridRef.current.api.exportDataAsCsv({
        fileName: `issuance-data-${new Date().toISOString().split("T")[0]}.csv`,
        allColumns: true,
        processCellCallback: (params) => {
          if (["amount", "fulfillmentamt"].includes(params.column.getColId()) && params.value) {
            return params.value.toString().replace(/[,]/g, "");
          }
          return params.value;
        },
      });
    }
  };

  // Filter
  const getFilteredData = () => {
    if (!statusFilter) return issuanceData;
    return issuanceData.filter((item) => item.status === statusFilter);
  };

  // Column Definitions — Adjust to match your issuance table fields
   const columnDefs = [
    // { headerName: "Issuance ID", field: "issid", sortable: true, filter: true },
    // { headerName: "Issuance Name", field: "issName", sortable: true, filter: true },
    { headerName: "CP ID", field: "cpId", sortable: true, filter: true },
    { headerName: "CP Amount", field: "cpAmount", sortable: true, filter: true },
    { headerName: "Discount Rate (%)", field: "cpDiscountRate", sortable: true, filter: true },
    { headerName: "Issue Date", field: "cpissuedate", sortable: true, filter: true },
    { headerName: "Maturity Date", field: "cpMaturityDate", sortable: true, filter: true },
    { headerName: "Tenure (Days)", field: "cpTenure", sortable: true, filter: true },
    { headerName: "Currency", field: "cpCurrency", sortable: true, filter: true },
    { headerName: "Total Value", field: "cptotalvalue", sortable: true, filter: true },
    { headerName: "Status", field: "cpStatus", sortable: true, filter: true }
  ];

  const defaultColDef = {
    sortable: true,
    filter: true,
    resizable: true,
    floatingFilter: true
  };

  // Menu handling
  const openMenu = (event) => setMenu(event.currentTarget);
  const closeMenu = () => setMenu(null);

  const handleStatusFilter = (status) => {
    setStatusFilter(status);
    closeMenu();
  };

  const clearFilter = () => {
    setStatusFilter("");
    closeMenu();
  };

  const renderMenu = (
    <Menu
      anchorEl={menu}
      anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      transformOrigin={{ vertical: "top", horizontal: "left" }}
      open={Boolean(menu)}
      onClose={closeMenu}
      keepMounted
    >
      <MenuItem onClick={() => handleStatusFilter("Active")}>Status: Active</MenuItem>
      <MenuItem onClick={() => handleStatusFilter("Completed")}>Status: Completed</MenuItem>
      <MenuItem onClick={() => handleStatusFilter("Pending")}>Status: Pending</MenuItem>
      <MenuItem onClick={() => handleStatusFilter("On Hold")}>Status: On Hold</MenuItem>
      <MenuItem onClick={() => handleStatusFilter("Cancelled")}>Status: Cancelled</MenuItem>
      <Divider sx={{ margin: "0.5rem 0" }} />
      <MenuItem onClick={clearFilter}>
        <MDTypography variant="button" color="error" fontWeight="regular">
          Remove Filter
        </MDTypography>
      </MenuItem>
    </Menu>
  );

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox my={3}>
        <MDBox display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <MDBox>
            <MDTypography variant="h4" fontWeight="medium">
              Issuance Management
            </MDTypography>
            <MDTypography variant="body2" color="text" sx={{ mt: 1 }}>
              {statusFilter ? `Showing issuances with status: ${statusFilter}` : "All issuances"} 
              ({getFilteredData().length} of {issuanceData.length} total)
            </MDTypography>
          </MDBox>
          <MDBox display="flex">
            <MDButton variant={menu ? "contained" : "outlined"} color="dark" onClick={openMenu}>
              filters&nbsp;
              <Icon>keyboard_arrow_down</Icon>
            </MDButton>
            {renderMenu}
            <MDBox ml={1}>
              <MDButton variant="outlined" color="dark" onClick={exportToCSV}>
                <Icon>description</Icon>
                &nbsp;export csv
              </MDButton>
            </MDBox>
          </MDBox>
        </MDBox>

        {loading ? (
          <MDBox display="flex" justifyContent="center" alignItems="center" minHeight="400px">
            <MDTypography variant="h6">Loading issuance data...</MDTypography>
          </MDBox>
        ) : (
          <Card>
            <MDBox className="ag-theme-quartz" sx={{ height: 1000, width: "100%", p: 2 }}>
              <AgGridReact
                ref={gridRef}
                rowData={getFilteredData()}
                columnDefs={columnDefs}
                defaultColDef={defaultColDef}
                animateRows={true}
                rowSelection={{ mode: "multiRow" }}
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

export default CPIssuanceRegister;
