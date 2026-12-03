/**
=========================================================
* Material Dashboard 3 PRO React - v2.3.0
=========================================================

* Product Page: https://www.creative-tim.com/product/material-dashboard-pro-react
* Copyright 2024 Creative Tim (https://www.creative-tim.com)

Coded by www.creative-tim.com

 =========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

// Material Dashboard 3 PRO React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import MDBadge from "components/MDBadge";

function Header() {
  const [searchParams] = useSearchParams();
  const [contractData, setContractData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get contract ID from URL parameters if not provided say broken link
  const contractId = searchParams.get('id') || '1';

  // Fetch contract details
  useEffect(() => {
    const fetchContractDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Check if contract ID is provided and valid
        if (!contractId || contractId === 'null' || contractId === 'undefined') {
          setError('broken-link');
          setLoading(false);
          return;
        }

        const response = await fetch(`http://localhost:8000/contracts/${contractId}`);
        
        // Handle 404 or other HTTP errors
        if (!response.ok) {
          if (response.status === 404) {
            setError('not-found');
          } else {
            setError('server-error');
          }
          setLoading(false);
          return;
        }
        
        const result = await response.json();
        
        if (result.status === 'success' && result.data) {
          setContractData(result.data);
        } else {
          setError('not-found');
        }
      } catch (error) {
        console.error('Error fetching contract details:', error);
        setError('network-error');
      } finally {
        setLoading(false);
      }
    };

    fetchContractDetails();
  }, [contractId]);

  // Get status color for badge
  const getStatusColor = (status) => {
    switch(status) {
      case 'Active': return 'success';
      case 'Completed': return 'info';
      case 'Pending': return 'warning';
      case 'On Hold': return 'secondary';
      case 'Cancelled': return 'error';
      default: return 'dark';
    }
  };

  // Format currency
  const formatCurrency = (amount, currency) => {
    return `${currency} ${amount?.toLocaleString() || 'N/A'}`;
  };

  // Format date
  const formatDate = (dateString) => {
    return dateString ? new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit', 
      year: 'numeric'
    }) : 'N/A';
  };

  // Export contract details function
  const exportContractDetails = () => {
    if (!contractData) return;

    // Create CSV content
    const csvContent = [
      ['Field', 'Value'],
      ['Contract ID', contractData.contractid],
      ['Organization', contractData.orgnames],
      ['Asset Name', contractData.assetname],
      ['Asset Details', contractData.assetdetail],
      ['Duration (Days)', contractData.duration],
      ['Contract Amount', `${contractData.amtcurrency} ${contractData.amount?.toLocaleString()}`],
      ['Fulfillment Amount', `${contractData.fulfillmentcurr} ${contractData.fulfillmentamt?.toLocaleString()}`],
      ['Start Date', formatDate(contractData.startdate)],
      ['End Date', formatDate(contractData.enddate)],
      ['Status', contractData.status],
      ['Channel ID', contractData.channelid],
      ['Notes', contractData.notes || 'N/A']
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    // Create and download CSV file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `contract-${contractData.contractid}-details-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Get error message based on error type
  const getErrorMessage = (errorType) => {
    switch(errorType) {
      case 'broken-link':
        return {
          title: '🔗 Broken or Expired Link',
          message: 'The link you followed appears to be broken or expired. Please check the URL and try again.',
          suggestion: 'Make sure you have the correct contract ID in the URL (e.g., ?id=123)'
        };
      case 'not-found':
        return {
          title: '📄 Contract Not Found',
          message: 'The contract you\'re looking for doesn\'t exist or may have been removed.',
          suggestion: 'Please verify the contract ID and try again, or contact support if you believe this is an error.'
        };
      case 'server-error':
        return {
          title: '⚠️ Server Error',
          message: 'There was an issue retrieving the contract details from the server.',
          suggestion: 'Please try again in a few moments or contact support if the problem persists.'
        };
      case 'network-error':
        return {
          title: '🌐 Network Error',
          message: 'Unable to connect to the server. Please check your internet connection.',
          suggestion: 'Verify your network connection and try refreshing the page.'
        };
      default:
        return {
          title: '❌ Something Went Wrong',
          message: 'An unexpected error occurred while loading the contract details.',
          suggestion: 'Please try refreshing the page or contact support if the issue continues.'
        };
    }
  };

  if (loading) {
    return (
      <MDBox display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <MDTypography variant="h6" color="text">Loading contract details...</MDTypography>
      </MDBox>
    );
  }

  if (error) {
    const errorInfo = getErrorMessage(error);
    return (
      <MDBox 
        display="flex" 
        flexDirection="column" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="300px"
        textAlign="center"
        p={4}
      >
        <MDTypography variant="h4" color="error" fontWeight="medium" mb={2}>
          {errorInfo.title}
        </MDTypography>
        <MDTypography variant="body1" color="text" mb={2} maxWidth="500px">
          {errorInfo.message}
        </MDTypography>
        <MDTypography variant="body2" color="text" fontStyle="italic" maxWidth="400px">
          {errorInfo.suggestion}
        </MDTypography>
        <MDBox mt={3}>
          <MDButton 
            variant="gradient" 
            color="info" 
            onClick={() => window.location.reload()}
          >
            Try Again
          </MDButton>
        </MDBox>
      </MDBox>
    );
  }

  return (
    <MDBox>
      {/* Main Header Section */}
      <MDBox display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
        <MDBox>
          <MDBox mb={1} display="flex" alignItems="center" gap={2}>
            <MDTypography variant="h5" fontWeight="medium">
              Commercial Paper Details
            </MDTypography>
            <MDBadge 
              variant="contained" 
              color={getStatusColor(contractData.status)} 
              size="sm"
              badgeContent={contractData.status}
            />
          </MDBox>
          <MDTypography component="p" variant="body1" color="text" mb={1}>
            Contract ID: <strong>#{contractData.contractid}</strong>
          </MDTypography>
          <MDTypography component="p" variant="body2" color="text">
            Organization: <strong>{contractData.orgnames}</strong>
          </MDTypography>
        </MDBox>
        <MDButton variant="gradient" color="info" onClick={exportContractDetails}>
          Export Details
        </MDButton>
      </MDBox>

      {/* Contract Summary Cards */}
      <MDBox display="flex" flexWrap="wrap" gap={3} mb={3}>
        <MDBox 
          bgColor="grey-100" 
          borderRadius="lg" 
          p={2} 
          minWidth="200px"
          flex="1"
        >
          <MDTypography variant="caption" color="text" fontWeight="bold">
            CONTRACT AMOUNT
          </MDTypography>
          <MDTypography variant="h6" color="dark" fontWeight="medium">
            {formatCurrency(contractData.amount, contractData.amtcurrency)}
          </MDTypography>
        </MDBox>

        <MDBox 
          bgColor="grey-100" 
          borderRadius="lg" 
          p={2} 
          minWidth="200px"
          flex="1"
        >
          <MDTypography variant="caption" color="text" fontWeight="bold">
            FULFILLMENT AMOUNT
          </MDTypography>
          <MDTypography variant="h6" color="dark" fontWeight="medium">
            {formatCurrency(contractData.fulfillmentamt, contractData.fulfillmentcurr)}
          </MDTypography>
        </MDBox>

        <MDBox 
          bgColor="grey-100" 
          borderRadius="lg" 
          p={2} 
          minWidth="200px"
          flex="1"
        >
          <MDTypography variant="caption" color="text" fontWeight="bold">
            DURATION
          </MDTypography>
          <MDTypography variant="h6" color="dark" fontWeight="medium">
            {contractData.duration} days
          </MDTypography>
        </MDBox>
      </MDBox>

      {/* Date Information */}
      <MDBox display="flex" flexWrap="wrap" gap={2} mb={2}>
        <MDBox>
          <MDTypography variant="button" color="text">
            Start Date: <strong>{formatDate(contractData.startdate)}</strong>
          </MDTypography>
        </MDBox>
        <MDBox>
          <MDTypography variant="button" color="text">
            End Date: <strong>{formatDate(contractData.enddate)}</strong>
          </MDTypography>
        </MDBox>
        <MDBox>
          <MDTypography variant="button" color="text">
            Channel ID: <strong>{contractData.channelid}</strong>
          </MDTypography>
        </MDBox>
      </MDBox>

      {/* Asset Details */}
      <MDBox mb={2}>
        <MDTypography variant="h6" fontWeight="medium" mb={1}>
          Asset Details
        </MDTypography>
        <MDTypography variant="body2" color="text">
          <strong>Asset Name:</strong> {contractData.assetname}
        </MDTypography>
        <MDTypography variant="body2" color="text" mt={1}>
          <strong>Description:</strong> {contractData.assetdetail}
        </MDTypography>
      </MDBox>

      {/* Notes Section */}
      {contractData.notes && (
        <MDBox>
          <MDTypography variant="h6" fontWeight="medium" mb={1}>
            Notes
          </MDTypography>
          <MDTypography variant="body2" color="text">
            {contractData.notes}
          </MDTypography>
        </MDBox>
      )}
    </MDBox>
  );
}

export default Header;
