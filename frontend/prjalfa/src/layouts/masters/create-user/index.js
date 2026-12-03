import React, { useState, useEffect } from 'react';
import { Formik, Form } from "formik";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import Autocomplete from "@mui/material/Autocomplete";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import MDBox from "components/MDBox";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import FormField from "layouts/applications/wizard/components/FormField";
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import configData from "config/config.js"
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';

import moment from "moment";
import { error } from 'ajv/dist/vocabularies/applicator/dependencies';
const selectData = {

    usertype: ["Internal", "Client",],
    roles: ["Admin", "Client", "User"],
    status: ["Active", "InActive",],

};


export default function CreateUser() {
    const SERVER_URL = configData.serverUrl;
    const [userId, setUserId] = useState('');
    const [userType, setUserType] = useState('Internal');
    const [userName, setUserName] = useState('');
    const [userCompName, setUserCompName] = useState('');
    const [userLastName, setUserLastName] = useState('');
    const [userFirstName, setUserFirstName] = useState('');
    const [userEmail, setUserEmail] = useState('');
    const [userPassword, setUserPassword] = useState('');
    const [userRoles, setUserRoles] = useState('Admin');
    const [userStatus, setUserStatus] = useState('Active');
    const [userOrgId, setUserOrgId] = useState('');
    const [userOrgName, setUserOrgName] = useState('');
    const [orgData, setOrgData] = useState('')
    const storedValue = localStorage.getItem("authenticated");
    let logindata = {};
    if (storedValue && isJsonString(storedValue)) {
        logindata = JSON.parse(storedValue);
    }
    
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);


    function isJsonString(str) {
        try {
            JSON.parse(str);
            return true;
        } catch (e) {
            return false;
        }
    }
    const checkPasswordStrength = (password) => {
        //alert(password)
        const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        const mediumPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d]{6,}$/;

        if (strongPasswordRegex.test(password)) {
            setPasswordStrength(100);
        } else if (mediumPasswordRegex.test(password)) {
            setPasswordStrength(50);
        } else {
            setPasswordStrength(0);
        }
    };
    const handleToggleShowPassword = (e) => {
        setShowPassword(!showPassword);

    };
    const handlePasswordChange = (e) => {
        setUserPassword(e.target.value);
        checkPasswordStrength(e.target.value);
    };

    const validateForm = () => {
        const newErrors = {};
        if (!userFirstName) {
            newErrors.userFirstName = 'First Name is required';
        }
        if (!userLastName) {
            newErrors.userLastName = 'Last Name is required';
        }
        if (!userOrgName) {
            newErrors.userOrgName = 'Organization Name is required';
        }
        if (!userEmail) {
            newErrors.userEmail = 'Email is required';
        }
        if (!userPassword) {
            newErrors.userPassword = 'Password is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (validateForm()) {
            saveuser();
            // alert('Form submitted');
        }
    };



    const getuserid = async () => {
        try {
            var url = (SERVER_URL + 'user/getuserid')
            // alert(url);
            const response = await fetch(url, { method: 'GET' })
                .then(data => data.json()) // Parsing the data into a JavaScript object
                .then(json => {
                    JSON.stringify(json);
                    // alert(json);
                    var userid = 0;
                    userid = json;

                    if (userid > 0) {
                        const threeDigitNum = (userid < 100 ? '0' + (userid < 10 ? '0' : '') : '') + userid;
                        var newuserid = "USR" + threeDigitNum;
                        setUserId(newuserid);

                        setUserPassword('');
                    };
                }
                )
            if (!response.ok) {
                throw Error(response.statusText);
            }

        } catch (error) {
            console.log(error);
        }
    };

    const saveuser = async () => {
        try {
            var url = (SERVER_URL + 'user/createuser?userid=' + userId + '&usertype=' + userType 
                + '&useremail=' + userEmail + '&userpassword=' + userPassword
                + '&userrole=' + userRoles + '&userstatus=' + userStatus + '&userorgid=' + userOrgId + '&userfirstname=' + userFirstName + '&userlastname=' + userLastName)

            // alert(url);
            const response = await fetch(url, { method: 'PUT' })
                .then(data => data.json())
                .then(json => {
                    JSON.stringify(json);
                    alert("User\ created with userId " + json);

                    clearfields();
                    getuserid();
                })
            if (!response.ok) {
                throw Error(response.statusText);
            }
        } catch (error) {
            console.log(error);
        }
    };




    async function listorg() {
        try {
            if (logindata.rolename == "Admin") {

                var url = (SERVER_URL + 'organization/listorg')
            }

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
                            id: key,
                            value: prop.orgid,
                            label: prop.orgname,

                        }
                    });

                setOrgData(objdata);




            }
        } catch (error) {
            console.log(error);
        }

    }

    function clearfields() {
        setUserFirstName('');
        setUserLastName('');
        setUserOrgName('');        
        setUserEmail('');
        setUserPassword('');

    }

    useEffect(() => {
        clearfields();
        getuserid();
        listorg();
    }, []);
    return (
        <div>
            <DashboardLayout>
                <DashboardNavbar />
                <MDBox my={6}>
                    <Grid container spacing={3} justifyContent="left">
                        <Grid item xs={12} lg={10}>
                            <Card id="create-investor" sx={{ overflow: "visible" }}>
                                <form onSubmit={handleSubmit}>
                                    <MDBox mt={3} mb={8} mx={2} textAlign="left">
                                        <MDBox color="white" bgColor="info" variant="gradient" borderRadius="lg" shadow="lg" opacity={1} p={2}>
                                            Create User
                                        </MDBox>
                                    </MDBox>
                                    <MDBox component="form" pb={3} px={3}>
                                        <Grid container spacing={3}>
                                            {/* First Row */}
                                            <Grid item xs={12} sm={6}>
                                                <FormField
                                                    type="text"
                                                    label="Id"
                                                    name="userId"
                                                    disabled
                                                    value={userId}
                                                    placeholder={userId.placeholder}
                                                    error={errors.userId && touched.userId}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={6}>
                                                <Autocomplete
                                                    defaultValue="Internal"
                                                    options={selectData.usertype}
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            label="Type"
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                    onChange={(event, value) => {
                                                        setUserType(value);
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.userFirstName ? { color: 'red' } : {}}
                                                        >First Name*</span>
                                                    }
                                                    name="userFirstName"
                                                    value={userFirstName}
                                                    placeholder={userFirstName.placeholder}
                                                    onChange={(e) => { setUserFirstName(e.target.value); }}
                                                />

                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.userLastName ? { color: 'red' } : {}}
                                                        >Last Name*</span>
                                                    }
                                                    name="userLastName"
                                                    value={userLastName}
                                                    placeholder={userLastName.placeholder}
                                                    onChange={(e) => { setUserLastName(e.target.value); }}
                                                />

                                            </Grid>
                                            {/* <Grid item xs={12} sm={6}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.userCompName ? { color: 'red' } : {}}
                                                        >Company Name*</span>
                                                    }
                                                    name="userCompName"
                                                    value={userCompName}
                                                    placeholder={userCompName.placeholder}
                                                    error={errors.userCompName && touched.userCompName}
                                                    onChange={(e) => {
                                                        setUserCompName(e.target.value);
                                                    }}

                                                />
                                            </Grid> */}
                                            <Grid item xs={12} sm={6}>
                                                <Autocomplete
                                                    defaultValue=""
                                                    options={orgData}
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            // label="Organization Name"
                                                            label={
                                                        <span style={errors.userLastName ? { color: 'red' } : {}}
                                                        >Organization Name*</span>
                                                    }
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                    onChange={(event, value) => {
                                                        if (value) {
                                                            setUserOrgId(value.value);
                                                            setUserOrgName(value.label);                                                           
                                                        }
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.userEmail ? { color: 'red' } : {}}
                                                        >Email*</span>
                                                    }
                                                    name="userEmail"
                                                    value={userEmail}
                                                    placeholder={userEmail.placeholder}
                                                    error={errors.userEmail && touched.userEmail}
                                                    onChange={(e) => {
                                                        setUserEmail(e.target.value);
                                                    }}

                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <div>
                                                    <FormField
                                                        type={showPassword ? 'text' : 'password'}
                                                        label={
                                                            <span style={errors.userPassword ? { color: 'red' } : {}}>
                                                                Password*
                                                            </span>
                                                        }
                                                        name="userPassword"
                                                        value={userPassword}
                                                        placeholder={userPassword.placeholder}
                                                        error={errors.userPassword && touched.userPassword}
                                                        // onChange={handlePasswordChange}
                                                        onChange={(e) => {
                                                            setUserPassword(e.target.value);
                                                            handlePasswordChange(e);
                                                        }}
                                                        InputProps={{
                                                            endAdornment: (
                                                                <InputAdornment position="end">
                                                                    <IconButton
                                                                        aria-label="toggle password visibility"
                                                                        // 
                                                                        // onClick={handleToggleShowPassword}
                                                                        onClick={(e) => {
                                                                            handleToggleShowPassword(e);
                                                                        }}
                                                                    >
                                                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                                                    </IconButton>
                                                                </InputAdornment>
                                                            ),
                                                        }}
                                                    />
                                                    <LinearProgress
                                                        variant="determinate"
                                                        value={passwordStrength}
                                                        sx={{
                                                            '& .MuiLinearProgress-bar': {
                                                                backgroundColor: passwordStrength === 100 ? 'green' : passwordStrength === 50 ? 'orange' : 'red',
                                                            },
                                                        }}
                                                    />
                                                    <div style={{ fontSize: '12px', color: passwordStrength === 100 ? 'green' : passwordStrength === 50 ? 'orange' : 'red' }}>
                                                        {passwordStrength === 100 ? 'Strong' : passwordStrength === 50 ? 'Medium' : 'Poor'}
                                                    </div>
                                                </div>

                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <Autocomplete
                                                    defaultValue="Admin"
                                                    options={selectData.roles}
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            label="Role"
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                    onChange={(event, value) => {
                                                        setUserRoles(value);
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <Autocomplete
                                                    defaultValue="Active"
                                                    options={selectData.status}
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            label="Status"
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                    onChange={(event,
                                                        value) => {
                                                        setUserStatus(value);
                                                    }}
                                                />
                                            </Grid>
                                            
                                            <Grid item xs={12} sm={10.6}>

                                            </Grid>
                                            <Grid item xs={12} sm={1}>

                                                <MDButton variant="gradient" color="info"
                                                    onClick={(e) => {
                                                        handleSubmit(e);
                                                    }}>
                                                    save
                                                </MDButton>
                                            </Grid>


                                        </Grid>
                                    </MDBox>

                                </form>
                            </Card>
                        </Grid>
                    </Grid>
                </MDBox>
            </DashboardLayout>
        </div>
    );
}