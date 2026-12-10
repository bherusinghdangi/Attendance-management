module.exports=value=>{
  const origin=new URL(value).origin;
  if(origin!==value||!value.startsWith('https://'))throw new Error('FRONTEND_ORIGIN must be an exact HTTPS origin without a trailing slash.');
  return (req,res,next)=>{
    res.vary('Origin');
    if(req.get('Origin')!==origin)return next();
    res.set('Access-Control-Allow-Origin',origin);
    if(req.method!=='OPTIONS')return next();
    res.set('Access-Control-Allow-Methods','GET,POST,PUT,DELETE,OPTIONS');
    res.set('Access-Control-Allow-Headers','Content-Type,Authorization');
    return res.status(204).end();
  };
};
