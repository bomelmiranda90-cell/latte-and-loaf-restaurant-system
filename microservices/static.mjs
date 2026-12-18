import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
const root=process.env.WEB_ROOT||'/app';
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const allowed=new Set(['Kiosk','Cashier POS','Kitchen View','Customer Order View','shared']);
const config=`(()=>{const p=decodeURIComponent(location.pathname);const service=p.startsWith('/Cashier POS/')||p.endsWith('/demo-payment.html')?'cashier-api':p.startsWith('/Kitchen View/')?'kitchen-api':p.startsWith('/Customer Order View/')?'pickup-api':'order-api';window.LATTE_CONFIG=Object.freeze({API_BASE:location.origin+'/'+service,FILES_BASE:location.protocol+'//'+location.hostname+':8080',COMPANY:'Latte & Loaf',CUSTOMER:'Walk-in Customer',PRICE_LIST:'Standard Selling',PAYMENT_FIELD:'payment_status',KITCHEN_FIELD:'kitchen_status',POLL_MS:4000});})();`;
const landing=`<!doctype html><html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Latte & Loaf</title><body style="font:18px system-ui;max-width:640px;margin:60px auto;padding:20px;background:#f5f3ee;color:#235844"><h1>Latte &amp; Loaf</h1><p>Classroom system demonstration</p><ul style="line-height:2.3"><li><a href="/Kiosk/index.html">Self-service kiosk</a></li><li><a href="/Cashier%20POS/cashier-index.html">Cashier POS</a></li><li><a href="/Kitchen%20View/index.html">Kitchen display</a></li><li><a href="/Customer%20Order%20View/customer.html">Customer pickup</a></li><li><a href="/Kiosk/demo-payment.html">Simulated payment verifier</a></li></ul></body></html>`;
http.createServer(async(req,res)=>{
 try{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
  const url=new URL(req.url,'http://localhost');const p=decodeURIComponent(url.pathname);
  if(p==='/'){res.writeHead(200,{'Content-Type':types['.html']});res.end(landing);return;}
  if(p==='/shared/config.js'){res.writeHead(200,{'Content-Type':types['.js'],'Cache-Control':'no-store'});res.end(config);return;}
  const parts=p.split('/').slice(1);const ext=path.extname(p);
  if(!allowed.has(parts[0])||!types[ext]||parts.some(s=>s==='..'||s.startsWith('.')||s.includes('\\'))||p.includes('config.example'))throw Error();
  const bytes=await readFile(path.join(root,...parts));res.writeHead(200,{'Content-Type':types[ext],'Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:bytes);
 }catch{res.writeHead(404);res.end('Not found');}
}).listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('web service running'));
