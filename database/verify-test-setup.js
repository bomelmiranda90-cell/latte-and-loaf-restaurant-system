/* Read-only, TEST ERPNext Desk only. No credentials, writes or submissions. */
(async()=>{
  const company="Latte & Loaf", warehouse="Stores - L&L", priceList="Standard Selling";
  if(!["localhost","127.0.0.1"].includes(location.hostname)||!/^\/(desk|app)(\/|$)/.test(location.pathname)){
    console.warn("Run in your own local authorized TEST ERPNext Desk.");return;
  }
  const q=async(type,fields,filters=[])=>{
    const params=new URLSearchParams({fields:JSON.stringify(fields),filters:JSON.stringify(filters),limit_page_length:"500"});
    const res=await fetch("/api/resource/"+encodeURIComponent(type)+"?"+params,{credentials:"same-origin",cache:"no-store"});
    if(!res.ok)throw Error(type+" returned HTTP "+res.status);
    return (await res.json()).data;
  };
  const checks=[
    ["Company",()=>q("Company",["name"],[["name","=",company]])],
    ["Warehouse",()=>q("Warehouse",["name"],[["name","=",warehouse],["company","=",company]])],
    ["Sellable menu items (first 500)",()=>q("Item",["item_code"],[["disabled","=",0],["is_sales_item","=",1]])],
    ["Selling prices (first 500)",()=>q("Item Price",["item_code"],[["price_list","=",priceList],["selling","=",1]])],
    ["Warehouse stock rows (first 500)",()=>q("Bin",["item_code","actual_qty"],[["warehouse","=",warehouse]])],
    ["Custom order status fields",()=>q("Custom Field",["fieldname","options","allow_on_submit"],[["dt","=","Sales Order"],["fieldname","in",["payment_status","kitchen_status","custom_payment_status","custom_kitchen_status"]]])],
    ["Demo Cashless payment mode",()=>q("Mode of Payment",["name","enabled"],[["name","=","Demo Cashless"]])]
  ];
  const summary=[];
  for(const [name,read]of checks){try{const rows=await read();summary.push({check:name,result:"OK",count:rows.length});if(name==="Custom order status fields")console.table(rows);}catch(e){summary.push({check:name,result:e.message,count:"—"});}}
  console.table(summary);
  console.log("Read-only verification complete. Review zero counts and field options; no records changed.");
})();
