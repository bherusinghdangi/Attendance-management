class HttpError extends Error {
  constructor(status,message) { super(message); this.status = status; }
}
const fail = (code,message) => { throw new HttpError(code,message); };
const error = (err,req,res,next) => {
  if(res.headersSent) return next(err);
  if(err.type==='entity.parse.failed') return res.status(400).json({error:'Malformed JSON'});
  if(err.type==='entity.too.large') return res.status(413).json({error:'Request body too large'});
  if(err instanceof HttpError) return res.status(err.status).json({error:err.message});
  if(err.errcode===2067||err.code===11000) return res.status(409).json({error:'Email or attendance date already exists'});
  console.error('Request failed:',err.code||err.name);
  res.status(500).json({error:'Internal server error'});
};
module.exports={fail,error};

