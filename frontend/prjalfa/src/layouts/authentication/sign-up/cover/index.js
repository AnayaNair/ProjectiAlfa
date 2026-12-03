/**
=========================================================
* Material Dashboard 3 PRO React - v2.3.0
=========================================================

* Product Page: https://www.creative-tim.com/product/material-dashboard-pro-react
* Copyright 2024 Creative Tim (https://www.creative-tim.com)

Coded by www.creative-tim.com

 =========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

// react-router-dom components
import { Link } from "react-router-dom";
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Web3 from 'web3';
// @mui material components
import Card from "@mui/material/Card";
import Checkbox from "@mui/material/Checkbox";
import Autocomplete from "@mui/material/Autocomplete";
import { FormControl, FormControlLabel, Radio, RadioGroup, FormLabel } from '@mui/material';

// Material Dashboard 3 PRO React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import configData from "config/config.js"
// import configData from "../../config/config.json";
// Settings page components
import FormField from "layouts/pages/account/components/FormField";

// Authentication layout components
import CoverLayout from "layouts/authentication/components/CoverLayout";

// Images
import bgImage from "assets/images/bg-sign-up-cover.jpeg";
const selectData = {
  gender: ["Male", "Female"],
  signupas: [
    "Financial Services",
    "Others",
  ]
};
const isRequired = (value) => value !== null && value !== "" && value;
function Cover() {
  const SERVER_URL = configData.serverUrl;
  const navigate = useNavigate();
  const [value, setValue] = React.useState('Financial Services');
  // const [account, setAccount] = useState(null);
  // const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState(null);
  const [connected, setConnected] = useState(true);
  const [userType, setUserType] = useState('Financial Services');
  const [userName, setUserName] = useState("");
  const [userCompName, setUserCompName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  // const [typeRequired, setTypeRequired] = React.useState(true);
  // const [typeRequiredState, setTypeRequiredState] = React.useState(false);
  // const [fieldName, setFieldName] = React.useState(false);
  // const [userNameErr, setUserNameErr] = useState(true);
  // const [userCompNameErr, setUserCompNameErr] = useState(true);
  // const [userEmailErr, setUserEmailErr] = useState(true);
  // const [userPasswordErr, setUserPasswordErr] = useState(true);
  const [errors, setErrors] = useState({});

  const handleUsernameChange = (event) => {
    const username = event.target.value;
    setUserName(username);

    if (username.length === 0) {
      setErrors((prevErrors) => ({ ...prevErrors, userName: 'Username is required' }));
    } else if (username.length < 3) {
      setErrors((prevErrors) => ({ ...prevErrors, userName: 'Username must be at least 3 characters' }));
    } else {
      setErrors((prevErrors) => ({ ...prevErrors, userName: '' }));
    }
  };


  const handlePasswordChange = (event) => {
    const password = event.target.value;
    setUserPassword(password);
    checkPasswordStrength(password);
    if (password.length === 0) {
      setErrors((prevErrors) => ({ ...prevErrors, userPassword: 'Password is required' }));
    } else if (password.length < 8) {
      setErrors((prevErrors) => ({ ...prevErrors, userPassword: 'Password must be at least 8 characters' }));
    } else {
      setErrors((prevErrors) => ({ ...prevErrors, userPassword: '' }));
    }
  };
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
  // const handlePasswordChange = (e) => {
  //   setUserPassword(e.target.value);
  //   checkPasswordStrength(e.target.value);
  // };
  // const handleSubmit = (event) => {
  //   event.preventDefault();

  //   if (errors.username === '' && errors.password === '') {
  //     // Submit the form
  //     console.log('Form submitted');
  //   }
  // };

  const handleChangeradio = (event) => {
    setValue(event.target.value);
    setUserType(event.target.value);
  };


  useEffect(() => {
    if (window.ethereum) {
      const handleConnect = async () => {
        try {
          const accounts = await window.ethereum.request({
            method: 'eth_requestAccounts',
          });
          setAccount(accounts[0]);
          setConnected(true);
        } catch (error) {
          console.error(error);
        }
      };

      handleConnect();
    }
  }, []);

  const handleConnectWallet = async () => {

    if (window.ethereum) {
      alert('hi');
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts',
        });
        alert('hi');
        setAccount(accounts[0]);
        setConnected(true);
      } catch (error) {
        console.error(error);
      }
    }
  };
  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };
  const checklogin = async () => {

    try {
      // var url = (SERVER_URL + 'user/createuser?usertype=' + userType + '&username=' + userName + '&usercompname=' + userCompName +
      //   '&useremail=' + userEmail + '&userpassword=' + userPassword)

      var userfullname = userName.split(' ')   
      var userId = getuserid();
      var url = (SERVER_URL + 'user/createuser?userid=' + userId + '&usertype=' + userType 
                + '&useremail=' + userEmail + '&userpassword=' + userPassword
                + '&userrole=Client&userstatus=Active&userorgid=&userfirstname=' + userfullname[0] + '&userlastname=' + userfullname[1])

      // alert(url);
      const response = await fetch(url, { method: 'PUT' })
        .then(data => data.json()) // Parsing the data into a JavaScript object
        .then(json => {
          JSON.stringify(json);
          // alert(json);
        }
        )
      if (!response.ok) {
        throw Error(response.statusText);
      }
    } catch (error) {
      console.log(error);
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
                        return(newuserid);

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




  let transparent = true;
  let light = true;
  return (
    <CoverLayout image={bgImage}>
      <Card>
        <MDBox
          variant="gradient"
          bgColor="info"
          borderRadius="lg"
          mx={2}
          mt={2}
          p={3}
          mb={1}
          textAlign="center"
        >
          {/* added by sunita */}
          <MDTypography variant="button" fontWeight="bold" color={light ? "white" : "dark"}  >
            {"iAlfa"}
          </MDTypography>
          <MDTypography variant="h4" fontWeight="medium" color="white" mt={1}>
            Sign Up
          </MDTypography>
          <MDTypography display="block" variant="button" color="white" my={1}>
            {/* Enter your details to register */}&nbsp;
          </MDTypography>
        </MDBox>
        <MDBox pt={4} pb={3} px={3}>
          <MDBox component="form" role="form">

            <MDBox display="flex" alignItems="center" justifyContent='space-around' ml={0}>

              <MDTypography
                variant="button"
                fontWeight="regular"
                color="text"
                sx={{ cursor: "pointer", userSelect: "none", ml: -1 }}
              >Signup as* </MDTypography>
              <FormControl >
                <RadioGroup sx={{
                  '& .MuiRadio-root': {
                    transform: 'scale(0.7)',
                  },
                }} value={value} onChange={handleChangeradio} row>
                  <FormControlLabel value="Financial Services" control={<Radio />} label={<span style={{ fontWeight: 500, fontSize: "14px" }}>Financial Services</span>} />
                  <FormControlLabel value="other" control={<Radio />} label={<span style={{ fontWeight: 500, fontSize: "14px" }}>Other</span>} />
                </RadioGroup>
              </FormControl>
            </MDBox>
            <MDBox display="flex" alignItems="center" ml={0}>
              {/* <MDInput type="text" label="First Name" variant="standard" fullWidth />&nbsp;&nbsp;&nbsp;&nbsp; */}
              <MDInput type="text" label={
                <span style={errors.userName ? { color: 'red' } : {}}
                >Full Name*</span>
              } variant="standard" fullWidth onChange={(e) => {
                setUserName(e.target.value);
                // alert(e.target.value)
                var username = e.target.value;
                if (username.length === 0) {
                  setErrors((prevErrors) => ({ ...prevErrors, userName: 'Username is required' }));
                } else if (username.length < 3) {
                  setErrors((prevErrors) => ({ ...prevErrors, userName: 'Username must be at least 3 characters' }));
                } else {
                  setErrors((prevErrors) => ({ ...prevErrors, userName: '' }));
                }


                // if (isRequired(e.target.value)) {
                //   setTypeRequiredState(true);
                //   setTypeRequired(true);
                //   setUserNameErr(false);

                // } else {
                //   setTypeRequiredState(false);
                //   setTypeRequired(false);
                //   setFieldName("userName");
                //   setUserNameErr(true);

                // }
                // handleUsernameChange();
              }}

              />
              {/* {errors.userName && <div style={{ color: 'red' }}>{errors.userName}</div>} */}
            </MDBox>
            <MDBox display="flex" alignItems="center" ml={0}>
              <MDInput type="text" label={
                <span style={errors.userCompName ? { color: 'red' } : {}}
                >Company Name*</span>
              } variant="standard" fullWidth
                onChange={(e) => {
                  setUserCompName(e.target.value);

                  var usercompname = e.target.value;
                  if (usercompname.length === 0) {
                    setErrors((prevErrors) => ({ ...prevErrors, userCompName: 'Company name is required' }));
                  } else if (usercompname.length < 3) {
                    setErrors((prevErrors) => ({ ...prevErrors, userCompName: 'Company name must be at least 3 characters' }));
                  } else {
                    setErrors((prevErrors) => ({ ...prevErrors, userCompName: '' }));
                  }

                }}
              />
              {/* {errors.userCompName && <div style={{ color: 'red' }}>{errors.userCompName}</div>} */}
            </MDBox>
            {/* <MDBox paddingTop="0px">&nbsp;</MDBox> */}
            <MDBox mb={2}>
              <MDInput
                type="email"
                label={
                  <span style={errors.userEmail ? { color: 'red' } : {}}
                  >Email*</span>
                }
                variant="standard"
                fullWidth
                onChange={(e) => {
                  setUserEmail(e.target.value);

                  var useremail = e.target.value;
                  if (useremail.length === 0) {
                    setErrors((prevErrors) => ({ ...prevErrors, userEmail: 'Username is required' }));
                  } else if (!validateEmail(useremail)) {
                    setErrors((prevErrors) => ({ ...prevErrors, userEmail: 'Invalid email format' }));
                  } else {
                    setErrors((prevErrors) => ({ ...prevErrors, userEmail: '' }));
                  }

                }}
              />

            </MDBox>

            <MDBox mb={2}>
              <MDInput
                type={showPassword ? 'text' : 'password'}
                label={
                  <span style={errors.userPassword ? { color: 'red' } : {}}
                  >Password*</span>
                }
                variant="standard"
                fullWidth
                onChange={(e) => {
                  setUserPassword(e.target.value);
                  var password = e.target.value;
                  if (password.length === 0) {
                    setErrors((prevErrors) => ({ ...prevErrors, userPassword: 'Password is required' }));
                  } else if (password.length < 8) {
                    setErrors((prevErrors) => ({ ...prevErrors, userPassword: 'Password must be at least 8 characters' }));
                  } else {
                    setErrors((prevErrors) => ({ ...prevErrors, userPassword: '' }));
                  }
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
            </MDBox>
            {/* <MDBox display="flex" alignItems="center" ml={-1}>
              <Checkbox />
              <MDTypography
                variant="button"
                fontWeight="regular"
                color="text"
                sx={{ cursor: "pointer", userSelect: "none", ml: -1 }}
              >
                &nbsp;&nbsp;I agree the&nbsp;
              </MDTypography>
              <MDTypography
                component="a"
                href="#"
                variant="button"
                fontWeight="bold"
                color="info"
                textGradient
              >
                Terms and Conditions
              </MDTypography>
            </MDBox> */}
            <MDBox mt={4} mb={1}>
              {/* {account ? (
                <p>Connected to wallet: {account}</p>
              ) : ( */}
              {/* // <button onClick={handleConnectWallet}>Connect Wallet</button> */}
              <MDButton variant="gradient" color="info" fullWidth
                onClick={() => {

                  if (errors.userName === '' && errors.userPassword === '' && errors.userCompName === '' && errors.userEmail === '') {
                    checklogin();
                    navigate('/authentication/sign-in/cover', { replace: true });
                  }

                }}>
                sign up
              </MDButton>
              {/* )} */}

            </MDBox>
            <MDBox mt={3} mb={1} textAlign="center">
              <MDTypography variant="button" color="text">
                Already have an account?{" "}
                <MDTypography
                  component={Link}
                  to="/authentication/sign-in/cover"
                  variant="button"
                  color="info"
                  fontWeight="medium"
                  textGradient
                >
                  Sign In
                </MDTypography>
              </MDTypography>
            </MDBox>
          </MDBox>
        </MDBox>
      </Card>
    </CoverLayout>
  );
}

export default Cover;
