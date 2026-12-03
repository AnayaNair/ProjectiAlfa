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

// prop-types is a library for typechecking of props
import PropTypes from "prop-types";

// @mui material components
import Grid from "@mui/material/Grid";

// Material Dashboard 3 PRO React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
// Material Dashboard 3 PRO React examples
import DefaultNavbar from "examples/Navbars/DefaultNavbar";
import PageLayout from "examples/LayoutContainers/PageLayout";

// Material Dashboard 3 PRO React page layout routes
import pageRoutes from "page.routes";

// Authentication pages components
import Footer from "layouts/authentication/components/Footer";

function BasicLayout({ image, children }) {
  let transparent = true;
  let light = true;
  return (
    <PageLayout>
       {/* Changed by sunita */}
        
      {/* <DefaultNavbar
        routes={pageRoutes}
        action={{
          type: "external",
          route: "https://creative-tim.com/product/material-dashboard-pro-react",
          label: "buy now",
        }}
        transparent
        light
      /> */}

{/* //to add the background
 .css-16q1nkq {
    position: absolute;
    width: 100%;
    min-height: 100vh;
    opacity: 1;
    color: rgb(23, 23, 23);
    box-shadow: none;
    background: linear-gradient(195deg, rgba(66, 66, 74, 0.6), rgba(25, 25, 25, 0.6)) center center / cover no-repeat, url(/material-dashboard-pro-react/static/media/bg-sign-in-basic.f327db1….jpeg) transparent;
    background-position: center center;
}



*/}

      {/* <MDBox
        position="absolute"
        width="100%"
        minHeight="100vh"
        sx={{
          backgroundImage: ({ functions: { linearGradient, rgba }, palette: { gradients } }) =>
            image &&
            `${linearGradient(
              rgba(gradients.dark.main, 0.6),
              rgba(gradients.dark.state, 0.6)
            )}, url(${image})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      /> */}

      <MDBox
        position="absolute"
        width="100%"
        minHeight="100vh"
        color="rgb(23, 23, 23)"
        opacity="1"
        box-shadow="none"
        sx={{
          // backgroundImage: ({ functions: { linearGradient, rgba }, palette: { gradients } }) =>
          //   image &&
          //   `${linearGradient(
          //     rgba(120, 120, 120, 0.6), rgba(135, 135, 135, 0.6)              
          //   )}, url(${image})`,
          background: "linear-gradient(195deg, rgba(66, 66, 74, 0.6), rgba(25, 25, 25, 0.6))",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />
      {/*added by sunita  */}
      <MDBox px={1} width="100%" height="100vh" mx="auto">
         <MDBox
                py={1}
                px={{ xs: 4, sm: transparent ? 2 : 3, lg: transparent ? 0 : 2 }}
                my={4}
                mx={6}
                width="calc(100% - 48px)"
                borderRadius="lg"
                shadow={transparent ? "none" : "md"}
                color={light ? "white" : "dark"}
                position="absolute"
                left={0}
                zIndex={99}
                sx={({
                  palette: { transparent: transparentColor, white, background },
                  functions: { rgba },
                }) => ({
                  backgroundColor: transparent
                    ? transparentColor.main
                    : rgba(white.main, 0.8),
                  backdropFilter: transparent ? "none" : `saturate(200%) blur(30px)`,
                })}
              >
                <MDBox display="flex" justifyContent="space-between" alignItems="center" >
                <MDBox
                            // component={Link}
                            // to="/"
                            py={transparent ? 1.5 : 0.75}
                            lineHeight={1}
                            pl={{ xs: 0, lg: 11 }}
                           
                          >
                            <MDTypography variant="button" fontWeight="bold" color={light ? "white" : "dark"}  >
                              {"iAlfa"}
                            </MDTypography>
                          </MDBox>
              </MDBox>
       
                  
                </MDBox>
                

                {/*added by sunita  */}
        <Grid container spacing={1} justifyContent="center" alignItems="center" height="100%">
        {/* <Grid>sdjf</Grid> */}
          <Grid item xs={11} sm={9} md={5} lg={4} xl={3}>
            {children}
          </Grid>
        </Grid>
      </MDBox>
       {/* Changed by sunita */}
      {/* <Footer light /> */}
    </PageLayout>
  );
}

// Typechecking props for the BasicLayout
BasicLayout.propTypes = {
  image: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

export default BasicLayout;
