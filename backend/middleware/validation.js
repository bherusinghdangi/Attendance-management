const {fail}=require('./errorHandler');
const id = value => {
  if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(Number(value)) || Number(value)<1) fail(400,'Invalid ID');
  return Number(value);
};
const allow = (...keys) => (req,res,next) => {
  const b = req.body;
  if (!b || typeof b!=='object' || Array.isArray(b)) fail(400,'A JSON object is required');
  for (const key of Object.keys(b)) if (!keys.includes(key)) fail(400,'Unexpected field: '+key);
  next();
};

const own=(obj,key)=>Object.hasOwn(obj,key);
const cleanUser=({id,name,email,department,role,active})=>({id,name,email,department,role,active:!!active});
const nameOf=v=>{
  if(typeof v!=='string'||!v.trim()||v.trim().length>100) fail(400,'Name must be 1–100 characters');
  return v.trim();
};
const emailOf=v=>{
  if(typeof v!=='string'||v.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(v.trim())||v.trim().split('@').length!==2) fail(400,'Invalid email');
  return v.trim().toLowerCase();
};
const passwordOf=v=>{
  if(typeof v!=='string'||v.length<8||Buffer.byteLength(v)>72) fail(400,'Password must be at least 8 characters and at most 72 bytes');
  return v;
};
const dateOf=v=>{
  if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v) fail(400,'Date must be a valid YYYY-MM-DD');
  return v;
};
const stampOf=v=>{
  if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/.test(v)||!Number.isFinite(Date.parse(v))) fail(400,'Timestamp must be ISO 8601 with timezone');
  dateOf(v.slice(0,10));
  if (+v.slice(11,13)>23 || +v.slice(14,16)>59 || +v.slice(17,19)>59) fail(400,'Invalid time');
  return new Date(v).toISOString();
};
const noteOf=v=>{
  if(typeof v!=='string'||v.length>500) fail(400,'Note must be at most 500 characters');
  return v.trim();
};

  const positive=(v,def,max)=>{
    if(v===undefined) return def;
    const n=id(v);
    if(n>max) fail(400,'Pagination value exceeds '+max);
    return n;
  };

const departmentOf=v=>{
  if(typeof v!=='string'||!v.trim()||v.trim().length>100) fail(400,'Department must be 1–100 characters');
  return v.trim();
};
const statusOf=v=>{
  if(!['Present','Absent','Leave'].includes(v)) fail(400,'Status must be Present, Absent or Leave');
  return v;
};
module.exports={departmentOf,statusOf,id,allow,own,cleanUser,nameOf,emailOf,passwordOf,dateOf,stampOf,noteOf,positive};
