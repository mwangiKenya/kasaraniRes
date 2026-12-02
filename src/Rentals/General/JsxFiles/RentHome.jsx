
import { useState } from "react";
import {
    FaBars,
    FaTimes,
    FaBuilding,
    FaFileInvoiceDollar,
    FaTint,
    FaSms,
    FaUsers,
    FaChartLine,
    FaCheckCircle,
    FaArrowRight,
    FaShieldAlt,
    FaClock,
    FaMobileAlt,
    FaHome,
    FaWater
} from "react-icons/fa";
import styles from "../CssFiles/RentHome.module.css";

function RentHome() {
    const [menuOpen, setMenuOpen] = useState(false);
    const baseUrl = import.meta.env.BASE_URL;

    const features = [
        {
            icon: <FaBuilding />,
            title: "Property Management",
            description: "Organise your rental properties, buildings, units and tenants from one central platform."
        },
        {
            icon: <FaFileInvoiceDollar />,
            title: "Rent Billing",
            description: "Generate and manage tenant rent bills while keeping track of outstanding balances and payments."
        },
        {
            icon: <FaTint />,
            title: "Tenant Water Billing",
            description: "Record tenant water consumption and generate water bills alongside rent billing."
        },
        {
            icon: <FaSms />,
            title: "SMS Notifications",
            description: "Send tenants billing information, payment reminders and important account updates through SMS."
        },
        {
            icon: <FaUsers />,
            title: "Tenant Records",
            description: "Maintain organised tenant information and easily access individual tenant billing records."
        },
        {
            icon: <FaChartLine />,
            title: "Billing Overview",
            description: "Monitor billed amounts, payments and outstanding balances to understand your rental income."
        }
    ];

    const benefits = [
        "Manage multiple rental units in one system",
        "Generate rent and water bills for tenants",
        "Track payments and outstanding balances",
        "Send SMS billing notifications and reminders",
        "Access tenant billing information more easily",
        "Reduce manual billing and record-keeping"
    ];

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <nav className={styles.nav}>
                    <a href={baseUrl} className={styles.logo}>
                        <span className={styles.logoIcon}><FaBuilding /></span>
                        <span>Aqua<span>Ledger</span></span>
                    </a>

                    <div className={`${styles.navLinks} ${menuOpen ? styles.navOpen : ""}`}>
                        <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
                        <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
                        <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How It Works</a>
                        <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
                        <a href={baseUrl} className={styles.waterLink} onClick={() => setMenuOpen(false)}>
                            Water Billing
                        </a>
                        <div className={styles.mobileActions}>
                            <a href={`#/LandLogin`}>Login</a>
                            <a href={`${baseUrl}Demo`} className={styles.navButton}>Get Started</a>
                        </div>
                    </div>

                    <div className={styles.desktopActions}>
                        <a href={`${baseUrl}/#/LandLogin`} className={styles.loginLink}>Login</a>
                        <a href={`${baseUrl}Demo`} className={styles.navButton}>Get Started <FaArrowRight /></a>
                    </div>

                    <button
                        className={styles.menuButton}
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Toggle navigation"
                    >
                        {menuOpen ? <FaTimes /> : <FaBars />}
                    </button>
                </nav>
            </header>

            <main>
                <section className={styles.hero} id="home">
                    <div className={styles.heroOverlay}></div>
                    <div className={styles.heroContent}>
                        <div className={styles.heroText}>
                            <span className={styles.eyebrow}>
                                <FaBuilding /> AQUALEDGER RENTAL MANAGEMENT
                            </span>
                            <h1>
                                Smarter Rental Management.
                                <span> Simpler Tenant Billing.</span>
                            </h1>
                            <p>
                                Take control of your rental properties with a smarter way to manage
                                tenants, rent billing, water billing and SMS notifications.
                                Everything you need to simplify rental operations in one system.
                            </p>

                            <div className={styles.heroButtons}>
                                <a href={`/#/Rdemo`} className={styles.primaryButton}>
                                    Get Started <FaArrowRight />
                                </a>
                                <a href="#features" className={styles.secondaryButton}>
                                    Explore Features
                                </a>
                            </div>

                            <div className={styles.heroHighlights}>
                                <span><FaCheckCircle /> Rent Billing</span>
                                <span><FaCheckCircle /> Water Billing</span>
                                <span><FaCheckCircle /> SMS Notifications</span>
                            </div>
                        </div>
                    </div>

                    <div className={styles.heroBottom}>
                        <div>
                            <span className={styles.heroBottomIcon}><FaBuilding /></span>
                            <span>Property Management</span>
                        </div>
                        <div>
                            <span className={styles.heroBottomIcon}><FaFileInvoiceDollar /></span>
                            <span>Tenant Billing</span>
                        </div>
                        <div>
                            <span className={styles.heroBottomIcon}><FaSms /></span>
                            <span>Tenant Communication</span>
                        </div>
                    </div>
                </section>

                <section className={styles.intro} id="about">
                    <div className={styles.sectionLabel}>RENTAL MANAGEMENT MODULE</div>
                    <div className={styles.introContent}>
                        <div>
                            <h2>
                                Manage your rentals.
                                <span> Stay on top of every bill.</span>
                            </h2>
                        </div>
                        <div className={styles.introDescription}>
                            <p>
                                AquaLedger Rental Management helps landlords and property managers
                                simplify the everyday work of managing rental properties. From
                                tenant records to rent and water billing, the platform brings
                                essential billing activities together.
                            </p>
                            <p>
                                Generate bills, monitor tenant balances and communicate with tenants
                                through SMS, without relying on scattered manual records.
                            </p>
                            <a href={`${baseUrl}Demo`} className={styles.textLink}>
                                Discover AquaLedger <FaArrowRight />
                            </a>
                        </div>
                    </div>
                </section>

                <section className={styles.features} id="features">
                    <div className={styles.sectionHeading}>
                        <div className={styles.sectionLabel}>WHAT YOU CAN DO</div>
                        <h2>Everything you need to manage tenant billing</h2>
                        <p>
                            Practical tools designed to make rental billing and tenant
                            management easier, more organised and more efficient.
                        </p>
                    </div>

                    <div className={styles.featureGrid}>
                        {features.map((feature, index) => (
                            <div className={styles.featureCard} key={index}>
                                <div className={styles.featureIcon}>{feature.icon}</div>
                                <h3>{feature.title}</h3>
                                <p>{feature.description}</p>
                                <span className={styles.featureNumber}>0{index + 1}</span>
                            </div>
                        ))}
                    </div>
                </section>

                <section className={styles.modules}>
                    <div className={styles.modulesContent}>
                        <div className={styles.sectionLabel}>ONE PLATFORM, DIFFERENT MODULES</div>
                        <h2>
                            More than rental management.
                            <span> One connected system.</span>
                        </h2>
                        <p>
                            AquaLedger brings different business management modules together
                            under one platform. Choose the module that fits your operations
                            while keeping your services within the same system.
                        </p>
                    </div>

                    <div className={styles.moduleGrid}>
                        <div className={styles.moduleCard}>
                            <div className={styles.moduleIcon}><FaWater /></div>
                            <span className={styles.moduleTag}>WATER BILLING MODULE</span>
                            <h3>Water Billing</h3>
                            <p>
                                Manage water consumption, generate customer bills, track payments
                                and send billing notifications.
                            </p>
                            <a href={baseUrl}>Explore Water Billing <FaArrowRight /></a>
                        </div>

                        <div className={`${styles.moduleCard} ${styles.activeModule}`}>
                            <div className={styles.moduleIcon}><FaBuilding /></div>
                            <span className={styles.moduleTag}>RENTAL MANAGEMENT MODULE</span>
                            <h3>Rental Management</h3>
                            <p>
                                Manage rental properties, tenant records, rent billing,
                                tenant water billing and SMS notifications.
                            </p>
                            <a href="#features">Explore Rental Management <FaArrowRight /></a>
                        </div>
                    </div>
                </section>

                <section className={styles.benefits}>
                    <div className={styles.benefitsImage}>
                        <div className={styles.imageBadge}>
                            <FaShieldAlt />
                            <div>
                                <strong>Organised operations</strong>
                                <span>One central platform</span>
                            </div>
                        </div>
                    </div>

                    <div className={styles.benefitsContent}>
                        <div className={styles.sectionLabel}>WHY AQUALEDGER?</div>
                        <h2>Spend less time on paperwork. Manage with confidence.</h2>
                        <p>
                            Simplify routine rental billing activities and have a clearer view
                            of tenant accounts and payment records.
                        </p>

                        <div className={styles.benefitList}>
                            {benefits.map((benefit, index) => (
                                <div key={index}>
                                    <FaCheckCircle />
                                    <span>{benefit}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className={styles.workflow} id="how-it-works">
                    <div className={styles.sectionHeading}>
                        <div className={styles.sectionLabel}>GETTING STARTED</div>
                        <h2>Simple steps. Better rental management.</h2>
                        <p>Get your rental billing operations organised with AquaLedger.</p>
                    </div>

                    <div className={styles.steps}>
                        <div className={styles.step}>
                            <span className={styles.stepNumber}>01</span>
                            <div className={styles.stepIcon}><FaBuilding /></div>
                            <h3>Set Up Your Property</h3>
                            <p>Organise your rental properties, units and tenant records.</p>
                        </div>
                        <div className={styles.step}>
                            <span className={styles.stepNumber}>02</span>
                            <div className={styles.stepIcon}><FaFileInvoiceDollar /></div>
                            <h3>Manage Your Bills</h3>
                            <p>Generate rent and water bills and keep track of tenant balances.</p>
                        </div>
                        <div className={styles.step}>
                            <span className={styles.stepNumber}>03</span>
                            <div className={styles.stepIcon}><FaSms /></div>
                            <h3>Notify Your Tenants</h3>
                            <p>Send billing information and reminders through SMS.</p>
                        </div>
                        <div className={styles.step}>
                            <span className={styles.stepNumber}>04</span>
                            <div className={styles.stepIcon}><FaChartLine /></div>
                            <h3>Monitor Your Records</h3>
                            <p>Review payments, outstanding balances and billing activity.</p>
                        </div>
                    </div>
                </section>

                <section className={styles.cta}>
                    <div className={styles.ctaContent}>
                        <span className={styles.ctaEyebrow}>READY TO SIMPLIFY YOUR RENTALS?</span>
                        <h2>Bring your rental management into one system.</h2>
                        <p>
                            Make tenant billing easier with AquaLedger Rental Management.
                            Get started and take a more organised approach to your rental operations.
                        </p>
                        <a href={`${baseUrl}Demo`} className={styles.ctaButton}>
                            Get Started Today <FaArrowRight />
                        </a>
                    </div>
                </section>
            </main>

            <footer className={styles.footer}>
                <div className={styles.footerMain}>
                    <div className={styles.footerBrand}>
                        <a href={baseUrl} className={styles.logo}>
                            <span className={styles.logoIcon}><FaBuilding /></span>
                            <span>Aqua<span>Ledger</span></span>
                        </a>
                        <p>
                            Smarter business management through organised billing,
                            reliable records and better communication.
                        </p>
                    </div>

                    <div className={styles.footerColumn}>
                        <h4>Explore</h4>
                        <a href="#home">Home</a>
                        <a href="#features">Features</a>
                        <a href="#how-it-works">How It Works</a>
                        <a href="#about">About</a>
                    </div>

                    <div className={styles.footerColumn}>
                        <h4>Modules</h4>
                        <a href={baseUrl}>Water Billing</a>
                        <a href="#features">Rental Management</a>
                    </div>

                    <div className={styles.footerColumn}>
                        <h4>Get Started</h4>
                        <a href={`${baseUrl}Workers`}>Login</a>
                        <a href={`${baseUrl}Demo`}>Request Access</a>
                    </div>
                </div>

                <div className={styles.footerBottom}>
                    <span>© {new Date().getFullYear()} AquaLedger. All rights reserved.</span>
                    <span>Smarter billing. Better management.</span>
                </div>
            </footer>
        </div>
    );
}

export default RentHome;