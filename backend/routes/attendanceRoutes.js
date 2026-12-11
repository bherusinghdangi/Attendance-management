const {Router}=require('express');
const {allow}=require('../middleware/validation');
const {role}=require('../middleware/authorization');
const attendanceController=require('../controllers/attendanceController');
module.exports=(db,secure,options)=>{
  const router=Router(), c=attendanceController(db,options), admin=role('admin');
  router.use(secure);
  router.post('/',allow('date','status','employeeId'),c.create);
  router.get('/',c.list);
  router.get('/:id',c.read);
  router.put('/:id',admin,allow('date','status'),c.update);
  router.delete('/:id',admin,c.remove);
  return router;
};
