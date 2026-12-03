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

export default function InvestorPortfolioReport() {
  const SERVER_URL = configData.serverUrl;
  const location = useLocation();
  const investor = location.state?.investor;

  const [dataTableDataList, setDataTableDataList] = useState({
    columns: [],
    rows: [],
  });

  const columns = [
    { Header: "Investor", accessor: "invname" },
    { Header: "CP ID", accessor: "cpid" },
    { Header: "Issue Date", accessor: "cpissuedate" },
    { Header: "Maturity Date", accessor: "cpmaturitydate" },
    { Header: "CP Amount", accessor: "cpamount" },
    { Header: "Discount Rate", accessor: "cpdiscountrate" },
    { Header: "Tenure", accessor: "cptenure" },
    { Header: "Currency", accessor: "cpcurrency" },
    { Header: "Subscribed Amount", accessor: "subscribed_amount" }
  ];

  // Fetch investor-specific CP data
  const fetchInvestorData = async () => {
    try {
      const res = await fetch(
        `${SERVER_URL}analytics/investor_portfolio_report?investor=${investor}`
      );
      const json = await res.json();

      if (json.records) {
        const formattedRows = json.records.map((row) => ({
          invname: row.invname,
          cpid: row.cpid,
          cpissuedate: moment(row.cpissuedate).format("DD/MM/YYYY"),
          cpmaturitydate: moment(row.cpmaturitydate).format("DD/MM/YYYY"),
          cpamount: row.cpamount,
          cpdiscountrate: row.cpdiscountrate,
          cptenure: row.cptenure,
          cpcurrency: row.cpcurrency,
          subscribed_amount: row.subscribed_amount,
        }));

        setDataTableDataList({
          columns: columns,
          rows: formattedRows,
        });
      }
    } catch (error) {
      console.error("Error fetching investor report:", error);
    }
  };

  useEffect(() => {
    if (investor) fetchInvestorData();
  }, [investor]);

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Card>
          <MDBox p={3}>
            <MDTypography variant="h5" fontWeight="medium">
              Investor Portfolio Report – {investor}
            </MDTypography>
          </MDBox>
          <DataTable table={dataTableDataList} canSearch />
        </Card>
      </MDBox>
    </DashboardLayout>
  );
}
