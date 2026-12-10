const openDb=require('./config/db');
const {existsSync}=require('node:fs');
const {DatabaseSync}=require('node:sqlite');
const {mongoStore}=require('./config/store');
const {createApp,bootstrap}=require('./app');
(async()=>{
  const {JWT_SECRET,ADMIN_EMAIL,ADMIN_PASSWORD,ATTENDANCE_TZ='Asia/Kolkata',
    MONGODB_URI,MONGODB_DB='employee_attendance',DB_PATH='data/attendance.sqlite',HOST='127.0.0.1',PORT='3000'}=process.env;
  if(!JWT_SECRET||Buffer.byteLength(JWT_SECRET)<32)throw new Error('Run npm run setup or supply a JWT_SECRET of at least 32 bytes');
  const serveFrontend=process.env.SERVE_FRONTEND==='1';
  if(process.env.NODE_ENV==='production'&&!MONGODB_URI)throw new Error('Production requires MONGODB_URI; SQLite is for local development.');
  if(serveFrontend&&!existsSync(require('node:path').resolve(__dirname,'../frontend/dist/index.html')))
    throw new Error('Build the React frontend before starting with SERVE_FRONTEND=1.');
  let db;
  try{db=MONGODB_URI?await mongoStore(MONGODB_URI,MONGODB_DB):openDb(DB_PATH);}
  catch(error){throw new Error(MONGODB_URI?'MongoDB connection failed ('+(error.code||error.name)+'). Check the URI, database user and IP access list.':'Could not open local attendance database.');}
  try{
    if(MONGODB_URI&&DB_PATH!==':memory:'&&existsSync(DB_PATH)&&!await db.counters.findOne({_id:'sqlite-import-v1'})){
      const local=new DatabaseSync(DB_PATH,{readOnly:true});
      let existing;
      try{
        existing=local.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='users'").get()&&local.prepare('SELECT 1 FROM users LIMIT 1').get();
      }finally{local.close();}
      if(existing)throw Object.assign(new Error('Existing SQLite data detected. Run npm run migrate:mongodb before starting with MongoDB.'),{code:'MIGRATION_REQUIRED'});
    }
    await bootstrap(db,ADMIN_EMAIL,ADMIN_PASSWORD);
  }
  catch(error){await db.close();if(error.code==='MIGRATION_REQUIRED')throw error;throw new Error('Could not initialize attendance database ('+(error.code||error.name)+').');}
  const server=createApp({db,secret:JWT_SECRET,zone:ATTENDANCE_TZ,serveFrontend}).listen(Number(PORT),HOST,()=>console.log('Attendance API listening at http://'+HOST+':'+server.address().port+' ['+(MONGODB_URI?'MongoDB':'SQLite')+']'));
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(()=>void db.close()));
})().catch(error=>{console.error(error.message);process.exitCode=1;});


