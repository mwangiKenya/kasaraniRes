import { useState } from "react";
import { toast } from "react-toastify";
import styles from '../../Users/CssFiles/Demo.module.css';
import mainUrl from "../../api";

function LandReg() {
    const [data, setData] = useState({
        fname: '', sname: '', id_num: '', phone: '', email: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        // Strip any non-digit characters if typing in the phone field
        if (name === "phone") {
            const digitsOnly = value.replace(/\D/g, '');
            setData({ ...data, phone: digitsOnly });
            return;
        }
        setData({ ...data, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Check all field data
        if (!data.fname || !data.sname || !data.phone || !data.id_num || !data.email) {
            toast.info('All fields are required to proceed');
            return;
        }

        // Enforce 2547xxxxxxxx or 2541xxxxxxxx (12 digits total)
        const kenyanPhoneRegex = /^254[17]\d{8}$/;
        if (!kenyanPhoneRegex.test(data.phone)) {
            toast.error('Phone must be 12 digits starting with 2547 or 2541 (e.g. 254712345678)');
            return;
        }

        try {
            const res = await fetch(`${mainUrl}landlord-reg/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (res.ok) {
                toast.success('Success. Check your phone for login details');
                setData({ fname: '', sname: '', id_num: '', phone: '', email: '' });
            } else {
                toast.error(result.message || 'Failed. Please try again');
            }
        } catch (err) {
            console.log(err);
            toast.error('Failed to register. Try again');
        }
    };

    return (
        <div className={styles.demoPage}>
            <h3 className={styles.pageTitle}>Create your account</h3>
            <div className={styles.formPanel}>
                <form onSubmit={handleSubmit} className={styles.demoForm}>
                    <input
                        type="text"
                        name="fname"
                        id="fname"
                        placeholder="First Name"
                        value={data.fname}
                        onChange={handleChange}
                        className={styles.formControl}
                    />
                    <input
                        type="text"
                        name="sname"
                        id="sname"
                        placeholder="Last Name"
                        value={data.sname}
                        onChange={handleChange}
                        className={styles.formControl}
                    />
                    <input
                        type="text"
                        name="id_num"
                        id="id_num"
                        placeholder="ID Number"
                        value={data.id_num}
                        onChange={handleChange}
                        className={styles.formControl}
                    />
                    <input
                        type="tel"
                        name="phone"
                        id="phone"
                        placeholder="Phone (2547XXXXXXXX or 2541XXXXXXXX)"
                        maxLength={12}
                        value={data.phone}
                        onChange={handleChange}
                        className={styles.formControl}
                    />
                    <input
                        type="email"
                        name="email"
                        id="email"
                        placeholder="Email Address"
                        value={data.email}
                        onChange={handleChange}
                        className={styles.formControl}
                    />
                    <input type="submit" value="Register" />
                </form>
            </div>
        </div>
    );
}

export default LandReg;