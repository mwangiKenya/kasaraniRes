
import { useState } from "react";
import styles from "../CssFiles/WaterHome.module.css";

const features = [
    {
        icon: "◷",
        title: "Smart Water Billing",
        description: "Generate accurate water bills automatically using meter readings, rates and previous outstanding balances."
    },
    {
        icon: "♙",
        title: "Customer Management",
        description: "Manage customer accounts, meter numbers, plots, zones and customer billing information in one place."
    },
    {
        icon: "↗",
        title: "Payment Tracking",
        description: "Record payments, monitor outstanding balances and track paid, partially paid and unpaid bills."
    },
    {
        icon: "✉",
        title: "Automated SMS",
        description: "Keep customers informed through billing notifications, payment reminders and important service updates."
    },
    {
        icon: "▥",
        title: "Business Analytics",
        description: "Understand your agency's performance through financial reports, collection summaries and useful insights."
    },
    {
        icon: "♧",
        title: "Multi-Agency Support",
        description: "Run your water business independently with your own customers, users, billing records and business data."
    }
];

const steps = [
    {
        number: "01",
        title: "Create your agency account",
        description: "Register your water supply agency and set up your business profile."
    },
    {
        number: "02",
        title: "Manage your operations",
        description: "Add customers, record meter readings, generate bills and manage payments."
    },
    {
        number: "03",
        title: "Monitor your growth",
        description: "Access reports, track collections and make better business decisions."
    }
];

function WaterHome() {
    const [menuOpen, setMenuOpen] = useState(false);
    const baseUrl = import.meta.env.BASE_URL;

    const closeMenu = () => setMenuOpen(false);

    return (
        <main className={styles.home}>
            <header className={styles.header}>
                <div className={styles.navContainer}>
                    <a href={baseUrl} className={styles.logo} onClick={closeMenu}>
                        <span className={styles.logoIcon}>A</span>
                        <span>Aqua<span>Ledger</span></span>
                    </a>

                    <button
                        className={styles.menuToggle}
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Toggle navigation"
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? "✕" : "☰"}
                    </button>

                    <nav className={`${styles.navigation} ${menuOpen ? styles.navigationOpen : ""}`}>
                        <a href="#home" onClick={closeMenu}>Home</a>
                        <a href="#features" onClick={closeMenu}>Features</a>
                        <a href="#how-it-works" onClick={closeMenu}>How It Works</a>
                        <a href="#about" onClick={closeMenu}>About</a>

                        <div className={styles.mobileActions}>
                            <a href={`${baseUrl}login`} className={styles.loginButton}>Login</a>
                            <a href={`${baseUrl}register`} className={styles.navButton}>Get Started</a>
                        </div>
                    </nav>

                    <div className={styles.navActions}>
                        <a href={`#/Workers`} className={styles.loginButton}>Login</a>
                        <a href={`#/Demo`} className={styles.navButton}>Get Started <span>→</span></a>
                    </div>
                </div>
            </header>

            <section className={styles.hero} id="home">
                <div className={styles.heroImages}>
                    <div className={styles.heroImageOne}></div>
                    <div className={styles.heroImageTwo}></div>
                </div>

                <div className={styles.heroOverlay}></div>

                <div className={styles.heroContent}>
                    <div className={styles.heroTag}>
                        <span></span>
                        SMART WATER BUSINESS MANAGEMENT
                    </div>

                    <h1>
                        Manage Your Water Business.
                        <span> Simplify Every Drop.</span>
                    </h1>

                    <p className={styles.heroSlogan}>
                        One powerful platform. Every agency. Complete control.
                    </p>

                    <p className={styles.heroDescription}>
                        AquaLedger helps water supply agencies manage customers,
                        automate billing, track payments and grow their businesses
                        with confidence. Everything you need, all in one place.
                    </p>

                    <div className={styles.heroButtons}>
                        <a href={`#/Demo`} className={styles.primaryButton}>
                            Get Started <span>→</span>
                        </a>
                        <a href={`#/Workers`} className={styles.secondaryButton}>
                            Login now <span>→</span>
                        </a>
                    </div>

                    <div className={styles.heroTrust}>
                        <div className={styles.trustIcon}>✓</div>
                        <p>Built for modern water supply businesses</p>
                    </div>
                </div>

                <a href="#features" className={styles.scrollIndicator}>
                    <span></span>
                    Scroll to explore
                </a>
            </section>

            <section className={styles.intro} id="about">
                <div className={styles.sectionContainer}>
                    <div className={styles.introContent}>
                        <span className={styles.eyebrow}>INTRODUCING AQUALEDGER</span>
                        <h2>
                            Your entire water business,
                            <span> under one roof.</span>
                        </h2>
                        <p>
                            Managing a water supply business should not be complicated.
                            From customer registration to meter readings, billing,
                            payments and financial reporting, AquaLedger brings your
                            daily operations together in one simple, secure platform.
                        </p>
                        <a href={`#Demo`} className={styles.textLink}>
                            Get started <span>→</span>
                        </a>
                    </div>

                    <div className={styles.introVisual}>
                        <div className={styles.visualCircle}></div>
                        <div className={styles.visualCard}>
                            <div className={styles.visualCardTop}>
                                <div>
                                    <span className={styles.visualLabel}>BUSINESS MANAGEMENT</span>
                                    <h3>Everything connected.</h3>
                                </div>
                                <span className={styles.visualCheck}>✓</span>
                            </div>

                            <div className={styles.visualItems}>
                                <div><span>♙</span><p>Customers</p><b>01</b></div>
                                <div><span>▤</span><p>Water Billing</p><b>02</b></div>
                                <div><span>↗</span><p>Payments</p><b>03</b></div>
                                <div><span>▥</span><p>Analytics</p><b>04</b></div>
                            </div>
                        </div>
                        <div className={styles.floatingBadge}>
                            <span>✓</span>
                            Simplified operations
                        </div>
                    </div>
                </div>
            </section>

            <section className={styles.features} id="features">
                <div className={styles.sectionContainer}>
                    <div className={styles.sectionHeading}>
                        <span className={styles.eyebrow}>POWERFUL FEATURES</span>
                        <h2>Everything your agency needs.</h2>
                        <p>
                            Powerful tools designed to make managing your water supply
                            business easier, faster and more efficient.
                        </p>
                    </div>

                    <div className={styles.featureGrid}>
                        {features.map((feature, index) => (
                            <article className={styles.featureCard} key={feature.title}>
                                <div className={styles.featureIcon}>{feature.icon}</div>
                                <span className={styles.featureNumber}>0{index + 1}</span>
                                <h3>{feature.title}</h3>
                                <p>{feature.description}</p>
                                <a href={`#/Demo`} aria-label={`Get started with ${feature.title}`}>
                                    Explore <span>→</span>
                                </a>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className={styles.workflow} id="how-it-works">
                <div className={styles.sectionContainer}>
                    <div className={styles.sectionHeading}>
                        <span className={styles.eyebrow}>GETTING STARTED</span>
                        <h2>Simple to start. Easy to manage.</h2>
                        <p>
                            Get your agency up and running with a straightforward process.
                        </p>
                    </div>

                    <div className={styles.stepsGrid}>
                        {steps.map((step, index) => (
                            <article className={styles.stepCard} key={step.number}>
                                <div className={styles.stepNumber}>{step.number}</div>
                                {index !== 2 && <div className={styles.stepLine}></div>}
                                <h3>{step.title}</h3>
                                <p>{step.description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className={styles.cta}>
                <div className={styles.ctaContent}>
                    <span className={styles.eyebrow}>YOUR BUSINESS, YOUR CONTROL</span>
                    <h2>Ready to manage your agency smarter?</h2>
                    <p>
                        Take control of your billing, customers and payments.
                        Give your water business the management platform it deserves.
                    </p>
                    <div className={styles.ctaButtons}>
                        <a href={`#/Demo`} className={styles.ctaPrimary}>
                            Get started <span>→</span>
                        </a>
                        <a href={`#/Workers`} className={styles.ctaSecondary}>
                            Already registered? Login
                        </a>
                    </div>
                </div>
                <div className={styles.ctaDecoration}></div>
            </section>
        </main>
    );
}

export default WaterHome;