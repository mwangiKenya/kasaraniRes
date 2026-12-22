import { useState } from "react";
import axios from "axios";
import styles from "../CssFiles/Dashboard.module.css";
import Readings from "../../Readings/JsxFiles/Readings";
import Billings from "../../Billings/JsxFiles/Billings";
import RegWaterUser from "../../Users/JsxFiles/RegWaterUser";
import Users from "../../Users/JsxFiles/Users";
import Analytics from "../../General/JsxFiles/Analytics";
import RegWorker from "../../Users/JsxFiles/RegWorker";
import EmployeesList from "../../Users/JsxFiles/EmployeesList";
import Sms from "../../Billings/JsxFiles/Sms";
import Reminder from "../../Billings/JsxFiles/Reminder";
import Payments from "../../Billings/JsxFiles/Payments";
import ReadingsHistory from "../../Readings/JsxFiles/ReadingsHistory";
import LiveRead from "../../Readings/JsxFiles/LiveRead";
import { toast } from "react-toastify";
import PayOpitions from "../../Billings/JsxFiles/PayOptions";
import mainUrl from "../../api";
import PayHist from "../../Billings/JsxFiles/PayHist";
import FieldReadings from "../../Readings/JsxFiles/FieldReadings";
import Ebills from "../../Billings/JsxFiles/Ebills";
const BACKEND_URL = mainUrl;
function Dashboard() {
    const [activeView, setActiveView] = useState("analytics");
    const [sidebarOpen, setSidebarOpen] = useState(true);
    // Change password modal
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [changingPassword, setChangingPassword] = useState(false);
    const agency = localStorage.getItem("agency")
    const renderContent = () => {
        switch (activeView) {
            case "analytics":
                return <Analytics activeView={activeView}
                setActiveView={setActiveView}/>;
            case "readings":
                return <Readings activeView={activeView}
                setActiveView={setActiveView}/>;
            case "liveread":
                return <LiveRead activeView={activeView}
                setActiveView={setActiveView}/>
            case "billings":
                return <Billings activeView={activeView}
                setActiveView={setActiveView}/>;
            case 'payhist':
                return <PayHist activeView={activeView}
                setActiveView={setActiveView}/>;
            case "register":
                return <RegWaterUser activeView={activeView}
                setActiveView={setActiveView}/>;
            case "users":
                return <Users activeView={activeView}
                setActiveView={setActiveView}/>;
            case "reminder":
                return <Reminder activeView={activeView}
                setActiveView={setActiveView}/>;
            case "regw":
                return <RegWorker activeView={activeView}
                setActiveView={setActiveView}/>;
            case "emp":
                return <EmployeesList activeView={activeView}
                setActiveView={setActiveView}/>;
            case "hist":
                return <ReadingsHistory activeView={activeView}
                setActiveView={setActiveView}/>;
            case "sms":
                return <Sms activeView={activeView}
                setActiveView={setActiveView}/>;
            case "payments":
                return <Payments />;
            case "payoptions":
                return <PayOpitions activeView={activeView}
                setActiveView={setActiveView}/>
            case 'field':
                return <FieldReadings/>
            case 'ebills':
                return <Ebills/>;
            default:
                return <Analytics />;
        }
    };
    // ============================================================
    // OPEN CHANGE PASSWORD MODAL
    // ============================================================
    const openPasswordModal = () => {
        setCurrentPassword("");
        setNewPassword("");
        setShowPasswordModal(true);
    };
    // ============================================================
    // CLOSE CHANGE PASSWORD MODAL
    // ============================================================
    const closePasswordModal = () => {
        if (changingPassword) return;
        setShowPasswordModal(false);
        setCurrentPassword("");
        setNewPassword("");
    };
    // ============================================================
    // CHANGE PASSWORD
    // ============================================================
    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (!currentPassword || !newPassword) {
            toast.info("Please enter your current password and new password.");
            return;
        }
        if (newPassword.length < 6) {
            toast.info("New password must be at least 6 characters.");
            return;
        }
        if (currentPassword === newPassword) {
            toast.info("New password must be different from your current password.");
            return;
        }
        // Get logged-in username
        const username = localStorage.getItem("username");
        if (!username) {
            toast.error("User session not found. Please login again.");
            return;
        }
        try {
            setChangingPassword(true);
            const response = await axios.post(
                `${BACKEND_URL}change_password/`,
                {
                    username,
                    current_password: currentPassword,
                    new_password: newPassword,
                }
            );
            if (response.status === 200) {
                toast.success("Password changed successfully!");

                setCurrentPassword("");
                setNewPassword("");
                setShowPasswordModal(false);
            }
        } catch (error) {
            console.error("Password change error:", error);
            if (error.response) {
                toast.error(
                    error.response.data?.error ||
                    "Failed to change password."
                );
            } else {
                toast.error(
                    "Unable to connect to the server. Please try again."
                );
            }
        } finally {
            setChangingPassword(false);
        }
    };
    return (
        <div className={styles.dashboard}>
            {/* ============================================================
                SIDEBAR
            ============================================================ */}
            <aside
                className={`${styles.sidebar} ${
                    sidebarOpen ? "" : styles.sidebarCollapsed
                }`}
            >
                <h3 className={styles.logo}>Powered by AquaLedger</h3>
                <nav className={styles.nav}>
                    <button
                        className={`${styles.navItem} ${
                            activeView === "analytics" ? styles.active : ""
                        }`}
                        onClick={() => setActiveView("analytics")}
                    >
                        Analytics
                    </button>
                    <button
                        className={`${styles.navItem} ${
                            activeView === "readings" ? styles.active : ""
                        }`}
                        onClick={() => setActiveView("readings")}
                    >
                        Readings
                    </button>
                    <button
                        className={`${styles.navItem} ${
                            activeView === "billings" ? styles.active : ""
                        }`}
                        onClick={() => setActiveView("billings")}
                    >
                        Payments
                    </button>
                    <button
                        className={`${styles.navItem} ${
                            activeView === "sms" ? styles.active : ""
                        }`}
                        onClick={() => setActiveView("sms")}
                    >
                        Send Bills
                    </button>

                    {/*<button
                        className={`${styles.navItem} ${
                            activeView === "ebills" ? styles.active : ""
                        }`}
                        onClick={() => setActiveView("ebills")}
                    >
                        E-Bills
                    </button>*/}
                    
                    <button
                        className={`${styles.navItem} ${
                            activeView === "users" ? styles.active : ""
                        }`}
                        onClick={() => setActiveView("users")}
                    >
                        Registered Customers
                    </button>
                    
                    {/*<button
                        className={`${styles.navItem} ${
                            activeView === "field" ? styles.active : ""
                        }`}
                        onClick={() => setActiveView("field")}
                    >
                        Add readings
                    </button>*/}

                    <button
                        className={`${styles.navItem} ${
                            activeView === "regw" ? styles.active : ""
                        }`}
                        onClick={() => setActiveView("regw")}
                    >
                        System users
                    </button>
                    {/* ====================================================
                        CHANGE PASSWORD
                    ==================================================== */}
                    <button
                        className={styles.navItem}
                        onClick={openPasswordModal}
                    >
                        Change Password
                    </button>
                </nav>
            </aside>
            {/* ============================================================
                TOGGLE BUTTON
            ============================================================ */}
            <button
                className={`${styles.toggleBtn} ${
                    sidebarOpen ? "" : styles.toggleBtnCollapsed
                }`}
                onClick={() => setSidebarOpen((prev) => !prev)}
                title={
                    sidebarOpen
                        ? "Hide sidebar"
                        : "Show sidebar"
                }
            >
                {sidebarOpen ? "‹" : "›"}
            </button>
            {/* ============================================================
                MAIN CONTENT
            ============================================================ */}
            <main
                className={`${styles.content} ${
                    sidebarOpen ? "" : styles.contentExpanded
                }`}
            >
                {renderContent()}
            </main>
            {/* ============================================================
                CHANGE PASSWORD MODAL
            ============================================================ */}
            {showPasswordModal && (
                <div
                    className={styles.passwordModalOverlay}
                    onClick={closePasswordModal}
                >
                    <div
                        className={styles.passwordModal}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className={styles.passwordModalHeader}>
                            <h2>Change Password</h2>
                            <button
                                type="button"
                                className={styles.closeModalButton}
                                onClick={closePasswordModal}
                                disabled={changingPassword}
                            >
                                ×
                            </button>
                        </div>
                        <p className={styles.passwordModalDescription}>
                            Enter your current password and choose a new password.
                        </p>
                        <form
                            onSubmit={handleChangePassword}
                            className={styles.passwordForm}
                        >
                            {/* Current password */}
                            <label>
                                Current Password
                            </label>
                            <input
                                type="password"
                                value={currentPassword}
                                onChange={(e) =>
                                    setCurrentPassword(e.target.value)
                                }
                                placeholder="Enter current password"
                                disabled={changingPassword}
                                autoComplete="current-password"
                            />
                            {/* New password */}
                            <label>
                                New Password
                            </label>
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) =>
                                    setNewPassword(e.target.value)
                                }
                                placeholder="Enter new password"
                                disabled={changingPassword}
                                autoComplete="new-password"
                            />
                            {/* Buttons */}
                            <div className={styles.passwordModalActions}>
                                <button
                                    type="button"
                                    className={styles.cancelPasswordButton}
                                    onClick={closePasswordModal}
                                    disabled={changingPassword}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className={styles.changePasswordButton}
                                    disabled={changingPassword}
                                >
                                    {changingPassword
                                        ? "Changing..."
                                        : "Change Password"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
export default Dashboard;