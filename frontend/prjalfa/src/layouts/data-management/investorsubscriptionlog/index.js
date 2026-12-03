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

function InvestorSubscriptionLog() {
  const [loading, setLoading] = useState(true);
  const [subscriptionData, setSubscriptionData] = useState([]);
  const gridRef = useRef();
  const SERVER_URL = configData.serverUrl;

  useEffect(() => {
    const fetchSubscriptions = async () => {
      try {
        const url = SERVER_URL + "reports/listsubscription";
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
              investor: prop.invname,
              subscribedAmt: prop.invsubamt,             
              subscriptionDate: moment(prop.invsubdate).format("YYYY-MM-DD"),              
              issuer: prop.issName,
              cpAmount: prop.cpAmount,
              rate: prop.cpDiscountRate,
              tenure: prop.cpTenure,
              cptotalvalue: prop.cptotalvalue,
              currency: prop.cpCurrency,
            };
          });

          // Sort by subscription date
          objdata.sort(
            (a, b) =>
              new Date(b.subscriptionDate).getTime() -
              new Date(a.subscriptionDate).getTime()
          );
            setSubscriptionData(objdata);
            //don't delete required code
            // const objdata = jsondata.map((prop) => {
            //     let derivedStatus = "Subscription";

            //     if (prop.subscribedAmount === 0) {
            //         derivedStatus = "Pending";
            //     } else if (prop.subscribedAmount < prop.cpAmount) {
            //         derivedStatus = "Partially Subscribed";
            //     } else if (prop.subscribedAmount === prop.cpAmount) {
            //         derivedStatus = "Fully Subscribed";
            //     }

            //     return {
            //         cpId: prop.cpId,
            //         investor: prop.invName || prop.investorName,
            //         subscribedAmt: prop.subscribedAmount,
            //         currency: prop.currency || prop.cpCurrency,
            //         subscriptionDate: moment(prop.subscriptionDate).format("YYYY-MM-DD"),
            //         tenure: prop.cpTenure,
            //         issuer: prop.issName,
            //         status: derivedStatus, // 👈 derived status
            //     };
            // });
        }
      } catch (err) {
        console.error("Error fetching subscription log:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscriptions();
  }, []);

  // Column definitions
  const columnDefs = [
    {
      field: "cpId",
      headerName: "CP ID",
      width: 200,
      pinned: "left",
    },
    { field: "investor", headerName: "Investor", width: 220 },
    {
      field: "subscribedAmt",
      headerName: "Subscribed Amount",
      width: 160,
      valueFormatter: (params) =>
        params.value ? params.value.toLocaleString() : "N/A",
    },
    { field: "currency", headerName: "CUR", width: 100 },
    {
      field: "subscriptionDate",
      headerName: "Date",
      width: 140,
    },
    { field: "issuer", headerName: "Issuer", width: 200 },    
    { field: "tenure", headerName: "Tenure (Days)", width: 120 },
    
//     {
//   field: "status",
//   headerName: "Status",
//   width: 160,
//   cellStyle: (params) => {
//     switch (params.value) {
//       case "Fully Subscribed":
//         return { color: "#4caf50", fontWeight: "bold" };
//       case "Partially Subscribed":
//         return { color: "#ff9800", fontWeight: "bold" };
//       case "Pending":
//         return { color: "#f44336", fontWeight: "bold" };
//       default:
//         return { fontWeight: "bold" };
//     }
//   },
    // {
    //   field: "status",
    //   headerName: "Status",
    //   width: 120,
    //   cellStyle: (params) => {
    //     const status = params.value;
    //     switch (status) {
    //       case "Active":
    //         return { color: "#4caf50", fontWeight: "bold" };
    //       case "Pending":
    //         return { color: "#ff9800", fontWeight: "bold" };
    //       case "Cancelled":
    //         return { color: "#f44336", fontWeight: "bold" };
    //       default:
    //         return { fontWeight: "bold" };
    //     }
    //   },
    // },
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
        fileName: `investor-subscriptions-${new Date()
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
              Investor Subscription Log
            </MDTypography>
            <MDTypography variant="body2" color="text" sx={{ mt: 1 }}>
              All investor subscriptions ({subscriptionData.length} records)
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
            <MDTypography variant="h6">
              Loading subscription log...
            </MDTypography>
          </MDBox>
        ) : (
          <Card>
            <MDBox
              className="ag-theme-quartz"
              sx={{ height: 800, width: "100%", p: 2 }}
            >
              {/* <AgGridReact
                ref={gridRef}
                rowData={subscriptionData}
                columnDefs={columnDefs}
                defaultColDef={defaultColDef}
                animateRows={true}
                pagination={true}
                paginationPageSize={25}
              /> */}
              <AgGridReact
                ref={gridRef}
                theme="legacy"
                rowData={subscriptionData}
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

export default InvestorSubscriptionLog;
