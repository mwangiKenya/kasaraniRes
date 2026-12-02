import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../../../Users/CssFiles/Workers.module.css';
import { toast } from 'react-toastify';
import mainUrl from '../../../api';

function LandLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      toast.info('Please fill all details to login');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${mainUrl}landlord-login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: username,
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(`You are logged in as ${data.landlord['fname']}`);        
        // Save landlord info/token to localStorage for other requests
        localStorage.setItem('landlord', JSON.stringify(data.landlord));
        navigate('/LandDashboard'); 
      } else {
        toast.error(data.error || 'Invalid email or password');
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <main className={styles.formSide} style={{ marginTop: "60px" }}>
        <div className={styles.card}>
          <h1 className={styles.title}>Login</h1>
          <p className={styles.subtitle}>Enter your login credentials to continue.</p>

          <form className={styles.form} onSubmit={handleLogin}>
            <div className={styles.field}>
              <label className={styles.label}>Email</label>
              <div className={styles.inputWrap}>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={styles.input}
                  style={{ paddingLeft: "16px" }}
                  disabled={loading}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Password</label>
              <div className={styles.inputWrap}>
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={styles.input}
                  style={{ paddingLeft: "16px" }}
                  disabled={loading}
                />
              </div>
            </div>

            <button 
              type="submit" 
              className={styles.button} 
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default LandLogin;