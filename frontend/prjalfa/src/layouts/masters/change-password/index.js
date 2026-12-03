import React, { useState } from "react";
import { Card, Grid, InputAdornment, IconButton, LinearProgress } from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import FormField from "layouts/applications/wizard/components/FormField";
import configData from "config/config.js";
import ProgressModal from "customcomponents/progressmodal";
import { useNavigate } from "react-router-dom";

function PasswordChange() {
  const [userPassword, setUserPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConPassword, setShowConPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [currentMessage, setCurrentMessage] = useState("");
  const [isSaveDisabled, setIsSaveDisabled] = useState(false);

  const SERVER_URL = configData.serverUrl;
  const navigate = useNavigate();

  const storedValue = localStorage.getItem("authenticated");
  let logindata = {};
  if (storedValue) {
    try {
      logindata = JSON.parse(storedValue);
    } catch {
      logindata = {};
    }
  }

  // ✅ Check password strength
  const checkPasswordStrength = (password) => {
    const strongPasswordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    const mediumPasswordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d]{6,}$/;

    if (strongPasswordRegex.test(password)) setPasswordStrength(100);
    else if (mediumPasswordRegex.test(password)) setPasswordStrength(50);
    else setPasswordStrength(0);
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setUserPassword(value);
    checkPasswordStrength(value);
  };

  const handleConfirmPasswordChange = (e) => {
    setConfirmPassword(e.target.value);
  };

  // ✅ Main password change API call
  const changepassword = async (e) => {
    e.preventDefault();

    let newErrors = {};
    if (!userPassword) newErrors.userPassword = "Password is required";
    if (!confirmPassword) newErrors.confirmPassword = "Confirm password is required";
    if (userPassword !== confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    const email = logindata.userEmail;
    try {
      setIsOpen(true);
      setCurrentMessage("🔄 Updating password...");

      const url =
        SERVER_URL +
        `user/updatepassword?useremail=${encodeURIComponent(email)}&userpassword=${encodeURIComponent(userPassword)}`;

      const response = await fetch(url, { method: "PUT" });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const json = await response.json();
      console.log("Password update response:", json);

      setCurrentMessage("✅ Password changed successfully! Redirecting to login...");

      // Disable the form fields
      setIsSaveDisabled(true);

      // Wait for 5 seconds, then redirect to login
      setTimeout(() => {
        setIsOpen(false);
        navigate("/authentication/sign-in/cover", { replace: true });
      }, 800);
    } catch (error) {
      console.error("❌ changepassword error:", error);
      setCurrentMessage(`❌ Error changing password: ${error.message}`);
      setTimeout(() => setIsOpen(false), 3000);
    }
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox my={6}>
        <Grid container spacing={3} justifyContent="left">
          <Grid item xs={12} lg={10}>
            <Card sx={{ overflow: "visible" }}>
              <form onSubmit={changepassword}>
                <MDBox mt={3} mb={8} mx={2} textAlign="left">
                  <MDBox
                    color="white"
                    bgColor="info"
                    variant="gradient"
                    borderRadius="lg"
                    shadow="lg"
                    opacity={1}
                    p={2}
                  >
                    Change Password
                  </MDBox>
                </MDBox>

                <MDBox pb={3} px={3}>
                  <Grid container spacing={3}>
                    {/* Password Field */}
                    <Grid item xs={12} sm={7}>
                      <FormField
                        type={showPassword ? "text" : "password"}
                        label={
                          <span style={errors.userPassword ? { color: "red" } : {}}>
                            Password*
                          </span>
                        }
                        name="userPassword"
                        value={userPassword}
                        placeholder="Enter new password"
                        disabled={isSaveDisabled}
                        error={!!errors.userPassword}
                        onChange={handlePasswordChange}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                aria-label="toggle password visibility"
                                onClick={() => setShowPassword(!showPassword)}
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
                          mt: 1,
                          "& .MuiLinearProgress-bar": {
                            backgroundColor:
                              passwordStrength === 100
                                ? "green"
                                : passwordStrength === 50
                                  ? "orange"
                                  : "red",
                          },
                        }}
                      />
                      <div
                        style={{
                          fontSize: "12px",
                          color:
                            passwordStrength === 100
                              ? "green"
                              : passwordStrength === 50
                                ? "orange"
                                : "red",
                        }}
                      >
                        {passwordStrength === 100
                          ? "Strong"
                          : passwordStrength === 50
                            ? "Medium"
                            : "Weak"}
                      </div>
                    </Grid>

                    {/* Confirm Password Field */}
                    <Grid item xs={12} sm={7}>
                      <FormField
                        type={showConPassword ? "text" : "password"}
                        label={
                          <span style={errors.confirmPassword ? { color: "red" } : {}}>
                            Confirm Password*
                          </span>
                        }
                        name="confirmPassword"
                        value={confirmPassword}
                        placeholder="Re-enter password"
                        disabled={isSaveDisabled}
                        error={!!errors.confirmPassword}
                        onChange={handleConfirmPasswordChange}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                aria-label="toggle confirm password visibility"
                                onClick={() => setShowConPassword(!showConPassword)}
                              >
                                {showConPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <MDButton
                        type="submit"
                        variant="gradient"
                        color="info"
                        disabled={isSaveDisabled}
                      >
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

      <ProgressModal
        isOpen={isOpen}
        currentMessage={currentMessage}
        onClose={() => setIsOpen(false)}
      />
    </DashboardLayout>
  );
}

export default PasswordChange;
