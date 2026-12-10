const {fail}=require('./errorHandler');
const role = required => (req,res,next) => {
  if(req.user.role!==required) fail(403,'Requires '+required+' role');
  next();
};
module.exports={role};
