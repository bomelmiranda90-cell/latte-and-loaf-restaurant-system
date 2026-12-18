import http from 'node:http';
export const COMPANY='Latte & Loaf', CUSTOMER='Walk-in Customer', WAREHOUSE='Stores - L&L', PRICE_LIST='Standard Selling';
export const ERP=process.env.ERP_BASE_URL || 'http://host.docker.internal:8000';
export const resource=(type,name)=>'/api/resource/'+encodeURIComponent(type)+(name?'/'+encodeURIComponent(name):'');
export const fail=(status,message)=>{throw Object.assign(new Error(message),{status});};
export const assert=(ok,message,status=400)=>{if(!ok)fail(status,message);};
export function today(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
export const paid=o=>o?.payment_status==='Paid' && Number(o.docstatus)<2;
export const active=o=>o?.company===COMPANY && Number(o.docstatus)<2;
export const state=o=>o.kitchen_status==='Done'?'Served':o.kitchen_status||'Pending';
export const query=obj=>new URLSearchParams(Object.entries(obj).map(([k,v])=>[k,typeof v==='string'?v:JSON.stringify(v)]));
export const list=(type,fields,filters,extra={})=>erp(resource(type)+'?'+query({fields,filters,limit_page_length:500,...extra}));
export async function getOrder(name){const o=(await erp(resource('Sales Order',name))).data;assert(active(o),'Order unavailable',404);return o;}
export async function erp(path,method='GET',body){
  let response;
  const headers={'Content-Type':'application/json'};
  if(process.env.ERP_AUTHORIZATION)headers.Authorization=process.env.ERP_AUTHORIZATION;
  if(process.env.ERP_KONG_KEY)headers.apikey=process.env.ERP_KONG_KEY;
  try {response=await fetch(new URL(path,ERP),{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(30000),redirect:'error'});}
  catch {fail(502,'ERP upstream unavailable; check existing Kong and ERPNext.');}
  const value=await response.json().catch(()=>null);
  if(!response.ok || !value)fail(response.status>=400&&response.status<500?response.status:502,'ERP request unsuccessful (HTTP '+response.status+'). Check ERPNext before retrying.');
  return value;
}
export function requiredCompany(body){assert(body && body.company===COMPANY&&body.customer===CUSTOMER,'Invalid company/customer');}
export function lines(body){assert(Array.isArray(body?.items)&&body.items.length>0&&body.items.length<=100,'Invalid order items');return body.items.map(i=>{const qty=Number(i.qty),rate=Number(i.rate);assert(typeof i.item_code==='string'&&i.item_code.length>0&&Number.isSafeInteger(qty)&&qty>0&&qty<=1000&&Number.isFinite(rate)&&rate>=0,'Invalid item quantity/rate');return {item_code:i.item_code,qty,rate};});}
export const cents=n=>Math.round(Number(n)*100);
export function totals(rows){return rows.reduce((sum,i)=>sum+cents(i.qty*i.rate),0);}
export function matchingLines(a,b){const make=rows=>{const obj={};for(const r of rows){const key=JSON.stringify([r.item_code,cents(r.rate)]);obj[key]=(obj[key]||0)+Number(r.qty);}return JSON.stringify(Object.entries(obj).sort());};return make(a)===make(b);}
export function parseResource(path){const bits=path.split('/').slice(1).map(x=>decodeURIComponent(x));return bits[0]==='api'&&bits[1]==='resource'&&bits.length>=3&&bits.length<=4?{type:bits[2],name:bits[3]}:{};}
export function readParam(u,key,defaultValue){try{return u.searchParams.has(key)?JSON.parse(u.searchParams.get(key)):defaultValue;}catch{fail(400,'Invalid '+key);}}
export function page(u){return {limit_start:Math.max(0,Math.min(100000,Number(u.searchParams.get('limit_start'))||0)),limit_page_length:Math.max(1,Math.min(500,Number(u.searchParams.get('limit_page_length'))||100))};}
export async function catalog(type,u){const p=page(u);
 if(type==='Item')return list(type,['name','item_code','item_name','item_group','image'],[['disabled','=',0],['is_sales_item','=',1]],p);
 if(type==='Item Price')return list(type,['item_code','price_list_rate'],[['price_list','=',PRICE_LIST],['selling','=',1]],p);
 if(type==='Bin')return list(type,['item_code','actual_qty'],[['warehouse','=',WAREHOUSE]],p);
 fail(404,'Unknown catalog endpoint');
}
export async function board(u,includeDetails=false){
 const fields=['name','creation','modified','docstatus','payment_status','kitchen_status',...(includeDetails?['po_no']:[])];
 const result=await list('Sales Order',fields,[['company','=',COMPANY],['transaction_date','=',today()],['docstatus','<',2],['payment_status','=','Paid']],{...page(u),order_by:'creation asc, name asc'});
 // Preserve page length for browser pagination (served orders excluded by browser).
 return {data:result.data.filter(paid).map(o=>Object.fromEntries(fields.map(f=>[f,o[f]])))};
}
export const orderRef=name=>'LATTE-LOAF:'+name;
export async function invoices(name){return (await list('Sales Invoice',['name','docstatus'],[['company','=',COMPANY],['po_no','=',orderRef(name)],['docstatus','<',2]],{limit_page_length:2})).data;}
export async function confirmedInvoice(name){const found=await invoices(name);assert(found.length===1&&Number(found[0].docstatus)===1,'Exactly one submitted invoice required',409);const doc=(await erp(resource('Sales Invoice',found[0].name))).data;assert(doc.company===COMPANY&&doc.po_no===orderRef(name)&&Number(doc.docstatus)===1&&Number(doc.update_stock)===1&&Number.isFinite(Number(doc.paid_amount))&&doc.outstanding_amount!=null&&Math.abs(Number(doc.outstanding_amount))<=.011&&cents(doc.paid_amount)===cents(doc.grand_total),'Invoice payment/stock not confirmed',409);return doc;}
const locks=new Set();
export async function lock(name,fn){assert(!locks.has(name),'Order busy; refresh and retry',409);locks.add(name);try{return await fn();}finally{locks.delete(name);}}
export function serve(service,handler){
 const port=Number(process.env.PORT||3000);
 http.createServer(async(req,res)=>{
  let statusCode=200,action='request';
  try {
    const u=new URL(req.url,'http://localhost'); const m=req.method;
    action=m+' '+u.pathname;
    let result;
    if(u.pathname==='/health'&&m==='GET')result={service,status:'running'};
    else {
      let body;
      if(m==='POST'||m==='PUT'){let raw='';for await(const chunk of req){raw+=chunk;assert(raw.length<=200000,'Request too large',413);}try{body=JSON.parse(raw);}catch{fail(400,'Invalid JSON');}}
      result=await handler(m,u,parseResource(u.pathname),body);
    }
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store','X-Latte-Service':service});res.end(JSON.stringify(result));
  }catch(e){statusCode=e.status||500;res.writeHead(statusCode,{'Content-Type':'application/json','Cache-Control':'no-store','X-Latte-Service':service});res.end(JSON.stringify({message:e.status?e.message:'Unexpected service error'}));}
  console.log(JSON.stringify({time:new Date().toISOString(),service,action,status:statusCode}));
 }).listen(port,'0.0.0.0',()=>console.log(JSON.stringify({service,event:'started',port})));
}
