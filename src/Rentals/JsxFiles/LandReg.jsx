import { useState } from "react";
import { toast } from 'react-toastify';
import styles from '../CssFiles/LandReg.module.css';
import mainUrl from '../../api';
import { useNavigate } from "react-router-dom";

function LandReg() {
    const [active, setActive] = useState('register');
    const [userEmail, setUserEmail] = useState('');

    const renderContent = () => {
        switch (active) {
            case 'login':
                return <Login active={active} setActive={setActive} setUserEmail={setUserEmail} />;
            case 'register':
                return <Register active={active} setActive={setActive} />;
            case 'verif':
                return <Verif active={active} setActive={setActive} userEmail={userEmail} />;
            default:
                return <Register active={active} setActive={setActive} setUserEmail={setUserEmail} />;
        }
    };

    return (
        <div className={styles.wrapper}>
            {renderContent()}
        </div>
    );
}

export default LandReg;

function Register(props) {
    const [data, setData] = useState({
        fname: '', sname: '', id_num: '', phone: '', email: '', gender: ''
    });

    const handleChange = (e) => {
        setData({ ...data, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!data.fname || !data.sname || !data.id_num || !data.phone || !data.email || !data.gender) {
            toast.info('All fields are required to proceed');
        } else {
            try {
                const res = await fetch(`${mainUrl}land-register/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data),
                });
                const result = await res.json();
                if (res.ok) {
                    toast.success(result.message);
                    setData({ fname: '', sname: '', id_num: '', phone: '', email: '', gender: '' });
                    props.setActive('login');
                } else {
                    toast.error(result.message);
                }
            } catch (err) {
                console.log('Failed to register: ', err);
                toast.error('Failed to create your account. Please try again');
            }
        }
    };

    return (
        <div className={styles.card}>
            <h2 className={styles.title}>Registration module</h2>
            <div className={styles.body}>
                <form onSubmit={handleSubmit} className={styles.form}>
                    <input
                        type="text"
                        name="fname"
                        id="fname"
                        placeholder="First Name"
                        value={data.fname}
                        onChange={handleChange}
                        className={styles.input}
                    />
                    <input
                        type="text"
                        name="sname"
                        id="sname"
                        placeholder="Last Name"
                        value={data.sname}
                        onChange={handleChange}
                        className={styles.input}
                    />
                    <input
                        type="text"
                        name="id_num"
                        id="id_num"
                        placeholder="ID Number"
                        value={data.id_num}
                        onChange={handleChange}
                        className={styles.input}
                    />
                    <input
                        type="tel"
                        name="phone"
                        id="phone"
                        placeholder="Phone Number (254...)"
                        value={data.phone}
                        onChange={handleChange}
                        className={styles.input}
                    />
                    <input
                        type="email"
                        name="email"
                        id="email"
                        placeholder="Email Address"
                        value={data.email}
                        onChange={handleChange}
                        className={styles.input}
                    />
                    <select
                        name="gender"
                        id="gender"
                        value={data.gender}
                        onChange={handleChange}
                        className={styles.input}
                    >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                    </select>
                    <input type="submit" value="Register" className={styles.submitBtn} />
                </form>
                <button onClick={() => props.setActive('login')} className={styles.switchBtn}>
                    Go to Login
                </button>
            </div>
        </div>
    );
}

function Login(props) {
    const [data, setData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setData({ ...data, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (loading) return;
        if (!data.email || !data.password) {
            toast.info('All fields are required');
        } else {
            setLoading(true);
            try {
                const res = await fetch(`${mainUrl}land-login/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data),
                });
                const result = await res.json();
                if (res.ok) {
                    toast.success(result.message || 'Check your phone for OTP');
                    props.setUserEmail(result.email || data.email);
                    setData({ email: '', password: '' });
                    props.setActive('verif');
                } else {
                    toast.error(result.message || 'Invalid credentials');
                }
            } catch (err) {
                console.log('Failed to login: ', err);
                toast.error('Failed to log in');
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <div className={styles.card}>
            <h3 className={styles.title}>Login to Continue</h3>
            <div className={styles.body}>
                <form onSubmit={handleSubmit} className={styles.form}>
                    <input
                        type="email"
                        name="email"
                        id="email"
                        placeholder="Email Address"
                        value={data.email}
                        onChange={handleChange}
                        disabled={loading}
                        className={styles.input}
                    />
                    <input
                        type="password"
                        name="password"
                        id="password"
                        placeholder="Password"
                        value={data.password}
                        onChange={handleChange}
                        disabled={loading}
                        className={styles.input}
                    />
                    <input
                        type="submit"
                        value={loading ? "Loading..." : "Let me in →"}
                        disabled={loading}
                        className={styles.submitBtn}
                    />
                </form>
                <button
                    onClick={() => props.setActive('register')}
                    disabled={loading}
                    className={styles.switchBtn}
                >
                    Create account
                </button>
            </div>
        </div>
    );
}

function Verif(props) {
    const [otp, setOtp] = useState('');
    const navigate = useNavigate();

    const handleVerify = async (e) => {
        e.preventDefault();
        if (!otp) {
            toast.info('Please enter the OTP');
            return;
        }
        try {
            const res = await fetch(`${mainUrl}verify-land-otp/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: props.userEmail, otp }),
            });
            const result = await res.json();
            if (res.ok) {
                toast.success(result.message || 'Login successful');
                localStorage.setItem('landlord', result.user_id);
                setOtp('');
                navigate('/LandDash');
            } else {
                toast.error(result.message || 'Invalid or expired OTP');
            }
        } catch (err) {
            console.log('OTP verification error: ', err);
            toast.error('Failed to verify OTP');
        }
    };

    return (
        <div className={styles.card}>
            <h4 className={styles.subtitle}>We have sent an OTP to your phone</h4>
            <form onSubmit={handleVerify} className={styles.form}>
                <input
                    type="number"
                    name="otp"
                    id="otp"
                    placeholder="Enter the OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className={`${styles.input} ${styles.otpInput}`}
                />
                <input type="submit" value="Verify" className={styles.submitBtn} />
            </form>
            <button onClick={() => props.setActive('login')} className={styles.switchBtn}>
                Back to Login
            </button>
        </div>
    );
}