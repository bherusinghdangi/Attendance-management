module.exports=function logger(req,res,next){
  const started=performance.now();
  const path=req.path.replace(/[\x00-\x1f\x7f]/g,'').slice(0,150);
  res.once('finish',()=>console.info(`${req.method} ${path} ${res.statusCode} ${Math.round(performance.now()-started)}ms`));
  next();
};
