import app from '../server/index.js';

export default function handler(req,res){
  const routedPath=req.query.path;
  if(!routedPath){return res.status(400).json({message:'Missing API route.'})}
  const pathname=Array.isArray(routedPath)?routedPath.join('/'):String(routedPath);
  const currentUrl=new URL(req.url,'http://vercel.local');
  currentUrl.searchParams.delete('path');
  const query=currentUrl.searchParams.toString();
  req.url=`/api/${pathname}${query?`?${query}`:''}`;
  return app(req,res);
}
