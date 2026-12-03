import { useEffect, useState } from "react";
import { VectorMap } from "@react-jvectormap/core";
import { worldMerc } from "@react-jvectormap/world";
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import SalesTable from "examples/Tables/SalesTable";
import countryMapping from "utils/countrymapping";

function GenericSalesByCountry({ url, title, description }) {
  const [tableData, setTableData] = useState([]);
  const [markers, setMarkers] = useState([]); // ✅ initialize as empty array

  useEffect(() => {
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        // 1️⃣ Build table rows (no latLng)
        const tableRows = data.map((item) => {
          const countryInfo = countryMapping[item.region] || {};
          return {
            country: [countryInfo.flag || null, countryInfo.name || item.region],
            sales: item.total_issues,
            value: `₹${item.total_value.toLocaleString()}`,
            bounce: `${(Math.random() * (40 - 20) + 20).toFixed(2)}%`,
          };
        });

       // 2️⃣ Build map markers (only for countries present in API data)
        const mapMarkers = data
          .map((item) => {
            const countryInfo = countryMapping[item.region];
            if (countryInfo && Array.isArray(countryInfo.latLng)) {
              return {
                name: countryInfo.name,
                latLng: [
                  Number(countryInfo.latLng[0]),
                  Number(countryInfo.latLng[1]),
                ],
              };
            }
            return null;
          })
          .filter(Boolean); // remove nulls

        

        console.log("mapMarkers:", mapMarkers);
        // const mapMarkers = [{
        //   name: "United States",
        //   latLng: [40.71296415909766, -74.00437720027804],
        // }, {
        //   name: "India",
        //   latLng: [20.5937, 78.9629],
        // },
        // {
        //   name: "Kazakhstan",
        //   latLng: [48.0196, 66.9237],
        // }
        // ]

        setTableData(tableRows);
        setMarkers(mapMarkers);

        console.log("mapMarkers:", mapMarkers);

        // console.log("Map Markers:", mapMarkers);
      })
      .catch((err) => console.error("Error fetching region data:", err));
  }, [url]);

  return (
    <Card sx={{ width: "100%" }}>
      <MDBox>
        <MDTypography variant="h6" sx={{ mt: 2, ml: 2 }}>
          {title}
        </MDTypography>
        <MDTypography
          variant="body2"
          color="text"
          sx={{ fontSize: "14px", mb: 1, ml: 2 }}
        >
          {description}
        </MDTypography>
      </MDBox>
      <MDBox p={2}>
        <Grid container>
          <Grid item xs={12} md={7} lg={6}>
            <SalesTable rows={tableData} shadow={false} />
          </Grid>
          <Grid item xs={12} md={5} lg={6} sx={{ mt: { xs: 5, lg: 0 } }}>
           {markers.length > 0 && ( // ✅ only render when markers are ready
              <VectorMap
                map={worldMerc}
                zoomOnScroll={false}
                zoomButtons={false}
                markersSelectable
                backgroundColor="transparent"
                markers={markers}
                regionStyle={{
                  initial: {
                    fill: "#dee2e7",
                    "fill-opacity": 1,
                    stroke: "none",
                  },
                }}
                markerStyle={{
                  initial: {
                    fill: "#e91e63",
                    stroke: "#ffffff",
                    "stroke-width": 5,
                    "stroke-opacity": 0.5,
                    r: 7,
                  },
                  hover: {
                    fill: "#e91e63",
                    stroke: "#ffffff",
                    "stroke-width": 5,
                    "stroke-opacity": 0.5,
                  },
                }}
                style={{
                  marginTop: "-1.5rem",
                  width: "100%",
                  height: "400px",
                }}
                onRegionTipShow={() => false}
                onMarkerTipShow={() => false}
              />
            )}
          </Grid>
        </Grid>
      </MDBox>
    </Card>
  );
}

export default GenericSalesByCountry;
