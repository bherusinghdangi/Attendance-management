export default function EmployeeList({rows,edit,remove}){
  return <div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Department</th><th>Actions</th></tr></thead>
    <tbody>{rows.length?rows.map(e=><tr key={e.id}><td>{e.name} (#{e.id})</td><td>{e.email}</td><td>{e.department||'—'}</td>
    <td><div className="actions"><button className="secondary" onClick={()=>edit(e.id)}>Edit</button>
    <button className="secondary" onClick={()=>{if(confirm('Deactivate '+e.name+'?'))remove(e.id);}}>Delete</button></div></td></tr>):
    <tr><td colSpan={4}>No employees found.</td></tr>}</tbody></table></div>;
}
