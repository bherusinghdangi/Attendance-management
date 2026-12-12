import {useId,useState} from 'react';
export default function PasswordField({label='Password',...props}){
  const id=useId(),[visible,setVisible]=useState(false);
  return <div className="password-field">
    <label htmlFor={id}>{label}</label>
    <div className="password-controls">
      <input {...props} id={id} name="password" type={visible?'text':'password'}/>
      <button className="secondary" type="button" aria-controls={id} aria-label={(visible?'Hide ':'Show ')+label.toLowerCase()}
        onClick={()=>setVisible(v=>!v)}>{visible?'Hide':'Show'}</button>
    </div>
  </div>;
}
