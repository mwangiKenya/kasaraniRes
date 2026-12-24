import { useState } from 'react';
import styles from '../CssFiles/LandDash.module.css';
function LandDash(){
    const [content, setContent] = useState('plot');
    const renderContent = () =>{
        switch(content){
            case 'plot':
                return <AddPlot content={content} setContent={setContent}/>;
            case 'tenant':
                return <AddTenant content={content} setContent={setContent}/>;
            case 'bill':
                return <BillTenant content={content} setContent={setContent}/>;
            default:
                return <AddPlot/>;
        };
    };
    return(
        <>
           <div className={styles.ContentDiv}>
            <div className={styles.LandNav}>
                <button onClick={() => setContent('plot')}
                    className={styles.LandNavBtn}>Plots</button>
                <button onClick={() => setContent('tenant')}
                    className={styles.LandNavBtn}>Tenants</button>
                <button onClick={() => setContent('bill')}
                    className={styles.LandNavBtn}>Bill Tenants</button>
            </div>
            <div className={styles.landCont}>
                {renderContent()}
            </div>
           </div>
        </>
    );
}

export default LandDash;

function AddPlot(props){
    return(
        <>
           <div>
             <h2>Add plot</h2>
           </div>
        </>
    );
}

function AddTenant(props){
    return(
        <>
           <h2>Add Tenant</h2>
        </>
    );
}

function BillTenant(props){
    return(
        <>
          <div>
            <h2>Bill Tenant</h2>
          </div>
        </>
    );
}