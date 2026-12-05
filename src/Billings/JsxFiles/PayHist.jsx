import { useEffect, useState } from "react";
import mainUrl from "../../api";
import styles from "../CssFiles/Billings.module.css";

function PayHist(props){
    const [data, setData] = useState([]);
    const agency = localStorage.getItem('agency');
    useEffect(() => {
        getData();
    }, []);
    const getData = async () =>{
        try{
            const res = await fetch(`${mainUrl}pay-hist-data/?agency=${agency}`);
            const result = await res.json();
            setData(result);
        }
        catch(err){
            console.log('Failed to get payments: ', err);
        }
    };
    return(
        <>
          <div className={styles.mainDiv}>
            <div className={styles.dataUploada}>
                <h3>Payment History</h3>
                <button onClick={() => props.setActiveView('analytics')}>Back</button>
                <button onClick={() => props.setActiveView('hist')}>Readings Hist</button>
            </div>
            <table className={styles.billingTable}>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Bill</th>
                        <th>Paid</th>
                        <th>Bal</th>
                        <th>Month</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map(dat => (
                        <tr key={dat.id}>
                            <td>{dat.fname || '-'}</td>
                            <td>{dat.bill || '-'}</td>
                            <td>{dat.paid || '-'}</td>
                            <td>{(dat.bill || 0) - (dat.paid || 0)}</td>
                            <td>{dat.month ? dat.month.slice(0, 10) : '-'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
        </>
    );
}

export default PayHist;