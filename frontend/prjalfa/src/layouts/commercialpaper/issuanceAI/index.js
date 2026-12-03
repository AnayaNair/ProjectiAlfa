import React, { useState } from 'react';


import MDBox from "components/MDBox";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import Card from "@mui/material/Card";

import { TextField, Button, Container, Typography, Grid } from "@mui/material";

const IssuanceReqAI = () => {
    const [issId, setIssId] = useState('');
    const [issName, setIssName] = useState('');
    const [issAddress, setIssAddress] = useState('');
    const [issCity, setIssCity] = useState('');
    const [issStates, setIssStates] = useState('');
    const [issCountry, setIssCountry] = useState('');
    const [issPincode, setIssPincode] = useState('');
    const [issPhoneno, setIssPhoneno] = useState('');
    const [issEmail, setIssEmail] = useState('');
    const [issCreditrating, setIssCreditrating] = useState('');
    const [issCreditratingAgency, setIssCreditratingAgency] = useState('');
    const [issAccountNumber, setIssAccountNumber] = useState('');
    const [issBankName, setIssBankName] = useState('');
    const [issIfscCode, setIssIfscCode] = useState('');
    const [cpId, setCpId] = useState('');
    const [cpAmount, setCpAmount] = useState('');
    const [cpDiscountRate, setCpDiscountRate] = useState('');
    const [cpIssueDate, setCpIssueDate] = useState('');
    const [cpMaturityDate, setCpMaturityDate] = useState('');
    const [cpTenure, setCpTenure] = useState('');
    const [cpCurrency, setCpCurrency] = useState('');
    const [cpIssuancePurpose, setCpIssuancePurpose] = useState('');
    const [errors, setErrors] = useState({});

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
            // Submit the form
            console.log('Form submitted');
        }
    };

    return (
        <Grid container spacing={3} justifyContent="left">
            <Grid item xs={12} lg={10}>
                <Card id="create-issuance" sx={{ overflow: "visible" }}>
                    <form onSubmit={handleSubmit}>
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
                                Create Issuance
                            </MDBox>
                        </MDBox>
                        <MDBox component="form" pb={3} px={3}>
                            <Grid container spacing={3}>
                                {/* First Row */}
                                <Grid item xs={12} sm={5}>
                                    <TextField
                                        type="text"
                                        label="Issuance ID"
                                        name="issId"
                                        value={issId}
                                        onChange={(e) => setIssId(e.target.value)}
                                        error={errors.issId}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={7}>
                                    <TextField
                                        type="text"
                                        label="Issuance Name"
                                        name="issName"
                                        value={issName}
                                        onChange={(e) => setIssName(e.target.value)}
                                        error={errors.issName}
                                    />
                                </Grid>
                                {/* Second Row */}
                                <Grid item xs={12} sm={5}>
                                    <TextField
                                        type="text"
                                        label="Address"
                                        name="issAddress"
                                        value={issAddress}
                                        onChange={(e) => setIssAddress(e.target.value)}
                                        error={errors.issAddress}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={7}>
                                    <TextField
                                        type="text"
                                        label="City"
                                        name="issCity"
                                        value={issCity}
                                        onChange={(e) => setIssCity(e.target.value)}
                                        error={errors.issCity}
                                    />
                                </Grid>
                                {/* Third Row */}
                                <Grid item xs={12} sm={5}>
                                    <TextField
                                        type="text"
                                        label="States"
                                        name="issStates"
                                        value={issStates}
                                        onChange={(e) => setIssStates(e.target.value)}
                                        error={errors.issStates}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={7}>
                                    <TextField
                                        type="text"
                                        label="Country"
                                        name="issCountry"
                                        value={issCountry}
                                        onChange={(e) => setIssCountry(e.target.value)}
                                        error={errors.issCountry}
                                    />
                                </Grid>
                                {/* Fourth Row */}
                                <Grid item xs={12} sm={5}>
                                    <TextField
                                        type="text"
                                        label="Pincode"
                                        name="issPincode"
                                        value={issPincode}
                                        onChange={(e) => setIssPincode(e.target.value)}
                                        error={errors.issPincode}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={7}>
                                    <TextField
                                        type="text"
                                        label="Phoneno"
                                        name="issPhoneno"
                                        value={issPhoneno}
                                        onChange={(e) => setIssPhoneno(e.target.value)}
                                        error={errors.issPhoneno}
                                    />
                                </Grid>
                                {/* Fifth Row */}
                                <Grid item xs={12} sm={5}>
                                    <TextField
                                        type="text"
                                        label="Email"
                                        name="issEmail"
                                        value={issEmail}
                                        onChange={(e) => setIssEmail(e.target.value)}
                                        error={errors.issEmail}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={7}>
                                    <TextField
                                        type="text"
                                        label="Credit Rating"
                                        name="issCreditrating"
                                        value={issCreditrating}
                                        onChange={(e) => setIssCreditrating(e.target.value)}
                                        error={errors.issCreditrating}
                                    />
                                </Grid>
                                {/* Sixth Row */}
                                <Grid item xs={12} sm={5}>
                                    <TextField
                                        type="text"
                                        label="Credit Rating Agency"
                                        name="issCreditratingAgency"
                                        value={issCreditratingAgency}
                                        onChange={(e) => setIssCreditratingAgency(e.target.value)}
                                        error={errors.issCreditratingAgency}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={7}>
                                    <TextField
                                        type="text"
                                        label="Account Number"
                                        name="issAccountNumber"
                                        value={issAccountNumber}
                                        onChange={(e) => setIssAccountNumber(e.target.value)}
                                        error={errors.issAccountNumber}
                                    />
                                </Grid>
                                {/* Seventh Row */}
                                <Grid item xs={12} sm={5}>
                                    <TextField
                                        type="text"
                                        label="Bank Name"
                                        name="issBankName"
                                        value={issBankName}
                                        onChange={(e) => setIssBankName(e.target.value)}
                                        error={errors.issBankName}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={7}>
                                    <TextField
                                        type="text"
                                        label="IFSC Code"
                                        name="issIfscCode"
                                        value={issIfscCode}
                                        onChange={(e) => setIssIfscCode(e.target.value)}
                                        error={errors.issIfscCode}
                                    />
                                </Grid>
                                {/* Eighth Row */}
                                <Grid item xs={12} sm={5}>
                                    <TextField
                                        type="text"
                                        label="CP ID"
                                        name="cpId"
                                        value={cpId}
                                        onChange={(e) => setCpId(e.target.value)}
                                        error={errors.cpId}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={7}>
                                    <TextField
                                        type="text"
                                        label="CP Amount"
                                        name="cpAmount"
                                        value={cpAmount}
                                        onChange={(e) => setCpAmount(e.target.value)}
                                        error={errors.cpAmount}
                                    />
                                </Grid>
                                {/* Ninth Row */}
                                <Grid item xs={12} sm={5}>
                                    <TextField
                                        type="text"
                                        label="Discount Rate"
                                        name="cpDiscountRate"
                                        value={cpDiscountRate}
                                        onChange={(e) => setCpDiscountRate(e.target.value)}
                                        error={errors.cpDiscountRate}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={7}>
                                    <TextField
                                        type="date"
                                        label="Issue Date"
                                        name="cpIssueDate"
                                        value={cpIssueDate}
                                        onChange={(e) => setCpIssueDate(e.target.value)}
                                        error={errors.cpIssueDate}
                                    />
                                </Grid>
                                {/* Tenth Row */}
                                <Grid item xs={12} sm={5}>
                                    <TextField
                                        type="date"
                                        label="Maturity Date"
                                        name="cpMaturityDate"
                                        value={cpMaturityDate}
                                        onChange={(e) => setCpMaturityDate(e.target.value)}
                                        error={errors.cpMaturityDate}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={7}>
                                    <TextField
                                        type="text"
                                        label="Tenure"
                                        name="cpTenure"
                                        value={cpTenure}
                                        onChange={(e) => setCpTenure(e.target.value)}
                                        error={errors.cpTenure}
                                    />
                                </Grid>
                                {/* Eleventh Row */}
                                <Grid item xs={12} sm={5}>
                                    <TextField
                                        type="text"
                                        label="Currency"
                                        name="cpCurrency"
                                        value={cpCurrency}
                                        onChange={(e) => setCpCurrency(e.target.value)}
                                        error={errors.cpCurrency}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={7}>
                                    <TextField
                                        type="text"
                                        label="Issuance Purpose"
                                        name="cpIssuancePurpose"
                                        value={cpIssuancePurpose}
                                        onChange={(e) => setCpIssuancePurpose(e.target.value)}
                                        error={errors.cpIssuancePurpose}
                                    />
                                </Grid>
                                {/* Twelfth Row */}
                                <Grid item xs={12} sm={10.6}>
                                </Grid>
                                <Grid item xs={12} sm={1}>
                                    <MDButton
                                        variant="gradient"
                                        color="info"
                                        onClick={handleSubmit}
                                    >
                                        Save
                                    </MDButton>
                                </Grid>
                            </Grid>
                        </MDBox>
                    </form>
                </Card>
            </Grid>
        </Grid>
    );
};

export default IssuanceReqAI;