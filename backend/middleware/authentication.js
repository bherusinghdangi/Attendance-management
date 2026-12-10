const jwt = require('jsonwebtoken');
const {fail}=require('./errorHandler');
const tokenOptions = {issuer:'attendance-api',audience:'attendance-client'};
const auth = (db,secret) => async (req,res,next) => {
  const header = /^Bearer ([^\s]+)$/i.exec(req.get('Authorization')||'');
  if (!header) fail(401,'Bearer token required');
  let claims;
  try { claims=jwt.verify(header[1],secret,{...tokenOptions,algorithms:['HS256']}); }
  catch { fail(401,'Invalid or expired token'); }
  const user = await db.user(Number(claims.sub));
  if (!user?.active || user.token_version !== claims.ver) fail(401,'Session is no longer valid');
  req.user=user;
  next();
};
module.exports={auth,tokenOptions};

