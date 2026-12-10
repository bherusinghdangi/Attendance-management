const {Router}=require('express');
const {rateLimit}=require('express-rate-limit');
const {allow}=require('../middleware/validation');
const {authController}=require('../controllers/authController');
module.exports=(db,secret)=>{
  const router=Router();
  const c=authController(db,secret);
  const limitLogin=rateLimit({windowMs:60_000,limit:30,standardHeaders:'draft-8',legacyHeaders:false,message:{error:'Too many login attempts; try again in a minute'}});
  router.post('/login',limitLogin,allow('email','password'),c.login);
  router.post('/register',limitLogin,allow('name','email','department','password'),c.register);
  return router;
};
