import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from "react-router-dom";
import { Formik, Form } from "formik";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import MDBox from "components/MDBox";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Card from "@mui/material/Card";
import { Button, Container, Typography, Grid, Box } from "@mui/material";
import FormField from "layouts/applications/wizard/components/FormField";
import configData from "config/config.js"
import { Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { CircularProgress } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import { useNavigate } from "react-router-dom";

const renderKeyValueTable = (jsonString, key) => {
    try {
        const parsed = JSON.parse(jsonString);
        const entries = Object.entries(parsed).filter(([k]) => k !== "txId");

        return (
            <MDBox key={key} sx={{ pl: 2 }}>
                {entries.map(([k, v], i) => (
                    <MDBox key={`${key}-entry-${i}`} display="flex" gap={1} mb={0.5}>
                        <MDTypography variant="caption" fontWeight="bold" sx={{ minWidth: '140px' }}>
                            {k}:
                        </MDTypography>
                        <MDTypography variant="caption" fontWeight="regular" component="span">
                            {typeof v === 'object' ? JSON.stringify(v) : v}
                        </MDTypography>
                    </MDBox>
                ))}
            </MDBox>
        );
    } catch (e) {
        return null;
    }
};


export default function BlockchainInfo() {

    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const SERVER_URL = configData.serverUrl;
    const BLKCHAIN_URL = configData.blockchainUrl; 
    const CHANNEL = configData.channel;   
    const [searchParams] = useSearchParams();
    const gotcpid = searchParams.get('cpid');
    const [cpId, setCPId] = useState(gotcpid);
    const [blkdata, setBlkData] = useState([]); 

    const navigate = useNavigate();

  

  useEffect(() => {
    const user = sessionStorage.getItem("userEmail");
    if (!user) {
      navigate("/authentication/sign-in/cover", { replace: true });
    }
  }, []);
    
    async function loadcpdata() {
        try {
            if (gotcpid) {
                const url = BLKCHAIN_URL + 'assetinfo?channel='+ CHANNEL + '&cpid=' + cpId;
                // const url = 'http://203.112.135.5:7000/assetinfo?channel=channel1&cpid=' + cpId;
                const response = await fetch(url, {
                    method: 'GET',
                    headers: { accept: 'application/json' },
                });
                if (!response.ok) throw Error(response.statusText);

                const jsondata = await response.json();
                if (jsondata) {
                    setBlkData(Array.isArray(jsondata) ? jsondata : [jsondata]);
                }
            }
        } catch (error) {
            alert(error);
        } finally {
            setLoading(false);  // ✅ Always stop loading
        }
    };

    async function loadcpda() {
        setLoading(true);  // ✅ Start loading
        // on click
        try {
            const url = BLKCHAIN_URL + 'assetinfo?channel=' + CHANNEL + '&cpid=' + cpId;           
            
            const response = await fetch(url, {
                method: 'GET',
                headers: { accept: 'application/json' },
            });
            if (!response.ok) throw Error(response.statusText);

            const jsondata = await response.json();
            // alert(jsondata);
            if (jsondata) setBlkData(jsondata);
        } catch (error) {
            alert(error);
        } finally {
            setLoading(false);  // ✅ Stop loading even on error
        }
    }
    
    

const formatBlkData = () => {
  if (!blkdata || blkdata.length === 0) return <div>No data</div>;

  // Rebuild the JSON from the desc lines
  const fullText = blkdata.map(line => line.desc).join("\n");

  let ledgerheight = "";
  let blockInfo = "";
  let parsedHistory = [];
  let agreementHistory = [];

  try {
    // Parse the reconstructed JSON
    const parsed = JSON.parse(fullText);

    ledgerheight = parsed.ledgerHeight || "";
    blockInfo = parsed.blockInfo || "";
    agreementHistory = parsed.agreementHistory || [];
    parsedHistory = Array.isArray(parsed.history) ? parsed.history : [];

    // Parse history string
    // if (parsed.history) {
    //   try {
    //     const histString = parsed.history;

    //     // Your history comes like: "Transaction ID: ..., Timestamp: ..., Value: {...}"
    //     // We can extract and convert it to structured JSON
    //     const match = histString.match(
    //       /Transaction ID: (.*?), Timestamp: (.*?), Value: (.*)/
    //     );
    //     if (match) {
    //       parsedHistory.push({
    //         txId: match[1],
    //         timestamp: match[2],
    //         value: JSON.parse(match[3]),
    //       });
    //     }
    //   } catch (e) {
    //     console.log("Failed to parse history:", e);
    //   }
    // }
  } catch (e) {
    console.log("Error parsing blkdata JSON:", e);
  }

  const blockLines = [];
  const historyLines = [];
  const agreementLines = [];

  // Add ledger height at the top
  if (ledgerheight) {
    blockLines.push(
      <MDBox key="ledger-height" display="flex" gap={1}>
        <MDTypography
          variant="button"
          fontWeight="bold"
          sx={{ minWidth: "180px" }}
        >
          Ledger Height:
        </MDTypography>
        <MDTypography variant="button" fontWeight="regular">
          {ledgerheight}
        </MDTypography>
      </MDBox>
    );
  }

  // Block info lines
  if (blockInfo) {
    blockInfo.split("\n").forEach((line, idx) => {
      const [key, ...rest] = line.split(":");
      if (key && rest.length > 0) {
        blockLines.push(
          <MDBox key={`block-${idx}`} display="flex" gap={1}>
            <MDTypography
              variant="button"
              fontWeight="bold"
              sx={{ minWidth: "180px" }}
            >
              {key.trim()}:
            </MDTypography>
            <MDTypography variant="button" fontWeight="regular">
              {rest.join(":").trim()}
            </MDTypography>
          </MDBox>
        );
      }
    });
  }

  // History accordion
  if (Array.isArray(parsedHistory)) {
    parsedHistory.forEach((tx, i) => {
      historyLines.push(
        <Accordion key={`hist-${i}`} sx={{ mb: 1 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
           <MDTypography variant="button" fontWeight="bold">
            TxId:
          </MDTypography>
          &nbsp;
            <MDTypography variant="button">
              {tx.txId} ({tx.timestamp})
            </MDTypography>
          </AccordionSummary>
          <AccordionDetails>
            {renderKeyValueTable(JSON.stringify(tx.value), `hist-${i}`)}
          </AccordionDetails>
        </Accordion>
      );
    });
  }

  // Agreement history accordion
  if (Array.isArray(agreementHistory)) {
    agreementHistory.forEach((tx, i) => {
        // clone the value so we don't mutate original
        const cleanValue = { ...tx.value };

        // remove public keys and signatures if present
        Object.keys(cleanValue).forEach((key) => {
        if (/signature|public\s*key/i.test(key)) {
            delete cleanValue[key];
        }
        });
      agreementLines.push(
        <Accordion key={`agr-${i}`} sx={{ mb: 1 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
           <MDTypography variant="button" fontWeight="bold">
            TxId:
          </MDTypography>
          &nbsp;
            <MDTypography variant="button">
              {tx.txId} ({tx.timestamp})
            </MDTypography>
          </AccordionSummary>
          <AccordionDetails>
            {/* {renderKeyValueTable(JSON.stringify(tx.value), `agr-${i}`)} */}
            {renderKeyValueTable(JSON.stringify(cleanValue), `agr-${i}`)}
          </AccordionDetails>
        </Accordion>
      );
    });
  }

  return (
    <>
      {blockLines.length > 0 && (
        <div>
          <MDTypography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
            Block Info for Channel1
          </MDTypography>
          {blockLines}
        </div>
      )}
      {historyLines.length > 0 && (
        <div style={{ marginTop: "20px" }}>
          <MDTypography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
            History
          </MDTypography>
          {historyLines}
        </div>
      )}
      {agreementLines.length > 0 && (
        <div style={{ marginTop: "20px" }}>
          <MDTypography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
            Agreement History
          </MDTypography>
          {agreementLines}
        </div>
      )}
    </>
  );
};






    useEffect(() => {
        loadcpdata();
    }, []);
    useEffect(() => {
    console.log("blkdata:", blkdata);
}, [blkdata]);
    return (
        <DashboardLayout>
            <DashboardNavbar />
            <MDBox my={6}>
                <Grid container spacing={3} justifyContent="left">
                    <Grid item xs={12} lg={10}>
                        <Card id="edit-iss" sx={{ overflow: "visible" }}>
                            {loading && (
                                <Box
                                    position="absolute"
                                    top={0}
                                    left={0}
                                    width="100%"
                                    height="100%"
                                    display="flex"
                                    justifyContent="center"
                                    alignItems="center"
                                    bgcolor="rgba(255, 255, 255, 0.7)"
                                    zIndex={9999}
                                >
                                    <CircularProgress size={40} style={{ color: 'black' }} />
                                </Box>
                            )}
                            <form>
                                <MDBox mt={3} mb={8} mx={2} textAlign="left">
                                    <MDBox color="white" bgColor="info" variant="gradient" borderRadius="lg" shadow="lg" opacity={1} p={2}>
                                        BlockChain Info
                                    </MDBox>
                                </MDBox>

                                <MDBox component="form" pb={3} px={3}>
                                    <Grid container spacing={3}>
                                        {!gotcpid ? (
                                            <Grid item xs={12} sm={4}>
                                                <FormField
                                                    type="text"
                                                    label={<span style={errors.cpId ? { color: 'red' } : {}}>Cp Id</span>}
                                                    name="cpId"
                                                    value={cpId}
                                                    placeholder="Enter CP ID"
                                                    error={errors.cpId && touched.cpId}
                                                    onChange={(e) => setCPId(e.target.value)}
                                                />
                                            </Grid>) : (null)}
                                        {!gotcpid ? (
                                            <Grid item xs={12} sm={4}>
                                                <MDButton variant="gradient" color="info"
                                                    onClick={loadcpda}
                                                >
                                                    Get Info
                                                </MDButton>
                                            </Grid>) : (null)}


                                        <Grid item xs={12} sm={12}>
                                            <div>
                                                <MDTypography variant="h6" fontWeight="bold">
                                                    Formatted Block Data
                                                </MDTypography>
                                                {/* <div style={{ whiteSpace: "pre-wrap", fontFamily: "monospace" }}>
                                                    {formatBlkData().map((line, index) => (
                                                        <div key={index}>{line}</div>
                                                    ))}
                                                </div> */}
                                                <div style={{ whiteSpace: "pre-wrap", fontFamily: "monospace" }}>
                                                    {formatBlkData()}
                                                </div>
                                            </div>
                                        </Grid>
                                    </Grid>
                                </MDBox>
                            </form>
                        </Card>
                    </Grid>
                </Grid>
            </MDBox>
        </DashboardLayout>
    );
}