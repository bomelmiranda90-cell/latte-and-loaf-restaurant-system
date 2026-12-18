import {serve,assert,fail,paid,state,getOrder,board,erp,resource,lock} from './common.mjs';
const next={Pending:'Preparing',Preparing:'Ready',Ready:'Served'};
serve('kitchen-service',async(m,u,{type,name},body)=>{
 if(type==='Sales Order'&&m==='GET'&&!name)return board(u,true);
 if(type==='Sales Order'&&name){
   if(m==='GET'){const o=await getOrder(name);assert(paid(o),'Order is not paid',409);return {data:{name:o.name,creation:o.creation,modified:o.modified,docstatus:o.docstatus,payment_status:o.payment_status,kitchen_status:o.kitchen_status,po_no:o.po_no,items:o.items.map(i=>({item_code:i.item_code,item_name:i.item_name,qty:i.qty}))}};}
   if(m==='PUT')return lock(name,async()=>{
      const o=await getOrder(name);assert(paid(o),'Order is not paid',409);
      assert(Object.keys(body||{}).length===1&&next[state(o)]&&body.kitchen_status===next[state(o)],'Invalid kitchen transition',409);
      const updated=(await erp(resource(type,name),'PUT',{kitchen_status:body.kitchen_status})).data;
      return {data:{name:updated.name,docstatus:updated.docstatus,payment_status:updated.payment_status,kitchen_status:updated.kitchen_status}};
   });
 }
 fail(404,'Kitchen service: unsupported operation');
});
