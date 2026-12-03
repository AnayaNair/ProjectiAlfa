import React from 'react';
import docspr from "../../commercialpaper/docs/Blockchain_Solution_V1.3.pdf";
import Card from "@mui/material/Card";

import Grid from "@mui/material/Grid";
import MDBox from "components/MDBox";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";

function PresentationView() {
  return (
    // <div>
    //   <iframe src={require("../../../docs/Blockchain Solution V1.3.pdf")} width="100%" height="500px" />
    // </div>
<DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>

        <Card>
          
          <MDBox mt={3} mb={5} mx={2} textAlign="left">
            <MDBox color="white" bgColor="info" variant="gradient" borderRadius="lg" shadow="lg" opacity={1} p={2}>
              View Presentation
            </MDBox>
          </MDBox>
          <iframe src={require("../../commercialpaper/docs/Blockchain_Solution_V1.3.pdf")} width="100%" height="390px" />
        </Card>
      </MDBox>
      </DashboardLayout>
    
  );
}


export default PresentationView;
