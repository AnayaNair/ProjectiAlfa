import React, { useEffect, useState } from "react";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import MDBox from "components/MDBox";
import Card from "@mui/material/Card";
import MDTypography from "components/MDTypography";
import DataTable from "examples/Tables/DataTable";
import configData from "config/config.js";
import { useLocation } from "react-router-dom";

export default function OrganizationList() {
    const SERVER_URL = configData.serverUrl;
    const [dataTableDataList, setDataTableDataList] = useState({
        columns: [],
        rows: [],
    });
    const location = useLocation();
    const selectedCountry = location.state?.country || null; // optional chaining
    // ✅ Define organization table columns
    const columns = React.useMemo(
        () => [
            {
                Header: "id", accessor: "orgid", Cell: ({ cell }) => (
                    <div style={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        maxWidth: "120px"
                    }} title={cell.value}>
                        {cell.value.slice(cell.value.indexOf('20'))}...
                    </div>
                ),
            },
            {
                Header: "name", accessor: "orgname", Cell: ({ cell }) => (
                    <div style={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        maxWidth: "120px"
                    }} title={cell.value}>
                        {cell.value}
                    </div>
                ),
            },
            {
                Header: "address", accessor: "address", Cell: ({ cell }) => (
                    <div style={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        maxWidth: "110px"
                    }} title={cell.value}>
                        {cell.value}
                    </div>
                ),
            },
            {
                Header: "email", accessor: "email", Cell: ({ cell }) => (
                    <div style={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        maxWidth: "80px"
                    }} title={cell.value}>
                        {cell.value}
                    </div>
                ),
            },
            // { Header: "email", accessor: "email" },
            { Header: "country", accessor: "country" },
            { Header: "pincode", accessor: "pincode" },
            { Header: "phoneno", accessor: "phoneno" },
            {
                Header: "website", accessor: "compwebsite", Cell: ({ cell }) => (
                    <div style={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        maxWidth: "120px"
                    }} title={cell.value}>
                        {cell.value}
                    </div>
                ),
            },

        ],
        []
    )

    const addColumns = (newColumns) => {
        setDataTableDataList((prev) => ({
            ...prev,
            columns: newColumns,
        }));
    };

    const addRows = (newRows) => {
        setDataTableDataList((prev) => ({
            ...prev,
            rows: newRows,
        }));
    };

    // ✅ Fetch organizations
    async function fillOrganizationData() {
  try {
    const url = `${SERVER_URL}organization/listorg`;
    const response = await fetch(url, {
      method: "GET",
      headers: { accept: "application/json" },
    });

    if (!response.ok) throw Error(response.statusText);

    let jsondata = await response.json();

    if (selectedCountry) {
      jsondata = jsondata.filter(org => org.country === selectedCountry);
    }

    if (jsondata && jsondata.length > 0) {
      const objdata = jsondata.map((prop) => ({
        orgid: prop.orgid,
        orgname: prop.orgname,
        tradingnm: prop.tradingnm,
        address: prop.address,
        email: prop.email,
        country: prop.country,
        pincode: prop.pincode,
        phoneno: prop.phoneno,
        compwebsite: prop.compwebsite,
      }));

      addColumns(columns);
      addRows(objdata);
    }
  } catch (error) {
    console.log("Error loading organizations:", error);
  }
}

  useEffect(() => {
  fillOrganizationData();
}, [selectedCountry]);

    return (
        <DashboardLayout>
            <DashboardNavbar />
            <MDBox pt={6} pb={3}>
                <Card>
                    <MDBox p={3} lineHeight={1}>
                        <MDTypography variant="h5" fontWeight="medium">
                            Organizations
                        </MDTypography>
                    </MDBox>
                    <DataTable table={dataTableDataList} canSearch filename="OrganizationReport" />
                </Card>
            </MDBox>
        </DashboardLayout>
    );
}
