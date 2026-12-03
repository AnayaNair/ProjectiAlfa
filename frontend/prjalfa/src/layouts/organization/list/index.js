import React, { useEffect, useState } from 'react';
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import FormField from "layouts/applications/wizard/components/FormField";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";

import { TextField, Button, Container, Typography, Grid } from "@mui/material";
import Card from "@mui/material/Card";
import MDTypography from "components/MDTypography";
import DataTable from "examples/Tables/DataTable";
import configData from "config/config.js"
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import IconButton from "@mui/material/IconButton";
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit'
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

export default function ListOrg() {
    const SERVER_URL = configData.serverUrl;
    const navigate = useNavigate();
    const [rows, setRows] = useState([]);
    // const [dataTableDataList, setDataTableDataList] = useState([]);
    const [dataTableDataList, setDataTableDataList] = useState({columns: [],rows: [],});
    const storedValue = localStorage.getItem("authenticated");
    let logindata = {};
    if (storedValue && isJsonString(storedValue)) {
        logindata = JSON.parse(storedValue);
    }
    
    const [showErrors, setShowErrors] = useState({});
    const [errorId, setErrorId] = useState('ERR001');
    const [errorDesc, setErrorDesc] = useState('');


    function isJsonString(str) {
        try {
            JSON.parse(str);
            return true;
        } catch (e) {
            return false;
        }
    }
    const columns = React.useMemo(
        () => [
            { Header: "id", accessor: "orgid", Cell: ({ cell }) => (
          <div style={{
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "120px"
          }} title={cell.value}>
            {cell.value.slice(cell.value.indexOf('20'))}...
          </div>
        ),  },
            { Header: "name", accessor: "orgname", Cell: ({ cell }) => (
          <div style={{
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "120px"
          }} title={cell.value}>
            {cell.value}
          </div>
        ), },
            { Header: "trading", accessor: "tradingnm", Cell: ({ cell }) => (
          <div style={{
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "110px"
          }} title={cell.value}>
            {cell.value}
          </div>
        ), },
         { Header: "email", accessor: "email", Cell: ({ cell }) => (
          <div style={{
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "80px"
          }} title={cell.value}>
            {cell.value}
          </div>
        ), },
            // { Header: "email", accessor: "email" },
            { Header: "country", accessor: "country"},
            { Header: "pincode", accessor: "pincode"},
            { Header: "phoneno", accessor: "phoneno" },
            { Header: "website", accessor: "compwebsite", Cell: ({ cell }) => (
          <div style={{
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "120px"
          }} title={cell.value}>
            {cell.value}
          </div>
        ),},
             {
        Header: "Actions",
        accessor: "actions",
        disableSortBy: true,
        sortable: false,
        filterable: false,
        Cell: ({ row }) => (
          <div>
          <IconButton size="small" color="inherit" onClick={() => handleView(row.original)}>
            <VisibilityIcon color="info" />
          </IconButton>
          
            <IconButton size="small" onClick={() => handleEdit(row.original)}>
              <EditIcon color="success" />
            </IconButton>
          

        </div>
          
        ),
      },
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


const handleView = (data) => {
    // setDialogType('view');
    // setClickedRow(data);
    // setOpenDialog(true);
    navigate('/organization/profile?orgid=' +  data.orgid, { replace: true });

  };

  const handleEdit = (data) => {
    navigate('/organization/edit?orgid=' + data.orgid, { replace: true });

  };


   async function fillorganizationdata()
   {
       try {
           var url = (SERVER_URL + 'organization/listorg')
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

    const createerrorid = async () => {
        try {
            var url = (SERVER_URL + 'errorrecord/geterrorid')
            // alert(url);
            const response = await fetch(url, { method: 'GET' })
                .then(data => data.json()) // Parsing the data into a JavaScript object
                .then(json => {
                    JSON.stringify(json);
                    var errid = 0;
                    errid = json;
                    if (errid > 0) {
                        const threeDigitNum = (errid < 100 ? '0' + (errid < 10 ? '0' : '') : '') + errid;
                        var newerrid = "ERR" + threeDigitNum;
                        setErrorId(newerrid);
                    };
                }
                )
            if (!response.ok) {
                throw Error(response.statusText);
            }
        } catch (error) {
            console.log(error);
        }
    }
    const saveerror = async () => {
        // alert(logindata.userName)
        try {
            // http://127.0.0.1:8000/issuance/createissuer?issid=ISS6465&issName=ANC%20Ltd.&issAddress=Mumbai&issCity=Thane&issStates=Maharashtra&issCountry=India&issPincode=545454&issPhoneno=75454&issEmail=xcv%40it.com&issCreditrating=AA&issCreditratingAgency=CRISIL&issAccountNumber=554545&issBankName=HDFC&issIfscCode=54524524&cpId=CP%2FISS%2FREQ%2F2024-25%2F001&cpAmount=100000000&cpDiscountRate=6.5&cpIssueDate=01%2F01%2F2025&cpMaturityDate=01%2F01%2F2026&cpTenure=91&cpCurrency=USD&cpIssuancePurpose=Working%20Czpital&cptotalvalue=101625000&cppaymentfreq=Bullet&cppaymentterms=At%20Maturity
            var url = (SERVER_URL + 'errorrecord/createerrorrecord?errorid=' + errorId + '&errordesc=' + errorDesc + '&errorpage=OrganizationList&username=' + logindata.userName
               )
            //   alert(url);
            const response = await fetch(url, { method: 'PUT' })
                .then(data => data.json()) // Parsing the data into a JavaScript object
                .then(json => {
                    JSON.stringify(json);
                    alert("Error Request created with ErrorId " + json);
                    setErrorDesc('');
                    createerrorid();
                    
                }
                )
            if (!response.ok) {
                throw Error(response.statusText);
            }
        } catch (error) {
            console.log(error);
        }
    }


  useEffect(() => {
    const user = sessionStorage.getItem("userEmail");
    if (!user) {
      navigate("/authentication/sign-in/cover", { replace: true });
    }
  }, []);

    useEffect(() => {
        fillorganizationdata();
        createerrorid();
    }, []);
    
    return (
        <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        
        <Card>
          {/* <MDBox p={3} lineHeight={1}>
            <MDTypography variant="h5" fontWeight="medium">
              List Organization
            </MDTypography>
           
          </MDBox> */}
          <MDBox mt={3} mb={5} mx={2} textAlign="left">
                      <MDBox color="white" bgColor="info" variant="gradient" borderRadius="lg" shadow="lg" opacity={1} p={2}>
                        List Organization
                      </MDBox>
                    </MDBox>
          <DataTable table={dataTableDataList} canSearch filename="ListOrganization" />
        </Card>
      </MDBox>
      {/*Error window=========================================*/}

      <Grid item xs={12} sm={7}>
                                            <MDTypography
                                                // component={Link}
                                                variant="button"
                                                // color={colorred}
                                                // to={route}
                                                style={{ color: "red" }}
                                                
                                                sx={{
                                                    lineHeight: 0,
                                                    transition: "all 0.2s cubic-bezier(.34,1.61,.7,1.3)",
                                                    p: 0.5,

                                                    "&:hover, &:focus": {
                                                        transform: "translateX(5px)",
                                                    },

                                                }}
                                            >                                                
                                                Report a Bug
                                              
                                                <IconButton size="small" aria-label="close" color="inherit" onClick={(e) => {
                                                    if (showErrors ==  true) {
                                                        setShowErrors(false)
                                                    } else {
                                                        setShowErrors(true)

                                                    }

                                                    }}>
                                                            {showErrors === true ? (<KeyboardArrowUpIcon />) : (<KeyboardArrowDownIcon />)}
                                                </IconButton>
                                                {/* <Icon color="inherit" sx={{ m: 0.5 }}>
                                                    ArrowDropDownIcon
                                                </Icon> */}
                                            </MDTypography>
                                        </Grid>


                                        {showErrors == true ? (
                                        <MDBox
                                            component="li"
                                            display="flex"
                                            justifyContent="space-between"
                                            alignItems="flex-start"
                                            bgColor={"grey-100"}
                                            borderRadius="lg"
                                            p={2}
                                            mt={2}
                                        >
                                            <Grid container spacing={3}>

                                                <Grid item xs={12} sm={3}>
                                                    <FormField
                                                        type="text"
                                                        label="Bug Id"
                                                        name="errorId"
                                                        disabled
                                                        value={errorId}
                                                        placeholder={errorId.placeholder}
                                                        // error={errors.errorId}
                                                        onChange={(e) => { setErrorId(e.target.value); }}
                                                    />
                                                </Grid>
                                                <Grid item xs={12} sm={7}>

                                                    <FormField
                                                        type="text"
                                                        label="Bug Description"
                                                        name="errorDesc"
                                                        value={errorDesc}
                                                        // placeholder={errorDesc.placeholder}
                                                        // error={errorDesc.errorId}
                                                        onChange={(e) => { setErrorDesc(e.target.value); }}
                                                    />
                                                </Grid>
                                                {/* <Grid item xs={12} sm={1}></Grid> */}
                                                <Grid item xs={12} sm={1}>
                                                    <MDButton variant="gradient" color="primary"
                                                    onClick={(e) => { saveerror();
                                                    }}>
                                                        save
                                                    </MDButton>
                                                </Grid>
                                                
                                            </Grid>

                                        </MDBox>
                                        ) : (null)}

                                        {/*Error window=========================================*/}
    </DashboardLayout>
    )

}