export default function AttendanceList({rows,admin,employees=[],edit,remove}){
  const names=new Map(employees.map(e=>[e.id,e.name]));
  return <div className="table-wrap"><table><thead><tr><th>Date</th>{admin&&<th>Employee</th>}<th>Status</th>{admin&&<th>Actions</th>}</tr></thead>
  <tbody>{rows.length?rows.map(r=><tr key={r.id}><td>{r.date}</td>{admin&&<td>{names.has(r.employeeId)?names.get(r.employeeId)+' (#'+r.employeeId+')':'#'+r.employeeId}</td>}
    <td><span className={'attendance-status '+r.status.toLowerCase()}>{r.status}</span></td>
    {admin&&<td><div className="actions"><button className="secondary" onClick={()=>edit(r.id)}>Edit</button>
    <button className="secondary" onClick={()=>{if(confirm('Delete this attendance record?'))remove(r.id);}}>Delete</button></div></td>}</tr>):
    <tr><td colSpan={admin?4:2}>No attendance records found.</td></tr>}</tbody></table></div>;
}
