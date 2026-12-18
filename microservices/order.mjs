import {serve,assert,fail,resource,erp,list,requiredCompany,lines,catalog,getOrder,COMPANY,CUSTOMER,WAREHOUSE,PRICE_LIST,today} from './common.mjs';
serve('order-service',async(m,u,{type,name},body)=>{
 if(m==='GET'&&!name&&['Item','Item Price'].includes(type))return catalog(type,u);
 if(m==='GET'&&u.pathname==='/api/method/frappe.client.get_list'){
   // Fixed optional bestseller query, not unrestricted RPC access.
   return erp('/api/method/frappe.client.get_list?doctype=Sales%20Order%20Item&parent=Sales%20Order&fields=%5B%22item_code%22%2C%22qty%22%5D&filters=%5B%5B%22docstatus%22%2C%22%3C%22%2C2%5D%5D&limit_page_length=5000');
 }
 if(type==='Sales Order'&&m==='GET'&&name){const o=await getOrder(name);return {data:{name:o.name,docstatus:o.docstatus,payment_status:o.payment_status,kitchen_status:o.kitchen_status}};}
 if(type==='Sales Order'&&m==='POST'&&!name){
   requiredCompany(body);const rows=lines(body);
   const [prices,items]=await Promise.all([
    list('Item Price',['item_code','price_list_rate'],[['price_list','=',PRICE_LIST],['selling','=',1],['item_code','in',rows.map(i=>i.item_code)]]),
    list('Item',['name'],[['disabled','=',0],['is_sales_item','=',1],['name','in',rows.map(i=>i.item_code)]])]);
   const rate=new Map(prices.data.map(i=>[i.item_code,Number(i.price_list_rate)]));
   const allowed=new Set(items.data.map(i=>i.name));
   for(const i of rows){assert(allowed.has(i.item_code)&&rate.has(i.item_code),'Unavailable menu item');assert(Math.round(i.rate*100)===Math.round(rate.get(i.item_code)*100),'Price changed; reload menu',409);i.rate=rate.get(i.item_code);}
   const date=today();
   const order={doctype:'Sales Order',company:COMPANY,customer:CUSTOMER,order_type:'Sales',selling_price_list:PRICE_LIST,set_warehouse:WAREHOUSE,transaction_date:date,delivery_date:date,po_no:String(body.po_no||'WALK-IN | CASH').slice(0,140),docstatus:Number(body.docstatus)===1?1:0,payment_status:'Unpaid',kitchen_status:'Pending',items:rows.map(i=>({...i,delivery_date:date}))};
   return erp(resource(type),'POST',order);
 }
 fail(404,'Order service: unsupported operation');
});
