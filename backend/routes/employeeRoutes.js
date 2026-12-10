const {Router}=require('express');
const {allow}=require('../middleware/validation');
const {role}=require('../middleware/authorization');
const {fail}=require('../middleware/errorHandler');
const employeeController=require('../controllers/employeeController');
module.exports=(db,secure)=>{
  const router=Router(), c=employeeController(db);
  router.use(secure,role('admin'));
  router.post('/',allow('name','email','department','password'),c.create);
  router.get('/',c.list);
  router.get('/:id',c.read);
  router.put('/:id',allow('name','email','department','password'),(req,res,next)=>{
    if(!['name','email','department'].every(key=>Object.hasOwn(req.body,key)))fail(400,'PUT requires name, email and department');
    next();
  },c.update);
  router.delete('/:id',c.remove);
  return router;
};
