const employee={role:'employee',active:1};
const fields={id:1,employeeId:1,date:1,status:1,_id:0};

function sqliteStore(db){
  const attendance='SELECT id,employee_id AS employeeId,work_date AS date,status FROM attendance';
  const user=id=>db.prepare('SELECT * FROM users WHERE id=?').get(id);
  const record=id=>db.prepare(attendance+' WHERE id=?').get(id);
  return {
    user, record,
    userByEmail:email=>db.prepare('SELECT * FROM users WHERE email=?').get(email),
    hasAdmin:()=>!!db.prepare("SELECT id FROM users WHERE role='admin'").get(),
    createUser:({name,email,department,password_hash,role})=>user(db.prepare('INSERT INTO users(name,email,department,password_hash,role) VALUES(?,?,?,?,?)').run(name,email,department,password_hash,role).lastInsertRowid),
    employees:(limit,offset)=>{
      const where=" FROM users WHERE role='employee' AND active=1";
      return {data:db.prepare('SELECT *'+where+' ORDER BY id LIMIT ? OFFSET ?').all(limit,offset),total:db.prepare('SELECT COUNT(*) AS total'+where).get().total};
    },
    updateUser:(id,data,revoke)=>{
      const keys=Object.keys(data);
      const changes=keys.map(k=>k+'=?');
      if(revoke)changes.push('token_version=token_version+1');
      const updated=db.prepare("UPDATE users SET "+changes.join(',')+" WHERE id=? AND role='employee' AND active=1").run(...keys.map(k=>data[k]),id);
      return updated.changes?user(id):null;
    },
    attendance:({who,min,max,limit,offset})=>{
      const tests=[],args=[];
      for(const [clause,value] of [['employee_id=?',who],['work_date>=?',min],['work_date<=?',max]]){
        if(value!==null){tests.push(clause);args.push(value);}
      }
      const where=tests.length?' WHERE '+tests.join(' AND '):'';
      return {data:db.prepare(attendance+where+' ORDER BY work_date DESC,id DESC LIMIT ? OFFSET ?').all(...args,limit,offset),total:db.prepare('SELECT COUNT(*) AS total FROM attendance'+where).get(...args).total};
    },
    createRecord:({employeeId,date,status})=>record(db.prepare('INSERT INTO attendance(employee_id,work_date,status,check_in) VALUES(?,?,?,?)').run(employeeId,date,status,date+'T00:00:00.000Z').lastInsertRowid),
    updateRecord:(id,{date,status})=>db.prepare('UPDATE attendance SET work_date=?,status=? WHERE id=?').run(date,status,id).changes?record(id):null,
    deleteRecord:id=>!!db.prepare('DELETE FROM attendance WHERE id=?').run(id).changes
  };
}

async function mongoStore(uri,name='employee_attendance'){
  const {MongoClient}=require('mongodb');
  const client=new MongoClient(uri,{serverSelectionTimeoutMS:8000,appName:'employee-attendance'});
  try{
    await client.connect();
    const db=client.db(name),users=db.collection('users'),records=db.collection('attendance'),counters=db.collection('counters');
    await Promise.all([
      users.createIndex({id:1},{unique:true}),
      users.createIndex({email:1},{unique:true}),
      users.createIndex({role:1},{unique:true,partialFilterExpression:{role:'admin'},name:'one_app_admin'}),
      users.createIndex({role:1,active:1,id:1}),
      records.createIndex({id:1},{unique:true}),
      records.createIndex({employeeId:1,date:-1},{unique:true}),
      records.createIndex({date:-1,id:-1})
    ]);
    const nextId=async key=>(await counters.findOneAndUpdate({_id:key},{$inc:{value:1}},{upsert:true,returnDocument:'after'})).value;
    const page=async(collection,filter,sort,limit,offset,projection)=>{
      const [data,total]=await Promise.all([collection.find(filter,{projection}).sort(sort).skip(offset).limit(limit).toArray(),collection.countDocuments(filter)]);
      return {data,total};
    };
    return {
      users,records,counters,close:()=>client.close(),
      user:id=>users.findOne({id}),
      userByEmail:email=>users.findOne({email}),
      hasAdmin:async()=>!!await users.findOne({role:'admin'},{projection:{_id:1}}),
      createUser:async data=>{
        const user={...data,id:await nextId('users'),active:1,token_version:0};
        await users.insertOne(user);return user;
      },
      employees:(limit,offset)=>page(users,employee,{id:1},limit,offset,{_id:0}),
      updateUser:(id,data,revoke)=>users.findOneAndUpdate({id,...employee},{$set:data,...(revoke?{$inc:{token_version:1}}:{})},{returnDocument:'after'}),
      record:id=>records.findOne({id},{projection:fields}),
      attendance:({who,min,max,limit,offset})=>page(records,{
        ...(who===null?{}:{employeeId:who}),
        ...(min||max?{date:{...(min?{$gte:min}:{}),...(max?{$lte:max}:{})}}:{})
      },{date:-1,id:-1},limit,offset,fields),
      createRecord:async data=>{
        const row={...data,id:await nextId('attendance')};
        await records.insertOne({...row});return row;
      },
      updateRecord:(id,data)=>records.findOneAndUpdate({id},{$set:data},{returnDocument:'after',projection:fields}),
      deleteRecord:async id=>!!(await records.deleteOne({id})).deletedCount
    };
  }catch(err){await client.close();throw err;}
}

const asStore=db=>typeof db.prepare==='function'?sqliteStore(db):db;
module.exports={asStore,mongoStore};
