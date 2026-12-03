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
import { useLocation } from "react-router-dom";


// const FormField = ({ label, type, onChange, error }) => {
//     return (
//       <div>
//         <label>{label}</label>
//         <input type={type} onChange={onChange} />
//         {error && <div style={{ color: 'red' }}>{error}</div>}
//       </div>
//     );
//   };

export default function InvestorReport() {
    const SERVER_URL = configData.serverUrl;
    const [rows, setRows] = useState([]);
    // const [dataTableDataList, setDataTableDataList] = useState([]);
    const [dataTableDataList, setDataTableDataList] = useState({columns: [],rows: [],});
    const location = useLocation();
    const selectedMonth = location.state?.month || null; // e.g. "2025-05"
    
    const columns = React.useMemo(
        () => [
            { Header: "id", accessor: "issid"},
            { Header: "name", accessor: "issName" },
            { Header: "cpid", accessor: "cpId",
              Cell: ({ cell }) => (
          <div style={{
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "110px"
          }} title={cell.value}>
            {cell.value.slice(cell.value.indexOf('20'))}...
          </div>
        ),
        minWidth: 120,
             },            
            { Header: "Issue Date", accessor: "cpissuedate"},
            { Header: "Maturity Date", accessor: "cpMaturityDate" },
            { Header: "Amount", accessor: "cpAmount" },
            { Header: "Discount Rate", accessor: "cpDiscountRate"},
            { Header: "Tenure", accessor: "cpTenure"},
            { Header: "Total CP Amount", accessor: "cptotalvalue"},
            { Header: "Currency", accessor: "cpCurrency"},
            // { Header: "Payment Frequency", accessor: "cppaymentfreq"},
            // { Header: "Payment Terms", accessor: "cppaymentterms"},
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
           var url = (SERVER_URL + 'issuance/listississuance')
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
                               }
                           });
                           setRows(objdata);
                          //  alert(selectedMonth);
                          //  alert(objdata[0].cpIssueDate);
                          //  alert("cpIssueDate raw:" + objdata[0].cpIssueDate + "   " + typeof objdata[0].cpIssueDate);
                          if (selectedMonth) {
                            const filtered = [];
                            for (const item of objdata) {
                              const issueMonth = moment(item.cpIssueDate, "YYYY-MM-DD HH:mm:ss").format("YYYY-MM");
                              const selected = moment(selectedMonth, ["YYYY-MM", "MMM YY"]).format("YYYY-MM");

                              if (issueMonth === selected) {
                                filtered.push(item);
                              }
                            }

                            console.log("Filtered result:", filtered);
                            addColumns(columns);
                            addRows(filtered);   // 👈 only this
                          }
                          else {
                            addColumns(columns);
                            addRows(objdata); 
                          }  
                           // alert(rows);
                           
            }
       } catch (error) {
           console.log(error);
       }


   }



    useEffect(() => {
        fillorganizationdata();
    }, [selectedMonth]);
    
    return (
        <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        
        <Card>
          <MDBox p={3} lineHeight={1}>
            <MDTypography variant="h5" fontWeight="medium">
              Issuances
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