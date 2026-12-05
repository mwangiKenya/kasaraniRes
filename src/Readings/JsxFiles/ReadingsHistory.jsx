import { useEffect, useState } from "react";
import styles from "../CssFiles/Readings.module.css";
import mainUrl from "../../api";
function ReadingsHistory(props){
  const [data,setData] = useState([]);
  const agency = localStorage.getItem('agency');
  useEffect(() => {
    getData();
  },[]);
  const getData = async () => {
    const res = await fetch(`${mainUrl}readings-hist/?agency=${agency}`);
    const result = await res.json();
    setData(result);
  };
  return(
    <>
       <div className={styles.tableContainer}>
        <div className={styles.dataUpload}>
          <h2>readings History</h2>
          <button onClick={() => props.setActiveView('analytics')}>Back</button>
          <button onClick={() => props.setActiveView('payhist')}>Payments Hist</button>
        </div>
        <table className={styles.readingsTable}>
          <thead>
            <tr>
              <th>User</th>
              <th colSpan={2}>Prev read</th>
              <th colSpan={3}>Cur read</th>
            </tr>
            <th>Name</th>
            <th>User</th>
            <th>Sup</th>
            <th>User</th>
            <th>Sup</th>
            <th>Month</th>
          </thead>
          <tbody>
            {data.map(dat => (
              <tr key={dat.id}>
                <td>{dat.fname || '-'}</td>
                <td>{dat.prev_user || '-'}</td>
                <td>{dat.prev_sup || '-'}</td>
                <td>{dat.cur_user || '-'}</td>
                <td>{dat.cur_sup || '-'}</td>
                <td>{dat.month ? dat.month.slice(0, 10) : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
       </div>
    </>
  );
}

export default ReadingsHistory;