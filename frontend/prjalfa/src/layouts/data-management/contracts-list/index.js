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

import { useState, useEffect, useRef } from "react";

// @mui material components
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Divider from "@mui/material/Divider";
import moment from "moment";
// Material Dashboard 3 PRO React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import configData from "config/config.js"
// Material Dashboard 3 PRO React examples
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// AG Grid
import { AgGridReact } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';

// Register AG Grid modules
ModuleRegistry.registerModules([AllCommunityModule]);

function ContractList() {
  const [menu, setMenu] = useState(null);
  const [contractData, setContractData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const gridRef = useRef();
  const [issuanceData, setIssuanceData] = useState([]);
   const SERVER_URL = configData.serverUrl;

  // Fetch contract data
  useEffect(() => {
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
                                                     cpStatus: prop.cpstatus,
                                                     cpIssuancePurpose: prop.cpIssuancePurpose,
                                                     cppaymentfreq: prop.cppaymentfreq,
                                                     cppaymentterms: prop.cppaymentterms,
                                                     cpInvname: prop.invname
              
                                                 }
                                             });
                                             setContractData(objdata);
              
                                      }
              
              
            } catch (error) {
              console.error("Error fetching issuance data:", error);
            } finally {
              setLoading(false);
            }
    };

    fetchIssuanceData();
  }, []);

  // Export to CSV function
  const exportToCSV = () => {
    if (gridRef.current) {
      gridRef.current.api.exportDataAsCsv({
        fileName: `contracts-data-${new Date().toISOString().split('T')[0]}.csv`,
        allColumns: true,
        skipColumnGroupHeaders: false,
        skipColumnHeaders: false,
        processCellCallback: (params) => {
          // Clean up formatted values for CSV export
          if (params.column.getColId() === 'amount' && params.value) {
            return params.value.toString().replace(/[,]/g, '');
          }
          if (params.column.getColId() === 'fulfillmentamt' && params.value) {
            return params.value.toString().replace(/[,]/g, '');
          }
          return params.value;
        }
      });
    }
  };

  // Filter data by status
  const getFilteredData = () => {
    if (!statusFilter) return contractData;
    return contractData.filter(contract => contract.status === statusFilter);
  };

  // Column definitions for Contract Data
  const columnDefs = [
   {
  field: 'cpId',
  headerName: 'CP ID',
  filter: 'agNumberColumnFilter',
  sortable: true,
  resizable: true,
  width: 120,
  pinned: 'left',
  tooltipField: 'cpId', // full value in tooltip
  valueFormatter: (params) => {
    if (!params.value) return '';
    const idx = params.value.indexOf('/20')+1;
    return idx !== -1 ? params.value.slice(idx) + '...' : params.value;
  }
},
    { 
      field: 'cpInvname', 
      headerName: 'Organization',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 200,
      pinned: 'left'
    },
   
    { 
      field: 'cpTenure', 
      headerName: 'Duration (Days)',
      filter: 'agNumberColumnFilter',
      sortable: true,
      resizable: true,
      width: 100,
      headerClass: 'custom-wrap-header',
  headerComponentParams: {
    template:
      '<div style="white-space: normal; line-height: 1.2; text-align: center;">Duration (Days)</div>'
  }
    },
    { 
      field: 'cpAmount', 
      headerName: 'Amount',
      filter: 'agNumberColumnFilter',
      sortable: true,
      resizable: true,
      width: 120,
      valueFormatter: params => params.value ? `${params.value.toLocaleString()}` : 'N/A'
    },
    { 
      field: 'cpCurrency', 
      headerName: 'CUR',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 100
    },
    { 
      field: 'cpissuedate', 
      headerName: 'Issued',
      filter: 'agDateColumnFilter',
      sortable: true,
      resizable: true,
      width: 120,
      valueFormatter: params => params.value ? new Date(params.value).toLocaleDateString() : 'N/A'
    },
    { 
      field: 'cpMaturityDate', 
      headerName: 'Maturity',
      filter: 'agDateColumnFilter',
      sortable: true,
      resizable: true,
      width: 120,
      valueFormatter: params => params.value ? new Date(params.value).toLocaleDateString() : 'N/A'
    },
    { 
      field: 'cptotalvalue', 
      headerName: 'Fulfillment Amount',
      filter: 'agNumberColumnFilter',
      sortable: true,
      resizable: true,
      width: 120,
      valueFormatter: params => params.value ? `${params.value.toLocaleString()}` : 'N/A'
    },
    { 
      field: 'cpCurrency', 
      headerName: 'Fulfillment CUR',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 90,
       headerClass: 'custom-wrap-header',
  headerComponentParams: {
    template:
      '<div style="white-space: normal; line-height: 1.2; text-align: center;">Fulfillment CUR</div>'
  }
    },
    { 
      field: 'cpStatus', 
      headerName: 'Status',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 120,
      cellStyle: params => {
        const status = params.value;
        switch(status) {
          case 'Issuance': return {color: '#4caf50', fontWeight: 'bold'};
          case 'Subscription': return {color: '#2196f3', fontWeight: 'bold'};
          case 'Redemption': return {color: '#ff9800', fontWeight: 'bold'};
          // case 'On Hold': return {color: '#9e9e9e', fontWeight: 'bold'};
          // case 'Cancelled': return {color: '#f44336', fontWeight: 'bold'};
          default: return {fontWeight: 'bold'};
        }
      }
    },
    // { 
    //   field: 'channelid', 
    //   headerName: 'Channel ID',
    //   filter: 'agNumberColumnFilter',
    //   sortable: true,
    //   resizable: true,
    //   width: 120
    // },
    // { 
    //   field: 'notes', 
    //   headerName: 'Notes',
    //   filter: 'agTextColumnFilter',
    //   sortable: true,
    //   resizable: true,
    //   width: 300,
    //   wrapText: true,
    //   autoHeight: true
    // }
  ];

  // Default column properties
  const defaultColDef = {
    sortable: true,
    filter: true,
    resizable: true,
    floatingFilter: true
  };

  const openMenu = (event) => setMenu(event.currentTarget);
  const closeMenu = () => setMenu(null);

  const handleStatusFilter = (status) => {
    setStatusFilter(status);
    closeMenu();
  };

  const clearFilter = () => {
    setStatusFilter('');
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
      <MenuItem onClick={() => handleStatusFilter('Issuance')}>Status: Issuance</MenuItem>
      <MenuItem onClick={() => handleStatusFilter('Subscription')}>Status: Subscription</MenuItem>
      <MenuItem onClick={() => handleStatusFilter('Redemption')}>Status: Redemption</MenuItem>
      {/* <MenuItem onClick={() => handleStatusFilter('On Hold')}>Status: On Hold</MenuItem> */}
      {/* <MenuItem onClick={() => handleStatusFilter('Cancelled')}>Status: Cancelled</MenuItem> */}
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
              CP Issuance Register
            </MDTypography>
            <MDTypography variant="body2" color="text" sx={{ mt: 1 }}>
              {statusFilter ? `Showing contracts with status: ${statusFilter}` : 'All contracts'} 
              ({getFilteredData().length} of {contractData.length} total)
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
            <MDTypography variant="h6">Loading CP data...</MDTypography>
          </MDBox>
        ) : (
          <Card>
            <MDBox className="ag-theme-quartz" sx={{ height: 1000, width: '100%', p: 2 }}>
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
      
    </DashboardLayout>
  );
}

export default ContractList;
