import {serve,fail,board} from './common.mjs';
serve('pickup-service',async(m,u,{type,name})=>{
 if(m==='GET'&&type==='Sales Order'&&!name){
   const {data}=await board(u);
   // Only the public queue identity and state, never customer data, items or payment details.
   return {data:data.map(o=>({name:o.name,docstatus:o.docstatus,payment_status:o.payment_status,kitchen_status:o.kitchen_status}))};
 }
 fail(404,'Pickup is read-only');
});
