
import React, { useEffect, useState } from 'react';
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import FormField from "layouts/applications/wizard/components/FormField";
import MDBox from "components/MDBox";
import { TextField, Button, Container, Typography, Grid } from "@mui/material";
import Card from "@mui/material/Card";
import MDTypography from "components/MDTypography";
import DataTable from "examples/Tables/DataTable";

// const FormField = ({ label, type, onChange, error }) => {
//     return (
//       <div>
//         <label>{label}</label>
//         <input type={type} onChange={onChange} />
//         {error && <div style={{ color: 'red' }}>{error}</div>}
//       </div>
//     );
//   };

export default function ListCon() {
    const [rows, setRows] = useState([]);
    // const [dataTableDataList, setDataTableDataList] = useState([]);
    const [dataTableDataList, setDataTableDataList] = useState({columns: [],rows: [],});
    
    const columns = React.useMemo(
        () => [
            { Header: "id", accessor: "orgid"},
            { Header: "name", accessor: "orgname" },
            { Header: "trading", accessor: "tradingnm" },
            { Header: "email", accessor: "email" },
            { Header: "country", accessor: "country"},
            { Header: "pincode", accessor: "pincode"},
            { Header: "phoneno", accessor: "phoneno" },
            { Header: "website", accessor: "compwebsite"},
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
           var url = ('http://127.0.0.1:8000/organization/listorg')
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
                        orgid: prop.orgid,
                        orgname: prop.orgname,
                        tradingnm: prop.tradingnm,
                        email: prop.email,
                        country: prop.country,
                        pincode: prop.pincode,
                        phoneno: prop.phoneno,
                        compwebsite: prop.compwebsite,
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
              List Organization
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