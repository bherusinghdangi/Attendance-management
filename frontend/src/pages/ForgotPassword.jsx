export default function ForgotPassword({cancel}){
  return <section className="panel" id="login-panel">
    <h2>Forgot password?</h2>
    <p>Contact your attendance administrator to reset your password.</p>
    <button className="secondary" type="button" onClick={cancel}>Back to sign in</button>
  </section>;
}
