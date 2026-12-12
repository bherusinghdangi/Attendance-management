import {useState} from 'react';
import PasswordField from './PasswordField.jsx';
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
  <PasswordField label={employee?'New password (optional)':'Initial password'} minLength={8} required={!employee} autoComplete="new-password"/>
  <div className="actions"><button disabled={busy}>{busy?'Saving…':employee?'Save employee':'Add employee'}</button>
  {employee&&<button type="button" className="secondary" onClick={cancel}>Cancel</button>}</div>
  </form>;
}
