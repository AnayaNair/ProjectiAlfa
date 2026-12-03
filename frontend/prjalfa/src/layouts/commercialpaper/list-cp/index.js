
import React, { useEffect, useState } from 'react';
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import FormField from "layouts/applications/wizard/components/FormField";
import MDBox from "components/MDBox";
import { TextField, Button, Container, Typography, Grid } from "@mui/material";
import Card from "@mui/material/Card";
import MDTypography from "components/MDTypography";
import DataTable from "examples/Tables/DataTable";
import moment from "moment";
import configData from "config/config.js"
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import IconButton from "@mui/material/IconButton";
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit'
import HandshakeIcon from '@mui/icons-material/Handshake';
import EditNoteIcon from '@mui/icons-material/EditNote';
import MDButton from "components/MDButton";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,

} from "@mui/material";
import { CheckCircle, Cancel, Archive, ErrorOutline } from "@mui/icons-material";
import { useNavigate } from 'react-router-dom';
import CircularProgress from "@mui/material/CircularProgress";
import ProgressModal from 'customcomponents/progressmodal';


// const FormField = ({ label, type, onChange, error }) => {
//     return (
//       <div>
//         <label>{label}</label>
//         <input type={type} onChange={onChange} />
//         {error && <div style={{ color: 'red' }}>{error}</div>}
//       </div>
//     );
//   };

export default function ListCP() {
  const SERVER_URL = configData.serverUrl;
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [dialogType, setDialogType] = React.useState('');
  // const [dataTableDataList, setDataTableDataList] = useState([]);
  const [dataTableDataList, setDataTableDataList] = useState({ columns: [], rows: [], });
  // const logindata = localStorage.getItem("authenticated") || {} ;
  const storedValue = localStorage.getItem("authenticated");
  let logindata = {};
  if (storedValue && isJsonString(storedValue)) {
    logindata = JSON.parse(storedValue);
  }
  // const logindata = JSON.parse(localStorage.getItem("authenticated") || {
  //     userEmail: "anair@it.com",
  //     userName: "Anaya Nairsss",
  //     rolename: "Admin"
  //     } );
  const [showErrors, setShowErrors] = useState({});
  const [errorId, setErrorId] = useState('ERR001');
  const [errorDesc, setErrorDesc] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedSubStatus, setSelectedSubStatus] = useState('');
  const [selectedRedStatus, setSelectedRedStatus] = useState('');
  const [clickedRow, setClickedRow] = useState({});
  const [clickedCell, setClickedCell] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [progressMessage, setProgressMessage] = useState("Processing...");

  function isJsonString(str) {
    try {
      JSON.parse(str);
      return true;
    } catch (e) {
      return false;
    }
  }


  const formatValue = (value) => {
    const numericValue = value.replace(/[^0-9.]/g, ''); // Remove non-numeric characters
    var formattedValue = numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ','); // Format every 3 numbers
    if (formattedValue == '') { formattedValue = 0 }
    formattedValue = '$' + formattedValue;
    return formattedValue;
  };

  const columns = React.useMemo(
    () => [
      {
        Header: "CP ID",
        accessor: "cpId",

        Cell: ({ cell }) => (
          <div style={{
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "100px"
          }} title={cell.value}>
            {cell.value.slice(cell.value.indexOf('20'))}
          </div>
        ),
        minWidth: 100,
      },
      // { Header: "Issue Id", accessor: "issorgid", minWidth: 80 },
      // { Header: "Issue Name", accessor: "issorgname", minWidth: 80 },
      { Header: "Issue Date", accessor: "cpissuedate", minWidth: 80 },
      {
        Header: (
          <span>
            Maturity
            <br />
            Date
          </span>), accessor: "cpMaturityDate", minWidth: 80
      },
      { Header: "Amount", accessor: "cpAmount", minWidth: 100 },
      // { Header: "Investor", accessor: "cpInvname", minWidth: 200 },
      {
        Header: (
          <span>
            Rate
            <br />
            (%)
          </span>
        ), accessor: "cpDiscountRate", maxWidth: 50
      },
      {
        Header: (
          <span>
            Tenure
            <br />
            (In Days)
          </span>
        ), accessor: "cpTenure", maxWidth: 40,
      },
      { Header: "Total Amount", accessor: "cptotalvalue", minWidth: 110 },
      { Header: "CUR", accessor: "cpCurrency", maxWidth: 50 },

    ],
    []
  );



  const updatecpcolumns = () => {
    console.log(logindata.rolename);
    if (logindata.rolename == "Admin") {
      columns.push({
        Header: "Investor",
        accessor: "cpInvname",
        minWidth: 170,
        Cell: ({ cell }) => (
          <div style={{
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "79px"
          }} title={cell.value}>
            {cell.value}
          </div>
        ),
      });
    }


    if (logindata.rolename == "Admin") {
      columns.push(
        {

          Header: "Status", accessor: "cpstatus", minWidth: 90,
          Cell: ({ row, column }) => (
            <a
              // style={{ cursor: "pointer", textDecoration: "underline", color: "blue" }}
              // style={row.values[column.id] === "Issuance" ? { cursor: "pointer", textDecoration: "underline", color: "blue" } : {}}
              // style={
              //   row.values[column.id] === "Archived" ?
              //     { color: "purple" }
              //     : row.values[column.id] === "Erroneous" ?
              //       { color: "red" }
              //       : row.values[column.id] === "Issuance" ?
              //         { cursor: "pointer", textDecoration: "underline", color: "blue" }
              //         : {}

              // }
              style={{
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: "55px",
                ...(row.values[column.id] === "Archived"
                  ? { color: "purple" }
                  : row.values[column.id] === "Erroneous"
                    ? { color: "red" }
                    : row.values[column.id] === "Issuance"
                      ? { cursor: "pointer", textDecoration: "underline", color: "blue" }
                      : {}),
              }}
              onClick={() => {
                if (row.values[column.id] == "Issuance") {
                  setDialogType('other');
                  setClickedRow(row.original);
                  setClickedCell({ column: column.id, value: row.values[column.id] });
                  setOpenDialog(true);
                }

              }}
            >
              {row.values.cpstatus}
            </a>
          ),

        },
        {
          Header: "Sub",
          accessor: "substatus", minWidth: 90,
          Cell: ({ row, column }) => (
            <a
              // style={{ cursor: "pointer", textDecoration: "underline", color: "blue" }}
              style={
                row.values[column.id] === "Approved" ?
                  { color: "green" }
                  : row.values[column.id] === "Requested" ?
                    { cursor: "pointer", textDecoration: "underline", color: "blue" }
                    : {}
              }
              onClick={() => {
                if (row.values[column.id] == "Requested") {
                  setDialogType('other');
                  setClickedRow(row.original);
                  setClickedCell({ column: column.id, value: row.values[column.id] });
                  setOpenDialog(true);
                }

              }}
            >
              {row.values.substatus}
            </a>
          ),
        },
        {
          Header: "Red",
          accessor: "redstatus", minWidth: 90,
          Cell: ({ row, column }) => (
            <a
              // style={{ cursor: "pointer", textDecoration: "underline", color: "blue" }}
              style={
                row.values[column.id] === "Approved" ?
                  { color: "green" }
                  : row.values[column.id] === "Requested" ?
                    { cursor: "pointer", textDecoration: "underline", color: "blue" }
                    : {}
              }
              onClick={() => {
                setDialogType('other');
                setClickedRow(row.original);
                setClickedCell({ column: column.id, value: row.values[column.id] });
                setOpenDialog(true);
              }}
            >
              {row.values.redstatus}
            </a>
          ),
        },
      );
    }

    columns.push({
      Header: "Actions",
      accessor: "actions",
      minWidth: 120,
      Cell: ({ row }) => {
        // safe trimmed status (null if original is null/undefined/empty)
        const status = row.original.agreementstatus?.trim() ?? null;
        const role = logindata?.rolename?.toLowerCase() ?? "";

        return (
          <div>

            {row.original.cpstatus != "Issuance" &&(
              <IconButton size="small" color="inherit" onClick={() => handleView(row.original)}>
                <VisibilityIcon color="info" />
              </IconButton>
            )}

            {/* Edit button for Issuance + Admin */}
            {row.original.cpstatus === "Issuance" && role === "admin" && (
              <IconButton size="small" onClick={() => handleEdit(row.original)}>
                <EditIcon color="success" />
              </IconButton>
            )}

            {/* {status} */}

            {status && status !== 'COMPLETED' && row.original.substatus === 'Approved' ? 
              (role == 'admin' &&
                // status.includes("SF/2025-26/O/001") 
                row.original.issorgname?.toLowerCase().includes("spec".toLowerCase())
                ?
                (null) : (role != 'admin' &&
                  row.original.issorgname?.toLowerCase().includes("spec".toLowerCase())
                  // status.includes("SF/2025-26/O/001")

                  ?
                  (<IconButton size="small" onClick={() => handleSign(row.original)}>
                    <EditNoteIcon color="primary" />
                  </IconButton>) : (role == 'admin' &&
                    // !status.includes("SF/2025-26/O/001") 
                    !row.original.issorgname?.toLowerCase().includes("spec".toLowerCase())

                    ? (<IconButton size="small" onClick={() => handleSign(row.original)}>
                      <EditNoteIcon color="primary" />
                    </IconButton>) : (null)))


              ) : 
              (null)}

            {status && status == 'PENDING' ? (<IconButton size="small" onClick={() => handleSign(row.original)}>
              <EditNoteIcon color="primary" />
            </IconButton>) : (null)}

          </div>
        );
      }
    });

  };

  const handleView = (data) => {
    // setDialogType('view');
    // setClickedRow(data);
    // setOpenDialog(true);
    navigate('/commercial-paper/viewcp?cpid=' + data.cpId + '&signstatus=false&substatus=' + data.substatus + '&redstatus=' + data.redstatus, { replace: true });
  };

  const handleEdit = (data) => {

    // alert(data.cpId);
    navigate('/commercial-paper/editissuance?cpid=' + data.cpId, { replace: true });

  };

  const handleSign = async (data) => {
    navigate('/commercial-paper/viewcp?cpid=' + data.cpId + '&signstatus=true', { replace: true });
     };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const addColumns = (newColumns) => {
    setDataTableDataList((prevDatatable) => ({
      ...prevDatatable,
      columns: newColumns,
    }));
  };

  const addRows = (newRows) => {
    setLoading(true); // Start loading
    if (newRows.length === 0) {
      setDataTableDataList((prevDatatable) => ({
        ...prevDatatable,
        rows: [
          {
            noData: true, // special key to handle in the DataTable render
          },
        ],
      }));
    } else {
      setDataTableDataList((prevDatatable) => ({
        ...prevDatatable,
        rows: newRows,
      }));
      setLoading(false); // Stop loading
    }
  };



  async function fillcpdata() {

    try {
      
      if (logindata.rolename == "Client") {
        var url = (SERVER_URL + 'issuance/listissclient?org=' + logindata.userName)
      }
      else {
        var url = (SERVER_URL + 'issuance/listissadminappr')
      }
      // alert(url);
      // var url = (SERVER_URL + 'issuance/listiss')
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
      // alert(jsondata);
      if (jsondata != "") {
        const objdata =
          jsondata.map((prop, key) => {
            const status = prop.agreementstatus?.trim() || null; // safe trim
            return {
              issid: prop.issid,
              issName: prop.issName,
              // issBankName: prop.issBankName,
              cpId: prop.cpId,
              cpissuedate: moment(prop.cpIssueDate).format('DD/MM/yyyy'),
              cpMaturityDate: moment(prop.cpMaturityDate).format('DD/MM/yyyy'),//prop.cpMaturityDate,
              cpAmount: formatValue(prop.cpAmount),
              cpDiscountRate: prop.cpDiscountRate,

              cpTenure: prop.cpTenure,
              cptotalvalue: formatValue(prop.cptotalvalue),
              cpCurrency: prop.cpCurrency,
              invid: prop.invid,
              // cppaymentfreq: prop.cppaymentfreq,
              // cppaymentterms: prop.cppaymentterms,
              ...(logindata.rolename !== "Client" && { cpInvname: prop.invname }),
              cpstatus: prop.cpstatus,
              substatus: prop.substatus,
              redstatus: prop.redstatus,
              agreementid: prop.agreementid,
              agreementstatus: status && status !== "COMPLETED" ? status : null,//prop.agreementstatus,
              issorgid: prop.issorgid,
              issorgname: prop.issorgname,

            }
          });


        const objdatatable = objdata.map((prop) => ({
          cpId: prop.cpId,
          cpissuedate: prop.cpissuedate,
          cpMaturityDate: prop.cpMaturityDate,
          cpAmount: prop.cpAmount,
          cpDiscountRate: prop.cpDiscountRate,
          cpTenure: prop.cpTenure,
          cptotalvalue: prop.cptotalvalue,
          cpCurrency: prop.cpCurrency,

          // Add only for non-client users
          ...(logindata.rolename !== "Client" && { cpInvname: prop.cpInvname }),

          // Always include these three
          cpstatus: prop.cpstatus,
          substatus: prop.substatus,
          redstatus: prop.redstatus,
        }));
       

        setRows(objdata);
        // alert(rows);
        addColumns(columns);
        addRows(objdata);
      }
      else {
        setLoading(false);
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
      var url = (SERVER_URL + 'errorrecord/createerrorrecord?errorid=' + errorId + '&errordesc=' + errorDesc + '&errorpage=ListCP&username=' + logindata.userName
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

  async function updatecpstatus(coldata, celldata, cpstatus) {
    // alert(coldata + celldata)
    try {

      if (coldata == "substatus") {
        var url = (SERVER_URL + 'investor/updateinvestorstatus?cpid=' + celldata + '&invstatus=Approved')
      }
      else if (coldata == "redstatus") {
        var url = (SERVER_URL + 'redemption/updateredstatus?cpid=' + celldata + '&redstatus=Approved')
      }
      else if (coldata == "cpstatus") {
        var url = (SERVER_URL + 'issuance/updatecpstatus?cpid=' + celldata + '&status=' + cpstatus)
      }
      // alert(url)
      const response = await fetch(url, { method: 'PUT' })
        .then(data => data.json()) // Parsing the data into a JavaScript object
        .then(json => {
          JSON.stringify(json);
          // alert("Error Request created with ErrorId " + json);
          fillcpdata();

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
    updatecpcolumns();
    fillcpdata();
    addColumns(columns);
    addRows(rows);
    createerrorid();
  }, []);

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>

        <Card>
          <MDBox mt={3} mb={5} mx={2} textAlign="left">
            <MDBox color="white" bgColor="info" variant="gradient" borderRadius="lg" shadow="lg" opacity={1} p={2}>
              List CP
            </MDBox>
          </MDBox>
          {loading ? (
            <MDBox display="flex" justifyContent="center" alignItems="center" py={5}>
              <CircularProgress color="inherit" size={40} />
            </MDBox>
          ) : (
            <DataTable table={dataTableDataList} canSearch filename="ListCP" />
          )}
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
            if (showErrors == true) {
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
                onClick={(e) => {
                  saveerror();
                }}>
                save
              </MDButton>
            </Grid>

          </Grid>

        </MDBox>

      ) : (null)}

      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 600, fontSize: "1.1rem" }}>
          {clickedCell.column === "cpstatus"
            ? "Change Commercial Paper Status"
            : clickedCell.column === "redstatus"
              ? "Approve Redemption Request"
              : "Approve Subscription Request"}
        </DialogTitle>

        <DialogContent>
          <DialogContentText sx={{ fontSize: "0.95rem" }}>
            {clickedCell.column === "cpstatus"
              ? "Select the new status for the Commercial Paper (CP)."
              : "Do you want to approve the Commercial Paper with ID:"}{" "}
            <strong>{clickedRow.cpId}</strong>
          </DialogContentText>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          {clickedCell.column !== "cpstatus" ? (
            <>
              <Button
                variant="contained"
                color="success"
                onClick={() => {
                  updatecpstatus(clickedCell.column, clickedRow.cpId.trim());
                  setOpenDialog(false);
                }}
              >
                Approve
              </Button>
              <Button
                variant="contained"
                color="success"
                onClick={() => setOpenDialog(false)}
              >
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="contained"
                color="warning"
                onClick={() => {
                  updatecpstatus(clickedCell.column, clickedRow.cpId.trim(), "Archived");
                  setOpenDialog(false);
                }}
              >
                Archive
              </Button>
              <Button
                variant="contained"
                color="error"
                onClick={() => {
                  updatecpstatus(clickedCell.column, clickedRow.cpId.trim(), "Erroneous");
                  setOpenDialog(false);
                }}
              >
                Erroneous
              </Button>
              <Button
                variant="contained"
                color="success"
                onClick={() => setOpenDialog(false)}
              >
                Cancel
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/*Error window=========================================*/}
      <ProgressModal
        isOpen={isModalOpen}
        currentMessage={progressMessage}
        onClose={() => setIsModalOpen(false)}
      />
    </DashboardLayout>

  )

}