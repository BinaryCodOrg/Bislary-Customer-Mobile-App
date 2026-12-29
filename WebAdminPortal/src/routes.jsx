import React from "react";
import LandingPage from "./Components/LandingPage/LandingPage";
import LandingPageImg from "./assets/Images/RiskReward.png";
import safeBoxQ1 from "./assets/SVG/Risk-safebox.svg";
import lossRraphQ3 from "./assets/SVG/Risk-loss-graph-finance-svgrepo-com.svg";
import contractQ5 from "./assets/SVG/Risk-contract-svgrepo-com.svg";
import barChartQ7 from "./assets/SVG/Risk-bar-chart-finance-business.svg";
import chartPieQ8 from "./assets/SVG/Risk-chart-pie-chart.svg";
import CoinQ2 from "./assets/Images/Risk-coin.png";
import GroceryQ4 from "./assets/Images/Risk-grocery.png";
import InnovationQ6 from "./assets/Images/Risk-innovation.png";
import RiskQuestions from "./Components/RiskQuestions/RiskQuestions";

const CompRoutes = {
  Pages: [
    {
      Title: "Start",
      route: "/",
      element: <LandingPage />,
      imgUrl: LandingPageImg,
    },
    {
      Title: "404",
      route: "*",
      element: <NotFound />, // <-- Catch-all route
    },
  ],
};

export default CompRoutes;
