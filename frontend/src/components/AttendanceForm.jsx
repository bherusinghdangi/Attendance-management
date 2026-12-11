import {useState} from 'react';
export default function AttendanceForm({admin,record,save,cancel}){
  const [busy,setBusy]=useState(false);
  return <form className="grid" onSubmit={async e=>{
    e.preventDefault();const form=e.currentTarget,body=Object.fromEntries(new FormData(form));
    if(body.employeeId)body.employeeId=Number(body.employeeId);
    setBusy(true);try{if(await save(body))form.reset();}finally{setBusy(false);}
  }}>
  {admin&&<label>Employee ID<input name="employeeId" type="number" min="1" defaultValue={record?.employeeId} disabled={!!record} required/></label>}
  {admin?<label>Date<input name="date" type="date" defaultValue={record?.date} required/></label>:<p>Attendance is recorded for today only.</p>}
  <label>Status<select aria-label="Status" name="status" defaultValue={record?.status||'Present'}><option>Present</option><option>Absent</option><option>Leave</option></select></label>
  <div className="actions"><button disabled={busy}>{busy?'Saving…':record?'Save attendance':'Record attendance'}</button>
  {record&&<button type="button" className="secondary" onClick={cancel}>Cancel</button>}</div></form>;
}
