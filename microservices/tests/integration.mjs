import {spawn} from 'node:child_process';
import http from 'node:http';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {today} from '../common.mjs';
const children=[];let server;
const COMPANY='Latte & Loaf',name='SAL-ORD-2026-99999',invName='ACC-SINV-TEST';
const item={item_code:'TEST',name:'TEST',item_name:'Test croissant',qty:1,rate:135};
let order,invoice,stock=29;
const files=['order','cashier','kitchen','pickup','static'];
const base=18090;
const request=async(i,path,method='GET',body)=>{const r=await fetch('http://127.0.0.1:'+(base+i)+path,{method,headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});return {status:r.status,body:await r.json(),service:r.headers.get('x-latte-service')};};
const orderPath='/api/resource/Sales%20Order',invoicePath='/api/resource/Sales%20Invoice';
try{
 server=http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://localhost');const p=decodeURIComponent(u.pathname);let data;
  let raw='';for await(const chunk of req)raw+=chunk;const body=raw?JSON.parse(raw):{};
  const filters=JSON.parse(u.searchParams.get('filters')||'[]');
  if(p==='/api/resource/Item')data=[item];
  else if(p==='/api/resource/Item Price')data=[{item_code:'TEST',price_list_rate:135}];
  else if(p==='/api/resource/Bin')data=[{item_code:'TEST',actual_qty:stock}];
  else if(p==='/api/resource/Sales Order'&&req.method==='POST'){order={...body,name,creation:today()+' 10:00:00',modified:today()+' 10:00:00'};data=order;}
  else if(p==='/api/resource/Sales Order')data=order&&(!filters.some(f=>f[0]==='payment_status'&&f[2]==='Paid')||order.payment_status==='Paid')?[order]:[];
  else if(p==='/api/resource/Sales Order/'+name){if(req.method==='PUT')order={...order,...body};data=order;}
  else if(p==='/api/resource/Sales Invoice'&&req.method==='POST'){invoice={...body,name:invName,grand_total:body.paid_amount,outstanding_amount:0};stock-=body.items.reduce((n,i)=>n+i.qty,0);data=invoice;}
  else if(p==='/api/resource/Sales Invoice')data=invoice?[invoice]:[];
  else if(p==='/api/resource/Sales Invoice/'+invName)data=invoice;
  else if(p==='/api/resource/Mode of Payment/Demo Cashless')data={enabled:1,accounts:[{company:COMPANY,default_account:'TEST'}]};
  if(data===undefined){res.writeHead(404);res.end('{}');return;}
  res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({data}));
 }).listen(base+5,'127.0.0.1');
 await once(server,'listening');
 for(let i=0;i<files.length;i++){const ch=spawn(process.execPath,['microservices/'+files[i]+'.mjs'],{env:{...process.env,PORT:String(base+i),ERP_BASE_URL:'http://127.0.0.1:'+(base+5),ORDER_URL:'http://127.0.0.1:'+base,WEB_ROOT:process.cwd()},stdio:['ignore','pipe','pipe']});children.push(ch);ch.stdout.on('data',d=>process.stdout.write(d));ch.stderr.on('data',d=>process.stderr.write(d));}
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 for(let i=0;i<4;i++){
  let result;for(let k=0;k<50;k++){try{result=await request(i,'/health');break;}catch{await pause(100);}}
  assert.equal(result?.status,200);assert.equal(result.service,files[i]+'-service');
 }
 const config=await (await fetch('http://127.0.0.1:'+(base+4)+'/shared/config.js')).text();assert(config.includes('pickup-api'));assert(config.includes('cashier-api'));assert.equal((await fetch('http://127.0.0.1:'+(base+4)+'/.env')).status,404);
 const body={company:COMPANY,customer:'Walk-in Customer',items:[item],payment_status:'Paid',kitchen_status:'Ready',po_no:'DINE IN | CASH'};
 assert.equal((await request(0,orderPath,'POST',{...body,items:[{...item,rate:1}]})).status,409);
 const created=await request(0,orderPath,'POST',body);assert.equal(created.status,200);assert.equal(created.body.data.payment_status,'Unpaid');assert.equal(created.body.data.kitchen_status,'Pending');
 assert.equal((await request(2,orderPath)).body.data.length,0);
 assert.equal((await request(2,orderPath+'/'+name,'PUT',{kitchen_status:'Preparing'})).status,409);
 assert.equal((await request(1,orderPath+'/'+name,'PUT',{payment_status:'Paid',kitchen_status:'Pending'})).status,409);
 assert.equal((await request(1,orderPath+'/'+name)).body.data.name,name);
 const payment={company:COMPANY,customer:'Walk-in Customer',po_no:'LATTE-LOAF:'+name,items:[item],payments:[{mode_of_payment:'Cash',amount:135,account:'TEST'}],paid_amount:135,discount_amount:0};
 assert.equal((await request(1,invoicePath,'POST',{...payment,paid_amount:1})).status,400);
 assert.equal((await request(1,invoicePath,'POST',payment)).status,200);
 assert.equal((await request(1,invoicePath,'POST',payment)).status,200);assert.equal(stock,28);
 assert.equal((await request(1,orderPath+'/'+name,'PUT',{payment_status:'Paid',kitchen_status:'Pending'})).status,200);
 assert.equal((await request(2,orderPath)).body.data.length,1);
 assert.equal((await request(2,orderPath+'/'+name,'PUT',{kitchen_status:'Ready'})).status,409);
 assert.equal((await request(2,orderPath+'/'+name,'PUT',{kitchen_status:'Preparing'})).status,200);
 assert.equal((await request(2,orderPath+'/'+name,'PUT',{kitchen_status:'Ready'})).status,200);
 const pickup=(await request(3,orderPath)).body.data[0];assert.equal(pickup.kitchen_status,'Ready');assert.equal(pickup.customer,undefined);assert.equal(pickup.items,undefined);
 assert.equal((await request(3,orderPath+'/'+name,'PUT',{kitchen_status:'Served'})).status,404);
 assert.equal((await request(2,orderPath+'/'+name,'PUT',{kitchen_status:'Served'})).status,200);
 assert.equal((await request(3,orderPath)).body.data[0].kitchen_status,'Served');
 assert.equal((await request(1,orderPath,'POST',body)).status,200); // actual Cashier -> Order service HTTP call
 invoice=undefined;order=undefined;
 assert.equal((await request(0,orderPath,'POST',{...body,po_no:'DINE IN | GCASH | NONE | DEMO DIRECT'})).status,200);
 assert.equal((await request(1,invoicePath,'POST',payment)).status,400);
 const demoPayment={...payment,payments:[{mode_of_payment:'Demo Cashless',amount:135,account:'TEST'}]};
 assert.equal((await request(1,invoicePath,'POST',demoPayment)).status,200);
 assert.equal((await request(1,orderPath+'/'+name,'PUT',{payment_status:'Paid',kitchen_status:'Pending'})).status,200);
 console.log('PASS: four separate Node processes, menu price validation, unpaid rejection, invoice/stock retry, paid release, kitchen state sequence, pickup read-only and cashier-to-order HTTP call; MOCK ERP ONLY.');
}finally{for(const child of children)child.kill();server?.close();}
