import { useEffect, useState } from 'react';

// formik components
import { Formik, Form } from "formik";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import Autocomplete from "@mui/material/Autocomplete";
// @mui material components

import Card from "@mui/material/Card";

// material-ui
// import Breadcrumbs from 'components/@extended/Breadcrumbs';
// import { APP_DEFAULT_PATH } from 'config';
import { TextField, Button, Container, Typography, Grid } from "@mui/material";
import MDBox from "components/MDBox";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import FormField from "layouts/applications/wizard/components/FormField";
// Data
import selectData from "layouts/pages/account/settings/components/BasicInfo/data/selectData";


export default function CreateOrg() {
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
    const [orgCoreSectorOperation, setOrgCoreSectorOperation] = useState('');
    const [orgGrossVal, setOrgGrossVal] = useState('');
    const [orgGrossNonperfloans, setOrgGrossNonperfloans] = useState('');
    const [orgCurrentSizeLoan, setOrgCurrentSizeLoan] = useState('');
    const [orgExpFundingAmt, setOrgExpFundingAmt] = useState('');
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    const [errorsf, setErrorsf] = useState({
        orgName: '',

    });


    // const [touched, setTouched] = useState({
    //     orgId: false,

    // });
    // const [success, setSuccess] = useState({
    //     orgId: false,

    // });

    // const handleChange = (e) => {
    //     const { name, value } = e.target;
    //     setFormData({ ...formData, [name]: value });
    // };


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
            alert('Form submitted');
        }
    };
    // const handleSubmit = (e) => {
    //     e.preventDefault();
    //     // console.log("Subscription Request Submitted:", formData);
    //     // Add API call to submit data
    // };

    const handleBlur = (field) => {
        setTouched((prevTouched) => ({ ...prevTouched, [field]: true }));
    };

    let description = "";
    let color = "info";
    //   let breadcrumbLinks = [
    //     { title: 'Home', to: APP_DEFAULT_PATH },
    //     { title: 'CPScreen', to: '/apps/cpscreen/issuancerequest' },
    //     { title: 'Issuance Request' }
    //   ];

    // const handleSave = () => {
    //     const newErrors = {};
    //     if (!orgName) {
    //         alert('hi')
    //       newErrors.orgName = true;
    //     }

    //     setErrorsn(newErrors);
    //   };

    const createorgid = async () => {
        try {
            var url = ('http://127.0.0.1:8000/organization/getorgid')
            // alert(url);
            const response = await fetch(url, { method: 'GET' })
                .then(data => data.json()) // Parsing the data into a JavaScript object
                .then(json => {
                    JSON.stringify(json);
                    var orgid = 0;
                    orgid = json[0][0];
                    if (orgid > 0) { 
                        const threeDigitNum = (orgid < 100 ? '0' + (orgid < 10 ? '0' : '') : '') + orgid;
                        var neworgid = "SF/2025-26/O/" + threeDigitNum;
                        setOrgId(neworgid);


                    };
                    // alert(orgid);

                }
                )
            if (!response.ok) {
                throw Error(response.statusText);
            }
        } catch (error) {
            console.log(error);
        }


    }

    const saveorganization = async () => {
        try {
            var url = ('http://127.0.0.1:8000/organization/createorganization?orgname=' + orgName + '&tradingnm=' + orgTradingName + '&email=' + orgEmail + '&address='
                + orgAddress + '&city=' + orgCity + '&state=' + orgStates + ' &country=' + orgCountry + '&pincode=' + orgPincode + '&phoneno=' +
                orgPhoneno + '&compwebsite=' + orgWebsite + '&regno=' + orgRegno + '&noofyrsinop=' + orgYrsOperation + '&annualrev=' + orgAnnualRevenue
                + '&coresector=' + orgCoreSectorOperation + '&grossvalloandis=' + orgGrossVal + '&grossperfloand=' + orgGrossNonperfloans
                + '&currsizeloan=' + orgCurrentSizeLoan + '&expfundingamt=' + orgExpFundingAmt + '&status=Active')
              alert(url);
            const response = await fetch(url, { method: 'PUT' })
                .then(data => data.json()) // Parsing the data into a JavaScript object
                .then(json => {
                    JSON.stringify(json);
                    alert("Organization created with organizationId " + json);
                    clearfields();
                }
                )
            if (!response.ok) {
                throw Error(response.statusText);
            }
        } catch (error) {
            console.log(error);
        }

    };

    function clearfields() {
        setOrgName('');
        setOrgTradingName('')
        setOrgEmail('')
        setOrgAddress('')
        setOrgCity('')
        setOrgStates('')
        setOrgCountry('')
        setOrgPincode('')
        setOrgPhoneno('')
        setOrgWebsite('')
        setOrgRegno('')
        setOrgYrsOperation('')
        setOrgAnnualRevenue('')
        setOrgCoreSectorOperation('')
        setOrgGrossVal('')
        setOrgGrossNonperfloans('')
        setOrgCurrentSizeLoan('')
        setOrgExpFundingAmt('')
    }

    useEffect(() => {
        clearfields();
        createorgid();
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
                                            Create Organization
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
                                                // success={orgId.length > 3 && !errors.orgId}
                                                // onChange={(e) => {
                                                //     setOrgId(e.target.value);
                                                // }}
                                                // onBlur={() => handleBlur('orgId')}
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
                                                    placeholder={orgName.placeholder}
                                                    // error={errors.orgName && touched.orgName}
                                                    // style={{ borderColor: errorsn.orgName ? 'red' : '' }}

                                                    // success={orgId.length > 3 && !errors.orgId}
                                                    onChange={(e) => {
                                                        setOrgName(e.target.value);

                                                        var orgname = e.target.value;
                                                        // alert(orgname.length);
                                                        if (orgname.length === 0) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgName: 'Organization name is required' }));
                                                            //   alert('here');
                                                        } else if (orgname.length < 3) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgName: 'Organization name must be at least 3 characters' }));
                                                            //   alert('here44');
                                                        } else {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgName: '' }));
                                                        }

                                                    }}
                                                // onBlur={() => handleBlur('orgName')}
                                                />
                                                {/* {errors.orgName && <div style={{ color: 'red' }}>{errors.orgName}</div>} */}
                                            </Grid>
                                            <Grid item xs={12} sm={5}>
                                                <FormField
                                                    type="text"
                                                    label={
                                                        <span style={errors.orgTradingName ? { color: 'red' } : {}}
                                                        >Tradind Name*</span>
                                                    }
                                                    name="orgTradingName"
                                                    value={orgTradingName}
                                                    placeholder={orgTradingName.placeholder}
                                                    error={errors.orgTradingName && touched.orgTradingName}
                                                    // success={orgId.length > 3 && !errors.orgId}
                                                    onChange={(e) => {
                                                        setOrgTradingName(e.target.value);
                                                        var orgtradingname = e.target.value;
                                                        if (orgtradingname.length === 0) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgTradingName: 'Trading name is required' }));
                                                        } else if (orgtradingname.length < 3) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgTradingName: 'Trading name must be at least 3 characters' }));
                                                        } else {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgTradingName: '' }));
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
                                                        setOrgEmail(e.target.value);
                                                        var orgemail = e.target.value;
                                                        if (orgemail.length === 0) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgEmail: 'Email is required' }));
                                                        } else if (orgemail.length < 3) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgEmail: 'Email must be at least 3 characters' }));
                                                        } else {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgEmail: '' }));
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
                                                        setOrgAddress(e.target.value);
                                                        var orgaddress = e.target.value;
                                                        if (orgaddress.length === 0) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgAddress: 'Address is required' }));
                                                        } else if (orgaddress.length < 3) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgAddress: 'Address must be at least 3 characters' }));
                                                        } else {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgAddress: '' }));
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
                                                        setOrgCity(e.target.value);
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
                                                        setOrgStates(e.target.value);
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
                                                        setOrgCountry(e.target.value);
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
                                                    placeholder={orgPincode.placeholder}
                                                    error={errors.orgPincode && touched.orgPincode}
                                                    onChange={(e) => {
                                                        setOrgPincode(e.target.value);
                                                        var orgpincode = e.target.value;
                                                        if (orgpincode.length === 0) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgPincode: 'Address is required' }));
                                                        } else if (orgpincode.length < 3) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgPincode: 'Address must be at least 3 characters' }));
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
                                                        >Phoneno*</span>
                                                    }
                                                    name="orgPhoneno"
                                                    value={orgPhoneno}
                                                    placeholder={orgPhoneno.placeholder}
                                                    error={errors.orgPhoneno && touched.orgPhoneno}
                                                    onChange={(e) => {
                                                        setOrgPhoneno(e.target.value);
                                                        var orgphoneno = e.target.value;
                                                        if (orgphoneno.length === 0) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgPhoneno: 'Phoneno is required' }));
                                                        } else if (orgphoneno.length < 3) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgPhoneno: 'Phoneno must be at least 3 characters' }));
                                                        } else {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgPhoneno: '' }));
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
                                                        setOrgWebsite(e.target.value);
                                                        var orgwebsite = e.target.value;
                                                        if (orgwebsite.length === 0) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgWebsite: 'Website is required' }));
                                                        } else if (orgwebsite.length < 3) {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgWebsite: 'Website must be at least 3 characters' }));
                                                        } else {
                                                            setErrors((prevErrors) => ({ ...prevErrors, orgWebsite: '' }));
                                                        }
                                                    }}
                                                    onBlur={() => handleBlur('orgWebsite')}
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
                                                        setOrgRegno(e.target.value);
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
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={7}>
                                                <FormField
                                                    type="text"
                                                    label="No of years in Operation"
                                                    name="orgYrsOperation"
                                                    value={orgYrsOperation}
                                                    placeholder={orgYrsOperation.placeholder}
                                                    error={errors.orgYrsOperation && touched.orgYrsOperation}
                                                    onChange={(e) => {
                                                        setOrgYrsOperation(e.target.value);
                                                    }}
                                                    onBlur={() => handleBlur('orgYrsOperation')}
                                                />
                                            </Grid>

                                            {/* Seventh Row */}

                                            <Grid item xs={12} sm={5}>
                                                <FormField
                                                    type="text"
                                                    label="Annual Revenue of Company(USD Million)"
                                                    name="orgAnnualRevenue"
                                                    value={orgAnnualRevenue}
                                                    placeholder={orgAnnualRevenue.placeholder}
                                                    error={errors.orgAnnualRevenue && touched.orgAnnualRevenue}
                                                    onChange={(e) => {
                                                        setOrgAnnualRevenue(e.target.value);
                                                    }}
                                                    onBlur={() => handleBlur('orgAnnualRevenue')}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={7}>
                                                <FormField
                                                    type="text"
                                                    label="Core Sector of Operation"
                                                    name="orgCoreSectorOperation"
                                                    value={orgCoreSectorOperation}
                                                    placeholder={orgCoreSectorOperation.placeholder}
                                                    error={errors.orgCoreSectorOperation && touched.orgCoreSectorOperation}
                                                    onChange={(e) => {
                                                        setOrgCoreSectorOperation(e.target.value);
                                                    }}
                                                    onBlur={() => handleBlur('orgCoreSectorOperation')}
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
                                                        setOrgGrossVal(e.target.value);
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
                                                        setOrgGrossNonperfloans(e.target.value);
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
                                                        setOrgCurrentSizeLoan(e.target.value);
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
                                                        setOrgExpFundingAmt(e.target.value);
                                                    }}
                                                    onBlur={() => handleBlur('orgExpFundingAmt')}
                                                />
                                            </Grid>

                                            {/*Eleventh Row */}

                                            <Grid item xs={12} sm={10.6}>

                                            </Grid>
                                            <Grid item xs={12} sm={1}>

                                                <MDButton variant="gradient" color="info"
                                                    onClick={(e) => {

                                                        // if (errors.orgName === '' && errors.orgTradingName === '' && errors.orgEmail === '' && errors.orgPincode === ''
                                                        //     && errors.orgAddress === '' && errors.orgPhoneno === '' && errors.orgRegno === '' && errors.orgWebsite === ''
                                                        // ) {
                                                        //     saveorganization();
                                                        //     // navigate('/authentication/sign-in/cover', { replace: true });
                                                        // }
                                                        // else {
                                                        //     alert("Fill the required fields")
                                                        //     // handleSave();
                                                        //     // errors.orgName = '';
                                                        // }
                                                        handleSubmit(e);
                                                    }}>
                                                    save
                                                </MDButton>
                                            </Grid>

                                        </Grid>
                                    </MDBox>
                                </form>
                            </Card>

                        </Grid>
                    </Grid>
                </MDBox>





            </DashboardLayout >




        </>
    );
}


