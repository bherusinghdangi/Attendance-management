import {useState} from 'react';
export default function Register({submit}){
  const [busy,setBusy]=useState(false);
  return <section className="panel" id="login-panel"><h2>Register as an employee</h2><form onSubmit={async e=>{
    e.preventDefault();const fields=Object.fromEntries(new FormData(e.currentTarget));setBusy(true);
    try{await submit(fields);}finally{setBusy(false);}
  }}>
  <label>Name<input name="name" required maxLength={100}/></label>
  <label>Email<input name="email" type="email" required autoComplete="username"/></label>
  <label>Department<input name="department" required maxLength={100}/></label>
  <label>Password<input name="password" type="password" required minLength={8} autoComplete="new-password"/></label>
  <button disabled={busy}>{busy?'Registering…':'Register'}</button></form></section>;
}
