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
import IconButton from "@mui/material/IconButton";
import EditIcon from '@mui/icons-material/Edit';
import { useNavigate } from 'react-router-dom';

// const FormField = ({ label, type, onChange, error }) => {
//     return (
//       <div>
//         <label>{label}</label>
//         <input type={type} onChange={onChange} />
//         {error && <div style={{ color: 'red' }}>{error}</div>}
//       </div>
//     );
//   };

export default function ListUser() {
  const SERVER_URL = configData.serverUrl;
  const [rows, setRows] = useState([]);
  // const [dataTableDataList, setDataTableDataList] = useState([]);
  const [dataTableDataList, setDataTableDataList] = useState({ columns: [], rows: [], });
  const navigate = useNavigate();
  const columns = React.useMemo(
    () => [
      { Header: "id", accessor: "userid" },
      { Header: "type", accessor: "usertype" },
      { Header: "name", accessor: "username" },
      { Header: "organization", accessor: "userorgname" },
      { Header: "email", accessor: "useremail" },
      { Header: "role", accessor: "userrole" },
      { Header: "status", accessor: "userstatus" },
      {
        Header: "Actions",
        accessor: "actions",
        disableSortBy: true,
        sortable: false,
        filterable: false,
        Cell: ({ row }) => (
          <IconButton size="small" onClick={() => handleEdit(row.original)}>
            <EditIcon color="success" />
          </IconButton>
        ),
      },
    ],
    []
  );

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
  const handleEdit = (data) => {

    // alert(data.userid);
    navigate('/masters/edit-user?userid=' + data.userid, { replace: true });

  };

  async function filluserdata() {
    try {
      var url = (SERVER_URL + 'user/listuser')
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
              userid: prop.userid,
              usertype: prop.usertype,
              username: prop.username,
              userorgname: prop.userorgname,
              useremail: prop.useremail,
              userrole: prop.userrole,
              userstatus: prop.userstatus,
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
    filluserdata();
  }, []);

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>

        <Card>
          <MDBox p={3} lineHeight={1}>
            <MDTypography variant="h5" fontWeight="medium">
              List User
            </MDTypography>
            {/* <MDTypography variant="button" color="text">
              A lightweight, extendable, dependency-free javascript HTML table plugin.
            </MDTypography> */}
          </MDBox>
          <DataTable table={dataTableDataList} canSearch filename="ListUser" />
        </Card>
      </MDBox>

    </DashboardLayout>
  )

}