import {serve,assert,fail,resource,erp,list,requiredCompany,lines,matchingLines,cents,totals,catalog,getOrder,invoices,confirmedInvoice,orderRef,lock,readParam,page,COMPANY,CUSTOMER,WAREHOUSE,PRICE_LIST,today,paid} from './common.mjs';
const ORDER_URL=process.env.ORDER_URL||'http://order-service:3000';
serve('cashier-service',async(m,u,{type,name},body)=>{
 if(m==='GET'&&!name&&['Item','Item Price','Bin'].includes(type))return catalog(type,u);
 if(type==='Sales Order'){
   if(m==='GET'&&name)return {data:await getOrder(name)};
   if(m==='POST'&&!name){
      const r=await fetch(ORDER_URL+resource(type),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(35000)}).catch(()=>fail(502,'Order service unavailable'));
      const data=await r.json();if(!r.ok)fail(r.status,data.message||'Order creation failed');return data;
   }
   if(m==='GET'&&!name){
      const supplied=readParam(u,'filters',[]);assert(Array.isArray(supplied),'Invalid filters');
      const filters=[['company','=',COMPANY],['transaction_date','=',today()],['docstatus','<',2]];
      for(const f of supplied){if(Array.isArray(f)&&((f[0]==='name'&&['=','like'].includes(f[1]))||(f[0]==='payment_status'&&f[1]==='='&&f[2]==='Unpaid')||(f[0]==='po_no'&&f[1]==='like'&&f[2]==='%DEMO DIRECT')))filters.push(f);}
      return list(type,['name','company','creation','modified','docstatus','payment_status','kitchen_status','po_no'],filters,{...page(u),order_by:'creation desc'});
   }
   if(m==='PUT'&&name)return lock(name,async()=>{
      assert(body?.payment_status==='Paid'&&body.kitchen_status==='Pending'&&Object.keys(body).length===2,'Cashier can only release paid orders');
      const o=await getOrder(name);if(paid(o))return {data:o};
      const inv=await confirmedInvoice(name);assert(matchingLines(lines(o),lines(inv)),'Invoice items differ from order',409);
      return erp(resource(type,name),'PUT',{payment_status:'Paid',kitchen_status:'Pending'});
   });
 }
 if(type==='Sales Invoice'){
   if(m==='GET'&&!name){const filters=readParam(u,'filters',[]);const ref=filters.find(f=>f[0]==='po_no'&&f[1]==='=')?.[2];assert(typeof ref==='string'&&ref.startsWith('LATTE-LOAF:'),'Order reference required');await getOrder(ref.slice(11));return {data:await invoices(ref.slice(11))};}
   if(m==='GET'&&name){const doc=(await erp(resource(type,name))).data;assert(doc.company===COMPANY&&String(doc.po_no).startsWith('LATTE-LOAF:'),'Invoice unavailable',404);return {data:doc};}
   if(m==='POST'&&!name){
     requiredCompany(body);assert(typeof body.po_no==='string'&&body.po_no.startsWith('LATTE-LOAF:'),'Order reference required');const orderName=body.po_no.slice(11);
     return lock(orderName,async()=>{
       const o=await getOrder(orderName);const existing=await invoices(orderName);
       if(existing.length){return {data:await confirmedInvoice(orderName)};}
       assert(!paid(o),'Order already paid',409);
       const rows=lines(body);assert(matchingLines(rows,lines(o)),'Invoice must match order items',409);
       const sub=totals(rows),discount=cents(body.discount_amount||0),due=sub-discount;
       assert(discount===0||Math.abs(discount-Math.round(sub*.20))<=1,'Invalid discount');
       assert(Array.isArray(body.payments)&&body.payments.length===1,'One payment row required');
       const p=body.payments[0];const demo=String(o.po_no||'').trim().endsWith('DEMO DIRECT');
       assert(demo?p.mode_of_payment==='Demo Cashless':['Cash','GCash','Credit Card'].includes(p.mode_of_payment),'Invalid classroom payment mode');
       assert(cents(p.amount)===due&&cents(body.paid_amount)===due,'Payment amount mismatch');
       assert(typeof p.account==='string'&&p.account.length>0,'Payment account required');
       const invoice={doctype:'Sales Invoice',docstatus:1,is_pos:1,update_stock:1,company:COMPANY,customer:CUSTOMER,set_warehouse:WAREHOUSE,selling_price_list:PRICE_LIST,po_no:orderRef(orderName),items:rows.map(i=>({...i,warehouse:WAREHOUSE})),discount_amount:discount/100,apply_discount_on:'Grand Total',payments:[{mode_of_payment:p.mode_of_payment,amount:due/100,account:p.account}],paid_amount:due/100,account_for_change_amount:p.account,remarks:'CLASSROOM DEMONSTRATION — test transaction only'};
       return erp(resource(type),'POST',invoice);
     });
   }
 }
 if(m==='GET'&&type==='Mode of Payment'&&name==='Demo Cashless')return erp(resource(type,name));
 fail(404,'Cashier service: unsupported operation');
});
