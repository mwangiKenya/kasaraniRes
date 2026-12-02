import { useState } from 'react';
import styles from '../CssFiles/Demo.module.css';
import mainUrl from '../../api';
import { toast } from 'react-toastify';
const KENYAN_COUNTIES = [
  'Baringo', 'Bomet', 'Bungoma', 'Busia', 'Elgeyo-Marakwet', 'Embu', 'Garissa',
  'Homa Bay', 'Isiolo', 'Kajiado', 'Kakamega', 'Kericho', 'Kiambu', 'Kilifi',
  'Kirinyaga', 'Kisii', 'Kisumu', 'Kitui', 'Kwale', 'Laikipia', 'Lamu', 'Machakos',
  'Makueni', 'Mandera', 'Marsabit', 'Meru', 'Migori', 'Mombasa', 'Murang\'a',
  'Nairobi', 'Nakuru', 'Nandi', 'Narok', 'Nyamira', 'Nyandarua', 'Nyeri',
  'Samburu', 'Siaya', 'Taita-Taveta', 'Tana River', 'Tharaka-Nithi', 'Trans Nzoia',
  'Turkana', 'Uasin Gishu', 'Vihiga', 'Wajir', 'West Pokot'
];
function Demo() {
  const [formData, setFormData] = useState({
    businessName: '',
    phone: '',
    email: '',
    county: '',
    address: ''
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };
  const validate = () => {
    const newErrors = {};
    if (!formData.businessName.trim()) {
      newErrors.businessName = 'Business name is required';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[0-9+\s()-]{9,15}$/.test(formData.phone.trim())) {
      newErrors.phone = 'Enter a valid phone number';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Business email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Enter a valid email address';
    }
    if (!formData.county) {
      newErrors.county = 'Please select a county';
    }
    if (!formData.address.trim()) {
      newErrors.address = 'Physical address is required';
    }
    return newErrors;
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    else{
        try{
            const res = await fetch(`${mainUrl}create_demo_acc/`,{
                method:"POST",
                headers:{"Content-Type":"application/json"},
                body: JSON.stringify(formData),
            });
            const data = await res.json()
            if(res.ok){
                setSubmitted(true);
            }
            else{
                toast.error(`Can't reqister your account now. Contact our support team`);
            }
        }
        catch(err){
            console.log('Failed to create demo: ', e);
            toast.error(`Failed to submit your demo request`)
        }
    }
  };
  if (submitted) {
    return (
      <section className={styles.wrapper}>
        <div className={styles.card}>
          <div className={styles.successBox}>
            <div className={styles.checkIcon}>✓</div>
            <h2 className={styles.title}>Demo Request Received</h2>
            <p className={styles.subtitle}>
              Thank you, <strong>{formData.businessName}</strong>. Our team will reach out via{' '}
              <strong>{formData.email}</strong> or <strong>{formData.phone}</strong> shortly to set up your account.
            </p>
            <button
              type="button"
              className={styles.submitBtn}
              onClick={() => {
                setSubmitted(false);
                setFormData({
                  businessName: '',
                  phone: '',
                  email: '',
                  county: '',
                  address: ''
                });
              }}
            >
              Submit Another Request
            </button>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className={styles.wrapper}>
      <div className={styles.card}>
        <header className={styles.header}>
          <span className={styles.badge}>Tell us about your business</span>
          <h1 className={styles.title}>Request a Demo Account</h1>
          <p className={styles.subtitle}>
            Enter your business details below and we will provision your tailored demo environment.
          </p>
        </header>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.fieldGroup}>
            <label htmlFor="businessName" className={styles.label}>
              Business Name <span className={styles.req}>*</span>
            </label>
            <input
              id="businessName"
              name="businessName"
              type="text"
              autoComplete="organization"
              placeholder="e.g. Savannah Logistics Ltd"
              value={formData.businessName}
              onChange={handleChange}
              className={`${styles.input} ${errors.businessName ? styles.inputError : ''}`}
            />
            {errors.businessName && <span className={styles.errorText}>{errors.businessName}</span>}
          </div>
          <div className={styles.row}>
            <div className={styles.fieldGroup}>
              <label htmlFor="phone" className={styles.label}>
                Phone Number <span className={styles.req}>*</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="e.g. 0712 345 678"
                value={formData.phone}
                onChange={handleChange}
                className={`${styles.input} ${errors.phone ? styles.inputError : ''}`}
              />
              {errors.phone && <span className={styles.errorText}>{errors.phone}</span>}
            </div>
            <div className={styles.fieldGroup}>
              <label htmlFor="email" className={styles.label}>
                Business Email <span className={styles.req}>*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="info@yourbusiness.co.ke"
                value={formData.email}
                onChange={handleChange}
                className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
              />
              {errors.email && <span className={styles.errorText}>{errors.email}</span>}
            </div>
          </div>
          <div className={styles.row}>
            <div className={styles.fieldGroup}>
              <label htmlFor="county" className={styles.label}>
                County <span className={styles.req}>*</span>
              </label>
              <select
                id="county"
                name="county"
                value={formData.county}
                onChange={handleChange}
                className={`${styles.input} ${styles.select} ${errors.county ? styles.inputError : ''}`}
              >
                <option value="">Select county...</option>
                {KENYAN_COUNTIES.map((county) => (
                  <option key={county} value={county}>
                    {county}
                  </option>
                ))}
              </select>
              {errors.county && <span className={styles.errorText}>{errors.county}</span>}
            </div>
            <div className={styles.fieldGroup}>
              <label htmlFor="address" className={styles.label}>
                Physical Address <span className={styles.req}>*</span>
              </label>
              <input
                id="address"
                name="address"
                type="text"
                autoComplete="street-address"
                placeholder="Building, Street / Town"
                value={formData.address}
                onChange={handleChange}
                className={`${styles.input} ${errors.address ? styles.inputError : ''}`}
              />
              {errors.address && <span className={styles.errorText}>{errors.address}</span>}
            </div>
          </div>
          <button type="submit" className={styles.submitBtn}>
            Request Demo Account →
          </button>
        </form>
      </div>
    </section>
  );
}
export default Demo;