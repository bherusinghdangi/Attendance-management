const {randomBytes}=require('node:crypto');
const {mkdirSync}=require('node:fs');
const newman=require('newman');
const openDb=require('../config/db');
const {createApp,bootstrap}=require('../app');
const collection=require('../api/Attendance.postman_collection.json');
(async()=>{
  const db=openDb(':memory:'),adminEmail='admin@example.test',adminPassword=randomBytes(24).toString('hex');
  await bootstrap(db,adminEmail,adminPassword);
  const server=createApp({db,secret:randomBytes(48).toString('hex')}).listen(0,'127.0.0.1',()=>{
    const values={baseUrl:'http://127.0.0.1:'+server.address().port,adminEmail,adminPassword,
      employeeEmail:process.env.POSTMAN_EMPLOYEE_EMAIL||'employee@example.test',employeePassword:randomBytes(24).toString('hex')};
    for(const v of collection.variable)if(Object.hasOwn(values,v.key))v.value=values[v.key];
    mkdirSync('reports',{recursive:true});
    newman.run({collection,reporters:['cli','junit'],reporter:{junit:{export:'reports/postman-junit.xml'}},timeoutRequest:10000},(err,result)=>{
      if(err)console.error(err);
      if(err||result.run.failures.length)process.exitCode=1;
      server.close(()=>db.close());
    });
  });
})().catch(err=>{console.error(err);process.exitCode=1;});
