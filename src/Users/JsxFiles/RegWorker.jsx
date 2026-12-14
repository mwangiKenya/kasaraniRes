import React, { useState } from "react";
import styles from "../CssFiles/RegWorker.module.css";
import { toast } from "react-toastify";
import { authFetch } from "../../api";
function RegWorker(props) {
  const agency = localStorage.getItem('agency');
  const [user, setUser] = useState({
    agency: agency ,name:'',phone:'',email:'',password:'',role:''
  });
  const handleChange = (e) =>{
    setUser({...user, [e.target.name] : e.target.value});
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    //check all details
    if(!user.name || !user.phone || !user.email || !user.password || !user.role){
      toast.info('All fields are required');
    }
    else{
      try{
        const sub = await authFetch('register_user/',{
          method:'POST',
          headers: {'Content-Type':'application/jsom'},
          body: JSON.stringify(user)
        })
        const data = await sub.json();
        if(sub.ok){
          toast.success('User registered successifully');
          setUser({name:'',phone:'',email:'', password:'', role:''});
        }
        else{
          toast.error('Failed to submit the details');
        }
      }
      catch(err){
        console.log(err);
        toast.error('Failed to register user');
      }
    }
  }
  return (
    <div className={styles.container}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <h2 className={styles.title}>Register New Employee</h2>
        <input type="text" name="name" id="name" value={user.name} onChange={handleChange}
        className={styles.formInput} placeholder="Full name"/>
        <input type="tel" name="phone" id="phone" value={user.phone} onChange={handleChange}
        className={styles.formInput} placeholder="Phone number"/>
        <input type="email" name="email" id="email" value={user.email} onChange={handleChange}
        className={styles.formInput} placeholder="Email address"/>
        <input type="password" name="password" id="password" value={user.password} onChange={handleChange}
        className={styles.formInput} placeholder="Password"/>
        <select name="role" id="role" value={user.role} onChange={handleChange} className={styles.formInput}>
          <option value="">---Select Role---</option>
          <option value="admin">Admin</option>
          <option value="reader">Meter reader</option>
        </select>
        <input type="submit" value="Submit" className={styles.button}/>
        <button className={styles.button}
        onClick={() => props.setActiveView("emp")}>See Syatem users</button>
      </form>
    </div>
  );
}
export default RegWorker;