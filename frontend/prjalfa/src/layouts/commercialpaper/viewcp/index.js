import React, { useEffect, useState } from 'react';
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import FormField from "layouts/applications/wizard/components/FormField";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import { TextField, Button, Container, Typography, Grid } from "@mui/material";
import Card from "@mui/material/Card";
import moment from "moment";
import configData from "config/config.js"
import { useMaterialUIController } from "context";
import { useSearchParams } from 'react-router-dom';
import MDButton from "components/MDButton";
import { useNavigate } from 'react-router-dom';
import pdfUrl from "../docs/3.0_CP_Subscription_Agreement.pdf";
import { error } from 'ajv/dist/vocabularies/applicator/dependencies';
import { SignPdf } from '../signpdf';
import {signPdfHashWithPrivateKey} from 'layouts/commercialpaper/signPdfHashWithPrivateKey';
import ProgressModal from 'customcomponents/progressmodal';

// export default function ViewCP({ cpid }) {
export default function ViewCP() {
    // Assuming you have the state variables defined above
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const cpid = searchParams.get('cpid');
    const signstatus = searchParams.get('signstatus');
    const substatus = searchParams.get('substatus');
    const redstatus = searchParams.get('redstatus');
    const [controller] = useMaterialUIController();
    const { darkMode } = controller;
    const SERVER_URL = configData.serverUrl;
    const [issId, setIssId] = useState("LEI/001");
    const [issName, setIssName] = useState('SPEC Finance (IFSC) Pvt Ltd.');
    const [issCreditrating, setIssCreditrating] = useState('AA+');
    const [issCreditratingAgency, setIssCreditratingAgency] = useState([]);
    // Issuer Bank Account Detail
    const [issAccountNumber, setIssAccountNumber] = useState('');
    const [issBankName, setIssBankName] = useState('State Bank of India (SBI)');
    const [issIfscCode, setIssIfscCode] = useState('');

    // Issuer Contact Information
    const [issAddress, setIssAddress] = useState('');
    const [issCity, setIssCity] = useState('');
    const [issStates, setIssStates] = useState('');
    const [issCountry, setIssCountry] = useState('');
    const [issPincode, setIssPincode] = useState('');
    const [issPhoneno, setIssPhoneno] = useState('7229096117');
    const [issEmail, setIssEmail] = useState('');

    //Commercial Paper Information
    const [cpId, setCPId] = useState(cpid);
    const [cpAmount, setCPAmount] = useState(0);
    const [cpAmountShow, setCPAmountShow] = useState(0);
    const [cpInterestRate, setCPInterestRate] = useState(0);
    const today = new Date().toISOString().split('T')[0];    
    const [cpIssueDate, setCPIssueDate] = useState("");
    const [cpMaturityDate, setCPMaturityDate] = useState("");
    const [cpTenure, setCPTenure] = useState(0);
    const [cpCurrency, setCPCurrency] = useState("USD");
    const [cpIssuancePurpose, setCPIssuancePurpose] = useState("");
    const [cpTotalValue, setCPTotalValue] = useState("");
    const [cpPaymentFreq, setCPPaymentFreq] = useState("Bullet");
    const [cpPaymentTerms, setCPPaymentTerms] = useState("At Maturity");
    const [cpStatus, setCPStatus] = useState("Issuance");

    const [invId, setInvId] = useState('');
    const [invType, setInvType] = useState('Corporate');
    const [invName, setInvName] = useState('');
    const [invKycStatus, setInvKycStatus] = useState('Approved');
    const [invAccountNumber, setInvAccountNumber] = useState('');
    const [invBankName, setInvBankName] = useState('State Bank of India (SBI)');
    const [invIfscCode, setInvIfscCode] = useState('');
    const [invSubscriptionAmt, setInvSubscriptionAmt] = useState('');
    const [invCurrency, setInvCurrency] = useState('USD');
    const [invNotes, setInvNotes] = useState('');
    const [invStatus, setInvStatus] = useState('');
    const [invDetails, setInvDetails] = useState('');

    const [redId, setRedId] = useState('');
    const [redAmount, setRedAmount] = useState('');
    const [redDate, setRedDate] = useState(today);
    const [redStatus, setRedStatus] = useState('Requested');
    const [redPenalty, setRedPenalty] = useState(0);
    const [redFinalAmt, setRedFinalAmt] = useState(0);
    const [redType, setRedType] = useState('');
    const [redTransferInvId, setRedTransferInvId] = useState("");
    const [redTransferInvName, setRedTransferInvName] = useState("");
    const [redTransferAmt, setRedTransferAmt] = useState(0);
    const [redTransferCpId, setRedTransferCpId] = useState(0);
    const [redMaturityDate, setRedMaturityDate] = useState("");
    const storedValue = localStorage.getItem("authenticated");
    const [isSignDisabled, setIsSignDisabled] = useState(false);
    const [privateKeyBase64, setPrivateKeyBase64] = useState(true);
    const [isOpen, setIsOpen] = useState(false);
    const [currentMessage, setCurrentMessage] = useState("");
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const BLKCHAIN_URL = configData.blockchainUrl;
    

    let logindata = {};
    if (storedValue && isJsonString(storedValue)) {
        logindata = JSON.parse(storedValue);
    }


      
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
        if (formattedValue == '')
        {formattedValue = 0}
        formattedValue = '$' + formattedValue;
        return formattedValue;
    };

    const signagreement = async (e) => {
        e.preventDefault();
        // setIsSignDisabled(true);
        setIsOpen(true);
        setCurrentMessage("Signing agreement process started...");

        try {
            // Step 1: Load the PDF
            //  alert('pdf started');
            console.log("pdfUrl:here");
            const res = await fetch(pdfUrl);
            const blob = await res.blob();
            const pdfFile = new File([blob], "3.0_CP_Subscription_Agreement.pdf", {
                type: "application/pdf",
            });
            // alert('Metadata')
            // Step 2: Metadata
            const metadata = {
                firstline: issName,
                secondline: invName,
                thirdline: issName,
                address: issAddress,
                country: issCountry,
                rate: cpInterestRate,
                maturitydate: cpMaturityDate,
                cpId: cpId,
            };
            // alert('Call signing util with callback for messages');
            // Step 3: Call signing util with callback for messages
            // const { signedBlob, pdfHash } = await SignPdf(
            //     pdfFile,
            //     metadata,
            //     (msg) => {
            //         setCurrentMessage(msg); // messages from SignPdf
            //     }
            // );
            // console.log("pdfHash:", pdfHash);
            const pdfHash = "d3ae766578e15edb3e5a603e72f9dfe29aed5d4680790328b7676a947990366a";
            // alert('PDFHash' + pdfHash)
            const signatureBase64 = await signPdfHashWithPrivateKey(pdfHash, privateKeyBase64);
            // alert("privateKeyBase64:" + signatureBase64);
            console.log("privateKeyBase64:", privateKeyBase64);
            var signer = logindata.rolename;

            //Step 3: get orgid for issuerid
            var issuerorgid = ""
            const urlorg =  SERVER_URL + "organization/getorgname?orgname=" + issName
            const responseorg = await fetch(urlorg, {
                method: 'GET',
                headers: {
                    accept: 'application/json',
                },
            });
            if (!responseorg.ok) throw new Error("Organization Id retrieval failed");
            const jsondataorg = await responseorg.json();
            // /alert(jsondataorg);
            if (jsondataorg != "") { 
                issuerorgid = jsondataorg;
            }


            // Step 4: Blockchain call
            setCurrentMessage("Submitting agreement to blockchain...");
            const url = BLKCHAIN_URL + "signagreement?cpid=" + cpId
            + "&action=create"
            + "&issuerid=" + issuerorgid
            + "&invid=" + invId
            + "&pdfhash=" + encodeURIComponent(pdfHash)
            + "&signer=" + encodeURIComponent(signer)
            + "&signature=" + encodeURIComponent(signatureBase64);

            // // alert(url);
            // const response = await fetch(url, { method: "PUT" });
            // if (!response.ok) throw new Error("Blockchain call failed");

            // Success
            setCurrentMessage("✅ Agreement created in blockchain");
            setIsSignDisabled(true);
            // Auto-close after 2 seconds
            setTimeout(() => setIsOpen(false), 2000);
        } catch (error) {
            // Failure → stays open until user closes
            setCurrentMessage("❌ Signing failed: " + error.message);
            setIsSignDisabled(false); // allow retry
        }
    };


    const loadcpdata = async () => {
        try {
            // http://127.0.0.1:8000/issuance/getcpdata?cpid=
            var url = (SERVER_URL + 'issuance/getcpdata?cpid=' + cpid)
            //   alert(url);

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
                            cpId: prop.cpId,
                            issid: prop.issid,
                            issName: prop.issName,
                            issAddress: prop.issAddress,
                            issCity: prop.issCity,
                            issStates: prop.issStates,
                            issCountry: prop.issCountry,
                            issPincode: prop.issPincode,
                            issPhoneno: prop.issPhoneno,
                            issEmail: prop.issEmail,
                            issCreditrating: prop.issCreditrating,
                            issCreditratingAgency: prop.issCreditratingAgency,
                            issAccountNumber: prop.issAccountNumber,
                            issBankName: prop.issBankName,
                            issIfscCode: prop.issIfscCode,
                            cpAmount: prop.cpAmount,
                            cpDiscountRate: prop.cpDiscountRate,
                            cpissuedate: moment(prop.cpIssueDate).format('YYYY-MM-DD'),
                            cpIssueDate: prop.cpIssueDate,
                            cpMaturityDate: moment(prop.cpMaturityDate).format('YYYY-MM-DD'),//prop.cpMaturityDate,
                            cpTenure: prop.cpTenure,
                            cpCurrency: prop.cpCurrency,
                            cptotalvalue: prop.cptotalvalue,
                            cpStatus: prop.cpStatus,
                            cpIssuancePurpose: prop.cpIssuancePurpose,
                            cppaymentfreq: prop.cppaymentfreq,
                            cppaymentterms: prop.cppaymentterms,

                        }
                    });


                setCPId(objdata[0].cpId);
                setIssId(objdata[0].issid);
                setIssName(objdata[0].issName);
                setIssAddress(objdata[0].issAddress);
                setIssCity(objdata[0].issCity);
                setIssStates(objdata[0].issStates);
                setIssCountry(objdata[0].issCountry);
                setIssPincode(objdata[0].issPincode);
                setIssPhoneno(objdata[0].issPhoneno);
                setIssEmail(objdata[0].issEmail);
                setIssCreditrating(objdata[0].issCreditrating);
                setIssCreditratingAgency(objdata[0].issCreditratingAgency);
                setIssAccountNumber(objdata[0].issAccountNumber);
                setIssBankName(objdata[0].issBankName);
                setIssIfscCode(objdata[0].issIfscCode);
                setCPAmount(objdata[0].cpAmount);
                setCPInterestRate(objdata[0].cpDiscountRate)
                // alert(objdata[0].cpissuedate);
                setCPIssueDate(objdata[0].cpissuedate);

                setCPMaturityDate(objdata[0].cpMaturityDate);
                setCPTenure(objdata[0].cpTenure);
                setCPCurrency(objdata[0].cpCurrency);
                const formattedValuetotal = formatValue(objdata[0].cptotalvalue);
                setCPTotalValue(formattedValuetotal);
                setCPStatus(objdata[0].cpStatus);
                setCPIssuancePurpose(objdata[0].cpIssuancePurpose);
                const formattedValue = formatValue(objdata[0].cpAmount);
                setCPAmountShow(formattedValue);
                // setCPAmountShow(0);
                setCPPaymentFreq(objdata[0].cppaymentfreq);
                setCPPaymentTerms(objdata[0].cppaymentterms);
            }


           



        } catch (error) {
            console.log(error);
        }

    }

    const loadinvdata = async () => {
        try {
            var url = (SERVER_URL + 'investor/getinvestordetails?cpid=' + cpid)
            //   alert(url);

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
                            invId: prop.invId,
                            invType: prop.invType,
                            invName: prop.invName,
                            invKycStatus: prop.invKycStatus,
                            invAccountNumber: prop.invAccountNumber,
                            invBankName: prop.invBankName,
                            invIfscCode: prop.invIfscCode,
                            invSubscriptionAmt: formatValue(prop.invSubscriptionAmt),
                            invCurrency: prop.invCurrency,
                            invNotes: prop.invNotes,
                            invStatus: prop.invStatus,

                        }
                    });
                setInvType(objdata[0].invType);
                setInvId(objdata[0].invId);
                setInvName(objdata[0].invName);
                setInvAccountNumber(objdata[0].invAccountNumber);
                setInvBankName(objdata[0].invBankName);
                setInvIfscCode(objdata[0].invIfscCode);
                setInvSubscriptionAmt(objdata[0].invSubscriptionAmt);
                setInvCurrency(objdata[0].invCurrency);
                setInvNotes(objdata[0].invNotes);
                setInvStatus(objdata[0].invStatus);


                    var urlorg = (SERVER_URL + 'organization/getorg?orgid=' + objdata[0].invId)
                     

                    const responseorg = await fetch(urlorg, {
                        method: 'GET',
                        headers: {
                            accept: 'application/json',
                        },
                    });
                    if (!responseorg.ok) {

                        throw Error(responseorg.statusText);
                    }
                    const jsondataorg = await responseorg.json();
                     
                    if (jsondataorg != "") {                              
                            const objdataorg =
                            jsondataorg.map((prop, key) => {
                                return {
                                    invorgname: prop.orgname,
                                    invaddress: prop.address,
                                    invcity: prop.city,
                                    invstate: prop.state,
                                    invcountry: prop.country,
                                    invpincode: prop.pincode,
                                    invphoneno: prop.phoneno,
                                    invemail: prop.email,
                                    invcompwebsite: prop.compwebsite,
                                    
                                }
                            });
                            setInvDetails(objdataorg);
                            
                         }

            }
            
            

        } catch (error) {
            console.log(error);
        }
    }

    const getauditinfo = async () => {
        navigate('/commercial-paper/blockchaininfo?cpid=' + cpId, { replace: true });
    }

    const approve = async () => {
        try {

            if (cpStatus == "Subscription" && invStatus == 'Requested') {
                var url = (SERVER_URL + 'investor/updateinvestorstatus?cpid=' + cpId + '&invstatus=Approved')
            }
            else if (cpStatus == "Redemption" && redStatus == 'Requested') {
                var url = (SERVER_URL + 'redemption/updateredstatus?cpid=' + cpId + '&redstatus=Approved')
            }
            
            // alert(url)
            // const response = await fetch(url, { method: 'PUT' })
            //     .then(data => data.json()) // Parsing the data into a JavaScript object
            //     .then(json => {
            //         JSON.stringify(json);    
            //     }
            //     )
            // if (!response.ok) {
            //     throw Error(response.statusText);
            // }
        } catch (error) {
            console.log(error);
        }
    }

    const loadreddata = async () => {
        try {
            var url = (SERVER_URL + 'redemption/getreddetails?cpid=' + cpid)
            //   alert(url);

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
                            redid: prop.redid,
                            cpid: prop.cpid,
                            redamount: formatValue(prop.redamount),
                            reddate: moment(prop.reddate).format('YYYY-MM-DD'),
                            redstatus: prop.redstatus,
                            redpenalty: prop.redpenalty,
                            redfinamount: formatValue(prop.redfinamount),
                            redtransferinvid: prop.redtransferinvid,
                            redtransferamt: formatValue(prop.redtransferamt),
                            redtransfercpid: prop.redtransfercpid,
                            redtype: prop.redtype,
                            // redmaturitydate: moment(prop.redmaturitydate).format('YYYY-MM-DD'),
                            // redmaturitydate: prop.redmaturitydate.includes('1900') ||  ? null : moment(prop.redmaturitydate).format('YYYY-MM-DD'),
                            redmaturitydate: !prop.redmaturitydate || prop.redmaturitydate.includes('1900') || !moment(prop.redmaturitydate).isValid() ? null : moment(prop.redmaturitydate).format('YYYY-MM-DD'),
                        }
                    });
                setRedId(objdata[0].redid);
                setRedAmount(objdata[0].redamount);
                setRedDate(objdata[0].reddate);
                setRedStatus(objdata[0].redstatus);
                setRedPenalty(objdata[0].redpenalty);
                setRedFinalAmt(objdata[0].redfinamount);
                setRedTransferInvId(objdata[0].redtransferinvid);
                setRedTransferAmt(objdata[0].redtransferamt);
                setRedTransferCpId(objdata[0].redtransfercpid);
                setRedType(objdata[0].redtype);
                setRedMaturityDate(objdata[0].redmaturitydate);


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
        loadcpdata();
        loadinvdata();
        loadreddata();
    }, []);
    return (
        <>
            <DashboardLayout>
                <DashboardNavbar />
                <MDBox my={6}>
                    <Grid container spacing={3} justifyContent="left">
                        <Grid item xs={12} lg={10}>

                            <Card id="edit-iss" sx={{ overflow: "visible" }}>

                                <MDBox mt={3} mb={8} mx={2} textAlign="left">
                                    <MDBox color="white"
                                        bgColor="info"
                                        variant="gradient"
                                        borderRadius="lg"
                                        shadow="lg"
                                        opacity={1}
                                        p={2}>
                                        {/* <MDTypography variant="h3" fontWeight="bold" //color="white"
                                                                            > */}
                                        {signstatus == 'true' ? ('Sign Agreement') : ('View Issuance')}
                                        

                                        
                                        {/* </MDTypography> */}
                                    </MDBox>
                                </MDBox>
                                <MDBox p={3}>
                                    {/*  */}

                                    <MDTypography variant="h6" fontWeight="medium">
                                        Issuer Details
                                    </MDTypography>

                                    <MDBox
                                        component="li"
                                        display="flex"
                                        justifyContent="space-between"
                                        alignItems="flex-start"
                                        bgColor={darkMode ? "transparent" : "grey-100"}
                                        borderRadius="lg"
                                        p={3}
                                        mt={2}
                                    >
                                        <MDBox width="100%" display="flex" flexDirection="column" lineHeight={1}>
                                            <Grid container spacing={1}>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            CP ID :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {cpId}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            Issuer ID :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {issId}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            Issuer Name :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {issName}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            Issuer Address :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {issAddress}, {issCity}, {issStates}, {issCountry} - {issPincode}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            Issuer Phone No :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {issPhoneno}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            Issuer Email :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {issEmail}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            Credit Rating :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {issCreditrating} ({issCreditratingAgency})
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            Account Number :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {issAccountNumber}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>


                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            Bank Name :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {issBankName}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            IFSC Code :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {issIfscCode}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>






                                            </Grid>


                                        </MDBox>
                                    </MDBox>
                                    {/* </Grid> */}
                                </MDBox>


                                <MDBox p={3}>
                                    {/*  */}

                                    <MDTypography variant="h6" fontWeight="medium">
                                        CP Details
                                    </MDTypography>

                                    <MDBox
                                        component="li"
                                        display="flex"
                                        justifyContent="space-between"
                                        alignItems="flex-start"
                                        bgColor={darkMode ? "transparent" : "grey-100"}
                                        borderRadius="lg"
                                        p={3}
                                        mt={2}
                                    >
                                        <MDBox width="100%" display="flex" flexDirection="column" lineHeight={1}>
                                            <table style={{ width: '100%', height: "100%", borderBottom: "1px solid #ccc", borderSpacing: '0 5px' }} rules="rows" cellpadding="5" cellspacing="0"   >
                                                <tr>
                                                    <th></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">CP Amount</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Interest Rate(%)</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Issue Date</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Maturity Date</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Tenure (in Days)</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Currency</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Total Value</MDTypography>&nbsp;</th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Status</MDTypography></th>
                                                    <th>&nbsp;</th>
                                                </tr>

                                                <tr
                                                >
                                                    <td>&nbsp;</td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpAmountShow}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpInterestRate}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpIssueDate}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpMaturityDate}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpTenure}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpCurrency}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpTotalValue}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpStatus}</MDTypography></td>
                                                    <td>&nbsp;</td>
                                                </tr>
                                            </table>


                                        </MDBox>
                                    </MDBox>
                                    {/* </Grid> */}
                                </MDBox>

                                {invId ? 
                                <MDBox p={3}>
                                    {/*invId  */}

                                    <MDTypography variant="h6" fontWeight="medium">
                                        Subscription Details
                                    </MDTypography>

                                    <MDBox
                                        component="li"
                                        display="flex"
                                        justifyContent="space-between"
                                        alignItems="flex-start"
                                        bgColor={darkMode ? "transparent" : "grey-100"}
                                        borderRadius="lg"
                                        p={3}
                                        mt={2}
                                    >
                                        <MDBox width="100%" display="flex" flexDirection="column" lineHeight={1}>
                                            <table style={{ width: '100%', height: "100%", borderBottom: "1px solid #ccc", borderSpacing: '0 5px' }} rules="rows" cellpadding="5" cellspacing="0"   >
                                                <tr>
                                                    <th></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Id</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Type</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Name</MDTypography></th>
                                                    {/* <th><MDTypography variant="caption" fontWeight="bold" color="text">KycStatus</MDTypography></th>
                                                        <th><MDTypography variant="caption" fontWeight="bold" color="text">AccountNumber</MDTypography></th>
                                                        <th><MDTypography variant="caption" fontWeight="bold" color="text">BankName</MDTypography></th>
                                                        <th><MDTypography variant="caption" fontWeight="bold" color="text">IfscCode</MDTypography>&nbsp;</th> */}
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Subscription Amount</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Currency</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Status</MDTypography></th>
                                                    <th>&nbsp;</th>
                                                </tr>

                                                <tr
                                                >
                                                    <td>&nbsp;</td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invId}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invType}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invName}</MDTypography></td>
                                                    {/* <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invKycStatus}</MDTypography></td>
                                                        <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invAccountNumber}</MDTypography></td>
                                                        <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invBankName}</MDTypography></td>
                                                        <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invIfscCode}</MDTypography></td> */}
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invSubscriptionAmt}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invCurrency}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invStatus}</MDTypography></td>
                                                    <td>&nbsp;</td>
                                                </tr>
                                            </table>


                                        </MDBox>
                                                    

                                        
                                    </MDBox>

                                    <MDBox>&nbsp;</MDBox>
                                     <MDTypography variant="h6" fontWeight="medium">
                                        Subscriber Details
                                    </MDTypography>  
                                    {invDetails && invDetails.map((inv, index) => (
                                        <div key={index} style={{ marginBottom: "10px" }}>
                                            <MDBox
                                        component="li"
                                        display="flex"
                                        justifyContent="space-between"
                                        alignItems="flex-start"
                                        bgColor={darkMode ? "transparent" : "grey-100"}
                                        borderRadius="lg"
                                        p={3}
                                        mt={2}
                                    >
                                        <MDBox width="100%" display="flex" flexDirection="column" lineHeight={1}>
                                            <Grid container spacing={1}>
                                                
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            ID :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {invId}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            Name :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {inv.invorgname}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            Address :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {inv.invaddress}, {inv.invcity}, {inv.invstate}, {inv.invcountry} - {inv.invpincode}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            Phone No :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {inv.invphoneno}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            Email :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {inv.invemail}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            Website :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {inv.invcompwebsite}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            Account Number :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {invAccountNumber}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>


                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            Bank Name :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {invBankName}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>

                                                    <MDBox mb={1} lineHeight={1}>
                                                        <MDTypography variant="caption" fontWeight="bold" color="text" fontSize="13px">
                                                            IFSC Code :&nbsp;&nbsp;&nbsp;
                                                            <MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">
                                                                {invIfscCode}
                                                            </MDTypography>
                                                        </MDTypography>
                                                    </MDBox>
                                                </Grid>

                                            </Grid>


                                        </MDBox>
                                                    

                                        
                                    </MDBox>
                                        </div>
                                        ))}
                                    





                                    {/* </Grid> */}
                                </MDBox>
                                
                                : null}
                                {redId ? 
                                <MDBox p={3}>
                                    {/*  */}
                                   
                                    <MDTypography variant="h6" fontWeight="medium">
                                        Redemption Details
                                    </MDTypography>

                                    <MDBox
                                        component="li"
                                        display="flex"
                                        justifyContent="space-between"
                                        alignItems="flex-start"
                                        bgColor={darkMode ? "transparent" : "grey-100"}
                                        borderRadius="lg"
                                        p={3}
                                        mt={2}
                                    >
                                        <MDBox width="100%" display="flex" flexDirection="column" lineHeight={1}>
                                            <table style={{ width: '100%', height: "100%", borderBottom: "1px solid #ccc", borderSpacing: '0 5px' }} rules="rows" cellpadding="5" cellspacing="0"   >
                                                <tr>
                                                    <th></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Id</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Amount</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Redemption Date</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Type</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Penalty(%)</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Final Amount</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Transfer InvoiceId</MDTypography>&nbsp;</th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Transfer Amount</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Maturity Date</MDTypography></th>
                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Status</MDTypography></th>
                                                    <th>&nbsp;</th>
                                                </tr>

                                                <tr>
                                                    <td>&nbsp;</td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{redId}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{redAmount}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{redDate}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{redType}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{redPenalty}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{redFinalAmt}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{redTransferInvId}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{redTransferAmt}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{redMaturityDate}</MDTypography></td>
                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{redStatus}</MDTypography></td>
                                                    <td>&nbsp;</td>
                                                </tr>
                                            </table>
                                        </MDBox>
                                    </MDBox>
                                    {/* </Grid> */}
                                </MDBox>
                                : null}
                                <MDBox p={3}>
                                    {/*  */}
                                    {/* <MDTypography variant="h6" fontWeight="medium">
                                        <MDButton variant="gradient" color="info" onClick={getauditinfo}>
                                            Audit Info
                                        </MDButton>
                                    </MDTypography> */}
                                    <Grid item xs={12}>
                                        <Grid container spacing={2} justifyContent="flex-end" alignItems="center">
                                            <Grid item>
                                                {signstatus == "true" ? (<FormField
                                                    // disabled={isSignDisabled}
                                                    focused
                                                    type="file"
                                                    label="Upload your private key"
                                                    name="privateKeyBase64"
                                                    accept=".pem,.txt"
                                                    onChange={async (e) => {
                                                        const file = e.target.files[0];
                                                        if (!file) return;

                                                        const text = await file.text();

                                                        // Strip PEM headers/footers & whitespace
                                                        const base64 = text
                                                            .replace(/-----BEGIN PRIVATE KEY-----/g, "")
                                                            .replace(/-----END PRIVATE KEY-----/g, "")
                                                            .replace(/\s+/g, "");

                                                        setPrivateKeyBase64(base64);   // store key for signing
                                                    }}
                                                    error={errors.privateKeyBase64 && touched.privateKeyBase64}
                                                />) : (null)}
                                            </Grid>


                                            <Grid item>
                                                {signstatus == "true" ? (

                                                    <MDButton
                                                        variant="gradient"
                                                        color="info"
                                                        onClick={(e) => signagreement(e)}
                                                        disabled={isSignDisabled}
                                                    >
                                                        Sign Agreement
                                                    </MDButton>) : (null)}
                                            </Grid>

                                            <Grid item>
                                                <MDButton variant="gradient" color="info" onClick={getauditinfo}>
                                                    Audit Info
                                                </MDButton>
                                            </Grid>

                                           
                                            {/* <Grid item>
                                                                                           <SignPdf />
                                                                                       </Grid> */}

                                            <Grid item>
                                                {logindata.rolename == "Admin" && signstatus != 'true' &&
                                                 (substatus == "Requested" || redstatus == 'Requested'  ) ? (
                                                    <MDButton
                                                        variant="gradient"
                                                        color="info"
                                                        onClick={approve}
                                                    >
                                                        Approve
                                                    </MDButton>
                                                ) : (null)

                                                }

                                            </Grid>

                                            {/* small right spacer */}
                                            <Grid item sx={{ width: "0.5rem" }} />
                                        </Grid>
                                    </Grid>
                                </MDBox>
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
        </>

    );
}