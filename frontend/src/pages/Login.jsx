import PasswordField from '../components/PasswordField.jsx';
export default function Login({onLogin,onForgotPassword,busy}){
  return <section className="panel" id="login-panel"><h2>Sign in</h2><p>Use your employee or administrator account.</p>
    <form onSubmit={onLogin}><label>Email<input name="email" type="email" autoComplete="username" required/></label>
    <PasswordField autoComplete="current-password" required/>
    <div className="actions"><button disabled={busy}>{busy?'Signing in…':'Sign in'}</button><button type="button" className="secondary" onClick={onForgotPassword}>Forgot password?</button></div></form></section>;
}
