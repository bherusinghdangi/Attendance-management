const {fail}=require('../middleware/errorHandler');
const {id,dateOf,statusOf,positive}=require('../middleware/validation');
module.exports=function attendanceController(store,{zone='Asia/Kolkata',clock=()=>new Date()}={}){
  const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
  const today=()=>{
    const parts=Object.fromEntries(formatter.formatToParts(clock()).map(({type,value})=>[type,value]));
    return `${parts.year}-${parts.month}-${parts.day}`;
  };
  const find=async req=>{
    const row=await store.record(id(req.params.id));
    if(!row||(req.user.role==='employee'&&row.employeeId!==req.user.id))fail(404,'Attendance record not found');
    return row;
  };
  const list=async(req,res)=>{
    const {from,to,page,limit,employeeId}=req.query;
    if(req.user.role==='employee'&&employeeId!==undefined)fail(403,'Employee filter is admin only');
    const who=req.user.role==='employee'?req.user.id:employeeId===undefined?null:id(employeeId);
    const min=from===undefined?null:dateOf(from),max=to===undefined?null:dateOf(to);
    if(min&&max&&min>max)fail(400,'from must not be after to');
    const p=positive(page,1,100000),size=positive(limit,50,100);
    res.json({...await store.attendance({who,min,max,limit:size,offset:(p-1)*size}),page:p,limit:size});
  };
  const create=async(req,res)=>{
    const b=req.body;
    if(req.user.role==='employee'&&Object.hasOwn(b,'employeeId'))fail(403,'Employees can only record their own attendance');
    const self=req.user.role==='employee';
    const current=self?today():null;
    const date=self&&!Object.hasOwn(b,'date')?current:dateOf(b.date);
    if(self&&date!==current)fail(400,`Employees can only record attendance for today (${current}).`);
    const who=self?req.user.id:id(b.employeeId);
    const employee=await store.user(who);
    if(!employee?.active||employee.role!=='employee')fail(404,'Employee not found');
    res.status(201).json(await store.createRecord({employeeId:who,date,status:statusOf(b.status)}));
  };
  const update=async(req,res)=>{
    const row=await find(req);
    const updated=await store.updateRecord(row.id,{date:dateOf(req.body.date),status:statusOf(req.body.status)});
    if(!updated)fail(404,'Attendance record not found');
    res.json(updated);
  };
  const read=async(req,res)=>res.json(await find(req));
  const remove=async(req,res)=>{
    const row=await find(req);
    if(!await store.deleteRecord(row.id))fail(404,'Attendance record not found');
    res.status(200).json({message:'Attendance deleted',id:row.id});
  };
  return {list,create,update,read,remove};
};
