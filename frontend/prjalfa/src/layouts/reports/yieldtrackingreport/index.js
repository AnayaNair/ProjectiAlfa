import React, { useEffect, useState } from "react";
import { Card } from "@mui/material";
import { useLocation } from "react-router-dom";
import moment from "moment";
import configData from "config/config.js";

import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DataTable from "examples/Tables/DataTable";

export default function YieldTrackingReport() {
  const SERVER_URL = configData.serverUrl;
  const location = useLocation();
  const selectedMonth = location.state?.month;

  const [dataTableDataList, setDataTableDataList] = useState({
    columns: [],
    rows: [],
  });

  const columns = [
    { Header: "CP ID", accessor: "cpid" },
    { Header: "Issue Date", accessor: "cpissuedate" },
    { Header: "Maturity Date", accessor: "cpmaturitydate" },
    { Header: "Amount", accessor: "cpamount" },
    { Header: "Discount Rate", accessor: "cpdiscountrate" },
    { Header: "Tenure", accessor: "cptenure" },
    { Header: "Currency", accessor: "cpcurrency" },
  ];

  useEffect(() => {
    if (!selectedMonth) return;

    async function fetchReport() {
      try {
        const response = await fetch(
          `${SERVER_URL}analytics/yield_tracking_report?month=${selectedMonth}`
        );
        const json = await response.json();

        setDataTableDataList({
          columns,
          rows: json.records || [],
        });

      } catch (err) {
        console.error("Failed to load yield tracking report:", err);
      }
    }

    fetchReport();
  }, [selectedMonth]);

  return (
    <DashboardLayout>
      <DashboardNavbar />

      <MDBox pt={6} pb={3}>
        <Card>
          <MDBox p={3} lineHeight={1}>
            <MDTypography variant="h5" fontWeight="medium">
              Yield Tracking Report ({selectedMonth})
            </MDTypography>
          </MDBox>

          <DataTable table={dataTableDataList} canSearch />
        </Card>
      </MDBox>

    </DashboardLayout>
  );
}
