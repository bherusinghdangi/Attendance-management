export default function Login({onLogin,busy}){
  return <section className="panel" id="login-panel"><h2>Sign in</h2><p>Use your employee or administrator account.</p>
    <form onSubmit={onLogin}><label>Email<input name="email" type="email" autoComplete="username" required/></label>
    <label>Password<input name="password" type="password" autoComplete="current-password" required/></label>
    <button disabled={busy}>{busy?'Signing in…':'Sign in'}</button></form></section>;
}
