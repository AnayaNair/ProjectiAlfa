import React, { useState, useEffect } from 'react';
import { Card, Grid } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import configData from "config/config.js"
import { useSearchParams } from 'react-router-dom';
import MDButton from "components/MDButton";
import { generateECKeyPairAndDownload } from 'layouts/commercialpaper/generateECKeyPairAndDownload';
import ProgressModal from 'customcomponents/progressmodal';
import { useNavigate } from 'react-router-dom';

export default function Profile() {

    const [searchParams] = useSearchParams();
    const orgid = searchParams.get('orgid');
    const [orgData, setOrgData] = useState('')
    const SERVER_URL = configData.serverUrl;
    const [isLoading, setLoading] = useState(true);
    const storedValue = localStorage.getItem("authenticated");
    const [isCreateDisabled, setIsCreateDisabled] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const BLKCHAIN_URL = configData.blockchainUrl;   
    const navigate = useNavigate(); 
    let logindata = {};
    if (storedValue && isJsonString(storedValue)) {
        logindata = JSON.parse(storedValue);
    }
    
    const [currentMessage, setCurrentMessage] = useState("");
    const orgData1 = {
        orgId: "SF/2025-26/O/001",
        orgName: "Organization Name",
        orgTradingName: "Trading Name",
        orgEmail: "example@example.com",
        orgAddress: "Address",
        orgCity: "City",
        orgStates: "State",
        orgCountry: "Country",
        orgPincode: "Pincode",
        orgPhoneno: "Phone Number",
        orgWebsite: "https://example.com",
        orgRegno: "Registered Number",
        orgAnnualRevenue: "Annual Revenue",
        orgCoreSectorOperation: "Core Sector",
        orgGrossVal: "Gross Value",
        orgGrossNonperfloans: "Gross Non-Performing Loans",
        orgCurrentSizeLoan: "Current Size of Loan Book",
        orgExpFundingAmt: "Expected Funding Amount",
        orgKycStatus: 'Approved',
        orgAccountNumber: '',
        orgBankName: 'State Bank of India (SBI)',
        orgIfscCode: '',
    };

    function cleanBase64Key(pemOrBase64) {
        if (!pemOrBase64) return "";

        return pemOrBase64
            .replace(/-----BEGIN [A-Z ]+-----/g, "")
            .replace(/-----END [A-Z ]+-----/g, "")
            .replace(/\s+/g, ""); // strip spaces, newlines, tabs
    }
   

    async function Createorginblockchain() {
        try {
         setIsOpen(true);
         setCurrentMessage("Generating blockchain keys...");
         
         var lworgname = orgData[0].orgName.toLowerCase()
         var splorgname = lworgname.split(" ")[0]
        //  alert(splorgname);
            const { publicKeyBase64, privateKeyBase64 } = await generateECKeyPairAndDownload(splorgname);   
            
            const cleanPub = cleanBase64Key(publicKeyBase64);
            const cleanPriv = cleanBase64Key(privateKeyBase64);
            const payload = {
                orgid: orgData[0].orgId,
                orgname: orgData[0].orgName,
                privatekey: cleanPriv,
                publickey: cleanPub,
            };
            
            var url = BLKCHAIN_URL +  "createorg"
            const response = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

                  
            setIsCreateDisabled(true);
            if (!response.ok) {
        throw new Error(`HTTP ${response.status} - ${response.statusText}`);
      }

      const json = await response.json();
      console.log("✅ Blockchain creation response:", json);

      setCurrentMessage(`Organization successfully registered on blockchain!`);
      setIsCreateDisabled(true);

      // Auto-close modal
      setTimeout(() => {
        setIsOpen(false);
        setCurrentMessage("");
      }, 1000);
    } catch (error) {
      console.error("❌ Createorginblockchain error:", error);
      setCurrentMessage(`Error creating organization on blockchain: ${error.message}`);
      setTimeout(() => {
        setIsOpen(false);
        setCurrentMessage("");
      }, 2000);
    }
            
}
    

    function isJsonString(str) {
        try {
            JSON.parse(str);
            return true;
        } catch (e) {
            return false;
        }
    }

 useEffect(() => {
        const user = sessionStorage.getItem("userEmail");
        if (!user) {
        navigate("/authentication/sign-in/cover", { replace: true });
        }
    }, []);

    useEffect(() => {
        const listorg = async () => {            
            try {
                if (logindata.rolename == "Client") {
                    var url = (SERVER_URL + 'organization/listorgclient?org=' + logindata.userName)
                }
                else if (orgid != null)
                {
                    var url = (SERVER_URL + 'organization/getorg?orgid=' + orgid)
                }
                else {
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
                                orgId: prop.orgid,
                                orgName: prop.orgname,
                                orgTradingName: prop.tradingnm,
                                orgEmail: prop.email,
                                orgAddress: prop.address,
                                orgCity: prop.city,
                                orgStates: prop.state,
                                orgCountry: prop.country,
                                orgPincode: prop.pincode,
                                orgPhoneno: prop.phoneno,
                                orgWebsite: prop.compwebsite,
                                orgRegno: prop.regno,
                                orgAnnualRevenue: prop.annualrev,
                                orgCoreSectorOperation: prop.coresector,
                                orgGrossVal: prop.grossvalloandis,
                                orgGrossNonperfloans: prop.grossperfloand,
                                orgCurrentSizeLoan: prop.currsizeloan,
                                orgExpFundingAmt: prop.expfundingamt,
                                orgprvkeystatus: prop.prvkeystatus,
                                orgKycStatus: prop.orgkycstatus,
                                orgAccountNumber: prop.orgaccountnumber,
                                orgBankName: prop.orgbankname,
                                orgIfscCode: prop.orgifsccode,

                            }
                        });

                    setOrgData(objdata);
                    // alert(objdata[0].orgprvkeystatus)

                    if (objdata[0].orgprvkeystatus == 'UPDATED')
                    {
                        setIsCreateDisabled(true);
                    }
                    // alert(orgData[0].orgId)
                    setLoading(false);
                }
            } catch (error) {
                console.log(error);
            }


        }
        listorg();
    }, []);
    if (isLoading) {
        return <DashboardLayout>
            <DashboardNavbar />
            <MDBox my={6}><div className="App">Loading...</div>;
            </MDBox></DashboardLayout>
    }
    if (isLoading) {
    return (
      <DashboardLayout>
        <DashboardNavbar />
        <MDBox my={6}><div>Loading...</div></MDBox>
      </DashboardLayout>
    );
  }

    return (
        <>
            <DashboardLayout>
                <DashboardNavbar />
                <MDBox my={6}>
                    <Grid container spacing={3} justifyContent="center">
                        <Grid item xs={12} lg={8}>
                            <Card>
                                <MDBox mt={3} mb={8} mx={2} textAlign="left">
                                    <MDBox color="white" bgColor="info" variant="gradient" borderRadius="lg" shadow="lg" opacity={1} p={2}>
                                        Organization Profile
                                    </MDBox>
                                </MDBox>                               
                                <MDBox p={3}>
                                    <Grid container spacing={3}>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Organization ID
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgId}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Name
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgName}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Trading Name
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgTradingName}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Email
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgEmail}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Address
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgAddress}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    City
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgCity}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    State
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgStates}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Country
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgCountry}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Pincode
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgPincode}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Phone Number
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgPhoneno}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Website
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgWebsite}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Registered Number
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgRegno}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Kyc Status
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgKycStatus}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Account Number
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgAccountNumber}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Bank Name
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgBankName}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Ifsc Code
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgIfscCode}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                    </Grid>
                                </MDBox>
                                <MDBox p={3} mt={3} bgcolor="#f0f2f5">
                                    <MDTypography variant="h5" fontWeight="bold">
                                        Financial Information
                                    </MDTypography>
                                </MDBox>
                                <MDBox p={3}>
                                    <Grid container spacing={3}>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Annual Revenue
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgAnnualRevenue}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Core Sector of Operation
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgCoreSectorOperation}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Gross Value of Loans Disbursed
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgGrossVal}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Gross Non-Performing Loans
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgGrossNonperfloans}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Current Size of Loan Book Outstanding
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgCurrentSizeLoan}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <MDBox>
                                                <MDTypography variant="body2" color="textSecondary">
                                                    Expected Funding Amount
                                                </MDTypography>
                                                <MDTypography variant="body1" fontWeight="bold">
                                                    {orgData[0].orgExpFundingAmt}
                                                </MDTypography>
                                            </MDBox>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            &nbsp;
                                        </Grid>
                                        <Grid item xs={12}>
                                            <Grid container spacing={2} justifyContent="flex-end" alignItems="center">
                                                <Grid item>
                                                    <MDButton
                                                        variant="gradient"
                                                        color="info"
                                                        onClick={(e) => Createorginblockchain()}
                                                        disabled={isCreateDisabled}
                                                    >
                                                        Generate Key
                                                    </MDButton>
                                                </Grid>

                                                {/* small right spacer */}
                                                <Grid item sx={{ width: "0.5rem" }} />
                                            </Grid>
                                        </Grid>
                                    </Grid>
                                </MDBox>
                            </Card>
                        </Grid>
                    </Grid>
                </MDBox>
                 {/* ✅ Modal for feedback */}
      <ProgressModal
        isOpen={isOpen}
        currentMessage={currentMessage}
        onClose={() => setIsOpen(false)}
      />
            </DashboardLayout>




        </>
    );
}


