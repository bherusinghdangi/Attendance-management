import AttendanceSection from '../components/AttendanceSection.jsx';
export default function EmployeeDashboard({user,api,perform}){
  return <main><section className="intro"><p className="eyebrow">EMPLOYEE</p><h2>Welcome, {user.name}</h2></section>
  <AttendanceSection api={api} perform={perform}/></main>;
}
