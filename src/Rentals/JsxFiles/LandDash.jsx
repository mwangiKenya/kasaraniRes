import { useEffect, useState } from 'react';
import styles from '../CssFiles/LandDash.module.css';
import {toast} from 'react-toastify';
import mainUrl from '../../api';
import { jsPDF } from 'jspdf';
import PlotAny from './PlotAny';

function LandDash(){
    const [content, setContent] = useState('plotanly');
    const [plots, setPlots] = useState([]);
    const [selectedPlot, setSelectedPlot] = useState('all');
    const landlord = localStorage.getItem('landlord');

    const loadPlots = async () => {
        try {
            const res = await fetch(`${mainUrl}read-plots/${landlord}/`);
            const result = await res.json();
            if (res.ok) {
                setPlots(result);
            }
        } catch (err) {
            console.log('Failed to load plots:', err);
        }
    };

    useEffect(() => {
        if (landlord) loadPlots();
    }, [landlord]);

    const activePlotObj = plots.find((p) => String(p.id) === String(selectedPlot)) || null;

    const renderContent = () =>{
        switch(content){
            case 'plot':
                return <AddPlot content={content} setContent={setContent} landlord={landlord} refreshPlots={loadPlots}/>;
            case 'tenant':
                return <AddTenant content={content} setContent={setContent} landlord={landlord} selectedPlot={selectedPlot} activePlotObj={activePlotObj} plots={plots}/>;
            case 'bill':
                return <BillTenant content={content} setContent={setContent} landlord={landlord} selectedPlot={selectedPlot}/>;
            case 'getplots':
                return <ReadPlot content={content} setContent={setContent} landlord={landlord} selectedPlot={selectedPlot}/>;
            case 'gettenant':
                return <ReadTenant content={content} setContent={setContent} landlord={landlord} selectedPlot={selectedPlot} activePlotObj={activePlotObj}/>;
            case 'tenantdraft':
                return <TenantDraft content={content} setContent={setContent} landlord={landlord} selectedPlot={selectedPlot} activePlotObj={activePlotObj}/>;
            case 'tenantread':
                return <TenRead content={content} setContent={setContent} landlord={landlord} selectedPlot={selectedPlot} activePlotObj={activePlotObj}/>;
            case 'readbills':
                return <TenBill content={content} setContent={setContent} landlord={landlord} selectedPlot={selectedPlot} activePlotObj={activePlotObj}/>
            case 'plotanly':
                return <PlotAny content={content} setContent={setContent} landlord={landlord} selectedPlot={selectedPlot}/>;
            default:
                return <PlotAny content={content} setContent={setContent} landlord={landlord} refreshPlots={loadPlots}/>;
        };
    };
    return(
        <>
           <div className={styles.ContentDiv}>
            <div className={styles.LandNav}>
                <button onClick={() => setContent('plotanly')}
                    className={`${styles.LandNavBtn} ${content === 'plotanly' ? styles.active : ''}`}> Analytics </button>
                <button onClick={() => setContent('plot')}
                    className={`${styles.LandNavBtn} ${content === 'plot' ? styles.active : ''}`}> My Plots</button>
                <button onClick={() => setContent('tenant')}
                    className={`${styles.LandNavBtn} ${content === 'tenant' ? styles.active : ''}`}>Tenants</button>
                <button onClick={() => setContent('tenantdraft')}
                    className={`${styles.LandNavBtn} ${content === 'tenantdraft' ? styles.active : ''}`}>Billings</button>
                <select
                        className={styles.input}
                        value={selectedPlot}
                        onChange={(e) => setSelectedPlot(e.target.value)}
                        style={{
                            marginTop: '12px',
                            width: '100%',
                            color: '#1e293b',
                            backgroundColor: '#ffffff',
                        }}
                    >
                        <option value="all" style={{ color: '#1e293b', backgroundColor: '#ffffff' }}>All Plots</option>
                        {plots.map((p) => (
                            <option key={p.id} value={p.id} style={{ color: '#1e293b', backgroundColor: '#ffffff' }}>
                                {p.name}
                            </option>
                        ))}
                </select>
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
                    setData({land: props.landlord, name:'',location:'',stories:'',rooms:'',due_date:'',latpen:'',serv_chg:''});
                    if (props.refreshPlots) props.refreshPlots();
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
             <h2 className={styles.title}>Add New Plot</h2>
             <button className={styles.btn}
             onClick={() => props.setContent('getplots')}>See Plots</button>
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
    const [data, setData] = useState({
        land:props.landlord,fname:'',sname:'',id_num:'',phone:'',plot: props.activePlotObj ? props.activePlotObj.name : '',room:'',room_t:'', rent:'', rate:''
    });

    useEffect(() => {
        setData((prev) => ({
            ...prev,
            plot: props.activePlotObj ? props.activePlotObj.name : ''
        }));
    }, [props.selectedPlot, props.activePlotObj]);

    const handleChange = (e) => {
        setData({...data, [e.target.name] : e.target.value});
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!data.fname || !data.sname || !data.id_num || !data.phone || !data.plot || !data.room || !data.room_t || !data.rent || !data.rate){
            toast.info('All fields are required');
        }
        else {
            try{
                const res = await fetch(`${mainUrl}add-tenant/`, {
                    method:'POST',
                    headers: {'Content-Type':'application/json'},
                    body:JSON.stringify(data),
                });
                const result = await res.json();
                if(res.ok){
                    toast.success(result.message);
                    setData({land: props.landlord, fname:'',sname:'',id_num:'',phone:'',plot: props.activePlotObj ? props.activePlotObj.name : '',room:'',room_t:'',rent:'',rate:''});
                }
                else{
                    toast.error(result.message);
                }
            }
            catch(err){
                console.log('Failed to add tenant: ', err);
                toast.error('Failed. Please try again');
            }
        }
    };
    return(
        <>
           <div className={styles.card}>
            <div className={styles.toolbar}>
              <h2 className={styles.title}>Register Tenant</h2>
              <button className={styles.btn}
              onClick={() => props.setContent('gettenant')}>See Tenants</button>
            </div>
            <div className={styles.body}>
                <form className={styles.form} onSubmit={handleSubmit}>
                    <input className={styles.input} type="text" name="fname" id="fname" placeholder='First Name'
                    value={data.fname} onChange={handleChange}/>
                    <input className={styles.input} type="text" name="sname" id="sname" placeholder='Last Name'
                    value={data.sname} onChange={handleChange}/>
                    <input className={styles.input} type="number" name="id_num" id="id_num" placeholder='ID Number'
                    value={data.id_num} onChange={handleChange}/>
                    <input className={styles.input} type="tel" name="phone" id="phone" placeholder='Phone Number'
                    value={data.phone} onChange={handleChange}/>
                    <input className={styles.input} type="text" name="plot" id="plot" placeholder='Plot'
                    value={data.plot} onChange={handleChange}/>
                    <input className={styles.input} type="text" name="room" id="room" placeholder='Room'
                    value={data.room} onChange={handleChange}/>
                    <select className={styles.input} name="room_t" id="room_t" value={data.room_t} onChange={handleChange}>
                        <option value="">---Select room type---</option>
                        <option value="single">Single Room</option>
                        <option value="bedseater">Bedseater</option>
                        <option value="one bedroom">One Bedroom</option>
                        <option value="two bedroom">Two Bedroom</option>
                    </select>
                    <input className={styles.input} type="number" name="rent" id="rent" placeholder='Rent'
                    value={data.rent} onChange={handleChange}/>
                    <input className={styles.input} type="number" name="rate" id="rate" placeholder='Rate'
                    value={data.rate} onChange={handleChange}/>
                    <input className={styles.submitBtn} type="submit" value="Save"/>
                </form>
            </div>
           </div>
        </>
    );
}

function ReadPlot(props){
    const [plot, setPlot] = useState([]);
    useEffect(() => {
        getData();
    }, []);
    
    const getData = async () => {
        const res = await fetch(`${mainUrl}read-plots/${props.landlord}/`);
        const result = await res.json();
        if (res.ok){
            setPlot(result);
        }
        else{
            toast.error(result.message);
        }
    }

    const filteredPlots = props.selectedPlot === 'all'
        ? plot
        : plot.filter((p) => String(p.id) === String(props.selectedPlot));

    return(
        <>
           <div className={styles.card}>
            <div className={styles.toolbar}>
               <h3 className={styles.title}> My Plots </h3>
               <button className={styles.btn}
               onClick={() => props.setContent('plot')}>← Back</button>
            </div>
            <div className={styles.body}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Location</th>
                            <th>Floors</th>
                            <th>Rooms</th>
                            <th>Due Date</th>
                            <th>Late pen</th>
                            <th>Service charge</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPlots.map((p) => (
                            <tr key={p.id}>
                                <td>{p.name || '-'}</td>
                                <td>{p.location || '-'}</td>
                                <td>{p.stories || '-'}</td>
                                <td>{p.rooms || '-'}</td>
                                <td>{p.due_date || '-'}</td>
                                <td>{p.latepen || '-'}</td>
                                <td>{p.serv_chg || '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
           </div>
        </>
    );
}

function ReadTenant(props){
    const [data, setData] = useState([]);

    useEffect(() => {
        getData();
    }, []);

    const getData = async () => {
        const res = await fetch(`${mainUrl}read-tenants/${props.landlord}/`);
        const result = await res.json();
        if(res.ok){
            setData(result);
        }
        else{
            toast.error(result.message)
        }
    };

    const filteredData = props.selectedPlot === 'all'
        ? data
        : data.filter((t) => String(t.plot) === String(props.selectedPlot) || (props.activePlotObj && t.plot__name === props.activePlotObj.name));

    const [editId, setEditId] = useState(null);
const [editRow, setEditRow] = useState({});

const startEdit = (t) => {
  setEditId(t.id);
  setEditRow({ ...t });
};

const handleEditChange = (field, val) => {
  setEditRow({ ...editRow, [field]: val });
};

const saveUpdate = async () => {
        const res = await fetch(`${mainUrl}update-tenant/${editId}/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...editRow, land: props.landlord }),
        });
        const result = await res.json();
        if (res.ok) {
            toast.success(result.message);
            setEditId(null);
            getData();
        } else {
            toast.error(result.message || 'Failed to update');
        }
        };

const deleteTenant = async (id) => {
        if (!window.confirm('Delete this tenant and all their records?')) return;
        const res = await fetch(`${mainUrl}delete-tenant/${id}/`, {
            method: 'DELETE',
        });
        const result = await res.json();
        if (res.ok) {
            toast.success(result.message);
            setData(data.filter((t) => t.id !== id));
        } else {
            toast.error(result.message || 'Failed to delete');
        }
        };

    return(
        <>
           <div className={styles.card}>
            <div className={styles.toolbar}>
              <h3 className={styles.title}>My Tenants</h3>
              <button className={styles.btn}
              onClick={() => props.setContent('tenant')}>← Back</button>
            </div>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>First Name </th>
                        <th>Last Name</th>
                        <th> ID Number </th>
                        <th> Phone </th>
                        <th>Plot</th>
                        <th> Room </th>
                        <th> Room Type </th>
                        <th colSpan={2}>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredData.map((t) => (
                        <tr key={t.id}>
                            <td>{t.fname || '-'}</td>
                            <td>{t.sname || '-'}</td>
                            <td>{t.id_num || '-'}</td>
                            <td>{t.phone || '-'}</td>
                            <td>{t.plot__name || '-'}</td>
                            <td>{t.room || '-'}</td>
                            <td>{t.room_t || '-'}</td>
                            <td><button onClick={() => startEdit(t)}>Update</button></td>
                            <td><button onClick={() => deleteTenant(t.id)}>Delete</button></td>
                        </tr>
                    ))}
                </tbody>
            </table>
           </div>

           {editId !== null && (
             <div style={{
               position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
               backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex',
               justifyContent: 'center', alignItems: 'center', zIndex: 1000
             }}>
               <div className={styles.card} style={{ width: '90%', maxWidth: '450px' }}>
                 <div className={styles.toolbar}>
                   <h3 className={styles.title}>Update Tenant</h3>
                   <button className={styles.btn} onClick={() => setEditId(null)}>✕</button>
                 </div>
                 <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
                   <label>First Name</label>
                   <input value={editRow.fname || ''} onChange={(e) => handleEditChange('fname', e.target.value)} />
                   <label>Last Name</label>
                   <input value={editRow.sname || ''} onChange={(e) => handleEditChange('sname', e.target.value)} />
                   <label>ID Number</label>
                   <input value={editRow.id_num || ''} onChange={(e) => handleEditChange('id_num', e.target.value)} />
                   <label>Phone</label>
                   <input value={editRow.phone || ''} onChange={(e) => handleEditChange('phone', e.target.value)} />
                   <label>Plot</label>
                   <input value={editRow.plot__name || ''} onChange={(e) => handleEditChange('plot__name', e.target.value)} />
                   <label>Room</label>
                   <input value={editRow.room || ''} onChange={(e) => handleEditChange('room', e.target.value)} />
                   <label>Room Type</label>
                   <input value={editRow.room_t || ''} onChange={(e) => handleEditChange('room_t', e.target.value)} />
                   <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                     <button className={styles.btn} onClick={() => setEditId(null)}>Cancel</button>
                     <button className={styles.btn} onClick={saveUpdate}>Save</button>
                   </div>
                 </div>
               </div>
             </div>
           )}
        </>
    );
}

function TenantDraft(props){
    const [data, setData] = useState([]);
    const [file, setFile] = useState(null);

    useEffect(() => {
        getData();
    }, []);

    const getData = async () => {
        const res = await fetch(`${mainUrl}read-ten-draft/${props.landlord}`);
        const result = await res.json();
        if (res.ok){
            setData(result);
        }
        else{
            toast(res.message);
        }
    }

    const filteredData = props.selectedPlot === 'all'
        ? data
        : data.filter((t) => String(t.tenant__plot) === String(props.selectedPlot) || (props.activePlotObj && t.tenant__plot__name === props.activePlotObj.name));

    const getTemplate = async () => {
        const res = await fetch(`${mainUrl}get-tenread-temp/${props.landlord}/`);
        if (!res.ok) return;
        const a = Object.assign(document.createElement('a'), {
            href: URL.createObjectURL(await res.blob()),
            download: 'tenread.xlsx',
        });
        a.click();
        URL.revokeObjectURL(a.href);
        };

    const uploadDraft = async () => {
        if (!file){
            toast.info('Please attach the file');
            return;
        }
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch(`${mainUrl}upload-tendraft/${props.landlord}/`, {
            method: 'POST',
            body: formData,
        });
        if (res.ok){
            toast.success('Readings saved');
            getData();
        }
    };

    const handleCurChange = (id, val) => {
        setData(data.map((row) => (row.id === id ? { ...row, cur: val } : row)));
        };

    const saveSingleCur = async (row) => {
        const res = await fetch(`${mainUrl}update-single-cur/${row.id}/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cur: row.cur }),
        });
        if (res.ok) {
            toast.success('Updated');
        } else {
            toast.error('Failed to update');
        }
        };

    const shiftReadings = async () => {
        if (!window.confirm('Shift current readings to previous? This cannot be undone.')) return;
        const res = await fetch(`${mainUrl}shift-readings/${props.landlord}/`, {
            method: 'POST',
        });
        if (res.ok) {
            toast.success('Readings shifted');
            getData();
        } else {
            toast.error('Failed to shift readings');
        }
        };

     const [selected, setSelected] = useState([]);

     useEffect(() => {
         setSelected([]);
     }, [props.selectedPlot]);

            const allSelected = filteredData.length > 0 && selected.length === filteredData.length;

            const toggleAll = () => {
            setSelected(allSelected ? [] : filteredData.map((t) => t.tenant));
            };

            const toggleOne = (tenantId) => {
            setSelected((prev) =>
                prev.includes(tenantId) ? prev.filter((id) => id !== tenantId) : [...prev, tenantId]
            );
            };

            const generateBills = async () => {
            if (selected.length === 0) {
                toast.info('Please select at least one tenant');
                return;
            }
            if (!window.confirm(`Generate bills for ${selected.length} selected tenant(s)?`)) return;

            const res = await fetch(`${mainUrl}generate-bills/${props.landlord}/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tenants: selected }),
            });
            const result = await res.json();
            if (res.ok) {
                toast.success(result.message);
                setSelected([]);
            } else {
                toast.error(result.message || 'Failed to generate bills');
            }
            };
        return (
        <>
           <div className={styles.card}>
            <div className={styles.toolbar}>
              <button className={styles.btn}
              onClick={getTemplate}>Get Template</button>
              <input type="file" name="file" id="file" onChange={(e) => setFile(e.target.files[0])}/>
              <button className={styles.btn}
              onClick={uploadDraft}>Submit file</button>
              <button className={styles.btn}
              onClick={shiftReadings}>Shift Readings</button>
              <button className={styles.btn}
              onClick={generateBills}>
                Generate bills {selected.length > 0 ? `(${selected.length})` : ''}
              </button>
              <button className={styles.btn}
              onClick={() => props.setContent('tenantread')}>Bills Read</button>
              <button className={styles.btn}
              onClick={() => props.setContent('readbills')}>Bills</button>
            </div>
            <div className={styles.body}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>
                              <input
                                type="checkbox"
                                checked={allSelected}
                                onChange={toggleAll}
                                title="Select / Deselect All"
                              />
                            </th>
                            <th>Name</th>
                            <th>Plot</th>
                            <th>House No</th>
                            <th>Prev</th>
                            <th>Cur</th>
                            <th>Rate</th>
                            <th>Update</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.map((t) => {
                            const isChecked = selected.includes(t.tenant);
                            return (
                              <tr key={t.id} style={isChecked ? { backgroundColor: 'rgba(0, 123, 255, 0.08)' } : undefined}>
                                  <td>
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => toggleOne(t.tenant)}
                                    />
                                  </td>
                                  <td>{t.tenant__fname}</td>
                                  <td>{t.tenant__plot__name || '-'}</td>
                                  <td>{t.tenant__room || '-'}</td>
                                  <td>{t.prev || 0}</td>
                                  <td>
                                    <input
                                      type="number"
                                      value={t.cur ?? ''}
                                      onChange={(e) => handleCurChange(t.id, e.target.value)}
                                    />
                                  </td>
                                  <td>{t.rate || 0}</td>
                                  <td><button onClick={() => saveSingleCur(t)}>Save</button></td>
                              </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
           </div>
        </>
    );
}

function TenRead(props){
    const [data, setData] = useState([]);

    useEffect(() => {
        getData();
    }, []);

    const getData = async () => {
        const res = await fetch(`${mainUrl}read-ten-read/${props.landlord}/`);
        const result = await res.json();
        if (res.ok){
            setData(result);
        }
        else{
            toast.error(result.message);
        }
    };

    const filteredData = props.selectedPlot === 'all'
        ? data
        : data.filter((t) => String(t.tenant__plot) === String(props.selectedPlot) || (props.activePlotObj && t.tenant__plot__name === props.activePlotObj.name));

    return(
        <>
          <div className={styles.card}>
            <div className={styles.toolbar}>
              <h3 className={styles.title}>Billing readings</h3>
              <button className={styles.btn}
              onClick={() => props.setContent('tenantdraft')}>← Back</button>
              <button className={styles.btn}
              onClick={() => props.setContent('readbills')}>Bills</button>
            </div>
            <div className={styles.body}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Plot</th>
                            <th>House No</th>
                            <th>Prev Read</th>
                            <th>Cur Read</th>
                            <th>Usage</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.map((t) => (
                            <tr key={t.id}>
                                <td>{t.tenant__fname}</td>
                                <td>{t.tenant__plot__name || '-'}</td>
                                <td>{t.tenant__room || '-'}</td>
                                <td>{t.prev || 0}</td>
                                <td>{t.cur || 0}</td>
                                <td>{t.usage || 0}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          </div>
        </>
    );
}

function TenBill(props){
    const [data, setData] = useState([]);

    useEffect(() => {
        getData();
    }, []);

    const getData = async () => {
        const res = await fetch(`${mainUrl}read-ten-live-bill/${props.landlord}/`);
        const result = await res.json();

        if(res.ok){
            setData(result);
        }
        else{
            toast.error(result.message);
        }
    };

    const filteredData = props.selectedPlot === 'all'
        ? data
        : data.filter((t) => String(t.plot || t.tenant__plot) === String(props.selectedPlot) || (props.activePlotObj && t.tenant__plot__name === props.activePlotObj.name));

    const [pay, setPay] = useState({});

    const savePaid = async (id) => {
    const amt = Number(pay[id] || 0);
    if (amt <= 0) return toast.error('Enter amount');
    const res = await fetch(`${mainUrl}update-paid/${id}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paid: amt }),
    });
    if (res.ok) {
        toast.success('Payment saved');
        setPay({ ...pay, [id]: '' });
        getData();
    }
    };

    {/*======================GENERATE THE BILLS IN PDF=======================*/}

        const generatePdfFile = (bills) => {
        const doc = new jsPDF({ unit: 'mm', format: 'a4' });

        bills.forEach((t, index) => {
            const slot = index % 3;
            if (index > 0 && slot === 0) doc.addPage();

            const yStart = 8 + slot * 95;
            const usage = (t.cur || 0) - (t.prev || 0);

            // Dashed cut line above 2nd and 3rd tenant
            if (slot > 0) {
            doc.setLineDashPattern([2, 2], 0);
            doc.line(10, yStart - 2.5, 200, yStart - 2.5);
            doc.setLineDashPattern([], 0);
            }

            // Outer receipt box
            doc.rect(10, yStart, 190, 90);

            const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB'));

            // Header
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('WATER BILL', 15, yStart + 7);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.text(`Reading Date: ${formatDate(dates.read_date)}`, 68, yStart + 7);
            doc.text(`Due Date: ${formatDate(dates.due_date)}`, 195, yStart + 7, { align: 'right' });

            // Tenant info
            doc.line(10, yStart + 10, 200, yStart + 10);
            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.text(`House Number: ${t.tenant__room || '-'}`, 15, yStart + 16);

            // Readings & charges breakdown
            doc.setFont('helvetica', 'normal');
            doc.line(10, yStart + 19, 200, yStart + 19);

            const rows = [
            ['Previous Read:', `${t.prev || 0}`],
            ['Current Read:', `${t.cur || 0}`],
            ['Usage:', `${usage}`],
            ['Cost per M3:', `${t.rate}`],
            ['Current Bill: ', `KES ${t.bill || 0}`],
            ['Bal c/d:', `KES ${t.b_cd || 0}`],
            ['Total Amount To Pay:', `KES ${t.to_pay || 0}`],
            ];

            let y = yStart + 25;
            rows.forEach(([label, val]) => {
            doc.setFont('helvetica', 'normal');
            doc.text(label, 15, y);

            if (label === 'Total Amount To Pay:') {
                doc.setFont('helvetica', 'bold');
            }
            doc.text(val, 190, y, { align: 'right' });
            doc.setFont('helvetica', 'normal');
            y += 9;
            });

            doc.setFontSize(9);
            doc.setFont('helvetica', 'bold');
            doc.text('Pay via M-Pesa Till number: 544783      Name: Kamengo Agencies', 15, yStart + 86);

        });

        return doc;
        };


    const handleDownloadPdf = () => {
        if (!filteredData.length) return toast.error('No bills to export');
        const doc = generatePdfFile(filteredData);
        doc.save(props.activePlotObj ? `${props.activePlotObj.name}_bills.pdf` : 'tenant_bills.pdf');
        };

    const handleSharePdf = async () => {
        if (!filteredData.length) return toast.error('No bills to share');
        const doc = generatePdfFile(filteredData);
        const blob = doc.output('blob');
        const fileName = props.activePlotObj ? `${props.activePlotObj.name}_bills.pdf` : 'tenant_bills.pdf';
        const file = new File([blob], fileName, { type: 'application/pdf' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
            title: 'Tenant Bills',
            text: 'Attached are the monthly tenant bills.',
            files: [file],
            });
        } else {
            doc.save(fileName);
            toast.info('PDF downloaded—attach it in WhatsApp or Email to share');
        }
        };

        const [dates, setDates] = useState({ read_date: '', due_date: '' });

            useEffect(() => {
            fetch(`${mainUrl}ten-dates/${props.landlord}/`)
                .then((res) => res.json())
                .then((d) => {
                if (d.read_date || d.due_date) {
                    setDates({
                    read_date: (d.read_date || '').slice(0, 10),
                    due_date: (d.due_date || '').slice(0, 10),
                    });
                }
                });
            }, [props.landlord]);

            const saveDates = async (e) => {
            e.preventDefault();
            if (!dates.read_date || !dates.due_date) return toast.info('Select both dates');
            const res = await fetch(`${mainUrl}ten-dates/${props.landlord}/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dates),
            });
            if (res.ok) {
                toast.success('Dates saved');
            } else {
                toast.error('Failed to save dates');
            }
            };

    return(
        <>
           <div className={styles.card}>
            <div className={styles.toolbar}>
              <button className={styles.btn}
              onClick={() => props.setContent('tenantdraft')}>← Back</button>
              <button className={styles.btn}
              onClick={() => props.setContent('tenantread')}>Bills Read</button>
              <button className={styles.btn}>Send Bills SMS</button>
              <button className={styles.btn}
              onClick={handleDownloadPdf}>Download Bills</button>
              <button className={styles.btn}
              onClick={handleSharePdf}>Share Bills</button>
            </div>
            <div className={styles.card}>
                <form className={styles.form} onSubmit={saveDates}>
                    <label>Read Date</label>
                    <input
                    type="date"
                    name="read_date"
                    id="read_date"
                    className={styles.input}
                    value={dates.read_date}
                    onChange={(e) => setDates({ ...dates, read_date: e.target.value })}
                    />
                    <label>Due Date</label>
                    <input
                    type="date"
                    name="due_date"
                    id="due_date"
                    className={styles.input}
                    value={dates.due_date}
                    onChange={(e) => setDates({ ...dates, due_date: e.target.value })}
                    />
                    <input type="submit" value="Save" />
                </form>
            </div>

            <div className={styles.body}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Plot</th>
                            <th>House No</th>
                            <th>Bill</th>
                            <th>Prev Bal</th>
                            <th>To Pay</th>
                            <th>Paid</th>
                            <th>New Pay</th>
                            <th>Balance</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.map((t) => (
                            <tr key={t.id}>
                                <td>{t.tenant__fname}</td>
                                <td>{t.tenant__plot__name || '-'}</td>
                                <td>{t.tenant__room || '-'}</td>
                                <td>{t.bill || 0}</td>
                                <td>{t.b_cd || 0}</td>
                                <td>{t.to_pay || 0}</td>
                                <td>{t.paid || 0}</td>
                                <td>
                                    <input
                                        type="number"
                                        placeholder="0"
                                        value={pay[t.id] || ''}
                                        onChange={(e) => setPay({ ...pay, [t.id]: e.target.value })}
                                    />
                                </td>
                                <td>{t.bal || 0}</td>
                                <td><button onClick={() => savePaid(t.id)}>Save</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
           </div>
        </>
    );
}

function BillTenant(props){
    return(
        <>
          <div className={styles.card}>
            <h2 className={styles.title}>Bill Tenant</h2>
          </div>
        </>
    );
}
