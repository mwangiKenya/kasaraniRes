import { useEffect, useState } from "react";
import styles from "../CssFiles/Readings.module.css";
import mainUrl from "../../api";
function LiveRead(props){
    const [data, setData] = useState([]);
    useEffect(() =>{
        getData();
    }, []);
    const getData = async () => {
        const agency = localStorage.getItem('agency');
        const res = await fetch(`${mainUrl}live-readings/?agency=${agency}`);
        const result = await res.json();
        setData(result);
    }
    return(
        <>
           <div className={styles.tableContainer}>
              <div className={styles.dataUpload}>
                <h3>Live billing data</h3>
                <button onClick={() => props.setActiveView('readings')}>Draft bill data</button>
              </div>
              <table className={styles.readingsTable}>
                <thead>
                    <tr>
                        <th>User Date</th>
                        <th colSpan={2}>Prev Read</th>
                        <th colSpan={2}>Cur Read</th>
                    </tr>
                    <tr>
                        <th>Name</th>
                        <th>User</th>
                        <th>Sup</th>
                        <th>User</th>
                        <th>Sup</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map(dat => (
                        <tr key={dat.id}>
                            <td>{dat.fname}</td>
                            <td>{dat.prev_user}</td>
                            <td>{dat.prev_sup}</td>
                            <td>{dat.cur_user}</td>
                            <td>{dat.cur_sup}</td>
                        </tr>
                    ))}
                </tbody>
              </table>
           </div>
        </>
    );
}

export default LiveRead;