const express=require('express');
const {resolve}=require('node:path');
const {asStore}=require('./config/store');
const helmet=require('helmet');
const {auth}=require('./middleware/authentication');
const {error}=require('./middleware/errorHandler');
const logger=require('./middleware/logger');
const json=require('./middleware/json');
const authRoutes=require('./routes/authRoutes');
const employeeRoutes=require('./routes/employeeRoutes');
const attendanceRoutes=require('./routes/attendanceRoutes');
function createApp({db,secret,zone='Asia/Kolkata',clock=()=>new Date(),serveFrontend=false}){
  db=asStore(db); const app=express(), secure=auth(db,secret);
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(logger);
  if(process.env.FRONTEND_ORIGIN) app.use('/api',require('./middleware/frontendOrigin')(process.env.FRONTEND_ORIGIN));
  app.use(json);
  app.use('/api',(req,res,next)=>{res.set('Cache-Control','no-store');next();});
  if(!serveFrontend)app.get('/',(req,res)=>res.json({name:'Employee Attendance API',status:'ok',health:'/api/health'}));
  app.get('/favicon.ico',(req,res)=>res.status(204).end());
  app.get('/api/health',(req,res)=>res.json({status:'ok',attendanceTimezone:zone}));
  app.use('/api/auth',authRoutes(db,secret));
  app.use('/api/employees',employeeRoutes(db,secure));
  app.use('/api/attendance',attendanceRoutes(db,secure,{zone,clock}));
  if(serveFrontend){
    const frontend=resolve(__dirname,'../frontend/dist');
    app.use('/api',(req,res)=>res.status(404).json({error:'Route not found'}));
    app.use(express.static(frontend));
  }
  app.use((req,res)=>res.status(404).json({error:'Route not found'}));
  app.use(error);
  return app;
}
module.exports={createApp,bootstrap:require('./controllers/authController').bootstrap};


