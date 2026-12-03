// Material Dashboard 3 PRO React layouts
import Analytics from "layouts/dashboards/analytics";
import SignInCover from "layouts/authentication/sign-in/cover";
import SignUpCover from "layouts/authentication/sign-up/cover";
import ResetCover from "layouts/authentication/reset-password/cover";


// iAlfa routes 
import CreateOrg from "layouts/organization/create";
import ListOrg from "layouts/organization/list";
import EditOrg from "layouts/organization/edit";
import ProfileOrg from "layouts/organization/profile"
import IssuanceReq from "layouts/commercialpaper/issuance";
import EditIssuance from "layouts/commercialpaper/editissuance";
import Subscription from "layouts/commercialpaper/subscription";
import BlockchainInfo from "layouts/commercialpaper/blockchaininfo";
import ListCP from "layouts/commercialpaper/list-cp";
import ViewCP from "layouts/commercialpaper/viewcp";
import Redemption from "layouts/commercialpaper/redemptionrequ";
import RedemptionRequest from "layouts/commercialpaper/redemption";

import CreateUser from "layouts/masters/create-user";
import EditUser from "layouts/masters/edit-user";
import ListUser from "layouts/masters/list-user";
import PasswordChange from "layouts/masters/change-password";

import ListIssuance from "layouts/reports/issuance";
import ListSubscribed from "layouts/reports/subscription";
import ListRedemption from "layouts/reports/redemption";
import PresentationView from "layouts/presentation/view";

// @mui icons
import Icon from "@mui/material/Icon";


// Images
import MDTypography from "components/MDTypography";
import Investor from "layouts/dashboards/investor";
import Issuer from "layouts/dashboards/issuer";
import Regulator from "layouts/dashboards/regulator";
// import ContractDetails from "layouts/data-management/contract-details";
import ContractList from "layouts/data-management/contracts-list";
// import OrganizationDetails from "layouts/data-management/organization-details";
// import OrganizationsList from "layouts/data-management/organizations-list";
// import CPIssuanceRegister from "layouts/data-management/cpissuanceregister";
// import DashboardMain from "layouts/dashboards/dashboardmain";
import CPLifecycleDashboard from "layouts/dashboards/cplifecycle";
import OrganizationList from "layouts/reports/organizationlist";
import MaturitySchedule from "layouts/data-management/maturityschedule";
import InvestorSubscriptionLog from "layouts/data-management/investorsubscriptionlog";
import RedemptionHistory from "layouts/data-management/redemptionhistory";
import CPAnalysisReport from "layouts/data-management/cpanalysisreport";
import InvestorPortfolioReport from "layouts/reports/investorportfolioreport";
import YieldTrackingReport from "layouts/reports/yieldtrackingreport";
import MarketOpportunitiesReport from "layouts/reports/marketopportunitiesreport";
import SectorInvestmentReport from "layouts/reports/sectorinvestmentreport";
import MaturityProfileReport from "layouts/reports/maturityprofilereport";
import InvestorReport from "layouts/reports/investorreport";
// import SignPdf from "layouts/commercialpaper/signpdf";
// const [authenticated, setAuthenticated] = useState(localStorage.getItem(localStorage.getItem("authenticated") || ""));
// const routes = 
const routes = () => {
  const auth = JSON.parse(localStorage.getItem("authenticated") || "{}");

return [

  {
    type: "title",
    title: (
      <div>
        <MDTypography variant="body1" color="secondary" style={{ display: 'flex', alignItems: 'center', marginTop: '-8px' }}>
          <Icon fontSize="small">person</Icon> <label style={{ color: "black", fontSize: "12px", marginLeft: '8px' }}>{auth.userName || ""}
</label>

        </MDTypography>
        <div style={{ height: '8px' }} />
      </div>

      // </label>
    ),
    key: "loginname",
  },
  { type: "divider", key: "divider-0" },
  {
    type: "collapse",
    name: "Dashboards",
    key: "dashboards",
    icon: <Icon fontSize="small">dashboard</Icon>,
    collapse: [
      {
        name: "Analytics",
        key: "analytics",
        route: "/dashboards/analytics",
        component: <Analytics />,
      },
      {
        name: "Investor",
        key: "investor",
        route: "/dashboards/investor",
        component: <Investor />,
      },
      {
        name: "Issuer",
        key: "issuer",
        route: "/dashboards/issuer",
        component: <Issuer />,
      },
      // {
      //   name: "Regulator",
      //   key: "regulator",
      //   route: "/dashboards/regulator",
      //   component: <Regulator />,
      // },
      // {
      //   name: "DashboardMain",
      //   key: "dashboardmain",
      //   route: "/dashboards/dashboardmain",
      //   component: <DashboardMain />,
      // },
      // {
      //   name: "CP Life Cycle",
      //   key: "cp_life_cycle",
      //   route: "/dashboards/cplifecycledashboard",
      //   component: <CPLifecycleDashboard />,
      // },

    ],
  },

  {
    type: "collapse",
    name: "Organization",
    key: "organization",
    icon: <Icon fontSize="small">person</Icon>,
    collapse: [
      {
        name: "Create",
        key: "create",
        route: "/organization/create",
        component: <CreateOrg />,
      },
      {
        name: "List",
        key: "list",
        route: "/organization/list",
        component: <ListOrg />,
      },
      {
        name: "Edit",
        key: "edit",
        route: "/organization/edit",
        component: <EditOrg />,
        // hidden: true,
      },
      {
        name: "Profile",
        key: "profile",
        route: "/organization/profile",
        component: <ProfileOrg />,
      },
    ],
  },

  {
    type: "collapse",
    name: "Commecial Paper",
    key: "commercial-paper",
    icon: <Icon fontSize="small">apps</Icon>,
    collapse: [
      {
        name: "Issuance",
        key: "issuance",
        route: "/commercial-paper/issuance",
        component: <IssuanceReq />,
      },
      {
        name: "EditIssuance",
        key: "editissuance",
        route: "/commercial-paper/editissuance",
        component: <EditIssuance />,
        // hidden: "true",
      },
      {
        name: "List CP",
        key: "list-cp",
        route: "/commercial-paper/list-cp",
        component: <ListCP />,
      },
      {
        name: "View CP",
        key: "viewcp",
        route: "/commercial-paper/viewcp",
        component: <ViewCP />,
      },
      {
        name: "Subscription",
        key: "subscription",
        route: "/commercial-paper/subscription",
        component: <Subscription />,
      },
      // {
      //   name: "Redemption",
      //   key: "redemption",
      //   route: "/commercial-paper/redemption",
      //   component: <Redemption />,
      // },
      {
        name: "Redemption",
        key: "redemption",
        route: "/commercial-paper/redemption",
        component: <RedemptionRequest />,
      },
      {
        name: "BlockchainInfo",
        key: "blockchaininfo",
        route: "/commercial-paper/blockchaininfo",
        component: <BlockchainInfo />,
      },
      // {
      //   name: "Sign PDF",
      //   key: "signpdf",
      //   route: "/commercial-paper/signpdf",
      //   component: <SignPdf />,
      // },
    ],
  },
  {
    type: "collapse",
    name: "Authentication",
    key: "masters",
    icon: <Icon fontSize="small">content_paste</Icon>,
    collapse: [
      {
        name: "Create User",
        key: "create-user",
        route: "/masters/create-user",
        component: <CreateUser />,
      },
      {
        name: "Edit User",
        key: "edit-user",
        route: "/masters/edit-user",
        component: <EditUser />,
      },
      {
        name: "List User",
        key: "list-user",
        route: "/masters/list-user",
        component: <ListUser />,
      },
      {
        name: "Change Password",
        key: "change-password",
        route: "/masters/change-password",
        component: <PasswordChange />,
      },
    ],
  },
  {
    type: "hidden",
    name: "Authentication",
    key: "authentication",
    icon: <Icon fontSize="small">content_paste</Icon>,
    collapse: [
      {
        name: "Sign In",
        key: "sign-in",
        collapse: [

          {
            name: "Cover",
            key: "cover",
            route: "/authentication/sign-in/cover",
            component: <SignInCover />,
            hidden: true,
          },

        ],
      },
      {
        name: "Sign Up",
        key: "sign-up",
        collapse: [
          {
            name: "Cover",
            key: "cover",
            route: "/authentication/sign-up/cover",
            component: <SignUpCover />,
          },
        ],
      },
      {
        name: "Reset Password",
        key: "reset-password",
        collapse: [
          {
            name: "Cover",
            key: "cover",
            route: "/authentication/reset-password/cover",
            component: <ResetCover />,
          },
        ],
      },
    ],
  },
  { type: "divider", key: "divider-1" },
  { type: "title", title: "Reports", key: "reports" },
  {
    type: "collapse",
    name: "Commercial Paper",
    key: "cp",
    icon: <Icon fontSize="small">upcoming</Icon>,
    collapse: [
      {
        name: "Organization",
        key: "organizationlist",
        route: "/layouts/reports/organizationlist",
        component: <OrganizationList />,

      },
      {
        name: "Issuance",
        key: "issuance",
        route: "/layouts/reports/issuance",
        component: <ListIssuance />,

      },
      {
        name: "Subscription",
        key: "subscription",
        route: "/layouts/reports/subscription",
        component: <ListSubscribed />,

      },
      {
        name: "Investor Portfolio Report",
        key: "investorportfolioreport",
        route: "layouts/reports/InvestorPortfolioReport",
        component: <InvestorPortfolioReport />,
      },
      {
        name: "Yield Tracking Report",
        key: "yieldtrackingreport",
        route: "layouts/reports/yieldtrackingreport",
        component: <YieldTrackingReport />,
      },
      {
        name: "Market Opportunities Report",
        key: "marketopportunitiesreport",
        route: "layouts/reports/marketopportunitiesreport",
        component: <MarketOpportunitiesReport />,
      },
      {
        name: "Sector Investment Report",
        key: "sectorinvestmentreport",
        route: "layouts/reports/sectorinvestmentreport",
        component: <SectorInvestmentReport />,
      },
      {
        name: "Maturity Profile Report",
        key: "maturityprofilereport",
        route: "layouts/reports/maturityprofilereport",
        component: <MaturityProfileReport />,
      },
      {
        name: "Investor Report",
        key: "investorreport",
        route: "layouts/reports/investorreport",
        component: <InvestorReport />,
      },
      {
        name: "Redemption",
        key: "redemption",
        route: "/layouts/reports/redemption",
        component: <ListRedemption />,

      },

      {
        name: "CP Issuance Register",
        key: "contract-list",
        route: "/layouts/data-management/contracts-list",
        component: <ContractList />,

      },

      {
        name: "Maturity Schedule",
        key: "maturityschedule",
        route: "/layouts/data-management/maturityschedule",
        component: <MaturitySchedule />,

      },

      {
        name: "Investor Subscription",
        key: "investorsubscriptionlog",
        route: "/layouts/data-management/investorsubscriptionlog",
        component: <InvestorSubscriptionLog />,

      },
       {
        name: "Redemption History",
        key: "redemptionhistory",
        route: "/layouts/data-management/redemptionhistory",
        component: <RedemptionHistory />,

      },
      {
        name: "CP Analysis Report",
        key: "cpanalysisreport",
        route: "/layouts/data-management/cpanalysisreport",
        component: <CPAnalysisReport />,

      },

    ],
  },



];
};
export default routes;
