import {useEffect,useState} from 'react';
import EmployeeForm from '../components/EmployeeForm.jsx';
import EmployeeList from '../components/EmployeeList.jsx';
import AttendanceSection from '../components/AttendanceSection.jsx';
import Pagination from '../components/Pagination.jsx';
export default function AdminDashboard({user,api,perform}){
  const [employee,setEmployee]=useState(null),[data,setData]=useState({data:[],total:0}),[page,setPage]=useState(1);
  const load=async()=>{const result=await api('/employees?limit=10&page='+page);setData(result);if(!result.data.length&&page>1)setPage(page-1);};
  useEffect(()=>{perform(load);},[page]);
  const save=body=>perform(async()=>{
    await api('/employees'+(employee?'/'+employee.id:''),{method:employee?'PUT':'POST',body});
    setEmployee(null);await load();
  },employee?'Employee updated.':'Employee created.');
  return <main><section className="intro"><p className="eyebrow">ADMINISTRATOR</p><h2>Welcome, {user.name}</h2></section>
  <section className="panel"><h2>Employees</h2>
    <EmployeeForm key={employee?.id||'new'} employee={employee} save={save} cancel={()=>setEmployee(null)}/>
    <EmployeeList rows={data.data} edit={id=>perform(async()=>setEmployee(await api('/employees/'+id)))}
      remove={id=>perform(async()=>{await api('/employees/'+id,{method:'DELETE'});if(employee?.id===id)setEmployee(null);await load();},'Employee deleted.')}/>
    <Pagination page={page} total={data.total} limit={10} change={setPage}/>
  </section><AttendanceSection admin api={api} perform={perform} employees={data.data}/></main>;
}

