import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { HashRouter, Routes, Route, Link } from "react-router-dom";
import { useState } from "react";
import RegWaterUser from "./Users/JsxFiles/RegWaterUser";
import Billings from "./Billings/JsxFiles/Billings";
import Readings from "./Readings/JsxFiles/Readings";
import Users from "./Users/JsxFiles/Users";
import Dashboard from "./Dashboards/JsxFiles/Dashboard";
import Analytics from "./General/JsxFiles/Analytics";
import Login from "./Users/JsxFiles/Login";
import Workers from "./Users/JsxFiles/Workers";
import ReaderDashboard from "./Dashboards/JsxFiles/ReaderDashboard";
import Logs from "./General/JsxFiles/Logs";
import BillingDashboard from "./Billings/JsxFiles/BillingDashboard";
import RegWorker from "./Users/JsxFiles/RegWorker";
import EmployeesList from "./Users/JsxFiles/EmployeesList";
import HistoryTable from "./Readings/JsxFiles/HistoryTable";
import Sms from "./Billings/JsxFiles/Sms";
import Reminder from "./Billings/JsxFiles/Reminder";
import Payments from "./Billings/JsxFiles/Payments";
import ReadingsHistory from "./Readings/JsxFiles/ReadingsHistory";
import SysAdminLogin from "./Admin/JsxFiles/SysAdminLogin";
import MgtDashboard from "./Admin/JsxFiles/MgtDashboard";
import Subscriptions from "./Admin/JsxFiles/Subscription";
import Agencies from "./Admin/JsxFiles/Agencies";
import CustLogin from "./Users/JsxFiles/CustLogin";
import Portal from "./Users/JsxFiles/Portal";
import Demo from "./Users/JsxFiles/Demo";
import WaterHome from "./General/JsxFiles/WaterHome";
import LiveRead from "./Readings/JsxFiles/LiveRead";
import FieldReadings from "./Readings/JsxFiles/FieldReadings";
import ViewBill from "./Billings/JsxFiles/ViewBill";
import Ebills from "./Billings/JsxFiles/Ebills";
import LandReg from "./Rentals/JsxFiles/LandReg";
import LandDash from "./Rentals/JsxFiles/LandDash";


function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const plot = {
    name: "AquaLedger",
    location: "Kasarani",
    service: "Billing services"
  };
  return (
    <>
      <HashRouter>
        <div className="MainDivHolder">
          <div className="AppTopDiv">
            <div className="topDivOneHold">
              <div className="logoandnamediv">
                  <div>
                    <img src="logo.png" className="MyLogo" />
                  </div>
                  <div>
                    <h1>{plot.name} </h1>
                  </div>
                </div>
                <nav className={`Navigation ${menuOpen ? "ShowMenu" : ""}`}>
                  <Link to="/" className="MyNavLinks" onClick={() => setMenuOpen(false)}>Home</Link>
                  {/*<Link to = "/SysAdminLogin" className="MyNavLinks" onClick={() => setMenuOpen(false)}> Admin </Link>*/}
                  <Link to="/Demo" className="MyNavLinks">Get started</Link>
                  <Link to="/LandReg" className="MyNavLinks">Rentals</Link>
                  <Link to = "/Workers" className="MyNavLinks" onClick={() => setMenuOpen(false)}> Login to Continue </Link>
                  {/*<Link to = "/CustLogin" className="MyNavLinks" onClick={() => setMenuOpen(false)}>User</Link>*/}
                  <a
                    href={`${import.meta.env.BASE_URL}User-guide.pdf`}
                    className="MyNavLinks"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Get our guide
                  </a>
                  {/*<Link to="/Partner" className="MyNavLinks">Partner with us</Link>*/}
                </nav>
            </div>
            <div>
              <div 
                className="Hamburger" 
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <div></div>
                <div></div>
                <div></div>
              </div>
            </div>
          </div>
        </div>
        <Routes>
          <Route path="/" element={<WaterHome />} />
          <Route path="/RegWaterUser" element={<RegWaterUser />} />
          <Route path="/Billings" element={<Billings/>} />
          <Route path="/Readings" element = {<Readings/>}/>
          <Route path="/Users" element = {<Users/>}/>
          <Route path="/Dashboard" element = {<Dashboard/>}/>
          <Route path="/Analytics" element = {<Analytics/>}/>
          <Route path="/Login" element = {<Login/>}/>
          <Route path="/Workers" element = {<Workers/>}/>
          <Route path="/ReaderDashboard" element = {<ReaderDashboard/>}/>
          <Route path="/Logs" element = {<Logs/>}/>
          <Route path="/BillingDashboard" element = {<BillingDashboard/>}/>
          <Route path="/RegWorker" element = {<RegWorker/>}/>
          <Route path="/EmployeesList" element = {<EmployeesList/>}/>
          <Route path="/HistoryTable" element = {<HistoryTable/>}/>
          <Route path="/Sms" element = {<Sms/>}/>
          <Route path="/Reminder" element = {<Reminder/>}/>
          <Route path="/Payments" element = {<Payments/>}/>
          <Route path="/ReadingsHistory" element = {<ReadingsHistory/>}/>
          <Route path="/SysAdminLogin" element = {<SysAdminLogin/>}/>
          <Route path="/MgtDashboard" element = {<MgtDashboard/>}/>
          <Route path="/Subscriptions" element = {<Subscriptions/>}/>
          <Route path="/Agencies" element = {<Agencies/>}/>
          <Route path="/CustLogin" element = {<CustLogin/>}/>
          <Route path="/Portal" element = {<Portal/>}/>
          <Route path="/Demo" element = {<Demo/>}/>
          <Route path="/WaterHome" element = {<WaterHome/>}/>
          <Route path="/LiveRead" element = {<LiveRead/>}/>
          <Route path="FieldReadings" element = {<FieldReadings/>}/>
          <Route path="/view-bill/:token" element={<ViewBill />}/>
          <Route path="/ebills" element = {<Ebills/>}/>
          <Route path="/LandReg" element = {<LandReg/>}/>
          <Route path="/LandDash" element = {<LandDash/>}/>
        </Routes>
      </HashRouter>
      <ToastContainer position="top-right" autoClose={5000} />
    </>
  );
}
export default App;