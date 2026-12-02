import { useState } from 'react';
import styles from '../CssFiles/LandDashboard.module.css';
import {toast} from 'react-toastify';
import mainUrl from '../../../api';
function LandDashboard(){
  const [activeview, setActiveview] = useState('analytics');
  const [page,setPage] = useState(null);
  const [propPage, setPropPage] = useState(null);
  const renderContent = () => {
    switch(activeview){
      case 'analytics':
        return <Analytics/>;
      case 'billings':
        return <Billings/>;
      case 'payments':
        return <Payments/>;
      case 'tenants':
        return <Tenants page={page} setPage={setPage}/>;
      case 'properties':
        return <Properties propPage={propPage} setPropPage={setPropPage}/>;
      default:
        return <Analytics/>;
    }
  }
    return(
        <>
          <div className={styles.DashMainDiv}>
            <h1>Landlord dashboard</h1>
            <div>
              <button onClick={() => setActiveview('analytics')}>Analytics</button>
              <button onClick={() => setActiveview('billings')}>Billings</button>
              <button onClick={() => setActiveview('payments')}>Payments</button>
              <button onClick={() => setActiveview('tenants')}>Tenants</button>
              <button onClick={() => setActiveview('properties')}>Properties</button>
            </div>
            <div>
              {renderContent()}
            </div>
          </div>
        </>
    );
}

export default LandDashboard;

function Analytics(){
  return(
    <>
       <div>
         <h1>Analytics page</h1>
       </div>
    </>
  );
}

function Tenants(props){
  return(
    <>
       <div>
        <h1>Tenants page</h1>
        <button onClick={() => props.setPage(<RegisterTen/>)}>Register</button>
        <button onClick={() => props.setPage(<ModifyTen/>)}>Modify</button>
        {props.page}
       </div>
    </>
  );
}

function Billings(){
  return(
    <>
      <div>
        <h1>Billings & readings page</h1>
      </div>
    </>
  );
}

function Payments(){
  return(
    <>
      <div>
        <h1>Payments page</h1>
      </div>
    </>
  );
}

function Properties(props){
  return(
    <>
      <div>
        <h2>Properties page</h2>
        <button onClick={() => props.setPropPage(<AddProperties/>)}>Add Plot</button>
        {props.propPage}
      </div>
    </>
  );
}

function AddProperties(){
  return(
    <>
       <div>
        <h2>Add properties</h2>
       </div>
    </>
  );
}

function RegisterTen(){
  const [det, setDet] = useState({
    fname:'',sname:'',phone:'',id_num:'',gender:'',room:'',rate:'',rent:''
  });
  const handleChange = (e) =>{
    setDet({...det,[e.target.name]:e.target.value});
  };
  const handleSubmit = async (e) => {
    //check all data are available
    if(!det.fname || !det.sname || !det.phone || !det.id_num || !det.gender || !det.room || !det.rent){
      toast.info('Please fill all details to submit');
    }
    else{
      try{
        const res = await fetch(`${mainUrl}regiser-tenant/`,{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify(det),
        });
        data = await res.json();
        if(res.ok){
          toast.success('Tenant registered successifully');
          setDet({fname:'',sname:'',phone:'',id_num:'',gender:'',room:'',rate:'',rent:''});
        }
        else{
          toast.error('Failed to submit. Please try again');
        }
      }
      catch(err){
        console.log('Failed', err);
        toast.error('Failed to register tenant');
      }
    }
  };
  return(
    <>
      <div>
        <h1>Tenants registration</h1>
        <div>
          <form action="">
            <input type="text" name="fname" id="fname" placeholder='First Name'
            value={det.fname} onChange={handleChange}/>
            <input type="text" name="sname" id="sname" placeholder='Last Name'
            value={det.sname} onChange={handleChange}/>
            <input type="tel" name="phone" id="phone" placeholder='Phone number'
            value={det.phone} onChange={handleChange}/>
            <input type="number" name="id_num" id="id_num" placeholder='ID Number'
            value={det.id_num} onChange={handleChange}/>
            <select name="gender" id="gender" value={det.gender}
            onChange={handleChange}>
              <option value="">---Select gender---</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            <input type="text" name="room" id="room" placeholder='House Number'
            value={det.room} onChange={handleChange}/>
            <input type="number" name="rate" id="rate" placeholder='Water Rate'
            value={det.rate} onChange={handleChange}/>
            <input type="number" name="rent" id="rent" placeholder='Rent amount' min={1}
            value={det.rent} onChange={handleChange}/>
            <input type="submit" value="Register Tenant"/>
          </form>
        </div>
      </div>
    </>
  );
}

function ModifyTen(){
  return(
    <>
      <div>
        <h1>Modify tenants</h1>
      </div>
    </>
  );
}