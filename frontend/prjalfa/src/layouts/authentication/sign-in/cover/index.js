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

import { useState } from "react";
import { useNavigate } from 'react-router-dom';
// react-router-dom components
import { Link } from "react-router-dom";

// @mui material components
import Card from "@mui/material/Card";
import Switch from "@mui/material/Switch";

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
// Authentication layout components
import CoverLayout from "layouts/authentication/components/CoverLayout";

// Images
import bgImage from "assets/images/bg-sign-in-cover.jpeg";

function Cover() {
  const [rememberMe, setRememberMe] = useState(true);
  const SERVER_URL = configData.serverUrl;
  const handleSetRememberMe = () => setRememberMe(!rememberMe);
  const [userEmail, setUserEmail] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const [authenticated, setAuthenticated] = useState(localStorage.getItem(localStorage.getItem("authenticated") || ""));
  const [message, setMessage] = useState("");
  const [step, setStep] = useState("login"); // login -> 2fa
  const [sessionCode, setSessionCode] = useState("");
  const [userEmailState, setUserEmailState] = useState("");
  const [qrCode, setQrCode] = useState(null); // base64 QR
  const [show2FAInput, setShow2FAInput] = useState(false);
  const [totpCode, setTotpCode] = useState("");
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

  const forgotPassword = (e) => {
    navigate('/authentication/reset-password/cover', { replace: true });
    
  };


  const checklogin = async () => {
    try {
      const url = `${SERVER_URL}user/getuser?useremail=${encodeURIComponent(
        userEmail
      )}&userpassword=${encodeURIComponent(userPassword)}`;
      // alert(url);
      const response = await fetch(url, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) throw new Error("Server error");

      const data = await response.json();
      const result = data[0]; // backend returns list

      if (result.userid !== "0") {
        sessionStorage.setItem("userEmail", userEmail);
        const userData = {
          userEmail: userEmail,
          userName: result.username,
          rolename: result.userrole,
        };


        // // /temporarily disabled to remove 2fa login

        // // If QR is returned → 1st-time setup
        // if (result.qr_code_base64) {
        //   setQrCode(result.qr_code_base64);
        //   setMessage("Scan this QR in your mobile 2FA app.");
        //   setShow2FAInput(true);
        //   return;
        // }

        // // If already has 2FA configured → ask for 6-digit code
        // if (result.totp_enabled) {
        //   setShow2FAInput(true);
        //   setMessage("Enter the 6-digit code from your 2FA app.");
        //   return;
        // }

        // If 2FA not enabled, login directly
        localStorage.setItem("authenticated", JSON.stringify(userData));
        setMessage("Login successful!");
        navigate('/dashboards/analytics', { replace: true });
      } else {
        // Invalid credentials
        setMessage(result.error || "Incorrect username or password");
        setErrors({
          userEmail: "Wrong Email",
          userPassword: "Wrong Password",
        });
      }
    } catch (error) {
      console.error(error);
      setMessage(error.message || "Login failed");
    }
  };

  // 2FA verification
  const verify2FA = async () => {
    try {
      const res = await fetch(`${SERVER_URL}user/verify_2fa`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          useremail: userEmail,
          token: totpCode, // 6-digit code user enters
        }),
      });

      const data = await res.json();

      if (res.ok && data.token) {
        // Save auth + token
        localStorage.setItem("authToken", data.token);
        localStorage.setItem(
          "authenticated",
          JSON.stringify({ userEmail })
        );

        sessionStorage.setItem("userEmail", userEmail);
        const userData = {
        userEmail: data.userEmail,
        userName: data.userName,
        rolename: data.userrole,
      };
       localStorage.setItem("authenticated", JSON.stringify(userData));
        // Save userEmail in sessionStorage
      sessionStorage.setItem("userEmail", data.userEmail);
        
        navigate('/dashboards/analytics', { replace: true });
      } else {
        setMessage(data.detail || "Invalid code. Try again.");
      }
    } catch (error) {
      console.error(error);
      setMessage("Verification failed");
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
      <MDTypography variant="button" fontWeight="bold" color={light ? "white" : "dark"}>
        iAlfa
      </MDTypography>
      <MDTypography variant="h4" fontWeight="medium" color="white" mt={1}>
        Sign in
      </MDTypography>
    </MDBox>

    <MDBox pt={4} pb={3} px={3}>
      <MDBox component="form" role="form">
        {/* -------- Normal Login -------- */}
        {!show2FAInput && (
          <>
            <MDBox mb={2}>
              <MDInput
                type="email"
                label={<span style={errors.userEmail ? { color: "red" } : {}}>Email*</span>}
                variant="standard"
                fullWidth
                placeholder="john@example.com"
                InputLabelProps={{ shrink: true }}
                onChange={(e) => setUserEmail(e.target.value)}
              />
            </MDBox>

            <MDBox mb={2}>
              <MDInput
                type={showPassword ? "text" : "password"}
                label={<span style={errors.userPassword ? { color: "red" } : {}}>Password*</span>}
                variant="standard"
                fullWidth
                placeholder="************"
                InputLabelProps={{ shrink: true }}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    const newErrors = {};
                    if (!userEmail) newErrors.userEmail = "Email is required";
                    if (!userPassword) newErrors.userPassword = "Password is required";
                    if (Object.keys(newErrors).length > 0) {
                      setErrors(newErrors);
                    } else {
                      checklogin();
                    }
                  }
                }}
                onChange={(e) => {
                  setUserPassword(e.target.value);
                  handlePasswordChange(e);
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={handleToggleShowPassword}>
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </MDBox>

            <MDBox display="flex" alignItems="center" ml={-1}>
              <Switch checked={rememberMe} onChange={handleSetRememberMe} />
              <MDTypography
                variant="button"
                fontWeight="regular"
                color="text"
                onClick={handleSetRememberMe}
                sx={{ cursor: "pointer", userSelect: "none", ml: -1 }}
              >
                &nbsp;&nbsp;Remember me
              </MDTypography>
              &nbsp;&nbsp;&nbsp;&nbsp;
              <MDTypography
                variant="button"
                fontWeight="regular"
                color="info"
                onClick={forgotPassword}
                sx={{
                  cursor: "pointer",
                  userSelect: "none",
                  ml: -1,
                  color: "dodgerblue",
                }}
              >
                Forgot Password?
              </MDTypography>
            </MDBox>

            <MDBox mt={4} mb={1}>
              <MDButton
                variant="gradient"
                color="info"
                fullWidth
                onClick={() => {
                  const newErrors = {};
                  if (!userEmail) newErrors.userEmail = "Email is required";
                  if (!userPassword) newErrors.userPassword = "Password is required";
                  if (Object.keys(newErrors).length > 0) {
                    setErrors(newErrors);
                  } else {
                    checklogin();
                  }
                }}
              >
                Sign In
              </MDButton>
            </MDBox>
          </>
        )}

        {/* -------- 2FA Verification Step -------- */}
        {show2FAInput && (
          <MDBox textAlign="center" mt={3}>
            {qrCode && (
              <>
                <MDTypography variant="h6" color="info">
                  Scan this QR code with your 2FA app
                </MDTypography>
                <img
                  src={`data:image/png;base64,${qrCode}`}
                  alt="QR Code"
                  style={{ width: "200px", margin: "15px 0", borderRadius: "8px" }}
                />
              </>
            )}

            <MDInput
              type="text"
              label="Enter 6-digit code"
              variant="standard"
              fullWidth
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value)}
            />
            <MDBox mt={3}>
              <MDButton variant="gradient" color="success" fullWidth onClick={verify2FA}>
                Verify 2FA
              </MDButton>
            </MDBox>
          </MDBox>
        )}

        {/* -------- Message + Footer -------- */}
        <MDBox mt={2} mb={1} textAlign="center">
          <MDTypography variant="button" color="primary">
            {message}
          </MDTypography>
        </MDBox>

        <MDBox mt={3} mb={1} textAlign="center">
          <MDTypography variant="button" color="text">
            Don’t have an account?{" "}
            <MDTypography
              component={Link}
              to="/authentication/sign-up/cover"
              variant="button"
              color="info"
              fontWeight="medium"
              textGradient
            >
              Sign up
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
