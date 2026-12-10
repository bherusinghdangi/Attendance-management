import {useState} from 'react';
export default function EmployeeForm({employee,save,cancel}){
  const [busy,setBusy]=useState(false);
  return <form className="grid" onSubmit={async e=>{
    e.preventDefault();const form=e.currentTarget,body=Object.fromEntries(new FormData(form));
    if(!body.password)delete body.password;setBusy(true);
    try{if(await save(body))form.reset();}finally{setBusy(false);}
  }}>
  <label>Name<input name="name" defaultValue={employee?.name} required maxLength={100}/></label>
  <label>Email<input name="email" type="email" defaultValue={employee?.email} required/></label>
  <label>Department<input name="department" defaultValue={employee?.department} required maxLength={100}/></label>
  <label>{employee?'New password (optional)':'Initial password'}<input name="password" type="password" minLength={8} required={!employee} autoComplete="new-password"/></label>
  <div className="actions"><button disabled={busy}>{busy?'Saving…':employee?'Save employee':'Add employee'}</button>
  {employee&&<button type="button" className="secondary" onClick={cancel}>Cancel</button>}</div>
  </form>;
}
