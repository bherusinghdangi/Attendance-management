const {DatabaseSync}=require('node:sqlite');
const {mongoStore}=require('../config/store');
(async()=>{
  const {MONGODB_URI,MONGODB_DB='employee_attendance',DB_PATH='data/attendance.sqlite'}=process.env;
  if(!MONGODB_URI)throw new Error('Set MONGODB_URI in backend/.env first.');
  const local=new DatabaseSync(DB_PATH,{readOnly:true});
  let snapshot;
  try{
    local.exec('BEGIN');
    snapshot={
      users:local.prepare('SELECT id,name,email,department,password_hash,role,active,token_version FROM users ORDER BY id').all(),
      attendance:local.prepare('SELECT id,employee_id AS employeeId,work_date AS date,status FROM attendance ORDER BY id').all(),
      sequence:local.prepare("SELECT name,seq FROM sqlite_sequence WHERE name IN ('users','attendance')").all()
    };
    local.exec('COMMIT');
  }finally{local.close();}
  if(!snapshot.users.some(row=>row.role==='admin'))throw new Error('The SQLite file does not contain the expected administrator.');
  const mongo=await mongoStore(MONGODB_URI,MONGODB_DB);
  try{
    if(await mongo.counters.findOne({_id:'sqlite-import-v1'})){
      console.log('The SQLite import is already complete. Existing MongoDB records were not changed.');
      return;
    }
    async function checkTarget(collection,rows){
      const source=new Map(rows.map(row=>[row.id,row]));
      for await(const existing of collection.find({},{projection:{_id:0}})){
        const expected=source.get(existing.id);
        if(!expected||Object.keys(expected).some(key=>existing[key]!==expected[key])){
          throw Object.assign(new Error('Conflicting record'),{code:11000});
        }
      }
    }
    await checkTarget(mongo.users,snapshot.users);
    await checkTarget(mongo.records,snapshot.attendance);
    async function copy(collection,rows){
      for(const document of rows){
        // Match all source fields so an existing different record cannot be silently changed.
        await collection.updateOne({...document},{$setOnInsert:document},{upsert:true});
      }
    }
    await copy(mongo.users,snapshot.users);
    await copy(mongo.records,snapshot.attendance);
    for(const [key,rows] of [['users',snapshot.users],['attendance',snapshot.attendance]]){
      const upper=Math.max(rows.at(-1)?.id||0,snapshot.sequence.find(row=>row.name===key)?.seq||0);
      await mongo.counters.updateOne({_id:key},{$max:{value:upper}},{upsert:true});
    }
    await checkTarget(mongo.users,snapshot.users);
    await checkTarget(mongo.records,snapshot.attendance);
    if(await mongo.users.countDocuments()!==snapshot.users.length||await mongo.records.countDocuments()!==snapshot.attendance.length)
      throw new Error('Imported counts did not match SQLite');
    await mongo.counters.updateOne({_id:'sqlite-import-v1'},{$setOnInsert:{completedAt:new Date()}},{upsert:true});
    console.log('Imported '+snapshot.users.filter(row=>row.role==='employee'&&row.active).length+' active employees and '+snapshot.attendance.length+' attendance records. SQLite was not modified.');
  }finally{await mongo.close();}
})().catch(err=>{
  const safe=err.message==='Set MONGODB_URI in backend/.env first.'||err.message==='The SQLite file does not contain the expected administrator.';
  console.error(safe?err.message:err.code===11000?'Migration stopped: a target record is different. Existing records were not overwritten.':'Migration failed ('+(err.code||err.name)+'). Check the connection, database permissions and SQLite source.');
  process.exitCode=1;
});

