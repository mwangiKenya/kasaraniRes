import { useEffect, useState } from "react";
import mainUrl from '../../api';
import { toast } from "react-toastify";

function Plot(){
    const [activepage,setActivepage] = useState('demo');
    const renderContent = () =>{
        switch(activepage){
            case 'demo':
                return <Demo/>;
            case 'active':
                return <Active/>;
            case 'statistics':
                return <Statistics/>;
            default:
                return <Demo/>;
        }
    };
    return(
        <>
           <div>
              <h2>Plots page</h2>
              <div>
                <button
                onClick={() => setActivepage('demo')}>Demo Accounts</button>
                <button
                onClick={() => setActivepage('active')}>Active accounts</button>
                <button
                onClick={() => setActivepage('statistics')}>Statistics</button>
              </div>
              {renderContent()}
           </div>
        </>
    );
}

export default Plot;

function Demo(){
    const [data,setData] = useState([]);
    const [appbtn,setAppbtn] = useState(true);
    const [rejtbn,setRtjbtn] = useState(false);
    useEffect(()=>{
        getData();
    },[]);
    const getData = async () => {
        const res = await fetch(`${mainUrl}read-plot-demo/`);
        const result = await res.json();
        setData(result);
    }
    //handle the approve of demo account
    const handleApprove = async (dat) => {
        try{
            const res = await fetch(`${mainUrl}approve-plot-demo/${dat.id}/`,{
                method:'PATCH',
                headers:{'Content-Type':'application/json'},
                body:JSON.stringify({status:'approved'})
            });
            const data = await res.json();
            if (res.ok){
                setData((prevData)=>
                prevData.map((item) =>
                item.id === dat.id ? { ...item, status:data.message}:item
              ));
              toast.success('approved successifuly');
            }
        }
        catch(err){
            console.log(err);
            toast.error('Failed to approve account');
        }
    };
    const handleReject = async (dat) => {
        try{
            const res = await fetch(`${mainUrl}reject-plot-demo/${dat.id}/`,{
                method: 'PATCH',
                headers:{'Content-Type':'application/json'},
                body:JSON.stringify({status:'rejected'})
            });
            if(res.ok){
                setData((prevData)=>
                prevData.map((item) =>
                item.id === dat.id ? {...item,status:'rejected'}:item));
                toast.success('Account rejected');
            }
        }
        catch(err){
            console.log(err);
            toast.error('Failed to reject');
        }
    };
    return(
        <>
            <div>
                <h3>Demo accounts</h3>
                <table>
                    <thead>
                        <th>First name</th>
                        <th>Last name</th>
                        <th>Phone</th>
                        <th>Email</th>
                        <th>Gender</th>
                        <th>County</th>
                        <th>Status</th>
                        <th colSpan={3}>Actions</th>
                    </thead>
                    <tbody>
                        {data.map((dat) => (
                            <tr key={dat.id}>
                                <td>{dat.fname}</td>
                                <td>{dat.sname}</td>
                                <td>{dat.phone}</td>
                                <td>{dat.email}</td>
                                <td>{dat.gender}</td>
                                <td>{dat.county}</td>
                                <td>{dat.status}</td>
                                <td><button
                                onClick={() => handleApprove(dat)}>Approve</button></td>
                                <td><button
                                onClick={() => handleReject(dat)}>Reject</button></td>
                                <td><button>Delete</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}

function Active(){
    return(
        <>
            <div>
                <h3>Active accounts</h3>
            </div>
        </>
    );
}

function Statistics(){
    return(
        <>
            <div>
                <h3>Statistics page</h3>
            </div>
        </>
    );
}