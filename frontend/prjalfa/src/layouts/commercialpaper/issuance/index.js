import { useEffect, useState } from 'react';
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import Autocomplete from "@mui/material/Autocomplete";
import Divider from "@mui/material/Divider";
import Card from "@mui/material/Card";
import IconButton from "@mui/material/IconButton";
import { Grid } from "@mui/material";
import MDBox from "components/MDBox";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import FormField from "layouts/applications/wizard/components/FormField";
import configData from "config/config.js"
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import ProgressModal from 'customcomponents/progressmodal';
import { useNavigate } from "react-router-dom";

const selectData = {

    frequency: ["Bullet", "Monthly", "Quarterly", "Semi-Annually", "Annually", "Daily", "Weekly", "Bi-Weekly", "Other"],
    terms: ["At Maturity", "Upon Presentation", "On Demand", "Other"],
    CRA: ["CRISIL", "ICRA", "CARE Ratings", "India Ratings and Research", "Brickworks Ratings"],
    currenciesfull: ["USD - US Dollar", "EUR - Euro", "GBP - British Pound", "JPY - Japanese Yen", "INR - Indian Rupee", "AUD - Australian Dollar",
        "CAD - Canadian Dollar", "CHF - Swiss Franc", "CNY - Chinese Yuan", "HKD - Hong Kong Dollar", "SGD - Singapore Dollar", "SEK - Swedish Krona",
        "DKK - Danish Krone", "NOK - Norwegian Krone", "ZAR - South African Rand", "MXN - Mexican Peso", "BRL - Brazilian Real", "RUB - Russian Ruble",
    ],
    currencies: ["USD", "EUR", "GBP", "JPY", "INR", "AUD", "CAD", "CHF", "CNY", "HKD", "SGD", "SEK",
        "DKK", "NOK", "ZAR", "MXN", "BRL", "RUB",
    ],
    country: ["Argentina", "Brazil", "Egypt", "Indonesia", "India", "Iran", "Kazakhstan", "Mexico", "Nigeria", "Russia", "Saudi Arabia", "South Africa",
        "China", "Turkey", "United Arab Emirates",
    ],
    status: [
        "Issuance",
        "Subscription",
        "Redemption",
        "Maturity",
        "Trading and Settlement",
        "Buyback",
    ],
    signupas: [
        "Financial Services",
        "Others",
    ],
    Banks: [
        "State Bank of India (SBI)", "Bank of Baroda (BOB)", "Bank of India (BOI)", "Canara Bank", "Union Bank of India",
        "Punjab National Bank (PNB)", "Indian Overseas Bank (IOB)", "Central Bank of India", "Indian Bank", "UCO Bank",
        "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank", "IndusInd Bank", "Yes Bank", "Federal Bank", "IDFC First Bank",
        "Citibank", "Standard Chartered Bank", "HSBC Bank", "Deutsche Bank", "Barclays Bank"]
};

export default function IssuanceReq() {
    const storedValue = localStorage.getItem("authenticated");
    let logindata = {};
    if (storedValue && isJsonString(storedValue)) {
        logindata = JSON.parse(storedValue);
    }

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
    const [cpId, setCPId] = useState("CP/001");
    const [cpAmountShow, setCPAmountShow] = useState();
    const today = new Date().toISOString().split('T')[0];
    const [cpIssueDate, setCPIssueDate] = useState(today);//useState("2024-04-19");
    const [cpCurrency, setCPCurrency] = useState("USD");
    const [cpIssuancePurpose, setCPIssuancePurpose] = useState("");
    const [cpPaymentFreq, setCPPaymentFreq] = useState("Bullet");
    const [cpPaymentTerms, setCPPaymentTerms] = useState("At Maturity");
    const [cpStatus, setCPStatus] = useState("Issuance");
    const [isOpen, setIsOpen] = useState(false);
    const [currentMessage, setCurrentMessage] = useState("");
    const [isSaveDisabled, setIsSaveDisabled] = useState(false);

    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [showErrors, setShowErrors] = useState({});
    const [errorId, setErrorId] = useState('ERR001');
    const [errorDesc, setErrorDesc] = useState('');

    const [cpAmount, setCPAmount] = useState("");
    const [cpAmountNum, setCPAmountNum] = useState(0);
    const [cpInterestRate, setCPInterestRate] = useState("");
    const [cpInterestRateNum, setCPInterestRateNum] = useState(0); // numeric for calculation
    const [cpTenure, setCPTenure] = useState(0);
    const [cpMaturityDate, setCPMaturityDate] = useState("");
    const [cpTotalValue, setCPTotalValue] = useState(0);

    const navigate = useNavigate();

    const handleInput = (e) => {
        const formattedValue = formatValue(e.target.value);
        setCPAmountShow(formattedValue);
    };


    function isJsonString(str) {
        try {
            JSON.parse(str);
            return true;
        } catch (e) {
            return false;
        }
    }

    const cleanCurrency = (value) => {
        if (!value) return '';
        return String(value).replace(/[$,]/g, '').trim();
    };


    const formatValue = (value) => {
        if (!value && value !== 0) return "$0.00"; // handle null/undefined
        const num = Number(value) || 0;
        const parts = num.toFixed(2).split("."); // force 2 decimals
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        return "$" + parts.join(".");
    };

    function formatNumberWithCommas(value) {
        if (!value) return "";
        const numericValue = String(value).replace(/[^0-9.]/g, '');
        const parts = numericValue.split(".");
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        return '$' + parts.join(".");
    }

    // new calculation changes


    function calculateTenure(issueDate, maturityDate) {
        if (!issueDate || !maturityDate) return 0;
        const issue = new Date(issueDate);
        const maturity = new Date(maturityDate);
        const diffTime = maturity - issue;
        if (diffTime <= 0) return 0;
        return Math.round(diffTime / (1000 * 60 * 60 * 24)); // days
    }



    const handleMaturityDateChange = (e) => {
        const newMaturityDate = e.target.value;
        setCPMaturityDate(newMaturityDate);

        const tenureDays = calculateTenure(cpIssueDate, newMaturityDate);
        setCPTenure(tenureDays);

        const { total } = calculateCPValues(cpAmountNum, cpInterestRateNum, tenureDays);
        setCPTotalValue(total);
    };

    const handleIssueDateChange = (e) => {
        const newIssueDate = e.target.value;
        setCPIssueDate(newIssueDate);

        const tenureDays = calculateTenure(newIssueDate, cpMaturityDate);
        setCPTenure(tenureDays);

        const { total } = calculateCPValues(cpAmountNum, cpInterestRateNum, cpTenure);
        setCPTotalValue(total);
    };

    const handleAmountChange = (e) => {
        const raw = e.target.value.replace(/[$,]/g, ""); // remove $ and commas

        const numeric = Number(raw) || 0;
        setCPAmount(raw);
        setCPAmountNum(numeric);

        const { total } = calculateCPValues(numeric, cpInterestRateNum, cpTenure);
        setCPTotalValue(total);
    };

    const handleRateChange = (e) => {
        const raw = e.target.value;
        if (/^[0-9]*\.?[0-9]*$/.test(raw)) {

            setCPInterestRate(raw);
            const numeric = Number(raw) || 0;
            setCPInterestRateNum(numeric);
            const { total } = calculateCPValues(cpAmountNum, numeric, cpTenure);
            setCPTotalValue(total);
        }
    };


    function calculateCPValues(amount, rate, tenureDays, base = 365) {

        const fractionOfYear = tenureDays / base;

        const interest = amount * (rate / 100) * fractionOfYear;
        const total = amount + interest;

        return { total };
    }


    const validateForm = () => {

        const newErrors = {};
        if (!issName) {
            newErrors.issName = 'Name is required';
        }
        if (!issAddress) {
            newErrors.issAddress = 'Address is required';
        }
        if (!issEmail) {
            newErrors.issEmail = 'Email is required';
        } else if (!validateEmail(issEmail)) {
            newErrors.issEmail = 'Invalid email format';
        }
        if (!issPincode) {
            newErrors.issPincode = 'Pincode is required';
        } else if (!validateNumber(issPincode)) {
            newErrors.issPincode = 'Only number allowed';
        }
        if (!issPhoneno) {
            newErrors.issPhoneno = 'Phoneno is required';
        } else if (!validateNumber(issPhoneno)) {
            newErrors.issPhoneno = 'Only number allowed';
        }
        if (!cpAmount) {
            newErrors.cpAmount = 'Amount is required';
        }
        if (!cpTenure) {
            newErrors.cpTenure = 'Tenure is required';
        }
        if (!cpIssueDate) {
            newErrors.cpIssueDate = 'Issue date is required';
        }
        if (!cpMaturityDate) {
            newErrors.cpMaturityDate = 'Maturity date is required';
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
            saveissuance();
        }
    };




    const createissid = async () => {
        try {
            var url = (SERVER_URL + 'issuance/getissid')

            const response = await fetch(url, { method: 'GET' });

            // Check if response is OK before parsing JSON
            if (!response.ok) {
                throw new Error(response.statusText);
            }

            const json = await response.json(); // parse JSON after confirming response is OK

            let issid = json; // assuming your API returns a number
            if (issid > 0) {
                const threeDigitNum = (issid < 100 ? '0' + (issid < 10 ? '0' : '') : '') + issid;
                const newissid = "ISS" + threeDigitNum;
                setIssId(newissid);
            }
        } catch (error) {
            console.log(error);
            setIsOpen(true);
            setCurrentMessage(`Error creating issid Contact Administrator: ${error.message}`);
            setIsSaveDisabled(true);
            setTimeout(() => {
                setIsOpen(false);
                setCurrentMessage('');
            }, 2000);
        }
    }

    const createcpid = async () => {
        try {
            var url = (SERVER_URL + 'issuance/getcpid')
            const response = await fetch(url, { method: 'GET' });

            // Check if response is OK before parsing JSON
            if (!response.ok) {
                throw new Error(response.statusText);
            }

            const json = await response.json(); // parse JSON after confirming response is OK

            let cpid = json; // assuming your API returns a number
            if (cpid > 0) {
                const threeDigitNum = (cpid < 100 ? '0' + (cpid < 10 ? '0' : '') : '') + cpid;
                const newcpid = "CP/ISS/REQ/2024-25/" + threeDigitNum;
                setCPId(newcpid);
            }
        } catch (error) {
            console.log(error);
            setIsOpen(true);
            setCurrentMessage(`Error creating cpid Contact Administrator: ${error.message}`);
            setIsSaveDisabled(true);
            setTimeout(() => {
                setIsOpen(false);
                setCurrentMessage('');
            }, 2000);
        }

    }


    const saveissuance = async () => {
        try {
            setIsOpen(true);
            setCurrentMessage("Saving CP started...");
            const cpamountchgd = parseFloat(cleanCurrency(cpAmount)).toFixed(2);
            let cptotvalchgd = parseFloat(cleanCurrency(cpTotalValue)).toFixed(2);


            var url = (SERVER_URL + 'issuance/createissuer?issid=' + issId + '&issName=' + issName + '&issAddress=' + issAddress
                + '&issCity=' + issCity + '&issStates=' + issStates + '&issCountry=' + issCountry + '&issPincode=' + issPincode + '&issPhoneno=' + issPhoneno
                + '&issEmail=' + issEmail + '&issCreditrating=' + issCreditrating + '&issCreditratingAgency=' + issCreditratingAgency
                + '&issAccountNumber=' + issAccountNumber + '&issBankName=' + issBankName + '&issIfscCode=' + issIfscCode + '&cpId=' + cpId
                + '&cpAmount=' + cpamountchgd + '&cpDiscountRate=' + cpInterestRate + '&cpIssueDate=' + cpIssueDate + '&cpMaturityDate=' + cpMaturityDate
                + '&cpTenure=' + cpTenure + '&cpCurrency=' + cpCurrency + '&cpIssuancePurpose=' + cpIssuancePurpose + '&cptotalvalue=' + cptotvalchgd
                + '&cppaymentfreq=' + cpPaymentFreq + '&cppaymentterms=' + cpPaymentTerms + '&cpstatus=Issuance')
            //   alert(url);
            const response = await fetch(url, { method: 'PUT' });

            // Check if response is OK before parsing JSON
            if (!response.ok) {
                throw new Error(`Error saving CP: ${response.statusText}`);
            }

            const json = await response.json();
            setCurrentMessage(`Issuance Request created with issuanceId: ${json} and CPID:` + cpId);
            clearfields();
            setTimeout(() => {
                setIsOpen(false);
                setCurrentMessage('');
            }, 2000);

        } catch (error) {
            console.log(error);
            setCurrentMessage(`Error saving CP Contact Administrator: ${error.message}`);
            setIsSaveDisabled(true);
        }

    };

    function clearfields() {
        setIssId("");
        setIssName('SPEC Finance IFSC Pvt Ltd.');
        setIssCreditrating('AA+');
        setIssCreditratingAgency('CRISIL');
        // Issuer Bank Account Detail
        setIssAccountNumber('123456789');
        setIssBankName('Hdfc');
        setIssIfscCode('H0001');

        // Issuer Contact Information
        setIssAddress('Shilp Incubation Center');
        setIssCity('GIFT City');
        setIssStates('Gujarat');
        setIssCountry('India');
        setIssPincode('382355');
        setIssPhoneno('7229096117');
        setIssEmail('info@specfinance.in');

        //Commercial Paper Information
        setCPId("");
        setCPAmount(0);
        setCPAmountShow(0);
        setCPInterestRate(0);
        setCPIssueDate(today);
        setCPMaturityDate("");
        setCPTenure(0);
        setCPCurrency("USD");
        setCPIssuancePurpose("");
        setCPTotalValue(0);
        setCPStatus("Issuance");
    }

    const createerrorid = async () => {
        try {
            var url = (SERVER_URL + 'errorrecord/geterrorid')
            const response = await fetch(url, { method: 'GET' });
            // Check if response is OK before parsing JSON
            if (!response.ok) {
                throw new Error(response.statusText);
            }

            const json = await response.json(); // parse JSON once response is confirmed OK

            let errid = json; // assuming your API returns a number
            if (errid > 0) {
                const threeDigitNum = (errid < 100 ? '0' + (errid < 10 ? '0' : '') : '') + errid;
                const newerrid = "ERR" + threeDigitNum;
                setErrorId(newerrid);
            }




        } catch (error) {
            console.log(error);

        }
    }
    const saveerror = async () => {

        try {

            var url = (SERVER_URL + 'errorrecord/createerrorrecord?errorid=' + errorId + '&errordesc=' + errorDesc + '&errorpage=Issuance&username=' + logindata.userName
            )

            const response = await fetch(url, { method: 'PUT' });

            // Check if response is OK before parsing JSON
            if (!response.ok) {
                throw new Error(response.statusText);
            }

            const json = await response.json(); // parse JSON after confirming response is OK

            alert("Error Request created with ErrorId " + json);
            setErrorDesc('');
            createerrorid();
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
        clearfields();
        createissid();
        createcpid();
        createerrorid();
    }, []);

    return (
        <>
            <DashboardLayout>
                <DashboardNavbar />
                <MDBox my={6}>
                    <Grid container spacing={3} justifyContent="left">
                        <Grid item xs={12} lg={10}>

                            <Card id="create-iss" sx={{ overflow: "visible" }}>
                                <form onSubmit={handleSubmit}>
                                    <MDBox mt={3} mb={8} mx={2} textAlign="left">
                                        <MDBox color="white"
                                            bgColor="info"
                                            variant="gradient"
                                            borderRadius="lg"
                                            shadow="lg"
                                            opacity={1}
                                            p={2}>

                                            Create Issuance

                                        </MDBox>
                                    </MDBox>

                                    <MDBox component="form" pb={3} px={3}>
                                        <MDTypography variant="h6">Issuer Details</MDTypography>

                                        <Grid container spacing={3}>

                                            {/* First Row */}
                                            <Grid item xs={12} sm={3}>
                                                <FormField
                                                    type="text"
                                                    label="Id"
                                                    name="issId"
                                                    disabled
                                                    value={issId}

                                                    placeholder={issId.placeholder}
                                                    error={errors.issId && touched.issId}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={5}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.issName ? { color: 'red' } : {}}
                                                        >Name*</span>
                                                    }
                                                    name="issName"
                                                    value={issName}
                                                    placeholder={issName.placeholder}
                                                    onChange={(e) => { setIssName(e.target.value); }}
                                                />

                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.issEmail ? { color: 'red' } : {}}
                                                        >Email*</span>
                                                    }
                                                    name="issEmail"
                                                    value={issEmail}
                                                    placeholder={issEmail.placeholder}
                                                    error={errors.issEmail && touched.issEmail}
                                                    onChange={(e) => {
                                                        setIssEmail(e.target.value);
                                                    }}

                                                />
                                            </Grid>



                                            {/* Second Row */}
                                            <Grid item xs={12} sm={5}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.issAddress ? { color: 'red' } : {}}
                                                        >Address*</span>
                                                    }
                                                    name="issAddress"
                                                    value={issAddress}
                                                    placeholder={issAddress.placeholder}
                                                    error={errors.issAddress && touched.issAddress}
                                                    onChange={(e) => { setIssAddress(e.target.value); }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={3}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.issCity ? { color: 'red' } : {}}
                                                        >City*</span>
                                                    }
                                                    name="issCity"
                                                    value={issCity}
                                                    placeholder={issCity.placeholder}
                                                    error={errors.issCity && touched.issCity}
                                                    onChange={(e) => { setIssCity(e.target.value); }}

                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={4}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.issState ? { color: 'red' } : {}}
                                                        >State*</span>
                                                    }
                                                    name="issStates"
                                                    value={issStates}
                                                    placeholder={issStates.placeholder}
                                                    error={errors.issStates && touched.issStates}
                                                    onChange={(e) => { setIssStates(e.target.value); }}
                                                />
                                            </Grid>


                                            {/*Third Row */}
                                            <Grid item xs={12} sm={5}>
                                                <Autocomplete
                                                    defaultValue="India"
                                                    options={selectData.country}
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            label="Country"
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                    onChange={(event, value) => {
                                                        setIssCountry(value);
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={3}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.issPincode ? { color: 'red' } : {}}
                                                        >Pincode*</span>
                                                    }
                                                    name="issPincode"
                                                    value={issPincode}
                                                    placeholder={issPincode.placeholder}
                                                    error={errors.issPincode && touched.issPincode}
                                                    onChange={(e) => { setIssPincode(e.target.value); }}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={4}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.issPhoneno ? { color: 'red' } : {}}
                                                        >Phoneno*</span>
                                                    }
                                                    name="issPhoneno"
                                                    value={issPhoneno}
                                                    placeholder={issPhoneno.placeholder}
                                                    error={errors.issPhoneno && touched.issPhoneno}
                                                    onChange={(e) => { setIssPhoneno(e.target.value); }}
                                                />
                                            </Grid>

                                            {/*Fourth Row */}
                                            <Grid item xs={12} sm={6}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.issCreditrating ? { color: 'red' } : {}}
                                                        >Credit Rating*</span>
                                                    }
                                                    name="issCreditrating"
                                                    value={issCreditrating}
                                                    placeholder={issCreditrating.placeholder}
                                                    error={errors.issCreditrating && touched.issCreditrating}
                                                    onChange={(e) => { setIssCreditrating(e.target.value); }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <Autocomplete
                                                    defaultValue="CRISIL"
                                                    options={selectData.CRA}
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            label="Credit Rating Agency"
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                    onChange={(event, value) => {
                                                        setIssCreditratingAgency(value);
                                                    }}
                                                />
                                            </Grid>


                                            {/*Fifth Row */}
                                            <Grid item xs={12} sm={4}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.issAccountNumber ? { color: 'red' } : {}}
                                                        >Bank Account Number*</span>
                                                    }
                                                    name="issAccountNumber"
                                                    value={issAccountNumber}
                                                    placeholder={issAccountNumber.placeholder}
                                                    error={errors.issAccountNumber && touched.issAccountNumber}
                                                    onChange={(e) => { setIssAccountNumber(e.target.value); }}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={4}>
                                                <Autocomplete
                                                    defaultValue="State Bank of India (SBI)"
                                                    options={selectData.Banks}
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            label="Bank Name*"
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                    onChange={(event, value) => {
                                                        setIssBankName(value);
                                                    }}
                                                />

                                            </Grid>

                                            <Grid item xs={12} sm={4}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.issIfscCode ? { color: 'red' } : {}}
                                                        >IFSCCode*</span>
                                                    }
                                                    name="issIfscCode"
                                                    value={issIfscCode}
                                                    placeholder={issIfscCode.placeholder}
                                                    error={errors.issIfscCode && touched.issIfscCode}
                                                    onChange={(e) => { setIssIfscCode(e.target.value); }}
                                                />
                                            </Grid>


                                        </Grid>

                                        {/* Commercial Paper */}

                                        <Grid item xs={5} sm={12}>&nbsp;</Grid>
                                        <Divider style={{
                                            backgroundColor: '#333', height:
                                                0.5
                                        }} />
                                        <Grid item xs={5} sm={12}>&nbsp;</Grid>
                                        <MDTypography variant="h6">Commercial Paper Details</MDTypography>

                                        <Grid container spacing={3}>

                                            {/* First Row */}
                                            <Grid item xs={12} sm={3}>
                                                <FormField
                                                    type="text"
                                                    label="Id"
                                                    name="cpId"
                                                    disabled
                                                    value={cpId}
                                                    // value="1258"
                                                    placeholder={cpId.placeholder}
                                                    error={errors.cpId && touched.cpId}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={5}>

                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.cpAmount ? { color: 'red' } : {}}
                                                        >Amount*</span>
                                                    }
                                                    name="cpAmount"
                                                    value={formatNumberWithCommas(cpAmount)}  // display formatted with commas
                                                    placeholder={cpAmount.placeholder}
                                                    onChange={handleAmountChange}


                                                />

                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.cpInterestRate ? { color: 'red' } : {}}
                                                        >Interest Rate(%)*</span>
                                                    }
                                                    name="cpInterestRate"
                                                    value={cpInterestRate}
                                                    placeholder={cpInterestRate.placeholder}
                                                    error={errors.cpInterestRate && touched.cpInterestRate}

                                                    onChange={handleRateChange}

                                                />
                                            </Grid>



                                            {/* Second Row */}
                                            <Grid item xs={12} sm={4}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.cpTenure ? { color: 'red' } : {}}
                                                        >Tenure (in Days)*</span>
                                                    }
                                                    name="cpTenure"
                                                    value={cpTenure}
                                                    placeholder={cpTenure.placeholder}
                                                    error={errors.cpTenure && touched.cpTenure}
                                                    disabled

                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <FormField
                                                    label={
                                                        <span style={errors.cpIssueDate ? { color: 'red' } : {}}
                                                        >Issue Date*</span>
                                                    }
                                                    type="date"
                                                    defaultValue={cpIssueDate}//"2024-04-19"
                                                    name="cpIssueDate"

                                                    focused
                                                    error={errors.cpIssueDate && touched.cpIssueDate}
                                                    onChange={handleIssueDateChange}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <FormField
                                                    type="date"
                                                    label={
                                                        <span style={errors.cpMaturityDate ? { color: 'red' } : {}}
                                                        >Maturity Date*</span>
                                                    }
                                                    name="cpMaturityDate"
                                                    value={cpMaturityDate}
                                                    defaultValue={cpMaturityDate}

                                                    focused
                                                    error={errors.cpMaturityDate && touched.cpMaturityDate}
                                                    //onChange={handleMaturityDateChange}
                                                    onChange={(e) => {
                                                        const value = e.target.value;
                                                        setCPMaturityDate(value);

                                                        const today = new Date();
                                                        today.setHours(0, 0, 0, 0); // remove time

                                                        const selected = new Date(value);
                                                        const minMaturity = new Date();
                                                        minMaturity.setDate(minMaturity.getDate() + 30);

                                                        const issue = new Date(cpIssueDate);

                                                        // ---------------- VALIDATION ----------------

                                                        let errorMessage = "";

                                                        // ---------------- VALIDATION ----------------
                                                        if (!value || value.trim() === "") {
                                                            errorMessage = "Maturity Date is required";
                                                        }
                                                        else if (selected < today) {
                                                            errorMessage = "Past dates are not allowed";
                                                        }
                                                        else if (selected < minMaturity) {
                                                            errorMessage = "Maturity must be at least 30 days from today";
                                                        }
                                                        else if (issue && selected <= issue) {
                                                            errorMessage = "Maturity Date must be AFTER Issue Date";
                                                        }

                                                        // Update error state
                                                        setErrors((prev) => ({
                                                            ...prev,
                                                            cpMaturityDate: errorMessage,
                                                        }));
                                                        
                                                        if (!errorMessage) {
                                                            handleMaturityDateChange(e);
                                                        }
                                                    }}
                                                />
                                            </Grid>


                                            <Grid item xs={12} sm={4}>
                                                <FormField
                                                    type="text"
                                                    label="CP Total Value"
                                                    name="cpTotalValue"
                                                    disabled
                                                    // value={cpTotalValue}
                                                    value={formatValue(cpTotalValue)}   // $ + commas
                                                    placeholder={cpTotalValue.placeholder}
                                                    error={errors.cpTotalValue && touched.cpTotalValue}

                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={4}>

                                                <Autocomplete
                                                    defaultValue="USD"
                                                    options={selectData.currencies}
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            label="Currency*"
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                    onChange={(event, value) => {
                                                        setCPCurrency(value);
                                                    }}
                                                />
                                            </Grid>


                                            <Grid item xs={12} sm={4}>
                                                <FormField
                                                    type="text"
                                                    label="CP Status"
                                                    name="cpStatus"
                                                    disabled
                                                    value={cpStatus}
                                                    placeholder={cpStatus.placeholder}
                                                    error={errors.cpStatus && touched.cpStatus}
                                                    onChange={(e) => { setCPStatus(e.target.value); }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <Autocomplete
                                                    defaultValue="Bullet"
                                                    options={selectData.frequency}
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            label="Payment Frequency*"
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                    onChange={(event, value) => {
                                                        setCPPaymentFreq(value);
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <Autocomplete
                                                    defaultValue="At Maturity"
                                                    options={selectData.terms}
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            label="Payment Terms*"
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                    onChange={(event, value) => {
                                                        setCPPaymentTerms(value);
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={10}>
                                                <FormField
                                                    type="text"
                                                    label="Issuance Purpose"
                                                    name="cpIssuancePurpose"
                                                    value={cpIssuancePurpose}
                                                    placeholder={cpIssuancePurpose.placeholder}
                                                    error={errors.cpIssuancePurpose && touched.cpIssuancePurpose}
                                                    onChange={(e) => { setCPIssuancePurpose(e.target.value); }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={2}>
                                                &nbsp;
                                            </Grid>
                                            {/*Eleventh Row */}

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


