
import { useEffect, useState } from 'react';
import styles from '../CssFiles/Demo.module.css';
import mainUrl from '../../api';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

function Demo(){
  const [active,setActive] = useState('business');
  const [businessData,setBusinessData] = useState({});

  const renderContent = () => {
    switch(active){
      case 'business':
        return <Business active={active} setActive={setActive} setBusinessData={setBusinessData}/>;
      case 'owner':
        return <Owner active={active} setActive={setActive} businessData={businessData}/>;
      case 'billings':
        return <Billings active={active} setActive={setActive} businessData={businessData}/>;
      case 'success':
        return <Success/>;
      default:
        return <Business/>
    }
  };

  return(
    <>
       <div className={styles.demoPage}>
        <h2 className={styles.pageTitle}>Register your Business Today</h2>
        <div className={styles.formPanel}>
          {renderContent()}
        </div>
       </div>
    </>
  );
}

export default Demo;

function Business(props){
  const [business,setBusiness] = useState({
    bname:'',btype:'',county:'',town:'',address:'',bphone:'',bemail:''
  });
  const handleChange = (e) =>{
    setBusiness({...business, [e.target.name] : e.target.value});
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if(!business.bname || !business.btype || !business.county || !business.town || !business.address || !business.bphone || !business.bemail){
      toast.info('All fields are required to proceed');
    }
    else if(business.address.length < 3 || business.bphone.length < 10 || business.bphone.length > 10){
      toast.info('Please enter a valid address and phone number');
    }
    else{
      try{
        const sub = await fetch(`${mainUrl}create-bus-acc/`, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(business)
        });
        const data = await sub.json();
        props.setBusinessData(business);
        toast.success(data.message);
        props.setActive('owner');
      }
      catch(err){
        console.log('Failed: ', err);
        toast.error('Failed to save business information');
      }
    }
  }
  return(
    <>
       <div className={styles.formSection}>
         <h3 className={styles.sectionTitle}>Business Information</h3>
         <form className={styles.demoForm} action="" onSubmit={handleSubmit}>
          <input className={styles.formControl} type="text" name="bname" id="bname" placeholder='Business Name'
          value={business.bname} onChange={handleChange}/>
          <select className={styles.formControl} name="btype" id="btype" value={business.btype} onChange={handleChange}>
            <option value="">---Select type---</option>
            <option value="solep">Sole proprietorship</option>
            <option value="partnership">Partnership</option>
            <option value="company">Company</option>
          </select>
          <input className={styles.formControl} type="text" name="county" id="county" placeholder='County'
          value={business.county} onChange={handleChange}/>
          <input className={styles.formControl} type="text" name="town" id="town" placeholder='Town'
          value={business.town} onChange={handleChange}/>
          <input className={styles.formControl} type="text" name="address" id="address" placeholder='Physical Address'
          value={business.address} onChange={handleChange}/>
          <input className={styles.formControl} type="tel" name="bphone" id="bphone" placeholder='Business Contact'
          value={business.bphone} onChange={handleChange}/>
          <input className={styles.formControl} type="email" name="bemail" id="bemail" placeholder='Business Email'
          value={business.bemail} onChange={handleChange}/>
          {/*<button className={styles.secondaryButton}>Finish Pending Application</button>*/}
          <input className={styles.primaryButton} type="submit" value='Next'/>
         </form>
       </div>
    </>
  );
}

function Owner(props){
  const [owner,setOwner] = useState({
    oname:'',ophone:'',oemail:'',designation:'', bemail:props.businessData.bemail, password:''
  });
  const handleChange = (e) =>{
    setOwner({...owner, [e.target.name] : e.target.value});
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if(!owner.oname || !owner.ophone || !owner.oemail || !owner.designation || !owner.password){
      toast.info('All fields are required to Procced');
    }
    else if(owner.ophone.length < 10 || owner.ophone.length > 10){
      toast.info('Enter correct phone number');
    }
    else{
      try{
        const submit = await fetch(`${mainUrl}create-bowner-acc/`, {
          method: 'POST',
          headers: {'Content-Type':'application/json'},
          body: JSON.stringify(owner)
        });
        const data = await submit.json();
        toast.success(data.message);
        setOwner({oname:'',ophone:'',oemail:'',designation:''});
        props.setActive('billings');
      }
      catch(err){
        console.log('Failed : ', err);
        toast.error('Failed to save personal information');
      }
    }
  };
  return(
    <>
       <div className={styles.formSection}>
        <h1 className={styles.sectionTitle}>Owner Information</h1>
        <form className={styles.demoForm} action="" onSubmit={handleSubmit}>
          <input type="email" name="bemail" id="bemail" value={owner.bemail}
          disabled className={styles.formControl}/>
          <input className={styles.formControl} type="text" name="oname" id="oname" placeholder='Owner name'
          value={owner.oname} onChange={handleChange}/>
          <input className={styles.formControl} type="tel" name="ophone" id="ophone" placeholder='Owner Phone'
          value={owner.ophone} onChange={handleChange}/>
          <input className={styles.formControl} type="email" name="oemail" id="oemail" placeholder='Owner Email'
          value={owner.oemail} onChange={handleChange}/>
          <input className={styles.formControl} type="text" name="designation" id="designation" placeholder='Designation'
          value={owner.designation} onChange={handleChange}/>
          <input className={styles.formControl} type="password" name="password" id="password" placeholder='Password'
          value={owner.password} onChange={handleChange}/>
          <input className={styles.primaryButton} type="submit" value='Next'/>
        </form>
       </div>
    </>
  );
}

function Billings(props){
  const [billing,setBilling] = useState({
    bfrequency:'',defrate:'',minbill:'', bemail: props.businessData.bemail
  });
  const navigate = useNavigate();
  const handleChange = (e) =>{
    setBilling({...billing, [e.target.name] : e.target.value});
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if(!billing.bfrequency || !billing.defrate || !billing.minbill){
      toast.info('All details are required to submit');
    }
    else if(billing.defrate <= 0){
      toast.info('Enter a valid billing rate');
    }
    else{
      try{
        const send = await fetch(`${mainUrl}create-bill-info/`, {
          method: 'POST',
          headers: {'Content-Type':'application/json'},
          body: JSON.stringify(billing)
        })
        const data = await send.json();
        toast.success(data.message);
        setBilling({bfrequency:'',defrate:'',minbill:''});
        props.setActive('success');
      }
      catch(err){
        console.log('Failed: ', err);
        toast.error('Failed to save billing Information');
      }
    }
  };
  return(
    <>
      <div className={styles.formSection}>
        <h1 className={styles.sectionTitle}>Billing Information</h1>
        <form className={styles.demoForm} action="" onSubmit={handleSubmit}>
          <input type="email" name="bemal" id="bemal" value={billing.bemail} disabled
          className={styles.formControl}/>
          <select className={styles.formControl} name="bfrequency" id="bfrequency" value={billing.bfrequency}
          onChange={handleChange}>
            <option value="">---Billing Frequency---</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="quaterly">Quarterly</option>
          </select>
          <input className={styles.formControl} type="number" name="defrate" id="defrate" placeholder='Default billing rate'
          value={billing.defrate} onChange={handleChange}/>
          <input className={styles.formControl} type="number" name="minbill" id="minbill" placeholder='Minimum bill'
          value={billing.minbill} onChange={handleChange}/>
          <input className={styles.primaryButton} type="submit" value='Submit'/>
        </form>
      </div>
    </>
  );
}

function Success(){
  const [count, setCount] = useState(10);
  const [res, setRes] = useState('');
  const [result, setResult] = useState('');
  useEffect(() => {
     if (count > 0){
        const timer = setTimeout(()=>{
          setCount((count) => count - 1);
          }, 1000);
          return () => clearTimeout(timer);
      }
      else{
        setRes('Your account is now active: click \'Login to Continue\' to login');
        setResult('Welcome to AquaLedger');
      }
  }, [count]);
  return(
    <>
      <div className={styles.formSection}>
        <h2 className={styles.sectionTitle}>Success! Your business account request has been recieved</h2>
        <p>Activating your account in {count}</p>
        <p>{res}</p>
        <h2 className={styles.sectionTitle}>{result}</h2>
      </div>
    </>
  );
}