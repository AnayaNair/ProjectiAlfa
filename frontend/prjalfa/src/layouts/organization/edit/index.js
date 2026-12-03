import { useEffect, useState } from 'react';

// formik components
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
// @mui material components
import Card from "@mui/material/Card";
import configData from "config/config.js"
// material-ui
// import Breadcrumbs from 'components/@extended/Breadcrumbs';
// import { APP_DEFAULT_PATH } from 'config';
import { TextField, Button, Container, Typography, Grid } from "@mui/material";
import MDBox from "components/MDBox";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import FormField from "layouts/applications/wizard/components/FormField";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import IconButton from "@mui/material/IconButton";
import Autocomplete from "@mui/material/Autocomplete";
import { useSearchParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import ProgressModal from 'customcomponents/progressmodal';
// Data

const selectData = {
    coresector: ["Corporate", "Communication Services", "Consumer Discretionary", "Consumer Staples", "Financials", "Energy",
        "Health Care", "Industrials", "Information Technology", "Materials", "Real Estate", "Utilities", "Individual",
        "Institutional", "Corporate", "Venture Capital", "Private Equity", "Hedge Fund",
    ],
    Banks: [
        "State Bank of India (SBI)", "Bank of Baroda (BOB)", "Bank of India (BOI)", "Canara Bank", "Union Bank of India",
        "Punjab National Bank (PNB)", "Indian Overseas Bank (IOB)", "Central Bank of India", "Indian Bank", "UCO Bank",
        "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank", "IndusInd Bank", "Yes Bank", "Federal Bank", "IDFC First Bank",
        "Citibank", "Standard Chartered Bank", "HSBC Bank", "Deutsche Bank", "Barclays Bank"],
    status: [
        "Requested",
        "Approved",
        "Rejected",
    ],
};

export default function EditOrg() {
    const [searchParams] = useSearchParams();
    const orgid = searchParams.get('orgid');
    const navigate = useNavigate();

    const SERVER_URL = configData.serverUrl;
    const [isOpen, setIsOpen] = useState(false);
    const [currentMessage, setCurrentMessage] = useState("");
    const storedValue = localStorage.getItem("authenticated");
    let logindata = {};
    if (storedValue && isJsonString(storedValue)) {
        logindata = JSON.parse(storedValue);
    }
    const [orgId, setOrgId] = useState("SF/2025-26/O/001");
    const [orgName, setOrgName] = useState('');
    const [orgTradingName, setOrgTradingName] = useState('');
    const [orgEmail, setOrgEmail] = useState('');
    const [orgAddress, setOrgAddress] = useState('');
    const [orgCity, setOrgCity] = useState('');
    const [orgStates, setOrgStates] = useState('');
    const [orgCountry, setOrgCountry] = useState('');
    const [orgPincode, setOrgPincode] = useState('');
    const [orgPhoneno, setOrgPhoneno] = useState('');
    const [orgWebsite, setOrgWebsite] = useState('');
    const [orgRegno, setOrgRegno] = useState('');
    const [orgYrsOperation, setOrgYrsOperation] = useState('');
    const [orgAnnualRevenue, setOrgAnnualRevenue] = useState('');
    const [orgCoreSectorOperation, setOrgCoreSectorOperation] = useState('Communication Services');
    const [orgGrossVal, setOrgGrossVal] = useState('');
    const [orgGrossNonperfloans, setOrgGrossNonperfloans] = useState('');
    const [orgCurrentSizeLoan, setOrgCurrentSizeLoan] = useState('');
    const [orgExpFundingAmt, setOrgExpFundingAmt] = useState('');
    const [orgKycStatus, setOrgKycStatus] = useState('Approved');
    const [orgAccountNumber, setOrgAccountNumber] = useState('');
    const [orgBankName, setOrgBankName] = useState('State Bank of India (SBI)');
    const [orgIfscCode, setOrgIfscCode] = useState('');
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    const [showErrors, setShowErrors] = useState({});
    const [errorId, setErrorId] = useState('ERR001');
    const [errorDesc, setErrorDesc] = useState('');
    const [isSaveDisabled, setIsSaveDisabled] = useState(false);
    const [isCreateDisabled, setIsCreateDisabled] = useState(true);

    

    const [errorsf, setErrorsf] = useState({
        orgName: '',
    });

     const formatValue = (value) => {
        let numericValue = value.replace(/[^0-9.]/g, ''); // Remove non-numeric characters
        numericValue = numericValue.slice(0, 10);
        var formattedValue = numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ','); // Format every 3 numbers
        formattedValue = '$' + formattedValue;
        return formattedValue;
    };

    
    
    const cleanCurrency = (value) => {
        if (!value) return '';
        return String(value).replace(/[$,]/g, '').trim();
    };
    function isJsonString(str) {
        try {
            JSON.parse(str);
            return true;
        } catch (e) {
            return false;
        }
    }
    const validateForm = () => {

        const newErrors = {};
        if (!orgName) {
            newErrors.orgName = 'Name is required';
        }
        if (!orgTradingName) {
            newErrors.orgTradingName = 'Name is required';
        }
        if (!orgAddress) {
            newErrors.orgAddress = 'Address is required';
        }
        if (!orgRegno) {
            newErrors.orgRegno = 'RegistrationNumber is required';
        }
        if (!orgWebsite) {
            newErrors.orgWebsite = 'Website is required';
        }
        if (!orgEmail) {
            newErrors.orgEmail = 'Email is required';
        } else if (!validateEmail(orgEmail)) {
            newErrors.orgEmail = 'Invalid email format';
        }

        if (!orgPincode) {
            newErrors.orgPincode = 'Pincode is required';
        } else if (!validateNumber(orgPincode)) {
            newErrors.orgPincode = 'Only number allowed';
        }

        if (!orgPhoneno) {
            newErrors.orgPhoneno = 'Pincode is required';
        } else if (!validateNumber(orgPhoneno)) {
            newErrors.orgPhoneno = 'Only number allowed';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateEmail = (email) => {
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(email);
    };

    const validateNumber = (number) => {
        const numbRegex = /^[0-9]+$/;
        return numbRegex.test(number);
    };


    const handleSubmit = (event) => {
        event.preventDefault();
        if (validateForm()) {
            // Submit the form
            saveorganization();
            // alert('Form submitted');
        }
    };


    async function generateKeyPair() {
        const keyPair = await window.crypto.subtle.generateKey(
            {
                name: "RSA-PSS",
                modulusLength: 2048,
                publicExponent: new Uint8Array([1, 0, 1]),
                hash: "SHA-256",
            },
            true,
            ["sign", "verify"]
        );

        const publicKey = await window.crypto.subtle.exportKey("spki", keyPair.publicKey);
        const privateKey = await window.crypto.subtle.exportKey("pkcs8", keyPair.privateKey);

        // Convert to Base64
        const pubKeyBase64 = btoa(String.fromCharCode(...new Uint8Array(publicKey)));
        const privKeyBase64 = btoa(String.fromCharCode(...new Uint8Array(privateKey)));

        // Show private key to user for download
        console.log("Private Key (download once!):", privKeyBase64);

        return { publicKey: pubKeyBase64, privateKey: privKeyBase64 };
    }


    const handleBlur = (field) => {
        setTouched((prevTouched) => ({ ...prevTouched, [field]: true }));
    };

    let description = "";
    let color = "info";



    const saveorganization = async () => {
        setIsOpen(true);
        setCurrentMessage("Saving Organization started...");
        try {
            var orgAnnualRevenuechgd = cleanCurrency(orgAnnualRevenue);
            var orgGrossValchgd = cleanCurrency(orgGrossVal);
            var orgCurrentSizeLoanchgd = cleanCurrency(orgCurrentSizeLoan);
            var orgExpFundingAmtchgd = cleanCurrency(orgExpFundingAmt);

            var url = (SERVER_URL + 'organization/updateorganization?orgid=' + orgId + '&tradingnm=' + orgTradingName
                + '&email=' + orgEmail + '&address=' + orgAddress + '&city=' + orgCity + '&state=' + orgStates
                + ' &country=' + orgCountry + '&pincode=' + orgPincode + '&phoneno=' +
                orgPhoneno + '&compwebsite=' + orgWebsite + '&regno=' + orgRegno + '&noofyrsinop=' + orgYrsOperation
                + '&annualrev=' + orgAnnualRevenuechgd + '&coresector=' + orgCoreSectorOperation + '&grossvalloandis='
                + orgGrossValchgd + '&grossperfloand=' + orgGrossNonperfloans
                + '&currsizeloan=' + orgCurrentSizeLoanchgd + '&expfundingamt=' + orgExpFundingAmtchgd + '&status=Active'
                + '&orgkycstatus=' + orgKycStatus + '&orgaccountnumber=' + orgAccountNumber
                + '&orgbankname=' + orgBankName + '&orgifsccode=' + orgIfscCode
            )
            //   alert(url);
            const response = await fetch(url, { method: 'PUT' })
                .then(data => data.json()) // Parsing the data into a JavaScript object
                .then(json => {

                    JSON.stringify(json);
                    // alert("Updated Organization with Id " + orgId);
                    setIsSaveDisabled(true);
                    setIsCreateDisabled(false);
                    setCurrentMessage("Updated Organization with Id " + orgId);
                    setTimeout(() => {
                        setIsOpen(false);
                        setCurrentMessage('');
                    }, 1500);
                    navigate('/organization/list', { replace: true });
                }
                )
            if (!response.ok) {
                throw Error(response.statusText);
            }
        } catch (error) {
            console.log(error);
        }

    };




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
            var url = (SERVER_URL + 'errorrecord/createerrorrecord?errorid=' + errorId + '&errordesc=' + errorDesc + '&errorpage=OrganizationCreate&username=' + logindata.userName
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



    const listorg = async () => {
        // alert(orgid);
        try {
            if (logindata.rolename == "Client") {
                var url = (SERVER_URL + 'organization/listorgclient?org=' + logindata.userName)
            }
            else if (orgid != null) {
                var url = (SERVER_URL + 'organization/getorg?orgid=' + orgid)
            }
            else {
                var url = (SERVER_URL + 'organization/listorg')
            }
            // alert(url);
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
                            orgYrsOperation: prop.noofyrsinop,
                            orgKycStatus: prop.orgkycstatus,
                            orgAccountNumber: prop.orgaccountnumber,
                            orgBankName: prop.orgbankname,
                            orgIfscCode: prop.orgifsccode,

                        }
                    });

                setOrgId(objdata[0].orgId)
                setOrgName(objdata[0].orgName)
                setOrgTradingName(objdata[0].orgTradingName)
                setOrgEmail(objdata[0].orgEmail)
                setOrgAddress(objdata[0].orgAddress)
                setOrgCity(objdata[0].orgCity)
                setOrgStates(objdata[0].orgStates)
                setOrgCountry(objdata[0].orgCountry)
                setOrgPincode(objdata[0].orgPincode)
                setOrgPhoneno(objdata[0].orgPhoneno)
                setOrgWebsite(objdata[0].orgWebsite)
                setOrgRegno(objdata[0].orgRegno)
                setOrgAnnualRevenue(formatValue(objdata[0].orgAnnualRevenue))
                setOrgCoreSectorOperation(objdata[0].orgCoreSectorOperation)
                setOrgGrossVal(formatValue(objdata[0].orgGrossVal))
                setOrgGrossNonperfloans(objdata[0].orgGrossNonperfloans)
                setOrgCurrentSizeLoan(formatValue(objdata[0].orgCurrentSizeLoan))
                setOrgExpFundingAmt(formatValue(objdata[0].orgExpFundingAmt))
                setOrgYrsOperation(objdata[0].orgYrsOperation)
                setOrgKycStatus(objdata[0].orgKycStatus)
                setOrgAccountNumber(objdata[0].orgAccountNumber)
                setOrgBankName(objdata[0].orgBankName)
                setOrgIfscCode(objdata[0].orgIfscCode)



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
        // alert(orgid);
        listorg();

        createerrorid();
    }, []);

    return (
        <>
            <DashboardLayout>
                <DashboardNavbar />

                <MDBox my={6}>
                    <Grid container spacing={3} justifyContent="left">
                        <Grid item xs={12} lg={10}>

                            <Card id="create-org" sx={{ overflow: "visible" }}>
                                <form onSubmit={handleSubmit}>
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
                                            Edit Organization
                                            {/* </MDTypography> */}
                                        </MDBox>

                                    </MDBox>




                                    <MDBox component="form" pb={3} px={3}>

                                        <Grid container spacing={3}>
                                            {/* First Row */}
                                            <Grid item xs={12} sm={3}>
                                                <FormField
                                                    type="text"
                                                    label="Id"
                                                    name="orgId"
                                                    disabled
                                                    value={orgId}
                                                    // value="1258"
                                                    placeholder={orgId.placeholder}
                                                    error={errors.orgId && touched.orgId}
                                                
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.orgName ? { color: 'red' } : {}}
                                                        >Name*</span>
                                                    }
                                                    //"Name"
                                                    name="orgName"
                                                    value={orgName}
                                                    disabled
                                                    placeholder={orgName.placeholder}                                                    
                                                    onChange={(e) => {
                                                        // setOrgName(e.target.value);

                                                        let value = e.target.value;

                                                        // 1️⃣ Allow only valid organization name characters
                                                        value = value.replace(/[^a-zA-Z0-9\s&.,-]/g, "");

                                                        // 2️⃣ Enforce max length (you can set limit)
                                                        if (value.length > 50) return;

                                                        setOrgName(value);

                                                        // 3️⃣ Existing validation logic (kept exactly same)
                                                        if (value.length === 0) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgName: "Organization name is required",
                                                            }));
                                                        } else if (value.length < 3) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgName: "Organization name must be at least 3 characters",
                                                            }));
                                                        } else {
                                                            setErrors((prev) => ({ ...prev, orgName: "" }));
                                                        }

                                                    }}
                                                
                                                />
                                                
                                            </Grid>
                                            <Grid item xs={12} sm={5}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.orgTradingName ? { color: 'red' } : {}}
                                                        >Trading Name*</span>
                                                    }
                                                    name="orgTradingName"
                                                    value={orgTradingName}
                                                    placeholder={orgTradingName.placeholder}
                                                    error={errors.orgTradingName && touched.orgTradingName}
                                                    // success={orgId.length > 3 && !errors.orgId}
                                                    onChange={(e) => {
                                                        setOrgTradingName(e.target.value);
                                                       let value = e.target.value;

                                                        // 1️⃣ Allow only clean valid characters
                                                        value = value.replace(/[^a-zA-Z0-9\s&.,-]/g, "");

                                                        // 2️⃣ Max length (you can customize, default 50)
                                                        if (value.length > 50) return;

                                                        setOrgTradingName(value);

                                                        // 3️⃣ Your original validation logic
                                                        if (value.length === 0) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgTradingName: "Trading name is required",
                                                            }));
                                                        } else if (value.length < 3) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgTradingName: "Trading name must be at least 3 characters",
                                                            }));
                                                        } else {
                                                            setErrors((prev) => ({ ...prev, orgTradingName: "" }));
                                                        }
                                                    }}
                                                    onBlur={() => handleBlur('orgTradingName')}
                                                />
                                            </Grid>

                                            {/* Second Row */}

                                            <Grid item xs={12} sm={5}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.orgEmail ? { color: 'red' } : {}}
                                                        >Email*</span>
                                                    }
                                                    name="orgEmail"
                                                    value={orgEmail}
                                                    placeholder={orgEmail.placeholder}
                                                    error={errors.orgEmail && touched.orgEmail}
                                                    onChange={(e) => {
                                                        let value = e.target.value;

                                                        // 1️⃣ Allow only valid email characters
                                                        value = value.replace(/[^a-zA-Z0-9@._+-]/g, "");

                                                        // 2️⃣ Max length allowed (optional)
                                                        if (value.length > 70) return;

                                                        setOrgEmail(value);

                                                        // 3️⃣ Your existing validation rules
                                                        if (value.length === 0) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgEmail: "Email is required",
                                                            }));
                                                        } else if (value.length < 3) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgEmail: "Email must be at least 3 characters",
                                                            }));
                                                        } else {
                                                            setErrors((prev) => ({ ...prev, orgEmail: "" }));
                                                        }
                                                    }}
                                                    onBlur={() => handleBlur('orgEmail')}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={7}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.orgAddress ? { color: 'red' } : {}}
                                                        >Address*</span>
                                                    }
                                                    name="orgAddress"
                                                    value={orgAddress}
                                                    placeholder={orgAddress.placeholder}
                                                    error={errors.orgAddress && touched.orgAddress}
                                                    onChange={(e) => {
                                                        let value = e.target.value;

                                                        // 1️⃣ Allow valid address characters only
                                                        value = value.replace(/[^a-zA-Z0-9\s#/,.\-&]/g, "");

                                                        // 2️⃣ Length limit (optional — 100 chars)
                                                        if (value.length > 100) return;

                                                        setOrgAddress(value);

                                                        // 3️⃣ Your existing validation logic
                                                        if (value.length === 0) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgAddress: "Address is required",
                                                            }));
                                                        } else if (value.length < 3) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgAddress: "Address must be at least 3 characters",
                                                            }));
                                                        } else {
                                                            setErrors((prev) => ({ ...prev, orgAddress: "" }));
                                                        }
                                                    }}
                                                    onBlur={() => handleBlur('orgAddress')}
                                                />
                                            </Grid>

                                            {/* Third Row */}

                                            <Grid item xs={12} sm={5}>
                                                <FormField
                                                    type="text"
                                                    label="City"
                                                    name="orgCity"
                                                    value={orgCity}
                                                    placeholder={orgCity.placeholder}
                                                    error={errors.orgCity && touched.orgCity}
                                                    onChange={(e) => {
                                                        let value = e.target.value;

                                                        // 1️⃣ Allow only valid city characters
                                                        value = value.replace(/[^a-zA-Z\s.'-]/g, "");

                                                        // 2️⃣ Max length (optional)
                                                        if (value.length > 50) return;

                                                        setOrgCity(value);

                                                        // (Optional) If you want validation, add here
                                                        // Example:
                                                        // if (value.length < 2) setErrors(...);

                                                        if (value.length === 0) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgCity: "City is required",
                                                            }));
                                                        } else if (value.length < 2) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgCity: "City must be at least 2 characters",
                                                            }));
                                                        } else {
                                                            setErrors((prev) => ({ ...prev, orgCity: "" }));
                                                        }
                                                    }}
                                                    onBlur={() => handleBlur('orgCity')}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={7}>
                                                <FormField
                                                    type="text"
                                                    label="State"
                                                    name="orgState"
                                                    value={orgStates}
                                                    placeholder={orgStates.placeholder}
                                                    error={errors.orgStates && touched.orgStates}
                                                    onChange={(e) => {
                                                        let value = e.target.value;

                                                        // 1️⃣ Allow valid state name characters only
                                                        value = value.replace(/[^a-zA-Z\s.'-]/g, "");

                                                        // 2️⃣ Max length (optional, 50)
                                                        if (value.length > 50) return;

                                                        setOrgStates(value);

                                                        // 3️⃣ VALIDATION (now enabled)
                                                        if (value.length === 0) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgStates: "State is required",
                                                            }));
                                                        } else if (value.length < 2) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgStates: "State must be at least 2 characters",
                                                            }));
                                                        } else {
                                                            setErrors((prev) => ({ ...prev, orgStates: "" }));
                                                        }
                                                    }}
                                                    onBlur={() => handleBlur('orgStates')}
                                                />
                                            </Grid>

                                            {/* Fourth Row */}

                                            <Grid item xs={12} sm={5}>
                                                <FormField
                                                    type="text"
                                                    label="Country"
                                                    name="orgCountry"
                                                    value={orgCountry}
                                                    placeholder={orgCountry.placeholder}
                                                    error={errors.orgCountry && touched.orgCountry}
                                                    onChange={(e) => {
                                                        let value = e.target.value;

                                                        // 1️⃣ Allow valid country characters only (A–Z, spaces, ., -, ')
                                                        value = value.replace(/[^a-zA-Z\s.'-]/g, "");

                                                        // 2️⃣ Max length (optional)
                                                        if (value.length > 50) return;

                                                        setOrgCountry(value);

                                                        // 3️⃣ VALIDATION (now added)
                                                        if (value.length === 0) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgCountry: "Country is required",
                                                            }));
                                                        } else if (value.length < 2) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgCountry: "Country must be at least 2 characters",
                                                            }));
                                                        } else {
                                                            setErrors((prev) => ({ ...prev, orgCountry: "" }));
                                                        }
                                                    }}
                                                    onBlur={() => handleBlur('orgCountry')}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={7}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.orgPincode ? { color: 'red' } : {}}
                                                        >Pincode*</span>
                                                    }
                                                    name="orgPincode"
                                                    value={orgPincode}
                                                    inputProps={{ maxLength: 10 }}
                                                    placeholder={orgPincode.placeholder}
                                                    error={errors.orgPincode && touched.orgPincode}
                                                    onChange={(e) => {
                                                        setOrgPincode(e.target.value);
                                                        var orgpincode = e.target.value;
                                                        if (orgpincode.length === 0) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgPincode: 'Pincode is required' }));
                                                        } else if (orgpincode.length < 6) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgPincode: 'Pincode must be at least 6 characters' }));
                                                        } else {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgPincode: '' }));
                                                        }
                                                    }}
                                                    onBlur={() => handleBlur('orgPincode')}
                                                />
                                            </Grid>

                                            {/* Fifth Row */}

                                            <Grid item xs={12} sm={5}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.orgPhoneno ? { color: 'red' } : {}}
                                                        >Phone No*</span>
                                                    }
                                                    name="orgPhoneno"
                                                    value={orgPhoneno}
                                                    inputProps={{ maxLength: 10 }}
                                                    placeholder={orgPhoneno.placeholder}
                                                    error={errors.orgPhoneno && touched.orgPhoneno}
                                                    onChange={(e) => {
                                                        let value = e.target.value;

                                                        // 1️⃣ Remove everything except digits
                                                        value = value.replace(/[^0-9]/g, "");

                                                        // 2️⃣ Enforce max 10 digits
                                                        if (value.length > 10) return;

                                                        setOrgPhoneno(value);

                                                        // 3️⃣ VALIDATION
                                                        if (value.length === 0) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgPhoneno: "Phone number is required",
                                                            }));
                                                        } else if (value.length < 10) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                orgPhoneno: "Phone number must be 10 digits",
                                                            }));
                                                        } else {
                                                            setErrors((prev) => ({ ...prev, orgPhoneno: "" }));
                                                        }
                                                    }}
                                                    onBlur={() => handleBlur('orgPhoneno')}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={7}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.orgWebsite ? { color: 'red' } : {}}
                                                        >Company Website*</span>
                                                    }
                                                    name="orgWebsite"
                                                    value={orgWebsite}
                                                    placeholder={orgWebsite.placeholder}
                                                    error={errors.orgWebsite && touched.orgWebsite}
                                                    onChange={(e) => {
                                                        let value = e.target.value.slice(0, 40); // enforce max length

                                                        // Allow only valid website characters
                                                        const allowed = /^[A-Za-z0-9.:\/\-]*$/;

                                                        if (!allowed.test(value)) {
                                                            // block invalid characters
                                                            return;
                                                        }

                                                        setOrgWebsite(value);

                                                        // Website validations
                                                        if (value.length === 0) {
                                                            setErrors(prev => ({ ...prev, orgWebsite: "Website is required" }));
                                                        } else if (value.length < 3) {
                                                            setErrors(prev => ({ ...prev, orgWebsite: "Website must be at least 3 characters" }));
                                                        } else if (!/^(https?:\/\/)?[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value)) {
                                                            setErrors(prev => ({ ...prev, orgWebsite: "Enter a valid website URL" }));
                                                        } else {
                                                            setErrors(prev => ({ ...prev, orgWebsite: "" }));
                                                        }
                                                    }}
                                                    onBlur={() => handleBlur('orgWebsite')}
                                                    onPaste={(e) => {
                                                        e.preventDefault();
                                                        const pasted = e.clipboardData.getData("text").slice(0, 40);
                                                        setOrgWebsite(pasted);
                                                    }}
                                                    inputProps={{ maxLength: 40 }} 
                                                />
                                            </Grid>

                                            {/* Sixth Row */}

                                            <Grid item xs={12} sm={5}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.orgRegno ? { color: 'red' } : {}}
                                                        >Registered No*</span>
                                                    }
                                                    name="orgRegno"
                                                    value={orgRegno}
                                                    placeholder={orgRegno.placeholder}
                                                    error={errors.orgRegno && touched.orgRegno}
                                                    onChange={(e) => {
                                                        const trimmed = e.target.value.slice(0, 20); // enforce limit
                                                        setOrgRegno(trimmed);
                                                        var orgregno = e.target.value;
                                                        if (orgregno.length === 0) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgRegno: 'Website is required' }));
                                                        } else if (orgregno.length < 3) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgRegno: 'Website must be at least 3 characters' }));
                                                        } else {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgRegno: '' }));
                                                        }
                                                    }}
                                                    onBlur={() => handleBlur('orgRegno')}
                                                    onPaste={(e) => {
                                                        e.preventDefault();
                                                        const pasted = e.clipboardData.getData("text").slice(0, 20);
                                                        setOrgRegno(pasted);
                                                    }}
                                                    inputProps={{ maxLength: 20 }}   //
                                                />
                                            </Grid>
                                            {/* added from investorsub */}
                                            <Grid item xs={12} sm={7}>
                                                {/* <Autocomplete defaultValue="Approved" options={selectData.status} renderInput={(params) => (
                                                    <FormField {...params} label="Kyc Status*" InputLabelProps={{ shrink: true }} />
                                                )} onChange={(event, value) => { setOrgKycStatus(value); }}
                                                /> */}
                                                <Autocomplete
                                                    value={orgKycStatus || ""}  // <-- Bind value to state
                                                    defaultValue="Approved"     // (optional initial value)
                                                    options={selectData.status}
                                                    onChange={(event, value) => {
                                                        console.log("Selected KYC Status:", value);
                                                        setOrgKycStatus(value);
                                                    }}
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            label="Kyc Status*"
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={5}>
                                                {/* <FormField type="text" label="Account Number" name="orgAccountNumber"
                                                    value={orgAccountNumber} placeholder={orgAccountNumber.placeholder}
                                                    error={errors.orgAccountNumber && touched.orgAccountNumber}
                                                    onChange={(e) => {
                                                        //setOrgAccountNumber(e.target.value); 
                                                        const digitsOnly = e.target.value.replace(/\D/g, ""); // remove non-digits
                                                        const trimmed = digitsOnly.slice(0, 18); // max length
                                                        setOrgAccountNumber(trimmed);
                                                    }}
                                                    onPaste={(e) => {
                                                        e.preventDefault();
                                                        const pasted = e.clipboardData
                                                            .getData("text")
                                                            .replace(/\D/g, "")
                                                            .slice(0, 18);

                                                        setOrgAccountNumber(pasted);
                                                    }}
                                                    inputProps={{
                                                        maxLength: 18,         // ★ MUST be here (Material UI requirement)
                                                        inputMode: "numeric",  // shows numeric keypad on mobile
                                                        pattern: "[0-9]*",     // reinforces numeric entry
                                                    }}
                                                // onBlur={() => handleBlur("invAccountNumber")} 
                                                /> */}
                                                <FormField type="text"
                                                    label={
                                                        <span style={errors.orgAccountNumber ? { color: 'red' } : {}}
                                                        >Account Number*</span>
                                                    }
                                                    autoComplete="off"
                                                    name="orgAccountNumber"
                                                    value={orgAccountNumber} placeholder={orgAccountNumber.placeholder}
                                                    error={errors.orgAccountNumber && touched.orgAccountNumber}
                                                    onChange={(e) => {
                                                        //setOrgAccountNumber(e.target.value); 

                                                        const digitsOnly = e.target.value.replace(/\D/g, ""); // remove non-digits

                                                        const trimmed = digitsOnly.slice(0, 18); // max length

                                                        setOrgAccountNumber(trimmed);
                                                    }}
                                                    onPaste={(e) => {
                                                        e.preventDefault();

                                                        const pastedText = (e.clipboardData || e.nativeEvent.clipboardData)
                                                            .getData("text")
                                                            .replace(/\D/g, "")
                                                            .slice(0, 18);

                                                        console.log("Pasted:", pastedText);

                                                        setOrgAccountNumber(pastedText);
                                                    }}
                                                    inputProps={{
                                                        maxLength: 18,         // ★ MUST be here (Material UI requirement)
                                                        inputMode: "numeric",  // shows numeric keypad on mobile
                                                        pattern: "[0-9]*",     // reinforces numeric entry
                                                    }}

                                                // onBlur={() => handleBlur("invAccountNumber")} 
                                                />

                                            </Grid>

                                            <Grid item xs={12} sm={7}>
                                                {/* <Autocomplete
                                                    defaultValue="ICICI Bank" options={selectData.Banks} renderInput={(params) => (
                                                        <FormField {...params} label="Bank Name*" InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                    onChange={(event, value) => {
                                                        setOrgBankName(value);
                                                    }}
                                                /> */}
                                                <Autocomplete
                                                    value={orgBankName}   // <-- REQUIRED to bind state
                                                    defaultValue="ICICI Bank"
                                                    options={selectData.Banks}
                                                    onChange={(event, value) => {
                                                        console.log("Selected:", value);
                                                        setOrgBankName(value);
                                                    }}
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            label="Bank Name*"
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={5}>
                                                <FormField type="text" label="IFSC Code" name="invIfscCode" value={orgIfscCode}
                                                    placeholder={orgIfscCode.placeholder}
                                                    error={errors.orgIfscCode && touched.orgIfscCode}
                                                    onChange={(e) => {
                                                        setOrgIfscCode(e.target.value);
                                                        let value = e.target.value;

                                                        // Allow only A-Z and digits
                                                        value = value.toUpperCase().replace(/[^A-Z0-9]/g, "");

                                                        // IFSC is exactly 11 characters
                                                        value = value.slice(0, 11);

                                                        setOrgIfscCode(value);

                                                        // Validate
                                                        if (value.length !== 11) {
                                                            setErrors(prev => ({ ...prev, orgIfscCode: "IFSC Code must be exactly 11 characters" }));
                                                        } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(value)) {
                                                            setErrors(prev => ({ ...prev, orgIfscCode: "Invalid IFSC Code format" }));
                                                        } else {
                                                            setErrors(prev => ({ ...prev, orgIfscCode: "" }));
                                                        }


                                                    }}
                                                // onBlur={() => handleBlur("invIfscCode")} 
                                                />

                                            </Grid>
                                            <Grid item xs={12} sm={7}>
                                                <Autocomplete
                                                    value={orgCoreSectorOperation ?? ""}   // <--- REQUIRED
                                                    defaultValue="Communication Services"
                                                    options={selectData.coresector}
                                                    onChange={(event, value) => {
                                                        console.log("Selected Core Sector:", value);
                                                        setOrgCoreSectorOperation(value);
                                                    }}
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            label="Core Sector of Operation"
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                />
                                            </Grid>

                                            {/* Seventh Row */}
                                            <Grid item xs={12} sm={5}>
                                                <FormField
                                                    type="text"
                                                    label="No of years in Operation"
                                                    name="orgYrsOperation"
                                                    value={orgYrsOperation}
                                                    placeholder={orgYrsOperation.placeholder}
                                                    error={errors.orgYrsOperation && touched.orgYrsOperation}
                                                    onChange={(e) => {
                                                        //setOrgYrsOperation(e.target.value);
                                                        const digitsOnly = e.target.value.replace(/\D/g, ""); // force numeric
                                                        const trimmed = digitsOnly.slice(0, 3);               // max 3 digits
                                                        setOrgYrsOperation(trimmed);
                                                    }}
                                                    onPaste={(e) => {
                                                        e.preventDefault();
                                                        const pasted = e.clipboardData
                                                            .getData("text")
                                                            .replace(/\D/g, "")
                                                            .slice(0, 3);
                                                        setOrgYrsOperation(pasted);
                                                    }}
                                                    inputProps={{
                                                        maxLength: 3,          // ★ REQUIRED for Material UI + MDInput
                                                        inputMode: "numeric",  // mobile numeric keypad
                                                        pattern: "[0-9]*",     // enforce only digits
                                                    }}
                                                    onBlur={() => handleBlur('orgYrsOperation')}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={7}>
                                                <FormField
                                                    type="text"
                                                    label="Annual Revenue of Company(USD Million)"
                                                    name="orgAnnualRevenue"
                                                    value={orgAnnualRevenue}
                                                    placeholder={orgAnnualRevenue.placeholder}
                                                    error={errors.orgAnnualRevenue && touched.orgAnnualRevenue}
                                                    onChange={(e) => {
                                                        setOrgAnnualRevenue(formatValue(e.target.value))
                                                    }}
                                                    onBlur={() => handleBlur('orgAnnualRevenue')}
                                                />
                                            </Grid>


                                            {/*Eighth Row */}

                                            <Grid item xs={12} sm={5}>
                                                <FormField
                                                    type="text"
                                                    label="Gross Value of Loans Disbursed (USD Million)"
                                                    name="orgGrossVal"
                                                    value={orgGrossVal}
                                                    placeholder={orgGrossVal.placeholder}
                                                    error={errors.orgGrossVal && touched.orgGrossVal}
                                                    onChange={(e) => {
                                                        setOrgGrossVal(formatValue(e.target.value));
                                                    }}
                                                    onBlur={() => handleBlur('orgGrossVal')}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={7}>
                                                <FormField
                                                    type="text"
                                                    label="Gross Non Performing Loans (% p.a)"
                                                    name="orgGrossNonperfloans"
                                                    value={orgGrossNonperfloans}
                                                    placeholder={orgGrossNonperfloans.placeholder}
                                                    error={errors.orgGrossNonperfloans && touched.orgGrossNonperfloans}
                                                    onChange={(e) => {
                                                        let value = e.target.value;

                                                        // Allow only digits and decimal point
                                                        value = value.replace(/[^0-9.]/g, "");

                                                        // Allow only one decimal point
                                                        const parts = value.split(".");
                                                        if (parts.length > 2) {
                                                            parts.pop();
                                                            value = parts.join(".");
                                                        }

                                                        // Limit length BEFORE decimal (max 3 digits = 0–999)
                                                        if (parts[0].length > 3) {
                                                            parts[0] = parts[0].slice(0, 3);
                                                        }

                                                        // Limit decimals to 2 digits
                                                        if (parts[1] && parts[1].length > 2) {
                                                            parts[1] = parts[1].slice(0, 2);
                                                        }

                                                        value = parts.join(".");

                                                        // Do not allow % > 100
                                                        if (parseFloat(value) > 100) {
                                                            value = "100";
                                                        }

                                                        setOrgGrossNonperfloans(value);
                                                    }}
                                                    onBlur={() => handleBlur('orgGrossNonperfloans')}
                                                />
                                            </Grid>
                                            {/*Ninth Row */}

                                            <Grid item xs={12} sm={5}>
                                                <FormField
                                                    type="text"
                                                    label="Current size of Loan Book Outstanding (USD Million)"
                                                    name="orgCurrentSizeLoan"
                                                    value={orgCurrentSizeLoan}
                                                    placeholder={orgCurrentSizeLoan.placeholder}
                                                    error={errors.orgCurrentSizeLoan && touched.orgCurrentSizeLoan}
                                                    onChange={(e) => {
                                                        setOrgCurrentSizeLoan(formatValue(e.target.value));
                                                    }}
                                                    onBlur={() => handleBlur('orgCurrentSizeLoan')}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={7}>
                                                <FormField
                                                    type="text"
                                                    label="Expected Funding Amount (USD Million)"
                                                    name="orgExpFundingAmt"
                                                    value={orgExpFundingAmt}
                                                    placeholder={orgExpFundingAmt.placeholder}
                                                    error={errors.orgExpFundingAmt && touched.orgExpFundingAmt}
                                                    onChange={(e) => {
                                                        setOrgExpFundingAmt(formatValue(e.target.value));
                                                    }}
                                                    onBlur={() => handleBlur('orgExpFundingAmt')}
                                                />
                                            </Grid>

                                            {/*Eleventh Row */}

                                            {/* <Grid item xs={12} sm={10.6}>

                                            </Grid>
                                            <Grid item xs={12} sm={1}>

                                                <MDButton variant="gradient" color="info"
                                                    onClick={(e) => {
                                                        handleSubmit(e);
                                                    }}>
                                                    save
                                                </MDButton>
                                            </Grid> */}
                                            <Grid item xs={12}>
                                                <Grid container spacing={2} justifyContent="flex-end" alignItems="center">
                                                    {/* <Grid item>
                                                        <MDButton
                                                            variant="gradient"
                                                            color="info"
                                                            onClick={(e) => generateKeyPair()}
                                                            disabled={isCreateDisabled}
                                                        >
                                                            Generate Key
                                                        </MDButton>
                                                    </Grid> */}

                                                    {/* <Grid item>
                                                                                                <SignPdf />
                                                                                            </Grid> */}

                                                    <Grid item>
                                                        <MDButton variant="gradient" color="info"
                                                            onClick={(e) => {
                                                                handleSubmit(e);
                                                            }}
                                                            disabled={isSaveDisabled}
                                                        >
                                                            save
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



            </DashboardLayout >




        </>
    );
}


