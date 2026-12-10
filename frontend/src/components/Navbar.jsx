export default function Navbar({user,register,go,logout}){
  return <header><div><p className="eyebrow">TEAM OPERATIONS</p><h1>Attendance Desk</h1></div>
    <nav aria-label="Account">{user?<button className="secondary" onClick={logout}>Sign out</button>:
      <button className="secondary" onClick={go}>{register?'Go to sign in':'Register'}</button>}</nav>
  </header>;
}
