import { useState } from 'react';
import styles from '../CssFiles/LandDash.module.css';
import {toast} from 'react-toastify';
import mainUrl from '../../api';
function LandDash(){
    const [content, setContent] = useState('plot');
    const landlord = localStorage.getItem('landlord');
    const renderContent = () =>{
        switch(content){
            case 'plot':
                return <AddPlot content={content} setContent={setContent} landlord={landlord}/>;
            case 'tenant':
                return <AddTenant content={content} setContent={setContent} landlord={landlord}/>;
            case 'bill':
                return <BillTenant content={content} setContent={setContent} landlord={landlord}/>;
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
    const [data, setData] = useState({
        land:props.landlord,name:'', location:'',stories:'',rooms:'',due_date:'',latpen:'',serv_chg:''
    });
    const handleChange = (e) => {
        setData({...data, [e.target.name] : e.target.value});
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!data.name || !data.location || !data.stories || !data.rooms || !data.due_date || !data.latpen || !data.serv_chg){
            toast.info('All fileds are required');
        }
        else{
            try{
                const res = await fetch(`${mainUrl}add-plot/`,{
                    method: 'POST',
                    headers: {'Content-Type':'application/json'},
                    body: JSON.stringify(data),
                });
                const result = await res.json();
                if (res.ok){
                    toast.success(result.message);
                    setData({name:'',location:'',stories:'',romms:'',due_date:'',latpen:'',serv_chg:''});
                }
                else{
                    toast.error(result.message);
                }
            }
            catch(err){
                console.log('Failed to add plot: ', err);
                toast.error('Failed. Please try again');
            }
        }
    };
    return(
        <>
           <div className={styles.card}>
             <h2 className={styles.title}>Add plot</h2>
             <div className={styles.body}>
                <form onSubmit={handleSubmit} className={styles.form}>
                    <input type="text" name="name" id="name" placeholder='Plot Name'
                    value={data.name} onChange={handleChange} className={styles.input}/>
                    <input type="text" name="location" id="location" placeholder='Town'
                    value={data.location} onChange={handleChange} className={styles.input}/>
                    <input type="number" name="stories" id="stories" placeholder='Floors'
                    value={data.stories} onChange={handleChange} className={styles.input}/>
                    <input type="number" name="rooms" id="rooms" placeholder='Number of Rooms'
                    value={data.rooms} onChange={handleChange} className={styles.input}/>
                    <input type="number" name="due_date" id="due_date" placeholder='Due Date'
                    value={data.due_date} onChange={handleChange} min={1} max={31} className={styles.input}/>
                    <input type="number" name="latpen" id="latpen" placeholder='Penalties charged'
                    value={data.latpen} onChange={handleChange} className={styles.input}/>
                    <input type="number" name="serv_chg" id="serv_chg" placeholder='Service charges'
                    value={data.serv_chg} onChange={handleChange} className={styles.input}/>
                    <input type="submit" value="Submit" className={styles.submitBtn} />
                </form>
             </div>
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