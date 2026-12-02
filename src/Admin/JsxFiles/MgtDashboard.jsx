
import { useState } from 'react';
import styles from '../CssFiles/MgtDashboard.module.css';
import Agencies from './Agencies';
import Subscriptions from './Subscription';
import Plot from './Plot';
function MgtDashboard(){
    const [activePage, setActivePage] = useState('agencies');
    const renderContent = () => {
        switch(activePage){
            case 'agencies':
                return <Agencies />;
            case 'subscriptions':
                return <Subscriptions />;
            case 'plot':
                return <Plot/>;
            default:
                return <Agencies />;
        }
    };
    return(
        <div className={styles.dashboard}>
            <nav>
                <button
                onClick={() => setActivePage('agencies')}>Agencies</button>
                <button
                onClick={() => setActivePage('subscriptions')}>Subscriptions</button>
                <button
                onClick={() => setActivePage('plot')}>Plots</button>
            </nav>
            <main className={styles.AdminmainContent}>
                <section className={styles.pageContent} key={activePage}>
                    {renderContent()}
                </section>
            </main>
        </div>
    );
}
export default MgtDashboard;