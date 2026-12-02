import { useEffect, useState } from 'react';
import styles from '../CssFiles/Rdemo.module.css';
import { toast } from 'react-toastify';
import mainUrl from '../../../api';
function Rdemo(){
    const [data,setData] = useState({
        fname:'', sname:'', phone:'', email:'',gender:'', county:''
    });
    const [noty,setNoty] = useState('');
    const handleChange = (e) =>{
        setData({...data,[e.target.name]:e.target.value});
    };
    const phonepart = data.phone.slice(6);
    const tktno = `A-D-R-${phonepart}`;
    
    const handleSubmit = async(e) =>{
        e.preventDefault();
        //check that all fields are filled
        if(!data.fname || !data.sname || !data.phone || !data.email || !data.gender || !data.county){
            toast.info('Please fill all fields to continue');
        }
        else if(data.phone.length < 10 || data.phone.length > 10){
            toast.info('Please check your phone number');
        }
        else{
            try{
                const subData = await fetch(`${mainUrl}req-plot-demo/`,{
                    method:'POST',
                    headers:{'Content-Type':'application/json'},
                    body:JSON.stringify(data),
                });
                const res = await subData.json();
                if(subData.ok){
                    toast.success(`Request recieved and awarded ticket number: ${tktno}`);
                    setNoty(`Your request ticket number: ${tktno}`);
                    setData({fname:'',sname:'',phone:'',email:'',gender:'',county:''});
                }
                else{
                    toast.error('Failed to submit');
                }
            }
            catch(err){
                console.log(err);
            }
        }
    };
    return(
        <>
            <div className={styles.rdemomain}>
                <h2>Request an account with AquaLedger</h2>
                <h4 style={{color:'green'}}>{noty}</h4>
                <form onSubmit={handleSubmit} autoComplete='off'>
                    <input type="text" name="fname" id="fname" placeholder='First Name'
                    value={data.fname} onChange={handleChange}/>
                    <input type="text" name="sname" id="sname" placeholder='Last Name'
                    value={data.sname} onChange={handleChange}/>
                    <input type="tel" name="phone" id="phone" placeholder='Phone Number'
                    value={data.phone} onChange={handleChange}/>
                    <input type="email" name="email" id="email" placeholder='Email Address'
                    value={data.email} onChange={handleChange}/>
                    <select name="gender" id="gender" value={data.gender}
                    onChange={handleChange}>
                        <option value="">---Select Gender---</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="not">Prefer not to say</option>
                    </select>
                    <input type="text" name="county" id="county" placeholder='County'
                    value={data.county} onChange={handleChange}/>
                    <input type="submit" value="Submit request"/>
                </form>
            </div>
        </>
    );
}

export default Rdemo;