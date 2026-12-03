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

import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";

// Material Dashboard 3 PRO React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";

// Material Dashboard 3 PRO React examples
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// AG Grid
import { AgGridReact } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';

// Project page components
import Header from "layouts/pages/profile/components/Header";

// Register AG Grid modules
ModuleRegistry.registerModules([AllCommunityModule]);

function OrganizationsList() {
  const [orgData, setOrgData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [advancedMode, setAdvancedMode] = useState(false);
  const gridRef = useRef();
  const navigate = useNavigate();

  // Fetch organization data
  useEffect(() => {
    const fetchOrgData = async () => {
      try {
        const response = await fetch('http://localhost:8000/getorgdata');
        const result = await response.json();
        if (result.status === 'success') {
          setOrgData(result.data);
        }
      } catch (error) {
        console.error('Error fetching organization data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrgData();
  }, []);

  // Export to CSV function
  const exportToCSV = () => {
    if (gridRef.current) {
      gridRef.current.api.exportDataAsCsv({
        fileName: `organization-data-${new Date().toISOString().split('T')[0]}.csv`,
        allColumns: true,
        skipColumnGroupHeaders: false,
        skipColumnHeaders: false,
        processCellCallback: (params) => {
          // Clean up formatted values for CSV export
          if (params.column.getColId() === 'annualrev' && params.value) {
            return params.value.toString().replace(/[$,M]/g, '');
          }
          if (params.column.getColId() === 'grossperfloand' && params.value) {
            return params.value.toString().replace('%', '');
          }
          return params.value;
        }
      });
    }
  };

  // Navigate to Add Organization page
  const handleAddOrganization = () => {
    navigate('/ecommerce/products/new-product');
  };

  // Navigate to Organization Details
  const handleViewOrganization = (orgId) => {
    navigate(`/data-management/organization-details?id=${encodeURIComponent(orgId)}`);
  };

  // Make function globally available for AG Grid buttons
  React.useEffect(() => {
    window.handleViewOrg = handleViewOrganization;
    return () => {
      delete window.handleViewOrg;
    };
  }, [navigate]);

  // Column definitions for Basic Grid
  const basicColumnDefs = [
    { 
      field: 'orgname', 
      headerName: 'Organization Name',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 200
    },
    { 
      field: 'tradingnm', 
      headerName: 'Trading Name',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 180
    },
    { 
      field: 'email', 
      headerName: 'Email',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 250
    },
    { 
      field: 'city', 
      headerName: 'City',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 120
    },
    { 
      field: 'country', 
      headerName: 'Country',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 130
    },
    { 
      field: 'annualrev', 
      headerName: 'Annual Revenue',
      filter: 'agNumberColumnFilter',
      sortable: true,
      resizable: true,
      width: 150,
      valueFormatter: params => params.value ? `$${params.value.toLocaleString()}M` : 'N/A'
    },
    { 
      field: 'status', 
      headerName: 'Status',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 100,
      cellStyle: params => {
        return params.value === 'Active' ? {color: '#4caf50', fontWeight: 'bold'} : {color: '#f44336', fontWeight: 'bold'};
      }
    }
  ];

  // Column definitions for Advanced Grid (Community features only)
  const advancedColumnDefs = [
    { 
      field: 'orgid', 
      headerName: 'Org ID',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 140
    },
    { 
      field: 'orgname', 
      headerName: 'Organization Name',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 200
    },
    { 
      field: 'tradingnm', 
      headerName: 'Trading Name',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 180
    },
    { 
      field: 'email', 
      headerName: 'Email',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 250
    },
    { 
      field: 'address', 
      headerName: 'Address',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 200
    },
    { 
      field: 'city', 
      headerName: 'City',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 120
    },
    { 
      field: 'state', 
      headerName: 'State',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 120
    },
    { 
      field: 'country', 
      headerName: 'Country',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 130
    },
    { 
      field: 'phoneno', 
      headerName: 'Phone',
      filter: 'agNumberColumnFilter',
      sortable: true,
      resizable: true,
      width: 140,
      valueFormatter: params => params.value ? params.value.toString() : 'N/A'
    },
    { 
      field: 'compwebsite', 
      headerName: 'Website',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 180
    },
    { 
      field: 'regno', 
      headerName: 'Registration No',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 150
    },
    { 
      field: 'noofyrsinop', 
      headerName: 'Years in Operation',
      filter: 'agNumberColumnFilter',
      sortable: true,
      resizable: true,
      width: 150
    },
    { 
      field: 'annualrev', 
      headerName: 'Annual Revenue (M)',
      filter: 'agNumberColumnFilter',
      sortable: true,
      resizable: true,
      width: 180,
      valueFormatter: params => params.value ? `$${params.value.toLocaleString()}M` : 'N/A'
    },
    { 
      field: 'coresector', 
      headerName: 'Core Sector',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 180
    },
    { 
      field: 'grossvalloandis', 
      headerName: 'Gross Value Loan (M)',
      filter: 'agNumberColumnFilter',
      sortable: true,
      resizable: true,
      width: 180,
      valueFormatter: params => params.value ? `$${params.value.toLocaleString()}M` : 'N/A'
    },
    { 
      field: 'grossperfloand', 
      headerName: 'Gross Perf Loan (%)',
      filter: 'agNumberColumnFilter',
      sortable: true,
      resizable: true,
      width: 170,
      valueFormatter: params => params.value ? `${params.value}%` : 'N/A'
    },
    { 
      field: 'currsizeloan', 
      headerName: 'Current Loan Size (M)',
      filter: 'agNumberColumnFilter',
      sortable: true,
      resizable: true,
      width: 180,
      valueFormatter: params => params.value ? `$${params.value.toLocaleString()}M` : 'N/A'
    },
    { 
      field: 'expfundingamt', 
      headerName: 'Expected Funding (M)',
      filter: 'agNumberColumnFilter',
      sortable: true,
      resizable: true,
      width: 180,
      valueFormatter: params => params.value ? `$${params.value.toLocaleString()}M` : 'N/A'
    },
    { 
      field: 'status', 
      headerName: 'Status',
      filter: 'agTextColumnFilter',
      sortable: true,
      resizable: true,
      width: 100,
      cellStyle: params => {
        return params.value === 'Active' ? {color: '#4caf50', fontWeight: 'bold'} : {color: '#f44336', fontWeight: 'bold'};
      }
    }
  ];

  // Default column properties
  const defaultColDef = {
    sortable: true,
    filter: true,
    resizable: true,
    floatingFilter: true
  };

  return (
    <DashboardLayout>
      <MDBox width="calc(100% - 48px)" position="absolute" top="1.75rem">
        <DashboardNavbar light absolute />
      </MDBox>
      <Header />
      <MDBox pb={3}>
        <Grid container alignItems="center">
          <Grid item xs={12} md={8}>
            <MDBox mb={1}>
              <MDTypography variant="h5">Organization Data Management</MDTypography>
            </MDBox>
            <MDBox mb={2}>
              <MDTypography variant="body2" color="text">
                Comprehensive view of all onboarded organizations with advanced filtering and analysis capabilities. 
                Data includes financial metrics, operational details, and current status.
              </MDTypography>
            </MDBox>
          </Grid>
          <Grid item xs={12} md={4} sx={{ textAlign: "right" }}>
            <MDButton 
              variant={advancedMode ? "contained" : "outlined"} 
              color="primary" 
              sx={{ mr: 1 }}
              onClick={() => setAdvancedMode(!advancedMode)}
            >
              <Icon>settings</Icon>&nbsp; {advancedMode ? 'Basic Mode' : 'Advanced View'}
            </MDButton>
            <MDButton 
              variant="gradient" 
              color="info" 
              sx={{ mr: 1 }}
              onClick={exportToCSV}
            >
              <Icon>download</Icon>&nbsp; Export CSV
            </MDButton>
            <MDButton 
              variant="gradient" 
              color="success"
              onClick={handleAddOrganization}
            >
              <Icon>add</Icon>&nbsp; Add Organization
            </MDButton>
          </Grid>
        </Grid>

        {loading ? (
          <MDBox display="flex" justifyContent="center" alignItems="center" minHeight="400px">
            <MDTypography variant="h6">Loading organization data...</MDTypography>
          </MDBox>
        ) : (
          <MDBox mt={4}>
            {!advancedMode ? (
              /* Basic AG Grid */
              <Card>
                  
                  <MDBox className="ag-theme-quartz" sx={{ height: 700, width: '100%' }}>
                    <AgGridReact
                      ref={gridRef}
                      theme="legacy"
                      rowData={orgData}
                      columnDefs={basicColumnDefs}
                      defaultColDef={defaultColDef}
                      animateRows={true}
                      // rowSelection={{ mode: 'multiRow' }}
                      pagination={true}
                      paginationPageSize={20}
                      suppressMenuHide={true}
                    />

                </MDBox>
              </Card>
            ) : (
              /* Advanced AG Grid with Community Features */
              <Card>
                <MDBox p={3}>
                  <MDBox mb={3}>
                    <MDTypography variant="h6" fontWeight="medium">
                      Advanced Data Grid - Complete Dataset
                    </MDTypography>
                    <MDTypography variant="body2" color="text" sx={{ mt: 1 }}>
                      Complete organization dataset with all available fields, advanced filtering, and sorting capabilities.
                    </MDTypography>
                  </MDBox>
                  <MDBox className="ag-theme-quartz" sx={{ height: 700, width: '100%' }}>
                    <AgGridReact
                      ref={gridRef}
                      theme="legacy"
                      rowData={orgData}
                      columnDefs={advancedColumnDefs}
                      defaultColDef={defaultColDef}
                      animateRows={true}
                      // rowSelection={{ mode: 'multiRow' }}
                      pagination={true}
                      paginationPageSize={20}
                      suppressMenuHide={true}
                    />
                  </MDBox>
                </MDBox>
              </Card>
            )}
          </MDBox>
        )}
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default OrganizationsList;
