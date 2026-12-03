// config/config.js

// Development URLs
const dev = {
  SERVER_URL: "http://192.168.29.112:8000/", // local dev backend
  BLOCKCHAIN_URL: "http://192.168.29.112:8000/blockchain/",
};

// Production URLs
const prod = {
  SERVER_URL: "http://203.112.135.5/api/", // production backend
//   BLOCKCHAIN_URL: "https://yourdomain.com/blockchain/",
};

// Pick environment based on __DEV__
const Config = __DEV__ ? dev : prod;

export default Config;
