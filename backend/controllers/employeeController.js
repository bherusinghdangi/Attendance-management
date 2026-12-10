const bcrypt=require('bcrypt');
const {fail}=require('../middleware/errorHandler');
const {id,own,cleanUser,nameOf,emailOf,passwordOf,positive,departmentOf}=require('../middleware/validation');
function employeeController(store){
  const find=async raw=>{
    const row=await store.user(id(raw));
    if(!row?.active||row.role!=='employee')fail(404,'Employee not found');
    return row;
  };
  const create=async(req,res)=>{
    const {name,email,password,department}=req.body;
    const values={name:nameOf(name),email:emailOf(email),department:departmentOf(department),role:'employee'};
    values.password_hash=await bcrypt.hash(passwordOf(password),12);
    res.status(201).json(cleanUser(await store.createUser(values)));
  };
  const list=async(req,res)=>{
    const limit=positive(req.query.limit,50,100),page=positive(req.query.page,1,100000);
    const {data,total}=await store.employees(limit,(page-1)*limit);
    res.json({data:data.map(cleanUser),total,page,limit});
  };
  const read=async(req,res)=>res.json(cleanUser(await find(req.params.id)));
  const update=async(req,res)=>{
    const target=await find(req.params.id), b=req.body, changes={};
    if(own(b,'name'))changes.name=nameOf(b.name);
    if(own(b,'email'))changes.email=emailOf(b.email);
    if(own(b,'department'))changes.department=departmentOf(b.department);
    if(own(b,'password'))changes.password_hash=await bcrypt.hash(passwordOf(b.password),12);
    if(!Object.keys(changes).length)fail(400,'Provide at least one field to update');
    const updated=await store.updateUser(target.id,changes,own(b,'password')||own(b,'email'));
    if(!updated)fail(404,'Employee not found');
    res.json(cleanUser(updated));
  };
  const remove=async(req,res)=>{
    const target=await find(req.params.id);
    if(!await store.updateUser(target.id,{active:0},true))fail(404,'Employee not found');
    res.status(200).json({message:'Employee deleted',id:target.id});
  };
  return {create,list,read,update,remove};
}
module.exports=employeeController;
