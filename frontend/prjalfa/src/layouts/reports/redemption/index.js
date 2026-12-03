import React, { useEffect, useState } from 'react';
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import FormField from "layouts/applications/wizard/components/FormField";
import MDBox from "components/MDBox";
import { TextField, Button, Container, Typography, Grid } from "@mui/material";
import Card from "@mui/material/Card";
import MDTypography from "components/MDTypography";
import DataTable from "examples/Tables/DataTable";
import configData from "config/config.js"
import moment from "moment";


// const FormField = ({ label, type, onChange, error }) => {
//     return (
//       <div>
//         <label>{label}</label>
//         <input type={type} onChange={onChange} />
//         {error && <div style={{ color: 'red' }}>{error}</div>}
//       </div>
//     );
//   };

export default function ListRedemption() {
    const SERVER_URL = configData.serverUrl;
    const [rows, setRows] = useState([]);
    // const [dataTableDataList, setDataTableDataList] = useState([]);
    const [dataTableDataList, setDataTableDataList] = useState({columns: [],rows: [],});
    
    const columns = React.useMemo(
        () => [
            { Header: "id", accessor: "redid"},
            { Header: "cpid", accessor: "cpId" },            
            { Header: "Red Date", accessor: "reddate" },
            { Header: "Maturity Date", accessor: "cpMaturityDate" },
            { Header: "Total CP Amount", accessor: "cptotalvalue"},
            { Header: "Currency", accessor: "cpCurrency"},
            { Header: "Red Amount", accessor: "redamount"},
            { Header: "Final Amount", accessor: "redfinamount"},
            { Header: "Type", accessor: "redtype"},

            // {
            //     Header: "Actions",
            //     accessor: "actions",
            //     width: 120,
            //     maxwidth: 180,
            //     disableSortBy: true,
            //     sortable: false,
            //     filterable: false,
            // },
        ],
        []
    )
    const addColumns = (newColumns) => {
        setDataTableDataList((prevDatatable) => ({
          ...prevDatatable,
          columns: newColumns,
        }));
      };
    
      const addRows = (newRows) => {
        setDataTableDataList((prevDatatable) => ({
          ...prevDatatable,
          rows: newRows,
        }));
      };


   async function fillorganizationdata()
   {
       try {
           var url = (SERVER_URL + 'reports/listredemption')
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
                                   issid: prop.issid,
                                   issName: prop.issName,
                                   issBankName: prop.issBankName,
                                   cpId: prop.cpId,
                                   cpAmount: prop.cpAmount,
                                   cpDiscountRate: prop.cpDiscountRate,
                                   cpissuedate: moment(prop.cpIssueDate).format('DD/MM/yyyy'),
                                   cpIssueDate: prop.cpIssueDate,
                                   cpMaturityDate: moment(prop.cpMaturityDate).format('DD/MM/yyyy'),//prop.cpMaturityDate,
                                   cpTenure: prop.cpTenure,
                                   cpCurrency: prop.cpCurrency,
                                   cptotalvalue: prop.cptotalvalue,
                                   cppaymentfreq: prop.cppaymentfreq,
                                   cppaymentterms: prop.cppaymentterms,
                                   cpstatus: prop.cpstatus,
                                   redid: prop.redid,
                                   redamount: prop.redamount,
                                   reddate: prop.reddate,
                                   redstatus: prop.redstatus,
                                   redpenalty: prop.redpenalty,
                                   redfinamount: prop.redfinamount,
                                   redtransferinvid: prop.redtransferinvid,
                                   redtransferamt: prop.redtransferamt,
                                   redtransfercpid: prop.redtransfercpid,
                                   redtype: prop.redtype,
                                   redmaturitydate: prop.redmaturitydate,
                               }
                           });
           
                           setRows(objdata);
                           // alert(rows);
                           addColumns(columns);
                           addRows(objdata);
            }
       } catch (error) {
           console.log(error);
       }


   }



    useEffect(() => {
        fillorganizationdata();
    }, []);
    
    return (
        <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        
        <Card>
          <MDBox p={3} lineHeight={1}>
            <MDTypography variant="h5" fontWeight="medium">
              Redemptions
            </MDTypography>
            {/* <MDTypography variant="button" color="text">
              A lightweight, extendable, dependency-free javascript HTML table plugin.
            </MDTypography> */}
          </MDBox>
          <DataTable table={dataTableDataList} canSearch />
        </Card>
      </MDBox>
      
    </DashboardLayout>
    )

}