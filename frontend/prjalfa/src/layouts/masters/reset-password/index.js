import React, { useState } from 'react';
import { Card, Grid, TextField, Button } from "@mui/material";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import FormField from "layouts/applications/wizard/components/FormField";
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import configData from "config/config.json"
function PasswordReset() {
    const [userPassword, setUserPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);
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

  const handleResetPassword = () => {
    if (userPassword !== confirmPassword) {
      setErrors('Passwords do not match');
    } else {
      // Call API to reset password
      console.log('Password reset successfully');
    }
  };

  return (

<div>
            <DashboardLayout>
                <DashboardNavbar />
                <MDBox my={6}>
                    <Grid container spacing={3} justifyContent="left">
                        <Grid item xs={12} lg={10}>
                            <Card id="create-investor" sx={{ overflow: "visible" }}>
                                <form onSubmit={handleResetPassword}>
                                    <MDBox mt={3} mb={8} mx={2} textAlign="left">
                                        <MDBox color="white" bgColor="info" variant="gradient" borderRadius="lg" shadow="lg" opacity={1} p={2}>
                                            Change Password
                                        </MDBox>
                                    </MDBox>
                                    <MDBox component="form" pb={3} px={3}>
                                        
                                        <Grid container spacing={3}>
                                            {/* First Row */}
                                            <Grid item xs={12} sm={7}>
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
                                                    <div style={{fontSize: '12px', color: passwordStrength === 100 ? 'green' : passwordStrength === 50 ? 'orange' : 'red' }}>
                                                        {passwordStrength === 100 ? 'Strong' : passwordStrength === 50 ? 'Medium' : 'Poor'}
                                                    </div>
                                                </div>

                                            </Grid>
                                            
                                            <Grid item xs={12} sm={7}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.confirmPassword ? { color: 'red' } : {}}
                                                        >Confirm Password*</span>
                                                    }
                                                    name="confirmPassword"
                                                    value={confirmPassword}
                                                    placeholder={confirmPassword.placeholder}
                                                    onChange={(e) => { setConfirmPassword(e.target.value); }}
                                                />

                                            </Grid>
                                            <Grid item xs={12} sm={4}>

                                            </Grid>
                                            
                                            <Grid item xs={12}>

                                                <MDButton variant="gradient" color="info"
                                                    onClick={(e) => {
                                                        handleResetPassword(e);
                                                    }}>
                                                    Reset Password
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

export default PasswordReset;