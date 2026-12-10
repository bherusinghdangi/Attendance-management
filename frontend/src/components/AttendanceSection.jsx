import {useEffect,useRef,useState} from 'react';
import AttendanceForm from './AttendanceForm.jsx';
import AttendanceList from './AttendanceList.jsx';
import Pagination from './Pagination.jsx';
export default function AttendanceSection({api,perform,admin=false,employees=[]}){
  const [record,setRecord]=useState(null),[data,setData]=useState({data:[],total:0}),[page,setPage]=useState(1);
  const [filters,setFilters]=useState({}),[loading,setLoading]=useState(true);
  const requestId=useRef(0);
  const load=async()=>{
    const id=++requestId.current;
    const query=new URLSearchParams({limit:10,page,...filters});
    setLoading(true);
    try{
      const result=await api('/attendance?'+query);
      if(id!==requestId.current)return;
      setData(result);
      if(!result.data.length&&page>1)setPage(page-1);
    }finally{if(id===requestId.current)setLoading(false);}
  };
  useEffect(()=>{perform(load);},[page,filters]);
  const save=body=>perform(async()=>{
    await api('/attendance'+(record?'/'+record.id:''),{method:record?'PUT':'POST',body});
    setRecord(null);await load();
  },record?'Attendance updated.':'Attendance recorded.');
  const filter=e=>{
    e.preventDefault();
    const next=Object.fromEntries([...new FormData(e.currentTarget)].filter(([,value])=>value!==''));
    if(next.from&&next.to&&next.from>next.to){
      void perform(()=>{throw new Error('The start date must be on or before the end date.');});
      return;
    }
    setPage(1);setFilters(next);
  };
  return <section className="panel"><h2>{admin?'Manage attendance':'My attendance'}</h2>
    <AttendanceForm key={record?.id||'new'} admin={admin} record={record} save={save} cancel={()=>setRecord(null)}/>
    <div className="history-heading"><h3>Attendance history</h3><span>{loading?'Loading…':data.total+' '+(data.total===1?'record':'records')}</span></div>
    <form className="grid history-filters" aria-label="Filter attendance history" onSubmit={filter} onReset={()=>{setFilters({});setPage(1);}}>
      {admin&&<label>Filter by employee ID<input name="employeeId" type="number" min="1" placeholder="All employees"/></label>}
      <label>From date<input name="from" type="date"/></label>
      <label>To date<input name="to" type="date"/></label>
      <div className="actions"><button type="submit">Apply filters</button><button type="reset" className="secondary">Clear</button></div>
    </form>
    {!loading&&<AttendanceList rows={data.data} admin={admin} employees={employees} edit={id=>perform(async()=>setRecord(await api('/attendance/'+id)))}
      remove={id=>perform(async()=>{await api('/attendance/'+id,{method:'DELETE'});if(record?.id===id)setRecord(null);await load();},'Attendance deleted.')}/>}
    <Pagination page={page} total={data.total} limit={10} change={setPage}/>
  </section>;
}
