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
  const [organizationData, setOrganizationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get organization ID from URL parameters (supports complex IDs like SF/2025-26/O/001)
  const orgId = searchParams.get('id') || 'SF/2025-26/O/001';

  // Fetch organization details
  useEffect(() => {
    const fetchOrganizationDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Check if organization ID is provided and valid
        if (!orgId || orgId === 'null' || orgId === 'undefined') {
          setError('broken-link');
          setLoading(false);
          return;
        }

        // Encode the complex organization ID for URL safety
        const encodedOrgId = encodeURIComponent(orgId);
        const response = await fetch(`http://localhost:8000/organizations/${encodedOrgId}`);
        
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
          setOrganizationData(result.data);
        } else {
          setError('not-found');
        }
      } catch (error) {
        console.error('Error fetching organization details:', error);
        setError('network-error');
      } finally {
        setLoading(false);
      }
    };

    fetchOrganizationDetails();
  }, [orgId]);

  // Get status color for badge
  const getStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'active': return 'success';
      case 'inactive': return 'secondary';
      case 'pending': return 'warning';
      case 'suspended': return 'error';
      case 'verified': return 'info';
      default: return 'dark';
    }
  };

  // Format currency
  const formatCurrency = (amount, currency) => {
    return `${currency || 'USD'} ${amount?.toLocaleString() || 'N/A'}`;
  };

  // Format date
  const formatDate = (dateString) => {
    return dateString ? new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }) : 'N/A';
  };

  // Export organization details function
  const exportOrganizationDetails = () => {
    if (!organizationData) return;

    // Create CSV content with organization-specific fields based on actual API response
    const csvContent = [
      ['Field', 'Value'],
      ['Organization ID', organizationData.orgid],
      ['Organization Name', organizationData.orgname],
      ['Trading Name', organizationData.tradingnm],
      ['Email', organizationData.email],
      ['Phone Number', organizationData.phoneno],
      ['Website', organizationData.compwebsite],
      ['Registration Number', organizationData.regno],
      ['Address', organizationData.address],
      ['City', organizationData.city],
      ['State', organizationData.state],
      ['Country', organizationData.country],
      ['Pin Code', organizationData.pincode],
      ['Years in Operation', organizationData.noofyrsinop],
      ['Annual Revenue', organizationData.annualrev],
      ['Core Sector', organizationData.coresector],
      ['Gross Value of Loans', organizationData.grossvalloandis],
      ['Gross Performance Loan', organizationData.grossperfloand],
      ['Current Size Loan', organizationData.currsizeloan],
      ['Expected Funding Amount', organizationData.expfundingamt],
      ['Status', organizationData.status],
      ['Blockchain Channel ID', organizationData.blockchannelid || 'N/A'],
      ['Block Organization ID', organizationData.blockorgid || 'N/A']
    ].map(row => row.map(cell => `"${cell || 'N/A'}"`).join(',')).join('\n');

    // Create and download CSV file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `organization-${(organizationData.orgid || orgId).replace(/[/\\:*?"<>|]/g, '-')}-details-${new Date().toISOString().split('T')[0]}.csv`);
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
          suggestion: 'Make sure you have the correct organization ID in the URL (e.g., ?id=SF/2025-26/O/001)'
        };
      case 'not-found':
        return {
          title: '🏢 Organization Not Found',
          message: 'The organization you\'re looking for doesn\'t exist or may have been removed.',
          suggestion: 'Please verify the organization ID and try again, or contact support if you believe this is an error.'
        };
      case 'server-error':
        return {
          title: '⚠️ Server Error',
          message: 'There was an issue retrieving the organization details from the server.',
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
          message: 'An unexpected error occurred while loading the organization details.',
          suggestion: 'Please try refreshing the page or contact support if the issue continues.'
        };
    }
  };

  if (loading) {
    return (
      <MDBox display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <MDTypography variant="h6" color="text">Loading organization details...</MDTypography>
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
              Organization Details
            </MDTypography>
            <MDBadge 
              variant="contained" 
              color={getStatusColor(organizationData.status)} 
              size="sm"
              badgeContent={organizationData.status || 'Active'}
            />
          </MDBox>
          <MDTypography component="p" variant="body1" color="text" mb={1}>
            Organization ID: <strong>{organizationData.orgid || orgId}</strong>
          </MDTypography>
          <MDTypography component="p" variant="body2" color="text">
            Core Sector: <strong>{organizationData.coresector || 'N/A'}</strong>
          </MDTypography>
        </MDBox>
        <MDButton variant="gradient" color="info" onClick={exportOrganizationDetails}>
          Export Details
        </MDButton>
      </MDBox>

      {/* Organization Summary Cards */}
      <MDBox display="flex" flexWrap="wrap" gap={3} mb={3}>
        <MDBox 
          bgColor="grey-100" 
          borderRadius="lg" 
          p={2} 
          minWidth="200px"
          flex="1"
        >
          <MDTypography variant="caption" color="text" fontWeight="bold">
            ORGANIZATION NAME
          </MDTypography>
          <MDTypography variant="h6" color="dark" fontWeight="medium">
            {organizationData.orgname || 'N/A'}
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
            TRADING NAME
          </MDTypography>
          <MDTypography variant="h6" color="dark" fontWeight="medium">
            {organizationData.tradingnm || 'N/A'}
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
            REGISTRATION NUMBER
          </MDTypography>
          <MDTypography variant="h6" color="dark" fontWeight="medium">
            {organizationData.regno?.trim() || 'N/A'}
          </MDTypography>
        </MDBox>
      </MDBox>

      {/* Financial Information Cards */}
      <MDBox display="flex" flexWrap="wrap" gap={3} mb={3}>
        <MDBox 
          bgColor="grey-100" 
          borderRadius="lg" 
          p={2} 
          minWidth="200px"
          flex="1"
        >
          <MDTypography variant="caption" color="text" fontWeight="bold">
            ANNUAL REVENUE
          </MDTypography>
          <MDTypography variant="h6" color="dark" fontWeight="medium">
            {formatCurrency(organizationData.annualrev, 'USD')}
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
            CURRENT LOAN SIZE
          </MDTypography>
          <MDTypography variant="h6" color="dark" fontWeight="medium">
            {formatCurrency(organizationData.currsizeloan, 'USD')}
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
            EXPECTED FUNDING
          </MDTypography>
          <MDTypography variant="h6" color="dark" fontWeight="medium">
            {formatCurrency(organizationData.expfundingamt, 'USD')}
          </MDTypography>
        </MDBox>
      </MDBox>

      {/* Contact Information */}
      <MDBox display="flex" flexWrap="wrap" gap={2} mb={2}>
        <MDBox>
          <MDTypography variant="button" color="text">
            Email: <strong>{organizationData.email || 'N/A'}</strong>
          </MDTypography>
        </MDBox>
        <MDBox>
          <MDTypography variant="button" color="text">
            Phone: <strong>{organizationData.phoneno || 'N/A'}</strong>
          </MDTypography>
        </MDBox>
        <MDBox>
          <MDTypography variant="button" color="text">
            Years in Operation: <strong>{organizationData.noofyrsinop || 'N/A'}</strong>
          </MDTypography>
        </MDBox>
      </MDBox>

      {/* Address Details */}
      <MDBox mb={2}>
        <MDTypography variant="h6" fontWeight="medium" mb={1}>
          Address Information
        </MDTypography>
        <MDTypography variant="body2" color="text">
          <strong>Address:</strong> {organizationData.address || 'N/A'}
        </MDTypography>
        <MDTypography variant="body2" color="text" mt={1}>
          <strong>City:</strong> {organizationData.city || 'N/A'} | 
          <strong> State:</strong> {organizationData.state?.trim() || 'N/A'} | 
          <strong> Pin Code:</strong> {organizationData.pincode || 'N/A'}
        </MDTypography>
        <MDTypography variant="body2" color="text" mt={1}>
          <strong>Country:</strong> {organizationData.country || 'N/A'}
        </MDTypography>
      </MDBox>

      {/* Financial Performance */}
      <MDBox mb={2}>
        <MDTypography variant="h6" fontWeight="medium" mb={1}>
          Financial Performance
        </MDTypography>
        <MDTypography variant="body2" color="text">
          <strong>Gross Value of Loans:</strong> {formatCurrency(organizationData.grossvalloandis, 'USD')}
        </MDTypography>
        <MDTypography variant="body2" color="text" mt={1}>
          <strong>Gross Performance Loan:</strong> {organizationData.grossperfloand}%
        </MDTypography>
      </MDBox>

      {/* Website and Blockchain Information */}
      <MDBox display="flex" flexWrap="wrap" gap={2} mb={2}>
        {organizationData.compwebsite && (
          <MDBox>
            <MDTypography variant="button" color="text">
              Website: 
              <MDTypography variant="button" color="info" component="a" href={`https://${organizationData.compwebsite}`} target="_blank" rel="noopener noreferrer" ml={1}>
                {organizationData.compwebsite}
              </MDTypography>
            </MDTypography>
          </MDBox>
        )}
        {organizationData.blockchannelid && (
          <MDBox>
            <MDTypography variant="button" color="text">
              Blockchain Channel: <strong>{organizationData.blockchannelid}</strong>
            </MDTypography>
          </MDBox>
        )}
      </MDBox>
    </MDBox>
  );
}

export default Header;
