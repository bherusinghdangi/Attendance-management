const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
const {asStore}=require('../config/store');
const {fail}=require('../middleware/errorHandler');
const {tokenOptions}=require('../middleware/authentication');
const {cleanUser,emailOf,passwordOf,nameOf,departmentOf}=require('../middleware/validation');

async function bootstrap(db,email,password){
  const store=asStore(db);
  if(await store.hasAdmin())return;
  const password_hash=await bcrypt.hash(passwordOf(password),12);
  try{await store.createUser({name:'Administrator',email:emailOf(email),department:'',password_hash,role:'admin'});}
  catch(err){if(err.code!==11000||!await store.hasAdmin())throw err;}
}
function authController(store,secret){
  const fakeHash=bcrypt.hashSync('unused-placeholder',12);
  const login=async(req,res)=>{
    const {email,password}=req.body;
    const user=await store.userByEmail(emailOf(email));
    const matched=await bcrypt.compare(passwordOf(password),user?.password_hash||fakeHash);
    if(!matched||!user?.active)fail(401,'Invalid email or password');
    const token=jwt.sign({ver:user.token_version},secret,{...tokenOptions,algorithm:'HS256',subject:String(user.id),expiresIn:'1h'});
    res.json({token,user:cleanUser(user)});
  };
  const register=async(req,res)=>{
    const {name,email,department,password}=req.body;
    const values={name:nameOf(name),email:emailOf(email),department:departmentOf(department),role:'employee'};
    values.password_hash=await bcrypt.hash(passwordOf(password),12);
    res.status(201).json(cleanUser(await store.createUser(values)));
  };
  return {login,register};
}
module.exports={authController,bootstrap};
