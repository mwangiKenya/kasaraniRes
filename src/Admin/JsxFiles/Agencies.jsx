import { useEffect, useState } from 'react';
import styles from '../CssFiles/Agencies.module.css';
import mainUrl from '../../api';
import {toast} from 'react-toastify';
function Agencies(){
    return(
        <>
           <h2 className={styles.AgenciesH1}>Manage the Agencies on this page</h2>
           <Demo/>
        </>
    );
}

export default Agencies;


{/*======fetch the agencies demo acc from the database & display=======*/}
function Demo(){
    const [data, setData] = useState([]);
    const [sms, setSms] = useState('');
    useEffect(()=>{
        getData();
    },[]);
    const getData = async () => {
        const res = await fetch(`${mainUrl}read_demo_acc/`);
        const result = await res.json();
        setData(result);
    }
    
    const handleApprove = async (dat) => {
    try {
        const res = await fetch(`${mainUrl}upprove_demo_acc/${dat.id}/`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'approved' })
        });
        if (res.ok) {
            setData((prevData) =>
                prevData.map((item) =>
                    item.id === dat.id ? { ...item, status: 'approved' } : item
                )
            );
            toast.success(`Account approved successfully`);
            setSms(`Dear ${dat.name}, your active account
                    with AquaLedger has been created. Please
                    login with:
                    Username: ${dat.email} and Password:Qld9t.
                    Change your password immidiately you login.`);
        }
    } catch (error) {
        toast.error('Failed to approve account');
    }
};


        const handleReject = async (dat) => {
            try {
                const res = await fetch(`${mainUrl}reject_demo_acc/${dat.id}/`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: 'rejected' })
                });
                if (res.ok) {
                    setData((prevData) =>
                        prevData.map((item) =>
                            item.id === dat.id ? { ...item, status: 'rejected' } : item
                        )
                    );
                    toast.success('Request has been rejected');
                    setSms(`Dear ${dat.name}, Your Demo account request
                            with AquaLedger has been rejected. Contact
                            us on +254 705 973 203 to know the rejection
                            reason.`)
                }
            } catch (error) {
                toast.error('Failed to reject request');
            }
        };

        const handleDelete = async (dat) => {
            try {
                const res = await fetch(`${mainUrl}delete_demo_acc/${dat.id}/`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: 'deleted' })
                });
                if (res.ok) {
                    setData((prevData) =>
                        prevData.map((item) =>
                            item.id === dat.id ? { ...item, status: 'deleted' } : item
                        )
                    );
                    toast.success('Account marked as deleted successfully');
                }
            } catch (error) {
                toast.error('Failed to update status');
            }
        };

    return(
        <>
           <div className={styles.DemoAccMinDiv}>
            <h3>Demo acc</h3>
            <table className={styles.DemoAccTable}>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Phone</th>
                        <th>Email</th>
                        <th>County</th>
                        <th>Street</th>
                        <th>Status</th>
                        <th colSpan={3}>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((dat) => (
                        <tr key={dat.id}>
                            <td>{dat.name}</td>
                            <td>{dat.phone}</td>
                            <td>{dat.email}</td>
                            <td>{dat.county}</td>
                            <td>{dat.street}</td>
                            <td>{dat.status}</td>
                            <td><button onClick={() => handleApprove(dat)}>Approve</button></td>
                            <td><button onClick={() => handleReject(dat)}>Reject</button></td>
                            <td><button onClick={() => handleDelete(dat)}>Delete</button></td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div>
                <h3>Notification sent to the user:</h3>
                {sms}
            </div>
           </div>
        </>
    );
}