// src/utils/countryMapping.js
// src/utils/countryMapping.js
import US from "assets/images/icons/flags/US.png";
import IN from "assets/images/icons/flags/IN.png";
import KZ from "assets/images/icons/flags/KZ.png";
import AE from "assets/images/icons/flags/AE.png";
import KW from "assets/images/icons/flags/KW.png";
import KG from "assets/images/icons/flags/KG.png";
import AR from "assets/images/icons/flags/AR.png";
import AU from "assets/images/icons/flags/AU.png";
import BH from "assets/images/icons/flags/BH.png";
import GB from "assets/images/icons/flags/GB.png";
import EG from "assets/images/icons/flags/EG.png";
import ID from "assets/images/icons/flags/ID.png";
import IR from "assets/images/icons/flags/IR.png";
import MX from "assets/images/icons/flags/MX.png";
import BR from "assets/images/icons/flags/BR.png";
import CN from "assets/images/icons/flags/CN.png";
import DE from "assets/images/icons/flags/DE.png";
import NG from "assets/images/icons/flags/NG.png";
import RU from "assets/images/icons/flags/RU.png";
import SA from "assets/images/icons/flags/SA.png";
import TR from "assets/images/icons/flags/TR.png";

const countryMapping = {
  "United Arab Emirates": {
    flag: AE,
    name: "UAE",
    latLng: [23.4241, 53.8478],
  },
  "Argentina": {
    flag: AR,
    name: "Argentina",
    latLng: [-38.4161, -63.6167],
  },
  "Australia": {
    flag: AU,
    name: "Australia",
    latLng: [-25.2744, 133.7751],
  },
  "Bahrain": {
    flag: BH,
    name: "Bahrain",
    latLng: [26.0667, 50.5577],
  },
  "Brazil": {
    flag: BR,
    name: "Brazil",
    latLng: [-14.235, -51.9253],
  },
  "Germany": {
    flag: DE,
    name: "Germany",
    latLng: [51.1657, 10.4515],
  },
  "United Kingdom": {
    flag: GB,
    name: "UK",
    latLng: [55.3781, -3.4360],
  },
  "Kyrgyzstan": {
    flag: KG,
    name: "Kyrgyzstan",
    latLng: [41.2044, 74.7661],
  },
  "Kuwait": {
    flag: KW,
    name: "Kuwait",
    latLng: [29.3759, 47.9774],
  },
  "Egypt": {
    flag: EG,
    name: "Egypt",
    latLng: [26.8206, 30.8025],
  },
  "Indonesia": {
    flag: ID,
    name: "Indonesia",
    latLng: [-0.7893, 113.9213],
  },
  "Iran": {
    flag: IR,
    name: "Iran",
    latLng: [32.4279, 53.6880],
  },
  "Mexico": {
    flag: MX,
    name: "Mexico",
    latLng: [23.6345, -102.5528],
  },
  "Kazakhstan": {
    flag: KZ,
    name: "Kazakhstan",
    latLng: [48.0196, 66.9237],
  },
 "United States": {
    flag: US,
    name: "USA",
    latLng: [40.71296415909766,-74.00437720027804],
  },
  "India": {
    flag: IN,
    name: "India",
    latLng: [20.5937, 78.9629],
  },
  "China": {
    flag: CN,
    name: "China",
    latLng: [35.8617, 104.1954],
  },
  "Nigeria": {
    flag: NG,
    name: "Nigeria",
    latLng: [9.082, 8.6753],
  },
  "Russia": {
    flag: RU,
    name: "Russia",
    latLng: [61.524, 105.3188],
  },
  "Saudi Arabia": {
    flag: SA,
    name: "Saudi Arabia",
    latLng: [23.8859, 45.0792],
  },
  "Turkey": {
    flag: TR,
    name: "Turkey",
    latLng: [38.9637, 35.2433],
  },
};







// const countryMapping = {
//   "United States": { flag: US, latLng: [38.0, -97.0] },
//   "India": { flag: IN, latLng: [21.0, 78.0] },
//   "Kazakhstan": { flag: KZ, latLng: [48.0, 68.0] },
// };
export default countryMapping;
