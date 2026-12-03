import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from "react-router-dom";
// formik components
import { Formik, Form } from "formik";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import Autocomplete from "@mui/material/Autocomplete";
import Divider from "@mui/material/Divider";
// @mui material components
import MDInput from "components/MDInput";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import TextField from "@material-ui/core/TextField";
import { default as NumberFormat } from "react-number-format";
import moment from "moment";
import ProgressModal from 'customcomponents/progressmodal';
// material-ui
// import Breadcrumbs from 'components/@extended/Breadcrumbs';
// import { APP_DEFAULT_PATH } from 'config';
import { Button, Container, Typography, Grid } from "@mui/material";
import MDBox from "components/MDBox";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import FormField from "layouts/applications/wizard/components/FormField";
import configData from "config/config.js"
// import configData from "../../config/config.json";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { useSearchParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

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

export default function EditIssuance() {
    const [searchParams] = useSearchParams();
    const cpid = searchParams.get('cpid');
    
    const storedValue = localStorage.getItem("authenticated");
    let logindata = {};
    if (storedValue && isJsonString(storedValue)) {
        logindata = JSON.parse(storedValue);
    }

    const SERVER_URL = configData.serverUrl;
    const [isOpen, setIsOpen] = useState(false);
    const [currentMessage, setCurrentMessage] = useState("");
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
    // const [cpIssueDate, setCPIssueDate] = useState(today);
    const [cpIssueDate, setCPIssueDate] = useState("");//useState("2024-04-19");
    const [cpMaturityDate, setCPMaturityDate] = useState("");
    const [cpTenure, setCPTenure] = useState(0);
    const [cpCurrency, setCPCurrency] = useState("USD");
    const [cpIssuancePurpose, setCPIssuancePurpose] = useState("");
    const [cpTotalValue, setCPTotalValue] = useState("");
    const [cpPaymentFreq, setCPPaymentFreq] = useState("Bullet");
    const [cpPaymentTerms, setCPPaymentTerms] = useState("At Maturity");
    const [cpStatus, setCPStatus] = useState("Issuance");
    const [cpAmountNum, setCPAmountNum] = useState(0);
    const [cpInterestRateNum, setCPInterestRateNum] = useState(0); // numeric for calculation
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [showErrors, setShowErrors] = useState({});
    const [errorId, setErrorId] = useState('ERR001');
    const [errorDesc, setErrorDesc] = useState('');

   const navigate = useNavigate();

    useEffect(() => {
    const user = sessionStorage.getItem("userEmail");
    if (!user) {
      navigate("/authentication/sign-in/cover", { replace: true });
    }
  }, []);


    function isJsonString(str) {
        try {
            JSON.parse(str);
            return true;
        } catch (e) {
            return false;
        }
    }
   

     function formatNumberWithCommas(value) {
        if (!value) return "";
        const numericValue = String(value).replace(/[^0-9.]/g, '');
        const parts = numericValue.split(".");
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        return '$' + parts.join(".");
    }

    const formatValue = (value) => {
        const numericValue = value.replace(/[^0-9.]/g, ''); // Remove non-numeric characters
        var formattedValue = numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ','); // Format every 3 numbers

        formattedValue = '$' + formattedValue;
        return formattedValue;
    };


    const handleInput = (e) => {
        const formattedValue = formatValue(e.target.value);
        setCPAmountShow(formattedValue);
    };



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

        
        // const { total } = calculateCPValues(cpAmountNum, cpInterestRateNum, tenureDays);
        // alert(total);
        // setCPTotalValue(total);
        const { totalNum, totalFormatted } = calculateCPValues(cpAmountNum, cpInterestRateNum, tenureDays);

        // If setCPTotalValue expects a string (uses replace etc.)
        setCPTotalValue(totalFormatted);

        // If you want to keep numeric in state, store numeric and format on render:
        // setCPTotalValue(totalNum);
    };

   
    const handleAmountChange = (e) => {
    const val = e.target.value || "";                // protect null/undefined
    const raw = val.toString().replace(/[$,]/g, ""); // always safe
    
    const numeric = Number(raw) || 0;

    setCPAmount(raw);
    setCPAmountNum(numeric);

    const { totalFormatted } = calculateCPValues(
        numeric,
        cpInterestRateNum,
        cpTenure
    );

    setCPTotalValue(totalFormatted);
};

   const handleRateChange = (e) => {
    const val = e.target.value || "";  // SAFETY
    if (/^[0-9]*\.?[0-9]*$/.test(val)) {

        setCPInterestRate(val);

        const numeric = Number(val) || 0;
        setCPInterestRateNum(numeric);

        // FIXED — use totalFormatted
        const { totalFormatted } = calculateCPValues(
            cpAmountNum,
            numeric,
            cpTenure
        );

        setCPTotalValue(totalFormatted);
    }
};
   function formatNumberTo2Decimals(n) {
  // ensures number and formats with commas and exactly 2 decimals
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function calculateCPValues(amount, rate, tenureDays, base = 365) {
    const amt = Number(String(amount).replace(/[^0-9.-]/g, "")) || 0;
    const rt = Number(String(rate).replace(/[^0-9.-]/g, "")) || 0;
    const fractionOfYear = tenureDays / base;
    const interest = amt * (rt / 100) * fractionOfYear;
    const totalNum = +(amt + interest).toFixed(2); // numeric rounded to 2 decimals
    const totalFormatted = formatNumberTo2Decimals(totalNum); // "460,000.55"
    return { totalNum, totalFormatted };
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
        // alert('here')
        event.preventDefault();
        if (validateForm()) {
            // Submit the form
            saveissuance();
            // alert('Form submitted');
        }
    };

    const loadcpdata = async () => {
        try {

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
                setCPAmountNum(objdata[0].cpAmount);
                setCPInterestRate(objdata[0].cpDiscountRate);
                setCPInterestRateNum(objdata[0].cpDiscountRate);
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
    const cleanCurrency = (value) => {
        if (!value) return '';
        return String(value).replace(/[$,]/g, '').trim();
    };

    const saveissuance = async () => {
        setIsOpen(true);
        setCurrentMessage("Saving CP started...");
        try {
            var cpamountchgd = cleanCurrency(cpAmount);
            var cptotvalchgd = cleanCurrency(cpTotalValue);
            // http://127.0.0.1:8000/issuance/createissuer?issid=ISS6465&issName=ANC%20Ltd.&issAddress=Mumbai&issCity=Thane&issStates=Maharashtra&issCountry=India&issPincode=545454&issPhoneno=75454&issEmail=xcv%40it.com&issCreditrating=AA&issCreditratingAgency=CRISIL&issAccountNumber=554545&issBankName=HDFC&issIfscCode=54524524&cpId=CP%2FISS%2FREQ%2F2024-25%2F001&cpAmount=100000000&cpDiscountRate=6.5&cpIssueDate=01%2F01%2F2025&cpMaturityDate=01%2F01%2F2026&cpTenure=91&cpCurrency=USD&cpIssuancePurpose=Working%20Czpital&cptotalvalue=101625000&cppaymentfreq=Bullet&cppaymentterms=At%20Maturity
            var url = (SERVER_URL + 'issuance/updateissuer?issid=' + issId + '&issName=' + issName + '&issAddress=' + issAddress
                + '&issCity=' + issCity + '&issStates=' + issStates + '&issCountry=' + issCountry + '&issPincode=' + issPincode + '&issPhoneno=' + issPhoneno
                + '&issEmail=' + issEmail + '&issCreditrating=' + issCreditrating + '&issCreditratingAgency=' + issCreditratingAgency
                + '&issAccountNumber=' + issAccountNumber + '&issBankName=' + issBankName + '&issIfscCode=' + issIfscCode + '&cpId=' + cpId
                + '&cpAmount=' + cpamountchgd + '&cpDiscountRate=' + cpInterestRate + '&cpIssueDate=' + cpIssueDate + '&cpMaturityDate=' + cpMaturityDate
                + '&cpTenure=' + cpTenure + '&cpCurrency=' + cpCurrency + '&cpIssuancePurpose=' + cpIssuancePurpose + '&cptotalvalue=' + cptotvalchgd
                + '&cppaymentfreq=' + cpPaymentFreq + '&cppaymentterms=' + cpPaymentTerms + '&cpstatus=Issuance')

            const response = await fetch(url, { method: 'PUT' })
                .then(data => data.json()) // Parsing the data into a JavaScript object
                .then(json => {
                    JSON.stringify(json);
                    setCurrentMessage("Issuance Request updated with issuanceId " + json);
                    setTimeout(() => {
                        setIsOpen(false);
                        setCurrentMessage('');
                    }, 1500);
                    navigate('/commercial-paper/list-cp', { replace: true });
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
            var url = (SERVER_URL + 'errorrecord/createerrorrecord?errorid=' + errorId + '&errordesc=' + errorDesc + '&errorpage=Issuance&username=' + logindata.userName
            )
            //   alert(url);
            const response = await fetch(url, { method: 'PUT' })
                .then(data => data.json()) // Parsing the data into a JavaScript object
                .then(json => {
                    JSON.stringify(json);
                    alert("Error Request created with ErrorId  " + json);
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


    useEffect(() => {
        loadcpdata();
        createerrorid();
    }, []);
    return (
        <>
            <DashboardLayout>
                <DashboardNavbar />
                <MDBox my={6}>
                    <Grid container spacing={3} justifyContent="left">
                        <Grid item xs={12} lg={10}>

                            <Card id="edit-iss" sx={{ overflow: "visible" }}>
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
                                            Edit Issuance
                                            {/* </MDTypography> */}
                                        </MDBox>
                                    </MDBox>

                                    <MDBox component="form" pb={3} px={3}>
                                        <MDTypography variant="h6">Issuer Details</MDTypography>
                                        {/* <Grid item xs={5} sm={12}>&nbsp;</Grid> */}
                                        <Grid container spacing={3}>

                                            {/* First Row */}
                                            <Grid item xs={12} sm={3}>
                                                <FormField
                                                    type="text"
                                                    label="Id"
                                                    name="issId"
                                                    disabled
                                                    value={issId}
                                                    // value="1258"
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
                                                {/* <NumberFormat
                                      value={cpAmount}
                                      onChange={(event) => setCPAmount(event.target.value)}
                                      thousandSeparator={true}
                                      prefix={'$'}
                                    /> */}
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

                                                {/* <FormField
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
                                                /> */}

                                                <FormField
                                                    label={
                                                        <span style={errors.cpIssueDate ? { color: 'red' } : {}}
                                                        >Issue Date*</span>
                                                    }
                                                    type="text"
                                                    defaultValue={cpIssueDate}//"2024-04-19"
                                                    name="cpIssueDate"
                                                    value={cpIssueDate}
                                                    // inputProps={{ min: "2025-01-24", max: "2026-05-31" }}
                                                    // focused
                                                    disabled
                                                    error={errors.cpIssueDate && touched.cpIssueDate}
                                                    // onChange={(e) => { setCPIssueDate(e.target.value); }}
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


                                            {/*Third Row */}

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
            </DashboardLayout>
        </>
    );
}

