import {useState} from 'react';
import {request} from './services/api.js';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import EmployeeDashboard from './pages/EmployeeDashboard.jsx';

export default function App(){
  const [session,setSession]=useState(null),[message,setMessage]=useState(null),[busy,setBusy]=useState(false),[register,setRegister]=useState(false),[reset,setReset]=useState(false);
  const api=(path,options)=>request(path,{...options,token:session?.token});
  async function perform(fn,success){
    setMessage(null);
    try{await fn();if(success)setMessage({text:success});return true;}
    catch(error){if(error.status===401)setSession(null);setMessage({text:error.message,error:true});return false;}
  }
  async function login(e){
    e.preventDefault();const body=Object.fromEntries(new FormData(e.currentTarget));setBusy(true);
    await perform(async()=>setSession(await request('/auth/login',{method:'POST',body})));
    setBusy(false);
  }
  const signup=body=>perform(async()=>{await request('/auth/register',{method:'POST',body});setRegister(false);},'Registration successful. You can sign in.');
  const openReset=()=>{setMessage(null);setReset(true);};
  const closeReset=()=>{setMessage(null);setReset(false);};
  return <div className="wrap"><Navbar user={session?.user} register={register||reset}
     go={()=>{setRegister(!(register||reset));closeReset();}} logout={()=>{setSession(null);setMessage({text:'Signed out.'});}}/>
    {message&&<div id="message" role={message.error?'alert':'status'} className={message.error?'error':''}>{message.text}</div>}
    {session?(session.user.role==='admin'?<AdminDashboard user={session.user} api={api} perform={perform}/>:<EmployeeDashboard user={session.user} api={api} perform={perform}/>)
    :reset?<ForgotPassword cancel={closeReset}/>
    :register?<Register submit={signup}/>:<Login onLogin={login} onForgotPassword={openReset} busy={busy}/>}
  </div>;
}
