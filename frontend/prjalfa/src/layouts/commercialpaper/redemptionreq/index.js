import React, { useState, useEffect } from 'react';
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import Autocomplete from "@mui/material/Autocomplete";
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import MDBox from "components/MDBox";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import FormField from "layouts/applications/wizard/components/FormField";
import configData from "config/config.js"
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import IconButton from "@mui/material/IconButton";
import ProgressModal from 'customcomponents/progressmodal';
import moment from "moment";

const selectData = {
    status: [
        "Requested",
        "Approved",
        "Rejected",
    ],
    type: [
        "Full",
        "Partial",
        "Transfer",
    ],
};
export default function RedemptionRequest() {
    const SERVER_URL = configData.serverUrl;
    const [redId, setRedId] = useState('RED/2024-25/001');
    const [cpId, setCPId] = useState('');
    const today = new Date().toISOString().split('T')[0];
    const [redDate, setRedDate] = useState(today);
    const [redAmount, setRedAmount] = useState('');
    const [redStatus, setRedStatus] = useState('Requested');
    const [redType, setRedType] = useState('Full');
    const [redPenalty, setRedPenalty] = useState(0);
    const [redFinalAmt, setRedFinalAmt] = useState(0);
    const [redTransferAmt, setRedTransferAmt] = useState(0);
    const [redTransferInv, setRedTransferInv] = useState("");
    const [redTransferInvId, setRedTransferInvId] = useState("");
    const [redMaturityDate, setRedMaturityDate] = useState("");
    const [orgData, setOrgData] = useState('')
    const [currentMessage, setCurrentMessage] = useState("");

    const [redInvestorPaymentConfirmation, setRedInvestorPaymentConfirmation] = useState('');
    const [cpList, setCPList] = useState('')
    const [cpData, setCPData] = useState('')

    const [issId, setIssId] = useState('');
    const [issName, setIssName] = useState('');

    const [cpAmount, setCPAmount] = useState(0);
    const [cpInterestRate, setCPInterestRate] = useState(0);
    const [cpIssueDate, setCPIssueDate] = useState("");
    const [cpMaturityDate, setCPMaturityDate] = useState("");
    const [cpTenure, setCPTenure] = useState(0);
    const [cpCurrency, setCPCurrency] = useState("");
    const [cpTotalVal, setCPTotalVal] = useState("");
    const [cpStatus, setCPStatus] = useState("");
    const [invId, setInvId] = useState("");
    const [invName, setInvName] = useState("");
    const [invSubAmt, setInvSubAmt] = useState("");
    const [invDetails, setInvDetails] = useState("");

    const [invDetId, setInvDetId] = useState("");
    const [invDetName, setInvDetName] = useState("");
    const [invEmail, setInvEmail] = useState("");
    const [invAddress, setInvAddress] = useState("");
    const [invPhone, setInvPhone] = useState("");
    const [invDetSubAmt, setInvDetSubAmt] = useState("");
    const [invCurrency, setInvCurrency] = useState("");
    const [redTransferCPId, setRedTransferCPId] = useState("");
    const [isSaveDisabled, setIsSaveDisabled] = useState(false);
    // const [, setInvData] = useState("");


    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    const [showErrors, setShowErrors] = useState({});
    const [errorId, setErrorId] = useState('ERR001');
    const [errorDesc, setErrorDesc] = useState('');
    const storedValue = localStorage.getItem("authenticated");
    const [isOpen, setIsOpen] = useState(false);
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
        formattedValue = '$' + formattedValue;
        return formattedValue;
    };

    const handlePenaltyChange = (e) => {
        let raw = e.target.value;

        // ✅ allow numbers and a single dot
        if (!/^[0-9]*\.?[0-9]*$/.test(raw)) return;

        // ✅ Update input immediately (no blocking)
        setRedPenalty(raw);

        // Don't calculate yet if user is typing only "." or empty
        if (raw === "" || raw === ".") {
            setRedFinalAmt("$0.00");
            return;
        }

        const penaltyPct = parseFloat(raw) || 0;
        const redAmt = parseFloat(String(redAmount).replace(/[^0-9.]/g, "")) || 0;
        const ratePct = parseFloat(cpInterestRate) || 0;

        const redemption = redDate ? parseDate(redDate) : new Date();
        console.log("redemption: ", { redemption });

        const issue = parseDate(cpIssueDate);
        console.log("issueDate: ", { cpIssueDate });
        console.log("issue: ", { issue });

        const elapsedDays = Math.max(
            0,
            Math.round((redemption - issue) / (1000 * 60 * 60 * 24))
        );
        console.log("elapsedDays: ", {elapsedDays})
        const dayCountBase = 365;
        const interest = redAmt * (ratePct / 100) * (elapsedDays / dayCountBase);
        const penaltyAmount = redAmt * (penaltyPct / 100);
        const finalAmount = redAmt - (interest + penaltyAmount);

        console.log("Redemption calc debug:", {
            redAmt,
            ratePct,
            penaltyPct,
            elapsedDays,
            interest,
            penaltyAmount,
            finalAmount,
        });

        // ✅ update formatted output values
        setRedFinalAmt(formatValue(finalAmount.toFixed(2)));
        //   setRedPenaltyAmount(formatValue(penaltyAmount.toFixed(2)));
        //   setRedInterest(formatValue(interest.toFixed(2)));
    };


    function parseDate(dateStr) {
        if (!dateStr) return null;

        // If it's already a Date object, just return it
        if (dateStr instanceof Date) return dateStr;

        // If format is DD/MM/YYYY
        if (dateStr.includes("/")) {
            const [day, month, year] = dateStr.split("/").map(Number);
            return new Date(year, month - 1, day);
        }

        // If it's ISO or other valid string
        return new Date(dateStr);
    }
    

    const validateForm = () => {
        const newErrors = {};
        if (!cpId) {
            newErrors.cpId = 'CP ID is required';
        }
        if (!redDate) {
            newErrors.redDate = 'Redemption date is required';
        }
        if (!redAmount) {
            newErrors.redAmount = 'Redemption amount is required';
        }
        if (!redStatus) {
            newErrors.redStatus = 'Redemption status is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    async function listorg() {
        try {

            var url = (SERVER_URL + 'organization/listorg')

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    accept: 'application/json',
                },
            });
            if (!response.ok) {
                // throw Error(response.statusText);
                console.log(response.statusText);
            }
            const jsondata = await response.json();
            if (jsondata != "") {
                const objdata =
                    jsondata.map((prop, key) => {
                        return {
                            id: key,
                            value: prop.orgid,
                            label: prop.orgname,

                        }
                    });

                setOrgData(objdata);
                if (logindata.rolename == "Client") {
                    setInvId(objdata[0].value);
                    setInvName(objdata[0].label);

                }
            }
        } catch (error) {
            console.log(error);
        }

    }

    const handleSubmit = (event) => {
        event.preventDefault();
        if (validateForm()) {
            // saveRedemption();
            savecpredblockchain();
        }
    };
    const cleanCurrency = (value) => {
        if (!value) return '';
        return String(value).replace(/[$,]/g, '').trim();
    };

    const getNextCpid = (cpid) => {
        const regex = /(.*\/\d+)([A-Z]*)$/;
        const match = cpid.match(regex);

        if (!match) return cpid; // fallback if not matching

        const base = match[1];   // e.g. CP/ISS/REQ/2024-25/010
        const suffix = match[2]; // e.g. "", "A", "Z", "AA"

        if (!suffix) {
            return base + "A"; // first suffix
        }

        // Convert suffix (A, Z, AA, etc.) into number like Excel
        let num = 0;
        for (let i = 0; i < suffix.length; i++) {
            num = num * 26 + (suffix.charCodeAt(i) - 64); // 'A' → 1, 'B' → 2 ...
        }

        // Increment
        num++;

        // Convert number back to letters
        let nextSuffix = "";
        while (num > 0) {
            const remainder = (num - 1) % 26;
            nextSuffix = String.fromCharCode(65 + remainder) + nextSuffix;
            num = Math.floor((num - 1) / 26);
        }

        return base + nextSuffix;
    };



    function calculateTenure(issueDate, maturityDate) {
        if (!issueDate || !maturityDate) return 0;
        const issue = new Date(issueDate);
        const maturity = new Date(maturityDate);
        const diffTime = maturity - issue;
        if (diffTime <= 0) return 0;
        return Math.round(diffTime / (1000 * 60 * 60 * 24)); // days
    }

    function calculateCPValues(amount, rate, tenureDays, base = 365) {
        
        const fractionOfYear = tenureDays / base;
        
        const interest = Number(amount) * (rate / 100) * fractionOfYear;
        
        const total = Number(amount) + interest;
        alert(total + " total")
        return parseFloat(total).toFixed(2);
    }
    

    const savecpredblockchain = async () => {
        setIsOpen(true);
        setCurrentMessage("Saving Redemption in Blockchain...");
        try {
            var redtransfercpid = getNextCpid(cpId);
            setRedTransferCPId(redtransfercpid);
            var redAmountchgd = cleanCurrency(redAmount);
            var redFinalAmtchgd = cleanCurrency(redFinalAmt);
            var invid = invId;

            if (redType == 'Partial') {
                invid = invDetId;
            }
            else if (redType == 'Transfer') {
                invid = redTransferInvId;
            }

            var url = (SERVER_URL + 'redemption/getinvred?cpid=' + cpId.trim());

            const response = await fetch(url, { method: 'GET' })
                .then(data => data.json())
                .then(json => {
                    JSON.stringify(json);
                    if (json) {
                        const objdata =
                            json.map((prop, key) => {

                                return {
                                    invid: prop.invid,
                                    invname: prop.invname,
                                    invsubamt: prop.invsubamt,
                                    assetid: prop.assetid,
                                }
                            });

                        setInvId(objdata[0].invid);
                        setInvName(objdata[0].invname);
                        setInvSubAmt(objdata[0].invsubamt);

                        var urlalt2 = (BLKCHAIN_URL + 'cpcreupdasset?assetid=' + objdata[0].assetid + '&issid=' + issId + '&issname=' + issName + '&cpid=' + cpId

                            + '&invid=' + objdata[0].invid + '&invname=' + objdata[0].invname + '&issdate=' + cpIssueDate
                            + '&matdate=' + cpMaturityDate + '&cpstatus=Redemption&reddate=' + moment(redDate).format('DD/MM/yyyy')
                            + '&curr=' + cpCurrency + '&disrate=' + cpInterestRate + '&cpamt=' + cpAmount
                            + '&subamt=' + objdata[0].invsubamt + '&redamt=' + redAmount
                            + '&penalty=' + redPenalty + '&finamt=' + redFinalAmt
                            + '&transamt=' + redTransferAmt + '&transcpid=' + redtransfercpid
                            + '&redtype=' + redType
                            + '&channel=channel1&mode=Update')

                        saveinblockchain(urlalt2);
                      

                        ///split redemption from new and transfer cp  and call it here
                        saveRedemption(redtransfercpid);
                        if (redType != "Full") {

                            //calcaulat final amount
                            var tenureDays = calculateTenure(redDate, cpMaturityDate)
                            const redTransferAmtchgd = cleanCurrency(redTransferAmt);
                            const newcpfinamat  = calculateCPValues(redTransferAmtchgd, cpInterestRate, tenureDays)
                            alert(newcpfinamat)
                            var urlnewcpinblockchain = (BLKCHAIN_URL + 'cpcreupdasset?assetid=2&issid=' + issId + '&issname=' + issName + '&cpid=' + redtransfercpid
                            + '&invid=' + objdata[0].invid + '&invname=' + objdata[0].invname + '&issdate=' + redDate
                            + '&matdate=' + cpMaturityDate + '&cpstatus=Subscription&reddate='
                            + '&curr=' + cpCurrency + '&disrate=' + cpInterestRate + '&cpamt=' + redTransferAmt
                            + '&subamt=' + redTransferAmt + '&redamt='
                            + '&penalty=&finamt=' + newcpfinamat
                            + '&transamt=&transcpid='
                            + '&redtype='
                            + '&channel=channel1&mode=Create')
                            alert("urlnewcpinblockchain " + urlnewcpinblockchain)
                            
                            savenewcpinblockchain(urlnewcpinblockchain)
                            
                            
                            

                            

                        }
                        
                        clearfields();
                        listcp();
                        createerrorid();
                        setIsSaveDisabled(true);

                    }
                })
            

            if (!response.ok) {
                console.log(response.statusText);
            }
        } catch (error) {
            console.error("❌ Error in savecpinblockchain:", error);
            setCurrentMessage("❌ Saving failed Contact Administrator: " + error.message);
            setIsSaveDisabled(true);

        }

    }

    async function saveinblockchain(url) {
        try {            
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
                            // assetid = payloadObj.assetID;
                        }

                    } catch (e) {
                        console.error("Failed to parse payload JSON:", e);
                    }
                }
                setCurrentMessage(successfulMessage);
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

                return;
            }


            if (!response.ok) {
                // throw Error(response.statusText);
                console.log(response.statusText);
            }
        } catch (error) {
            console.log(error);
            setCurrentMessage("❌  failed: " + error.message);
            setIsOpen(false);
        }


    }

const saveRedemption = async (redtransfercpid) => {

        try {

            var redAmountchgd = cleanCurrency(redAmount);
            var redFinalAmtchgd = cleanCurrency(redFinalAmt);
            var invid = invId;

            if (redType == 'Partial') {
                invid = invDetId;
            }
            else if (redType == 'Transfer') {
                invid = redTransferInvId;
            }


            var redTransferAmtchgd = redTransferAmt === 0 ? 0 : cleanCurrency(redTransferAmt);

            var url = (SERVER_URL + 'redemption/createredemption?redid=' + redId + '&cpid=' + cpId
                + '&redamount=' + redAmountchgd + '&reddate=' + redDate + '&redstatus=' + redStatus + '&redpenalty=' + redPenalty
                + '&redfinamount=' + redFinalAmtchgd + '&redtransferinvid=' + invid
                + '&redtransferamt=' + redTransferAmtchgd + '&redmaturitydate=' + redMaturityDate + '&redtransfercpid=' + redtransfercpid
                + '&redtype=' + redType)

            const response = await fetch(url, { method: 'PUT' })
                .then(data => data.json())
                .then(json => {
                    JSON.stringify(json);

                    setCurrentMessage("Redemption created with redemptionId " + json);

                })
            if (!response.ok) {
                // throw Error(response.statusText);
                console.log(response.statusText);
            }
        } catch (error) {
            console.log(error);
            setIsOpen(false);
        }
    };
    
    async function savenewcpinblockchain(params) {

        try {            
            const response = await fetch(params, { method: "PUT" });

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

                            // assetid = payloadObj.assetID;
                        }

                    } catch (e) {
                        console.error("Failed to parse payload JSON:", e);
                    }
                }
                setCurrentMessage(successfulMessage);
                //call the issuance and subscription  after only getting data from blockchain of new cp
                saveIssuancesubscription();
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

                return;
            }


            if (!response.ok) {
                // throw Error(response.statusText);
                console.log(response.statusText);
            }
        } catch (error) {
            console.log(error);
            setCurrentMessage("❌  failed: " + error.message);
            setIsOpen(false);
        }

        
    }
    

    const saveIssuancesubscription = async (redtransfercpid) => {

        try {

            var redAmountchgd = cleanCurrency(redAmount);
            var redFinalAmtchgd = cleanCurrency(redFinalAmt);
            var invid = invId;

            if (redType == 'Partial') {
                invid = invDetId;
            }
            else if (redType == 'Transfer') {
                invid = redTransferInvId;
            }


            var redTransferAmtchgd = redTransferAmt === 0 ? 0 : cleanCurrency(redTransferAmt);

            var url = (SERVER_URL + 'redemption/createnewcp?redtransferamt=' + redTransferAmtchgd + '&reddate=' + redDate
                + '&redtype=' + redType + '&redtransfercpid=' + redtransfercpid + '&redtransferinvid=' + invid + '&cpid=' + cpId)
            alert(url);
            // const response = await fetch(url, { method: 'PUT' })
            //     .then(data => data.json())
            //     .then(json => {
            //         JSON.stringify(json);

            //         setCurrentMessage("Redemption created with redemptionId " + json);

            //     })
            // if (!response.ok) {
            //     // throw Error(response.statusText);
            //     console.log(response.statusText);
            // }
        } catch (error) {
            console.log(error);
            setIsOpen(false);
        }
    };
    
    async function savenewcpinblockchain(params) {

        try {            
            const response = await fetch(params, { method: "PUT" });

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
                            // assetid = payloadObj.assetID;
                        }

                    } catch (e) {
                        console.error("Failed to parse payload JSON:", e);
                    }
                }
                setCurrentMessage(successfulMessage);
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

                return;
            }


            if (!response.ok) {
                // throw Error(response.statusText);
                console.log(response.statusText);
            }
        } catch (error) {
            console.log(error);
            setCurrentMessage("❌  failed: " + error.message);
            setIsOpen(false);
        }
        
    }
    

    async function listcp() {
        try {
            if (logindata.rolename == "Client") {
                var url = (SERVER_URL + 'issuance/listisssubscclient?org=' + logindata.userName)
            }
            else {
                var url = (SERVER_URL + 'issuance/listisssubsc')
            }

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    accept: 'application/json',
                },
            });
            if (!response.ok) {
                // throw Error(response.statusText);
                console.log(response.statusText);
            }
            const jsondata = await response.json();

            if (jsondata != "") {
                const objdata =
                    jsondata.map((prop, key) => {
                        return {
                            cpId: prop.cpId,
                            issid: prop.issid,
                            issName: prop.issName,
                            cpAmount: formatValue(prop.cpAmount),
                            cpDiscountRate: prop.cpDiscountRate,
                            cpissuedate: moment(prop.cpIssueDate).format('DD/MM/yyyy'),
                            cpIssueDate: moment(prop.cpIssueDate).format('DD/MM/yyyy'),//prop.cpIssueDate,
                            cpMaturityDate: moment(prop.cpMaturityDate).format('DD/MM/yyyy'),//prop.cpMaturityDate,
                            cpTenure: prop.cpTenure,
                            cpCurrency: prop.cpCurrency,
                            cptotalvalue: formatValue(prop.cptotalvalue),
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
                const objlist =
                    jsondata.map((prop, key) => {
                        return {
                            id: 0,
                            value: 0,
                            label: "No CP Data",
                        }
                    });
                setCPList(objlist);
            }
        } catch (error) {
            console.log(error);
        }
    }


    async function listinvdetails(cpidno) {
        try {

            var url = (SERVER_URL + 'redemption/getinvdetails?cpid=' + cpidno)

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    accept: 'application/json',
                },
            });
            if (!response.ok) {
                // throw Error(response.statusText);
                console.log(response.statusText);
            }
            const jsondata = await response.json();

            if (jsondata != "") {
                const objdata =
                    jsondata.map((prop, key) => {
                        return {
                            invid: prop.invid,
                            invname: prop.invname,
                            invsubamt: formatValue(prop.invsubamt),
                            invcurrency: prop.invcurrency,
                            email: prop.email,
                            address: prop.address,
                            city: prop.city,
                            state: prop.state,
                            country: prop.country,
                            pincode: prop.pincode,
                            phoneno: prop.phoneno,
                        }
                    });

                setInvDetails(objdata);
                setInvDetId(objdata[0].invid);
                setInvDetName(objdata[0].invname);
                setInvEmail(objdata[0].email);
                setInvAddress(objdata[0].address + " " + objdata[0].city + " " + objdata[0].state + " " + objdata[0].country);
                setInvPhone(objdata[0].phoneno);
                setInvDetSubAmt(objdata[0].invsubamt);
                setInvCurrency(objdata[0].invcurrency);

            }
            else {
                const objlist =
                    jsondata.map((prop, key) => {
                        return {
                            id: 0,
                            value: 0,
                            label: "No Inv Details",
                        }
                    });
                setInvDetails(objlist);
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
                // throw Error(response.statusText);
                console.log(response.statusText);
            }
        } catch (error) {
            console.log(error);
        }
    }
    const saveerror = async () => {

        try {

            var url = (SERVER_URL + 'errorrecord/createerrorrecord?errorid=' + errorId + '&errordesc=' + errorDesc + '&errorpage=Redemption&username=' + logindata.userName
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
                // throw Error(response.statusText);
                console.log(response.statusText);
            }
        } catch (error) {
            console.log(error);
        }
    }

    const createredid = async () => {
        try {
            var url = (SERVER_URL + 'redemption/getmaxredid')
            // alert(url);
            const response = await fetch(url, { method: 'GET' })
                .then(data => data.json()) // Parsing the data into a JavaScript object
                .then(json => {
                    JSON.stringify(json);
                    var redid = 0;
                    redid = json;
                    if (redid > 0) {
                        const threeDigitNum = (redid < 100 ? '0' + (redid < 10 ? '0' : '') : '') + redid;
                        var newredid = "RED/2024-25/" + threeDigitNum;
                        setRedId(newredid);
                    };
                }
                )
            if (!response.ok) {
                // throw Error(response.statusText);
                console.log(response.statusText);
            }
        } catch (error) {
            console.log(error);
        }

    }

    function clearfields() {
        setCPId('');
        const today = new Date().toISOString().split('T')[0];
        setRedDate(today);
        setRedAmount('');
        setRedStatus('');
        setRedInvestorPaymentConfirmation('');
    }
    useEffect(() => {
        listcp();
        createredid();
        createerrorid();
    }, []);
    return (
        <div>
            <DashboardLayout>
                <DashboardNavbar />
                <MDBox my={6}>
                    <Grid container spacing={3} justifyContent="left">
                        <Grid item xs={12} lg={10}>
                            <Card id="create-redemption" sx={{ overflow: "visible" }}>
                                <form onSubmit={handleSubmit}>
                                    <MDBox mt={3} mb={8} mx={2} textAlign="left">
                                        <MDBox color="white" bgColor="info" variant="gradient" borderRadius="lg" shadow="lg" opacity={1} p={2}>
                                            Create Redemption Request
                                        </MDBox>
                                    </MDBox>
                                    <MDBox component="form" pb={3} px={3}>
                                        <Grid container spacing={3}>
                                            <Grid item xs={12} sm={6}>
                                                <FormField type="text" label="Redemption Id*" name="redId" value={redId}
                                                    placeholder={redId.placeholder}
                                                    error={errors.redId && touched.redId} onChange={(e) => { setRedId(e.target.value); }}
                                                // onBlur={() => handleBlur("cpId")} 
                                                />

                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <Autocomplete defaultValue="" options={cpList} renderInput={(params) => (
                                                    <FormField {...params} label="CP Id*" InputLabelProps={{ shrink: true }} />
                                                )} onChange={(event, value) => {
                                                    setCPId(value);

                                                    listinvdetails(value.value);
                                                    const foundRows = cpData.filter((row) => row.cpId === value.value);
                                                    if (foundRows) {
                                                        setIssId(foundRows[0].issid)
                                                        setIssName(foundRows[0].issName)
                                                        setCPId(foundRows[0].cpId);
                                                        setCPAmount(foundRows[0].cpAmount);
                                                        setCPInterestRate(foundRows[0].cpDiscountRate);
                                                        setCPIssueDate(foundRows[0].cpIssueDate);
                                                        setCPMaturityDate(foundRows[0].cpMaturityDate);
                                                        setCPTenure(foundRows[0].cpTenure);
                                                        setCPCurrency(foundRows[0].cpCurrency);
                                                        setCPStatus(foundRows[0].cpStatus);
                                                        setCPTotalVal(foundRows[0].cptotalvalue);
                                                        setRedAmount(foundRows[0].cptotalvalue);
                                                        setRedFinalAmt(foundRows[0].cptotalvalue);
                                                        let rawDate = foundRows[0].cpMaturityDate; // e.g. "04/09/2026"

                                                        // convert DD/MM/YYYY → YYYY-MM-DD
                                                        let [day, month, year] = rawDate.split("/");
                                                        let isoDateStr = `${year}-${month}-${day}`; // "2026-09-04"

                                                        let futureDate = new Date(isoDateStr); // valid date
                                                        let formatted = futureDate.toISOString().split("T")[0]; // "2026-09-04"

                                                        setRedMaturityDate(formatted);

                                                    }



                                                }}
                                                />

                                            </Grid>
                                            {/* CP Details */}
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
                                                            p={3}
                                                            mt={3}
                                                        >
                                                            <table style={{ width: '100%', height: "100%", borderBottom: "1px solid #ccc", borderSpacing: '0 5px' }} rules="rows" cellpadding="5" cellspacing="0"   >
                                                                <tr>
                                                                    <th></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">CP Amount</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Interest Rate</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Issue Date</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Maturity Date</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Tenure</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Currency</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Total Value</MDTypography>&nbsp;</th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Status</MDTypography></th>
                                                                    <th>&nbsp;</th>
                                                                </tr>

                                                                <tr
                                                                >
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
                                                    // <p>No investor found with the given ID.</p>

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
                                                            p={3}
                                                            mt={3}
                                                        >

                                                            <table style={{ width: '100%', height: "100%", borderBottom: "1px solid #ccc", borderSpacing: '0 5px' }} rules="rows" cellpadding="5" cellspacing="0"   >
                                                                <tr>
                                                                    <th></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">CP Amount</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Interest Rate</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Issue Date</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Maturity Date</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Tenure</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Currency</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Total Value</MDTypography>&nbsp;</th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Status</MDTypography></th>
                                                                    <th>&nbsp;</th>
                                                                </tr>

                                                                <tr
                                                                >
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
                                                )}
                                            </Grid>


                                            <Grid item xs={12} sm={12}>
                                                {cpId != "" ? (
                                                    <MDBox>
                                                        <MDTypography variant="h6" fontWeight="medium">
                                                            Investor Details
                                                        </MDTypography>
                                                        <MDBox
                                                            component="li"
                                                            display="flex"
                                                            justifyContent="space-between"
                                                            alignItems="flex-start"
                                                            bgColor={"grey-100"}
                                                            borderRadius="lg"
                                                            p={3}
                                                            mt={3}
                                                        >

                                                            <table style={{ width: '100%', height: "100%", borderBottom: "1px solid #ccc", borderSpacing: '0 5px' }} rules="rows" cellpadding="5" cellspacing="0"   >
                                                                <tr>
                                                                    <th></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Id</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Name</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Address</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">&nbsp;</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Email</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">&nbsp;</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Phone</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">&nbsp;</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Subscription</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">&nbsp;</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Currency</MDTypography></th>
                                                                    <th>&nbsp;</th>
                                                                </tr>

                                                                <tr
                                                                >
                                                                    <td>&nbsp;</td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invDetId}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invDetName}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invAddress}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">&nbsp;&nbsp;&nbsp;</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invEmail}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">&nbsp;&nbsp;&nbsp;</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invPhone}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">&nbsp;&nbsp;&nbsp;</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invDetSubAmt}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">&nbsp;&nbsp;&nbsp;</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invCurrency}</MDTypography></td>
                                                                    <td>&nbsp;</td>
                                                                </tr>
                                                            </table>

                                                        </MDBox>
                                                    </MDBox>
                                                ) : (
                                                    // <p>No investor found with the given ID.</p>

                                                    <MDBox>
                                                        <MDTypography variant="h6" fontWeight="medium">
                                                            Investor Details
                                                        </MDTypography>
                                                        <MDBox
                                                            component="li"
                                                            display="flex"
                                                            justifyContent="space-between"
                                                            alignItems="flex-start"
                                                            bgColor={"grey-100"}
                                                            borderRadius="lg"
                                                            p={3}
                                                            mt={3}
                                                        >

                                                            <table style={{ width: '100%', height: "100%", borderBottom: "1px solid #ccc", borderSpacing: '0 5px' }} rules="rows" cellpadding="5" cellspacing="0"   >
                                                                <tr>
                                                                    <th></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Id</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Name</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Address</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">&nbsp;</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Email</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">&nbsp;</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Phone</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">&nbsp;</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Subscription</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">&nbsp;</MDTypography></th>
                                                                    <th><MDTypography variant="caption" fontWeight="bold" color="text">Currency</MDTypography></th>
                                                                    <th>&nbsp;</th>
                                                                </tr>

                                                                <tr
                                                                >
                                                                    <td>&nbsp;</td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invDetId}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invDetName}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invAddress}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">&nbsp;&nbsp;&nbsp;</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invEmail}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">&nbsp;&nbsp;&nbsp;</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invPhone}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">&nbsp;&nbsp;&nbsp;</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invDetSubAmt}</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">&nbsp;&nbsp;&nbsp;</MDTypography></td>
                                                                    <td><MDTypography variant="caption" fontWeight="medium" textTransform="capitalize">{invCurrency}</MDTypography></td>
                                                                    <td>&nbsp;</td>
                                                                </tr>
                                                            </table>

                                                        </MDBox>
                                                    </MDBox>
                                                )}
                                            </Grid>


                                            <Grid item xs={12} sm={6}>
                                                <Autocomplete
                                                    defaultValue="Full"
                                                    options={selectData.type}
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            label="Redemption Type"
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                    onChange={(event, value) => {
                                                        if (value) {
                                                            setRedType(value)
                                                            listorg();
                                                            if (value == "Transfer" || value == "Partial") {

                                                                var transamt = cpAmount - redAmount;

                                                            }
                                                        }
                                                    }} />

                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <FormField type="text" label="Redemption Amount" name="redAmount" value={redAmount}
                                                    placeholder={redAmount.placeholder} error={errors.redAmount && touched.redAmount}
                                                    onChange={(e) => {
                                                        console.log("Value:", e.target.value, "Type:", typeof e.target.value);

                                                        if (redType != "Full") {
                                                            setRedAmount(e.target.value);
                                                            var redamtorg = e.target.value;

                                                            var redamt = redamtorg.replace(/[$,]/g, "");
                                                            var finamt = redamt - (redamt * redPenalty) / 100

                                                            var finamtottal = parseFloat(finamt).toFixed(2);
                                                            const formattedValuetotal = formatValue(finamtottal);

                                                            setRedFinalAmt(formattedValuetotal);

                                                            //calculate partial/transfer amount

                                                            var transferamt = invDetSubAmt.replace(/[$,]/g, "") - redamt;
                                                            transferamt = parseFloat(transferamt).toFixed(2);
                                                            transferamt = formatValue(transferamt);
                                                            setRedTransferAmt(transferamt);
                                                        }
                                                    }}
                                                // onBlur={() => handleBlur("redStatus")}
                                                />

                                            </Grid>
                                            <Grid item xs={12} sm={6}>

                                                <FormField
                                                    label={
                                                        <span style={errors.redDate ? { color: 'red' } : {}}
                                                        >Redemption Date*</span>
                                                    }
                                                    type="date"
                                                    defaultValue={redDate}//"2024-04-19"
                                                    name="redDate"

                                                    focused
                                                    error={errors.redDate && touched.redDate}
                                                    onChange={(e) => { setRedDate(e.target.value); }}
                                                />

                                            </Grid>
                                            {redType == "Transfer" || redType == "Partial" ? (
                                                <Grid item xs={12} sm={6}>
                                                    <FormField type="text" label="Penalty(%)" name="redPenalty" value={redPenalty}
                                                        placeholder={redPenalty.placeholder} error={errors.redPenalty && touched.redPenalty}
                                                        onChange={handlePenaltyChange}
                                                    />



                                                </Grid>
                                            ) : (null)}
                                            <Grid item xs={12} sm={6}>
                                                <FormField type="text" label="Final Amount" name="redFinalAmt" value={redFinalAmt}
                                                    placeholder={redFinalAmt.placeholder} error={errors.redFinalAmt && touched.redFinalAmt}
                                                    disabled
                                                // onChange={(e) => { setRedFinalAmt(e.target.value); }}
                                                />

                                            </Grid>
                                            {redType == "Transfer" ? (
                                                <Grid item xs={12} sm={6}>
                                                    <Autocomplete
                                                        defaultValue=""
                                                        options={orgData}
                                                        renderInput={(params) => (
                                                            <FormField
                                                                {...params}
                                                                label="Investor Name"
                                                                InputLabelProps={{ shrink: true }}
                                                            />
                                                        )}
                                                        onChange={(event, value) => {
                                                            if (value) {
                                                                setRedTransferInvId(value.value);
                                                                setRedTransferInv(value.label);

                                                            }
                                                        }}
                                                    />

                                                </Grid>) : (null)}

                                            {redType == "Transfer" || redType == "Partial" ? (
                                                <Grid item xs={12} sm={6}>
                                                    <FormField type="text" label={redType == "Transfer" ? ("Transfer Amount") : (redType == "Partial" ? ("Partial Amount") : ("Transfer Amount"))} name="redTransferAmt" value={redTransferAmt}
                                                        placeholder={redTransferAmt.placeholder} error={errors.redTransferAmt && touched.redTransferAmt}
                                                        onChange={(e) => {
                                                            setRedTransferAmt(e.target.value);

                                                        }}
                                                    // onBlur={() => handleBlur("redStatus")}
                                                    />
                                                </Grid>) : (null)}


                                            {redType == "Transfer" || redType == "Partial" ? (
                                                <Grid item xs={12} sm={6}>
                                                    <FormField
                                                        type="date"
                                                        label={
                                                            <span style={errors.redMaturityDate ? { color: 'red' } : {}}
                                                            >Maturity Date*</span>
                                                        }
                                                        name="redMaturityDate"
                                                        value={redMaturityDate}
                                                        defaultValue={redMaturityDate}

                                                        focused
                                                        error={errors.redMaturityDate && touched.redMaturityDate}
                                                        onChange={(e) => { setRedMaturityDate(e.target.value); }}
                                                    />
                                                </Grid>
                                            ) : (null)}

                                            <Grid item xs={12} sm={6}>
                                                {logindata.rolename == "Client" ? (
                                                    <FormField type="text" label="Redemption Status" name="redStatus" value={redStatus}
                                                        placeholder={redStatus.placeholder} error={errors.redStatus && touched.redStatus}

                                                        disabled
                                                    //  onBlur={() => handleBlur("invName")} 
                                                    />
                                                ) : (<Autocomplete
                                                    defaultValue=""
                                                    options={selectData.status}
                                                    renderInput={(params) => (
                                                        <FormField
                                                            {...params}
                                                            label="Redemption Status"
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    )}
                                                    onChange={(event, value) => {
                                                        if (value) {
                                                            setRedStatus(value)
                                                        }
                                                    }} />)}


                                            </Grid>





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
                    statusval={"Saving going on"}
                    currentMessage={currentMessage}
                    onClose={() => setIsOpen(false)}

                />
            </DashboardLayout>
        </div>
    );
}