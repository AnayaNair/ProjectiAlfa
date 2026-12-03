import { useState, useEffect } from "react";
import Card from "@mui/material/Card";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import CoverLayout from "layouts/authentication/components/CoverLayout";
import bgImage from "assets/images/bg-reset-cover.jpeg";
import { useNavigate } from "react-router-dom";
import configData from "config/config.js"

function Cover() {
  const navigate = useNavigate();
  const SERVER_URL = configData.serverUrl;
  const [email, setEmail] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState("");

  // 🔁 Countdown effect
  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
    } else if (countdown === 0 && isSending) {
      // After 60 seconds, go back to login page
      setIsSending(false);
      setMessage("Redirecting to login page...");
      setTimeout(() => navigate("/authentication/sign-in/cover", { replace: true }), 2000);
    }
    return () => clearTimeout(timer);
  }, [countdown, isSending, navigate]);

  // 📧 Function to send secured password mail
  const resetPassword = async (e) => {
    e.preventDefault();

    if (!email) {
      setMessage("❌ Please enter a valid email address.");
      return;
    }

    try {
      setIsSending(true);
      setCountdown(60);
      setMessage("⏳ Sending secured password...");

      // ✅ Call your backend API (replace URL below)
      const response = await fetch(SERVER_URL + "user/send_reset_mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setMessage("✅ Secured password sent! Please check your email.");
      } else {
        setMessage("❌ Failed to send password. Try again later.");
        setIsSending(false);
      }
    } catch (error) {
      console.error(error);
      setMessage("❌ Error sending password. Please try again.");
      setIsSending(false);
    }
  };

  return (
    <CoverLayout coverHeight="50vh" image={bgImage}>
      <Card>
        <MDBox
          variant="gradient"
          bgColor="info"
          borderRadius="lg"
          mx={2}
          mt={2}
          py={2}
          mb={1}
          textAlign="center"
        >
          <MDTypography variant="h3" fontWeight="medium" color="white" mt={1}>
            Reset Password
          </MDTypography>
          <MDTypography display="block" variant="button" color="white" my={1}>
            {isSending
              ? `Please wait... Sending in ${countdown} seconds`
              : "You will receive an e-mail in maximum 60 seconds"}
          </MDTypography>
        </MDBox>

        <MDBox pt={4} pb={3} px={3}>
          <MDBox component="form" role="form" onSubmit={resetPassword}>
            <MDBox mb={4}>
              <MDInput
                type="email"
                label="Email"
                variant="standard"
                fullWidth
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSending}
              />
            </MDBox>
            <MDBox mt={6} mb={1}>
              <MDButton
                variant="gradient"
                color="info"
                fullWidth
                type="submit"
                disabled={isSending}
              >
                {isSending ? "Processing..." : "Reset"}
              </MDButton>
            </MDBox>
          </MDBox>

          {message && (
            <MDTypography
              variant="button"
              color={message.startsWith("✅") ? "success" : "error"}
              textAlign="center"
              display="block"
              mt={2}
            >
              {message}
            </MDTypography>
          )}
        </MDBox>
      </Card>
    </CoverLayout>
  );
}

export default Cover;
