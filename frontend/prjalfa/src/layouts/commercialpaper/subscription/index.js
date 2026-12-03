import React, { useState, useEffect } from 'react';
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import Autocomplete from "@mui/material/Autocomplete";
import Card from "@mui/material/Card";

import Grid from "@mui/material/Grid";
import MDBox from "components/MDBox";
import ProgressModal from 'customcomponents/progressmodal';
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import FormField from "layouts/applications/wizard/components/FormField";
import configData from "config/config.js"
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import IconButton from "@mui/material/IconButton";
import pdfUrl from "layouts/commercialpaper/docs/3.0_CP_Subscription_Agreement.pdf";
import moment from "moment";
import { SignPdf } from 'layouts/commercialpaper/signpdf';
import { signPdfHashWithPrivateKey } from 'layouts/commercialpaper/signPdfHashWithPrivateKey';
import { useNavigate } from "react-router-dom";


const selectData = {

    currenciesfull: ["USD - US Dollar", "EUR - Euro", "GBP - British Pound", "JPY - Japanese Yen", "INR - Indian Rupee", "AUD - Australian Dollar",
        "CAD - Canadian Dollar", "CHF - Swiss Franc", "CNY - Chinese Yuan", "HKD - Hong Kong Dollar", "SGD - Singapore Dollar", "SEK - Swedish Krona",
        "DKK - Danish Krone", "NOK - Norwegian Krone", "ZAR - South African Rand", "MXN - Mexican Peso", "BRL - Brazilian Real", "RUB - Russian Ruble",
    ],
    currencies: ["USD", "EUR", "GBP", "JPY", "INR", "AUD", "CAD", "CHF", "CNY", "HKD", "SGD", "SEK",
        "DKK", "NOK", "ZAR", "MXN", "BRL", "RUB",
    ],
    status: [
        "Requested",
        "Approved",
        "Rejected",
    ],
    Banks: [
        "State Bank of India (SBI)", "Bank of Baroda (BOB)", "Bank of India (BOI)", "Canara Bank", "Union Bank of India",
        "Punjab National Bank (PNB)", "Indian Overseas Bank (IOB)", "Central Bank of India", "Indian Bank", "UCO Bank",
        "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank", "IndusInd Bank", "Yes Bank", "Federal Bank", "IDFC First Bank",
        "Citibank", "Standard Chartered Bank", "HSBC Bank", "Deutsche Bank", "Barclays Bank"]
};


export default function Subscription() {
    const SERVER_URL = configData.serverUrl;
    const BLKCHAIN_URL = configData.blockchainUrl;
    const CHANNEL = configData.channel;
    const storedValue = localStorage.getItem("authenticated");

    const [isOpen, setIsOpen] = useState(false);
    const [currentMessage, setCurrentMessage] = useState("");
    const [isSaveDisabled, setIsSaveDisabled] = useState(false);
    const [isSignDisabled, setIsSignDisabled] = useState(true);
    const [privateKeyBase64, setPrivateKeyBase64] = useState(true);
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

    const [invId, setInvId] = useState('');
    const [invType, setInvType] = useState('Corporate');
    const [invName, setInvName] = useState('');
    const [invSubscriptionAmt, setInvSubscriptionAmt] = useState('');
    const [invCurrency, setInvCurrency] = useState('USD');
    const [invNotes, setInvNotes] = useState('');
    const [orgData, setOrgData] = useState('')
    const [cpList, setCPList] = useState('')
    const [cpData, setCPData] = useState('')

    const [issId, setIssId] = useState('');
    const [issName, setIssName] = useState('');
    const [issAddress, setIssAddress] = useState('');
    const [issCountry, setIssCountry] = useState('');
    const [cpId, setCPId] = useState("");
    const [cpAmount, setCPAmount] = useState(0);
    const [cpInterestRate, setCPInterestRate] = useState(0);
    const [cpIssueDate, setCPIssueDate] = useState("");
    const [cpMaturityDate, setCPMaturityDate] = useState("");
    const [cpTenure, setCPTenure] = useState(0);
    const [cpCurrency, setCPCurrency] = useState("");
    const [cpTotalVal, setCPTotalVal] = useState("");
    const [cpStatus, setCPStatus] = useState("");
    const [invStatus, setInvStatus] = useState("Requested");

    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    const [rows, setRows] = useState([]);

    const [dataTableDataList, setDataTableDataList] = useState({ columns: [], rows: [], });

    const [showErrors, setShowErrors] = useState({});
    const [errorId, setErrorId] = useState('ERR001');
    const [errorDesc, setErrorDesc] = useState('');
    const [isEditable, setIsEditable] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const user = sessionStorage.getItem("userEmail");
        if (!user) {
        navigate("/authentication/sign-in/cover", { replace: true });
        }
    }, []);

    const columns = React.useMemo(
        () => [
            { Header: "id", accessor: "id" },
            { Header: "CPAmount", accessor: "cpAmount" },
            { Header: "Interest Rate", accessor: "cpInterestRate" },
            { Header: "Issue Date", accessor: "cpIssueDate" },
            { Header: "Maturity Date", accessor: "cpMaturityDate" },
            { Header: "Tenure", accessor: "cpTenure" },
            { Header: "Total CP Amount", accessor: "cptotalvalue" },
            { Header: "Currency", accessor: "cpCurrency" },
            { Header: "CP Status", accessor: "cpStatus" },

        ],
        []
    )
    const formatValue = (value) => {
        const numericValue = value.replace(/[^0-9.]/g, ''); // Remove non-numeric characters
        var formattedValue = numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ','); // Format every 3 numbers

        formattedValue = '$' + formattedValue;
        return formattedValue;
    };



    const validateForm = () => {
        const newErrors = {};
        if (!invName) {
            newErrors.invName = 'Name is required';
        }

        if (!invSubscriptionAmt) {
            newErrors.invSubscriptionAmt = 'Subscription amount is required';
        }

        if (parseFloat(invSubscriptionAmt.replace(/[$,]/g, "")) > parseFloat(cpTotalVal.replace(/[$,]/g, ""))) {
            newErrors.invSubscriptionAmt = 'Subscription amount is required';
        }

        if (!cpId) {

            newErrors.cpId = 'CPID is required';
        }

        if (!invStatus) {

            newErrors.invStatus = 'Status is required';
        }
        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (event) => {

        event.preventDefault();
        if (validateForm()) {
            // saveInvestor();
            // savecpinblockchain();
            savecp();
        }
    };

    const signagreement = async (e) => {
        e.preventDefault();
        setIsOpen(true);
        setCurrentMessage("Signing agreement process started...");

        try {
            // Step 1: Load the PDF            
            console.log("pdfUrl:here");
            const res = await fetch(pdfUrl);
            const blob = await res.blob();
            const pdfFile = new File([blob], "3.0_CP_Subscription_Agreement.pdf", {
                type: "application/pdf",
            });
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

            // Step 3: Call signing util with callback for messages
            const { signedBlob, pdfHash } = await SignPdf(
                pdfFile,
                metadata,
                (msg) => {
                    setCurrentMessage(msg); // messages from SignPdf
                }
            );

            console.log("pdfHash:", pdfHash);
            const signatureBase64 = await signPdfHashWithPrivateKey(pdfHash, privateKeyBase64);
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


            const response = await fetch(url, { method: "PUT" });
            if (!response.ok) throw new Error("Blockchain call failed");

            // Success
            setCurrentMessage("✅ Agreement created in blockchain");
            setIsSignDisabled(true);
            // clearfields();

            // Auto-close after 2 seconds
            setTimeout(() => setIsOpen(false), 2000);
        } catch (error) {

            // Failure → stays open until user closes
            setCurrentMessage("❌ Signing failed: " + error.message);
            setIsSignDisabled(false); // allow retry
        }
    };

    // var url = (BLKCHAIN_URL + 'cpcreupdasset?assetid=2&issid=' + issId + '&issname=' + issName + '&cpid=' + cpId                
    //                 + '&invid=' + invId + '&invname=' + invName + '&issdate=' + cpIssueDate
    //                 + '&matdate=' + cpMaturityDate + '&cpstatus=' + cpStatus + '&reddate=' + cpMaturityDate
    //                 + '&curr=' + cpCurrency + '&disrate=' + cpInterestRate + '&cpamt=' + cpAmount
    //                 + '&subamt=' + invSubscriptionAmt + '&redamt=' + invSubscriptionAmt
    //                 + '&penalty=0&finamt=0&transamt=0&transcpid=0&redtype=0&channel=channel1&mode=Create')




    async function savecp() {

        setIsOpen(true);
        setCurrentMessage("Signing agreement process started...");

        try {
            // // Step 1: Load the PDF            
            // console.log("pdfUrl:here");
            // const res = await fetch(pdfUrl);
            // const blob = await res.blob();
            // const pdfFile = new File([blob], "3.0_CP_Subscription_Agreement.pdf", {
            //     type: "application/pdf",
            // });
            // // Step 2: Metadata
            // const metadata = {
            //     firstline: issName,
            //     secondline: invName,
            //     thirdline: issName,
            //     address: issAddress,
            //     country: issCountry,
            //     rate: cpInterestRate,
            //     maturitydate: cpMaturityDate,
            //     cpId: cpId,
            // };
            // console.log("metadata:", metadata);
            // // Step 3: Call signing util with callback for messages
            // const { signedBlob, pdfHash } = await SignPdf(
            //     pdfFile,
            //     metadata,
            //     (msg) => {
            //         setCurrentMessage(msg); // messages from SignPdf
            //     }
            // );

            // console.log("pdfHash:", pdfHash);
            // const signatureBase64 = await signPdfHashWithPrivateKey(pdfHash, privateKeyBase64);


            // Success
            setCurrentMessage("✅ Pdf hashed");
            // alert(pdfHash)
            // savecpinblockchain(pdfHash);
            savecpinblockchain();

            // Auto-close after 2 seconds
            // setTimeout(() => setIsOpen(false), 2000);


        } catch (error) {

            // Failure → stays open until user closes
            setCurrentMessage("❌ Signing failed: " + error.message);
            setIsSignDisabled(false); // allow retry
        }
    };




    const savecpinblockchain = async () => {
        setIsOpen(true);
        setCurrentMessage("Saving Investor in Blockchain...");
        // const pdfhash = savepdf();
        // alert(pdfhash);
        // console.log("pdfhash", pdfhash)
        try {
            const url = (
                BLKCHAIN_URL +
                'cpcreupdasset?assetid=2&issid=' + issId +
                '&issname=' + issName +
                '&cpid=' + cpId +
                '&invid=' + invId +
                '&invname=' + invName +
                '&issdate=' + cpIssueDate +
                '&matdate=' + cpMaturityDate +
                '&cpstatus=' + cpStatus +
                '&reddate=&curr=' + cpCurrency +
                '&disrate=' + cpInterestRate +
                '&cpamt=' + cpAmount +
                '&subamt=' + invSubscriptionAmt +
                '&redamt=0&penalty=0&finamt=0&transamt=0&transcpid=0&redtype=0&pdfhash=&channel=' + CHANNEL + '&mode=Create'
            );
            var assetid = 0;
            console.log("➡️ Calling backend:", url);
            // 

            //alert(url);
            const response = await fetch(url, { method: "PUT" });

            // backend may return 200 or 500, but we still parse JSON
            let json;
            try {
                json = await response.json();
            } catch (e) {
                throw new Error("Invalid JSON from server");
            }

            console.log("⬅️ Blockchain response:", json);

            // success case
            const successLine = json.find(item =>
                item.desc.includes("Chaincode invoke successful")
            );
            console.log("⬅️ SuccessLine:", successLine);
            if (successLine) {
                let successfulMessage = "✅ Chaincode invoke successful";
                setCurrentMessage("✅ Chaincode invoke successful");

                const payloadMatch = successLine.desc.match(/payload:"(.*)"/);
                if (payloadMatch && payloadMatch[1]) {
                    try {
                        const cleanPayload = payloadMatch[1].replace(/\\"/g, '"');
                        const payloadObj = JSON.parse(cleanPayload);
                        if (payloadObj.assetID) {
                            successfulMessage = `✅ Chaincode invoke successful for assetID ${payloadObj.assetID}`;
                            console.log("Chaincode invoke successful for assetID ${payloadObj.assetID}")
                            assetid = payloadObj.assetID;

                        }


                    } catch (e) {
                        console.error("Failed to parse payload JSON:", e);
                    }
                }

                setCurrentMessage(successfulMessage);
                if (assetid != 0) {
                    saveInvestor(assetid);
                    // setIsOpen(false);
                    // clearfields();
                    // listcp();
                    // listorg();
                    return;
                }
                else {
                    setCurrentMessage("❌ Saving failed Contact Administrator ");
                    setIsSaveDisabled(true);
                    setIsSignDisabled(true);
                }

            }

            // failure case
            const failedLine = json.find(item =>
                item.desc.toLowerCase().includes("blockchain call failed") ||
                item.desc.toLowerCase().includes("endorsement failure") ||
                item.desc.toLowerCase().includes("transaction returned with failure") ||
                item.desc.toLowerCase().includes("already exists")
            );

            if (failedLine) {
                setCurrentMessage(`❌ Saving failed Contact Administrator: ${failedLine.desc}`);
                setIsSaveDisabled(true);
                setIsSignDisabled(true);
                return;
            }

            // generic failure
            if (!response.ok) {
                throw new Error("Blockchain call failed with status " + response.status);
            }

        } catch (error) {
            console.error("❌ Error in savecpinblockchain:", error);
            setCurrentMessage("❌ Saving failed Contact Administrator: " + error.message);
            setIsSaveDisabled(true);
            setIsSignDisabled(true);
        }
    };


    const cleanCurrency = (value) => {
        if (!value) return '';
        return String(value).replace(/[$,]/g, '').trim();
    };


    const saveInvestor = async (assetid) => {


        var invSubscriptionAmtchgd = cleanCurrency(invSubscriptionAmt);
        try {
            var url = (SERVER_URL + 'investor/createinvestor?invId=' + invId +
                '&invType=' + invType +
                '&invName=' + invName
                + '&invSubscriptionAmt=' + invSubscriptionAmtchgd
                + '&invCurrency=' + invCurrency
                + '&invNotes=' + invNotes + '&cpid=' + cpId + '&invstatus=' + invStatus + '&assetid=' + assetid
                + '&signhash='
            )
            const response = await fetch(url, { method: 'PUT' });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const json = await response.json();

            console.log("Investor creation response:", json);
            setIsEditable(false); // ✅ disable all fields after save
            setCurrentMessage(`Subscription created with investorId ${json}`);
            // Keep the modal visible for 5 seconds
            setTimeout(() => {
                setIsOpen(false);
                setCurrentMessage(''); // Clear message after hiding
            }, 2000);


            // alert('Subscription successfully created!');
            setIsSaveDisabled(true);
            setIsSignDisabled(false);
            // clearfields();

        } catch (error) {
            console.error("❌ saveInvestor error:", error);
            setCurrentMessage(`Error saving investor: ${error.message}`);
            setIsSaveDisabled(false);
            // setIsSignDisabled(true);
        }
    };

    function disableFields() {
        setIsEditable(false);
    }

    async function listorg() {
        try {
            if (logindata.rolename == "Client") {
                var url = (SERVER_URL + 'organization/listorgclient?org=' + logindata.userName)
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
                            id: key,
                            value: prop.orgid,
                            label: prop.orgname,
                            orgtype: prop.coresector,

                        }
                    });

                setOrgData(objdata);
                if (logindata.rolename == "Client") {
                    setInvId(objdata[0].value);
                    setInvName(objdata[0].label);
                    setInvType(objdata[0].orgtype)

                }
            }
        } catch (error) {
            console.log(error);
        }
    }

    async function listcp() {
        try {
            var url = (SERVER_URL + 'issuance/listississuance')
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
                            issAddress: prop.issAddress + " " + prop.issCity + " " + prop.issStates,
                            issCountry: prop.issCountry,
                            cpAmount: prop.cpAmount,
                            cpDiscountRate: prop.cpDiscountRate,
                            cpissuedate: moment(prop.cpIssueDate).format('DD/MM/yyyy'),
                            cpIssueDate: moment(prop.cpIssueDate).format('DD/MM/yyyy'),//prop.cpIssueDate,
                            cpMaturityDate: moment(prop.cpMaturityDate).format('DD/MM/yyyy'),//prop.cpMaturityDate,
                            cpTenure: prop.cpTenure,
                            cpCurrency: prop.cpCurrency,
                            cptotalvalue: prop.cptotalvalue,
                            cpStatus: prop.cpstatus,
                        }
                    });

                setCPData(objdata);
                const objlist =
                    jsondata.map((prop, key) => {
                        return {
                            id: key,
                            value: prop.cpId,
                            label: prop.cpId,
                        }
                    });
                setCPList(objlist);

            }
            else {
                const objlist = [
                    {
                        id: "0",
                        value: "No Records Found",
                        label: "No Records Found",
                    }
                ];  // 👈 wrap in array
                setCPList(objlist);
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

        try {

            var url = (SERVER_URL + 'errorrecord/createerrorrecord?errorid=' + errorId + '&errordesc=' + errorDesc + '&errorpage=Subscription&username=' + logindata.userName
            )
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


    function clearfields() {
        setInvId("");
        setInvName("");
        setInvType("");
        setInvSubscriptionAmt("");
        setInvCurrency("USD");
        setInvNotes("");
        setCPId("");
        setCPStatus("");
    }

    useEffect(() => {
        listorg();
        clearfields();
        listcp();
        createerrorid();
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
                                            CP Subscription
                                        </MDBox>
                                    </MDBox>
                                    <MDBox component="form" pb={3} px={3}>
                                        <Grid container spacing={3}>
                                            <Grid item xs={12} sm={6}>

                                                {logindata.rolename == "Client" ? (
                                                    <FormField type="text" label="Investor Name" name="invName" value={invName}
                                                        placeholder={invName.placeholder} error={errors.invName && touched.invId}
                                                        disabled

                                                    />
                                                ) : (<Autocomplete
                                                    value={invName ? { label: invName, value: invId } : null}   // controlled
                                                    defaultValue=""
                                                    options={orgData}
                                                    disabled={!isEditable}  // ✅ disable dropdown
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            label={
                                                                <span style={errors.invName ? { color: "red" } : {}}>
                                                                    Investor Name*
                                                                </span>
                                                            }
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                    onChange={(event, value) => {
                                                        if (value) {
                                                            setInvId(value.value);
                                                            setInvName(value.label);
                                                            setInvType(value.orgtype)

                                                        }
                                                        else {
                                                            setInvId("");
                                                            setInvName("");
                                                            setInvType("");
                                                        }
                                                    }}
                                                />)}


                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <FormField type="text" label="Investor Id" name="invId" value={invId}
                                                    placeholder={invId.placeholder} error={errors.invId && touched.invId}
                                                    onChange={(e) => { setInvId(e.target.value); }}
                                                    disabled
                                                //  onBlur={() => handleBlur("invName")} 
                                                />

                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <FormField type="text" label="Investor Type" name="invType" value={invType}
                                                    placeholder={invType.placeholder} error={errors.invType && touched.invType}

                                                    disabled
                                                //  onBlur={() => handleBlur("invName")} 
                                                />

                                            </Grid>




                                            <Grid item xs={12} sm={6}>

                                                <Autocomplete defaultValue="USD"
                                                    disabled={!isEditable}  // ✅ disable dropdown
                                                    options={selectData.currencies} renderInput={(params) => (
                                                        <FormField {...params} label="Currency*" InputLabelProps={{ shrink: true }} />
                                                    )} onChange={(event, value) => { setInvCurrency(value); }}
                                                />

                                            </Grid>
                                            <Grid item xs={12} sm={6}>

                                                <Autocomplete defaultValue=""
                                                    value={cpId ? { label: cpId, value: cpId } : null}   // controlled
                                                    disabled={!isEditable}  // ✅ disable dropdown
                                                    options={cpList} renderInput={(params) => (
                                                        <FormField {...params}


                                                            label={
                                                                <span style={errors.cpId ? { color: "red" } : {}}>
                                                                    CP Id*
                                                                </span>
                                                            }
                                                            InputLabelProps={{ shrink: true }} />
                                                    )} onChange={(event, value) => {

                                                        setCPId(value);


                                                        const foundRows = cpData.filter((row) => row.cpId === value.value);
                                                        if (foundRows) {
                                                            setIssId(foundRows[0].issid)
                                                            setIssName(foundRows[0].issName)
                                                            setIssAddress(foundRows[0].issAddress)
                                                            setIssCountry(foundRows[0].issCountry)
                                                            setCPId(foundRows[0].cpId);
                                                            setCPAmount(formatValue(foundRows[0].cpAmount));
                                                            setCPInterestRate(foundRows[0].cpDiscountRate);
                                                            setCPIssueDate(foundRows[0].cpIssueDate);
                                                            setCPMaturityDate(foundRows[0].cpMaturityDate);
                                                            setCPTenure(foundRows[0].cpTenure);
                                                            setCPCurrency(foundRows[0].cpCurrency);
                                                            setCPStatus(foundRows[0].cpStatus);
                                                            setCPTotalVal(formatValue(foundRows[0].cptotalvalue));
                                                            setInvSubscriptionAmt(formatValue(foundRows[0].cptotalvalue));
                                                        }

                                                    }}
                                                />

                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <FormField type="text"
                                                    label={
                                                        <span style={errors.invSubscriptionAmt ? { color: "red" } : {}}>
                                                            Subscription Amount*
                                                        </span>
                                                    }
                                                    disabled={!isEditable}  // ✅ disable dropdown
                                                    name="invSubscriptionAmt"
                                                    value={invSubscriptionAmt} placeholder={invSubscriptionAmt.placeholder}
                                                    error={errors.invSubscriptionAmt && touched.invSubscriptionAmt}
                                                    onChange={(e) => { setInvSubscriptionAmt(formatValue(e.target.value)); }}

                                                />

                                            </Grid>
                                            <Grid item xs={12}>
                                                <div style={{ height: "2px" }} />  {/* or use theme spacing */}
                                            </Grid>
                                            <Grid item xs={12} sm={12}>
                                                {cpId != "" ? (
                                                    <MDBox>
                                                        <MDTypography variant="h6" fontWeight="medium">
                                                            CP Details
                                                        </MDTypography>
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
                                                            <table style={{ width: '100%', height: "100%", borderBottom: "1px solid #ccc" }} rules="rows" cellpadding="5" cellspacing="0"   >
                                                                <tr>
                                                                    <th>&nbsp;</th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">CP Amount</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Interest Rate(%)</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Issue Date</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Maturity Date</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Tenure(In Days)</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Currency</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Total Value</MDTypography>&nbsp;</th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Status</MDTypography></th>
                                                                    <th>&nbsp;</th>
                                                                </tr>

                                                                <tr>
                                                                    <td>&nbsp;</td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpAmount}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpInterestRate}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpIssueDate}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpMaturityDate}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpTenure}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpCurrency}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpTotalVal}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{cpStatus}</MDTypography></td>
                                                                    <td>&nbsp;</td>
                                                                </tr>
                                                            </table>
                                                        </MDBox>
                                                    </MDBox>
                                                ) : (
                                                    <MDBox></MDBox>
                                                )}
                                            </Grid>

                                            <Grid item xs={12}>
                                                <div style={{ height: "5px" }} />  {/* or use theme spacing */}
                                            </Grid>


                                            <Grid item xs={12} sm={6}>
                                                <FormField type="text" label="Notes" name="invNotes" value={invNotes}
                                                    disabled={!isEditable}  // ✅ disable dropdown
                                                    placeholder={invNotes.placeholder} error={errors.invNotes && touched.invNotes}
                                                    onChange={(e) => { setInvNotes(e.target.value); }}
                                                // onBlur={() => handleBlur("invNotes")} 
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6}>




                                                {logindata.rolename == "Client" ? (
                                                    <FormField type="text" label="Subscription Status" name="invStatus" value={invStatus}
                                                        placeholder={invStatus.placeholder} error={errors.invStatus && touched.invStatus}
                                                        // onChange={(e) => { setInv(e.target.value); }}
                                                        disabled
                                                    //  onBlur={() => handleBlur("invName")} 
                                                    />
                                                ) : (
                                                    // <Autocomplete
                                                    //     defaultValue=""
                                                    //     options={selectData.status}
                                                    //     disabled={!isEditable}  // ✅ disable dropdown
                                                    //     renderInput={(params) => (
                                                    //         <FormField
                                                    //             {...params}

                                                    //             label={
                                                    //                 <span style={errors.invStatus ? { color: "red" } : {}}>
                                                    //                     Subscription Status*
                                                    //                 </span>
                                                    //             }
                                                    //             InputLabelProps={{ shrink: true }}
                                                    //         />
                                                    //     )}
                                                    //     onChange={(event, value) => {
                                                    //         if (value) {
                                                    //             setInvStatus(value)
                                                    //         }
                                                    //     }} />
                                                    <Autocomplete
                                                        defaultValue="Requested"
                                                        options={selectData.status}
                                                        renderInput={(params) => (
                                                            <FormField
                                                                {...params}
                                                                label="Subscription Status"
                                                                InputLabelProps={{ shrink: true }}
                                                            />
                                                        )}
                                                        // onChange={(event, value) => {
                                                        //     setInvType(value);
                                                        // }}
                                                        onChange={(event, value) => {
                                                            setInvStatus(value);
                                                        }}
                                                    />

                                                )}
                                            </Grid>

                                            <Grid item xs={12}>
                                                <Grid container spacing={2} justifyContent="flex-end" alignItems="center">
                                                    <Grid item>
                                                        <FormField
                                                            disabled={isSignDisabled}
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
                                                        />

                                                    </Grid>
                                                    <Grid item>
                                                        <MDButton
                                                            variant="gradient"
                                                            color="info"
                                                            onClick={(e) => signagreement(e)}
                                                            disabled={isSignDisabled}
                                                        >
                                                            Sign Agreement
                                                        </MDButton>
                                                    </Grid>



                                                    <Grid item>
                                                        <MDButton
                                                            variant="gradient"
                                                            color="info"
                                                            onClick={(e) => handleSubmit(e)}
                                                            disabled={isSaveDisabled}
                                                        >
                                                            Save
                                                        </MDButton>
                                                    </Grid>

                                                    {/* small right spacer */}
                                                    <Grid item sx={{ width: "0.5rem" }} />
                                                </Grid>
                                            </Grid>

                                        </Grid>
                                        {/*Error window=========================================*/}

                                        <Grid item xs={12} sm={7}>
                                            <MDTypography

                                                variant="button"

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
                                                            error={errors.errorId && touched.errorId}
                                                            onChange={(e) => { setErrorId(e.target.value); }}
                                                        />
                                                    </Grid>
                                                    <Grid item xs={12} sm={7}>

                                                        <FormField
                                                            type="text"
                                                            label="Bug Description"
                                                            name="errorDesc"
                                                            value={errorDesc}
                                                            placeholder={errorDesc.placeholder}
                                                            error={errorDesc.errorId && touched.errorDesc}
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

                                        {/*Error window=========================================*/}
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
        </div>
    );
}