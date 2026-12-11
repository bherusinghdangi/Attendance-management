const {test}=require('node:test');
const assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const openDb=require('../config/db');
const {createApp,bootstrap}=require('../app');

test('approved attendance API',async t=>{
  const db=openDb(':memory:'),password=randomBytes(18).toString('hex'),adminEmail='admin@example.test';
  await bootstrap(db,adminEmail,password);
  const server=createApp({db,secret:randomBytes(36).toString('hex'),zone:'Asia/Kolkata',clock:()=>new Date('2026-12-08T19:00:00Z')}).listen(0,'127.0.0.1');
  await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
  t.after(()=>new Promise(resolve=>server.close(()=>{db.close();resolve();})));
  const base='http://127.0.0.1:'+server.address().port+'/api';
  async function call(method,path,expected,body,token){
    const headers={};if(body!==undefined)headers['Content-Type']='application/json';if(token)headers.Authorization='Bearer '+token;
    const res=await fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
    const json=await res.json();
    assert.equal(res.status,expected,method+' '+path+' '+JSON.stringify(json));
    return json;
  }
  const login=email=>call('POST','/auth/login',200,{email,password});
  const details={name:'Test Employee',email:'employee@example.test',department:'IT',password};
  const other={...details,email:'other@example.test'};
  let admin,employee,second,record,otherRecord;
  await t.test('admin login',async()=>{const a=await login(adminEmail);assert.equal(a.user.role,'admin');admin=a.token;});
  await t.test('admin create employee with department',async()=>{
    employee=await call('POST','/employees',201,details,admin);assert.equal(employee.department,'IT');assert.equal(employee.password_hash,undefined);
  });
  await t.test('admin retrieve employees and one employee',async()=>{
    const list=await call('GET','/employees',200,undefined,admin);assert.equal(list.data[0].id,employee.id);
    assert.equal((await call('GET','/employees/'+employee.id,200,undefined,admin)).email,details.email);
  });
  await t.test('admin PUT employee',async()=>{
    const row=await call('PUT','/employees/'+employee.id,200,{name:details.name,email:details.email,department:'Engineering'},admin);
    assert.equal(row.department,'Engineering');
  });
  await t.test('public registration validates department, duplicate email and role',async()=>{
    await call('POST','/auth/register',400,{...other,role:'admin'});
    await call('POST','/auth/register',400,{...other,department:''});
    second=await call('POST','/auth/register',201,other);assert.equal(second.role,'employee');
    await call('POST','/auth/register',409,other);
  });
  const employeeToken=(await login(details.email)).token,secondToken=(await login(other.email)).token;
  await t.test('employee attendance create and validation',async()=>{
    await call('POST','/attendance',401,{date:'2026-12-09',status:'Present'});
    await call('POST','/attendance',403,{date:'2026-12-09',status:'Present',employeeId:second.id},employeeToken);
    await call('POST','/attendance',400,{date:'2026-02-31',status:'Present'},employeeToken);
    await call('POST','/attendance',400,{date:'2026-12-09',status:'Unknown'},employeeToken);
    for(const date of ['2026-12-08','2026-12-10']){
      const error=await call('POST','/attendance',400,{date,status:'Present'},employeeToken);
      assert.match(error.error,/only record attendance for today \(2026-12-09\)/);
    }
    record=await call('POST','/attendance',201,{status:'Present'},employeeToken);
    assert.equal(record.employeeId,employee.id);
    assert.equal(record.date,'2026-12-09');
    await call('POST','/attendance',409,{date:record.date,status:'Absent'},employeeToken);
    otherRecord=await call('POST','/attendance',201,{employeeId:second.id,date:'2026-12-08',status:'Absent'},admin);
    assert.equal(otherRecord.date,'2026-12-08');
  });
  await t.test('ownership and authorization',async()=>{
    await call('GET','/employees',403,undefined,employeeToken);
    const mine=await call('GET','/attendance',200,undefined,employeeToken);assert.equal(mine.data.length,1);assert.equal(mine.data[0].id,record.id);
    await call('GET','/attendance/'+record.id,200,undefined,employeeToken);
    await call('GET','/attendance/'+record.id,404,undefined,secondToken);
    await call('GET','/attendance/'+otherRecord.id,404,undefined,employeeToken);
    await call('PUT','/attendance/'+record.id,403,{date:record.date,status:'Absent'},employeeToken);
    await call('DELETE','/attendance/'+record.id,403,undefined,employeeToken);
  });
  await t.test('admin updates and deletes attendance',async()=>{
    assert.equal((await call('GET','/attendance',200,undefined,admin)).total,2);
    assert.equal((await call('PUT','/attendance/'+record.id,200,{date:record.date,status:'Leave'},admin)).status,'Leave');
    await call('DELETE','/attendance/'+otherRecord.id,200,undefined,admin);
    await call('GET','/attendance/'+otherRecord.id,404,undefined,admin);
  });
  await t.test('admin DELETE employee returns 200 and revokes access',async()=>{
    assert.equal((await call('DELETE','/employees/'+employee.id,200,undefined,admin)).message,'Employee deleted');
    await call('GET','/employees/'+employee.id,404,undefined,admin);
    await call('GET','/attendance',401,undefined,employeeToken);
    await call('GET','/attendance/'+record.id,200,undefined,admin);
  });
});
