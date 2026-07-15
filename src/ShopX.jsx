import { useState, useEffect, useCallback } from "react";

const CATEGORIES = ["all","electronics","jewelery","men's clothing","women's clothing"];
const SLIDES = [
  { bg:"linear-gradient(135deg,#0f0c29,#302b63,#24243e)", badge:"⚡ Flash Sale", title:"Next-Gen Electronics", sub:"Up to 60% off today only!", cat:"electronics", emoji:"📱", color:"#818cf8" },
  { bg:"linear-gradient(135deg,#4a1942,#c04848,#480048)", badge:"💎 Exclusive Drop", title:"Premium Jewellery", sub:"Handcrafted luxury pieces", cat:"jewelery", emoji:"💎", color:"#f472b6" },
  { bg:"linear-gradient(135deg,#0f2027,#203a43,#2c5364)", badge:"👗 Fashion Week", title:"Trending Styles 2026", sub:"Men's & Women's collection", cat:"men's clothing", emoji:"🛍️", color:"#34d399" },
];
const MOCK_REVIEWS = [
  { name:"Rahul S.", rating:5, text:"Absolutely amazing quality! Exactly as described.", date:"2 days ago", avatar:"R" },
  { name:"Priya M.", rating:4, text:"Great product, fast delivery. Would buy again!", date:"1 week ago", avatar:"P" },
  { name:"Avi K.", rating:5, text:"Exceeded my expectations. 10/10 recommend!", date:"2 weeks ago", avatar:"A" },
];
const C = {
  yellow:"#facc15", dark:"#0a0a0f", card:"#0f1623", border:"#1e293b",
  text:"#f1f5f9", muted:"#64748b", green:"#22c55e", red:"#ef4444",
};
const css = `
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#0a0a0f;color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
  img{max-width:100%}
  input::placeholder{color:#64748b}
  select{color:#f1f5f9}
  ::-webkit-scrollbar{width:4px}
  ::-webkit-scrollbar-track{background:#0f1623}
  ::-webkit-scrollbar-thumb{background:#334155;border-radius:2px}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
  @keyframes fadeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
  @keyframes slideIn{from{transform:translateX(100%)}to{transform:translateX(0)}}
  @keyframes popIn{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:scale(1)}}
  @keyframes shake{0%,100%{transform:none}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
  @keyframes tick{0%{transform:scale(0)}60%{transform:scale(1.2)}100%{transform:scale(1)}}
  .card-hover:hover{border-color:#facc1580!important;transform:translateY(-6px)!important;box-shadow:0 20px 60px rgba(250,204,21,.08)!important}
  .btn-hover:hover{filter:brightness(1.1);transform:scale(1.03)}
  .link:hover{color:#facc15!important}
  .fade-in{animation:fadeIn .3s ease}
  .slide-in{animation:slideIn .3s ease}
  .pop-in{animation:popIn .4s cubic-bezier(.34,1.56,.64,1)}
`;

/* ── helpers ── */
const Stars = ({ r, count, size=14 }) => (
  <div style={{display:"flex",alignItems:"center",gap:4}}>
    <span style={{fontSize:size}}>{[1,2,3,4,5].map(i=><span key={i} style={{color:i<=Math.round(r)?"#facc15":"#334155"}}>★</span>)}</span>
    {count!==undefined&&<span style={{fontSize:11,color:C.muted}}>({count})</span>}
  </div>
);
const Badge=({children,color="#facc15"})=>(
  <span style={{display:"inline-block",background:color+"22",color,fontSize:10,fontWeight:700,padding:"3px 8px",borderRadius:999,border:`1px solid ${color}40`}}>{children}</span>
);
const Input=({label,value,onChange,placeholder,type="text",error})=>(
  <div style={{marginBottom:14}}>
    {label&&<div style={{fontSize:12,fontWeight:600,color:C.muted,marginBottom:6}}>{label}</div>}
    <input value={value} onChange={onChange} placeholder={placeholder} type={type}
      style={{width:"100%",background:"#1a2235",border:`1.5px solid ${error?"#ef4444":C.border}`,borderRadius:10,padding:"11px 14px",color:C.text,fontSize:13,outline:"none",transition:"border-color .2s"}}/>
    {error&&<div style={{fontSize:11,color:"#f87171",marginTop:4}}>{error}</div>}
  </div>
);
const Toast=({msg,type="success",onClose})=>{
  useEffect(()=>{const t=setTimeout(onClose,2800);return()=>clearTimeout(t)},[onClose]);
  const bg=type==="success"?"#16a34a":type==="error"?"#dc2626":"#1d4ed8";
  return(
    <div className="fade-in" style={{position:"fixed",bottom:24,left:"50%",transform:"translateX(-50%)",background:bg,color:"#fff",padding:"12px 24px",borderRadius:999,fontSize:13,fontWeight:600,zIndex:300,display:"flex",alignItems:"center",gap:8,boxShadow:"0 8px 32px rgba(0,0,0,.5)",whiteSpace:"nowrap"}}>
      {type==="success"?"✅":type==="error"?"❌":"ℹ️"} {msg}
    </div>
  );
};

/* ── countdown ── */
function useCountdown(h=5){
  const [t,setT]=useState(h*3600+23*60+47);
  useEffect(()=>{const i=setInterval(()=>setT(s=>s>0?s-1:h*3600),1000);return()=>clearInterval(i)},[h]);
  return{h:String(Math.floor(t/3600)).padStart(2,"0"),m:String(Math.floor((t%3600)/60)).padStart(2,"0"),s:String(t%60).padStart(2,"0")};
}
const TimeBox=({val,label})=>(
  <div style={{textAlign:"center"}}>
    <div style={{background:"#0f1623",border:"1px solid #1e293b",borderRadius:8,padding:"5px 9px",fontSize:18,fontWeight:900,color:"#facc15",minWidth:38}}>{val}</div>
    <div style={{fontSize:9,color:C.muted,marginTop:2,textTransform:"uppercase"}}>{label}</div>
  </div>
);

/* ══════════════════════════════════════════════════════════
   CHECKOUT MODAL  (3 steps)
══════════════════════════════════════════════════════════ */
function CheckoutModal({cart,cartTotal,shipping,onClose,onSuccess}){
  const [step,setStep]=useState(1); // 1=address 2=payment 3=review
  const [addr,setAddr]=useState({name:"",phone:"",line:"",city:"",state:"",pin:""});
  const [pay,setPay]=useState("cod"); // cod | card | upi
  const [card,setCard]=useState({num:"",exp:"",cvv:"",holder:""});
  const [upi,setUpi]=useState("");
  const [errs,setErrs]=useState({});

  const total=(cartTotal+shipping).toFixed(2);

  const validateAddr=()=>{
    const e={};
    if(!addr.name.trim()) e.name="Name zaroori hai";
    if(!/^\d{10}$/.test(addr.phone)) e.phone="Valid 10-digit phone daalo";
    if(!addr.line.trim()) e.line="Address zaroori hai";
    if(!addr.city.trim()) e.city="City zaroori hai";
    if(!/^\d{6}$/.test(addr.pin)) e.pin="Valid 6-digit PIN daalo";
    setErrs(e);
    return Object.keys(e).length===0;
  };
  const validatePay=()=>{
    const e={};
    if(pay==="card"){
      if(!/^\d{16}$/.test(card.num.replace(/\s/g,""))) e.num="Valid 16-digit card number";
      if(!card.holder.trim()) e.holder="Cardholder name zaroori";
      if(!/^\d{2}\/\d{2}$/.test(card.exp)) e.exp="Format: MM/YY";
      if(!/^\d{3,4}$/.test(card.cvv)) e.cvv="Valid CVV";
    }
    if(pay==="upi"&&!/^[\w.\-_]{2,}@[a-z]{2,}$/.test(upi)) e.upi="Valid UPI ID daalo (e.g. name@upi)";
    setErrs(e);
    return Object.keys(e).length===0;
  };

  const next=()=>{
    if(step===1&&!validateAddr()) return;
    if(step===2&&!validatePay()) return;
    setStep(s=>s+1);
  };

  const fmtCard=v=>v.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim();

  const sidebarW=320;

  return(
    <div className="fade-in" style={{position:"fixed",inset:0,background:"rgba(0,0,0,.88)",backdropFilter:"blur(8px)",zIndex:100,display:"flex",alignItems:"flex-start",justifyContent:"center",overflowY:"auto",padding:"24px 12px"}}>
      <div style={{width:"100%",maxWidth:880,display:"grid",gridTemplateColumns:`1fr ${sidebarW}px`,gap:20,alignItems:"start"}}>

        {/* ── LEFT: form ── */}
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:22,overflow:"hidden"}}>
          {/* progress bar */}
          <div style={{background:"#0a0a0f",borderBottom:`1px solid ${C.border}`,padding:"16px 24px",display:"flex",alignItems:"center",gap:0}}>
            {["Delivery","Payment","Review"].map((l,i)=>{
              const n=i+1,done=n<step,active=n===step;
              return(
                <div key={l} style={{display:"flex",alignItems:"center",flex:i<2?1:"none"}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <div style={{width:28,height:28,borderRadius:"50%",background:done?"#22c55e":active?"#facc15":"#1e293b",border:`2px solid ${done?"#22c55e":active?"#facc15":"#334155"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:900,color:done||active?"#000":"#64748b",transition:"all .3s"}}>
                      {done?"✓":n}
                    </div>
                    <span style={{fontSize:13,fontWeight:600,color:done?"#22c55e":active?"#facc15":"#64748b"}}>{l}</span>
                  </div>
                  {i<2&&<div style={{flex:1,height:2,background:done?"#22c55e":"#1e293b",margin:"0 10px",transition:"background .3s"}}/>}
                </div>
              );
            })}
          </div>

          <div style={{padding:24}}>
            {/* STEP 1 — Address */}
            {step===1&&(
              <div className="fade-in">
                <div style={{fontSize:17,fontWeight:900,marginBottom:20,display:"flex",alignItems:"center",gap:8}}>📦 Delivery Address</div>
                <Input label="Full Name *" value={addr.name} onChange={e=>setAddr({...addr,name:e.target.value})} placeholder="Aapka poora naam" error={errs.name}/>
                <Input label="Phone Number *" value={addr.phone} onChange={e=>setAddr({...addr,phone:e.target.value.replace(/\D/g,"").slice(0,10)})} placeholder="10-digit mobile number" error={errs.phone}/>
                <Input label="Address (House/Flat, Street) *" value={addr.line} onChange={e=>setAddr({...addr,line:e.target.value})} placeholder="e.g. 42B, MG Road" error={errs.line}/>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  <Input label="City *" value={addr.city} onChange={e=>setAddr({...addr,city:e.target.value})} placeholder="City" error={errs.city}/>
                  <Input label="State" value={addr.state} onChange={e=>setAddr({...addr,state:e.target.value})} placeholder="State"/>
                </div>
                <Input label="PIN Code *" value={addr.pin} onChange={e=>setAddr({...addr,pin:e.target.value.replace(/\D/g,"").slice(0,6)})} placeholder="6-digit PIN" error={errs.pin}/>
              </div>
            )}

            {/* STEP 2 — Payment */}
            {step===2&&(
              <div className="fade-in">
                <div style={{fontSize:17,fontWeight:900,marginBottom:20}}>💳 Payment Method</div>
                <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:20}}>
                  {[["cod","💵","Cash on Delivery","Pay when your order arrives"],["card","💳","Credit / Debit Card","Visa, Mastercard, RuPay"],["upi","📲","UPI","GPay, PhonePe, Paytm"]].map(([id,icon,title,sub])=>(
                    <div key={id} onClick={()=>{setPay(id);setErrs({});}} style={{display:"flex",alignItems:"center",gap:14,padding:"14px 16px",borderRadius:14,border:`2px solid ${pay===id?"#facc15":C.border}`,background:pay===id?"#facc1508":C.card,cursor:"pointer",transition:"all .2s"}}>
                      <div style={{width:36,height:36,borderRadius:"50%",border:`2px solid ${pay===id?"#facc15":C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>{icon}</div>
                      <div style={{flex:1}}><div style={{fontWeight:700,fontSize:14}}>{title}</div><div style={{fontSize:12,color:C.muted}}>{sub}</div></div>
                      <div style={{width:18,height:18,borderRadius:"50%",border:`2px solid ${pay===id?"#facc15":C.border}`,background:pay===id?"#facc15":"transparent",transition:"all .2s"}}/>
                    </div>
                  ))}
                </div>

                {pay==="card"&&(
                  <div className="fade-in" style={{background:"#0a0a0f",border:`1px solid ${C.border}`,borderRadius:14,padding:16}}>
                    <Input label="Card Number *" value={fmtCard(card.num)} onChange={e=>setCard({...card,num:e.target.value.replace(/\D/g,"").slice(0,16)})} placeholder="1234 5678 9012 3456" error={errs.num}/>
                    <Input label="Cardholder Name *" value={card.holder} onChange={e=>setCard({...card,holder:e.target.value})} placeholder="Name as on card" error={errs.holder}/>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                      <Input label="Expiry (MM/YY) *" value={card.exp} onChange={e=>{let v=e.target.value.replace(/\D/g,"");if(v.length>2)v=v.slice(0,2)+"/"+v.slice(2,4);setCard({...card,exp:v});}} placeholder="MM/YY" error={errs.exp}/>
                      <Input label="CVV *" value={card.cvv} onChange={e=>setCard({...card,cvv:e.target.value.replace(/\D/g,"").slice(0,4)})} placeholder="•••" type="password" error={errs.cvv}/>
                    </div>
                    <div style={{fontSize:11,color:C.muted,display:"flex",alignItems:"center",gap:4}}>🔒 Your card info is encrypted & secure</div>
                  </div>
                )}
                {pay==="upi"&&(
                  <div className="fade-in" style={{background:"#0a0a0f",border:`1px solid ${C.border}`,borderRadius:14,padding:16}}>
                    <Input label="UPI ID *" value={upi} onChange={e=>setUpi(e.target.value)} placeholder="yourname@upi" error={errs.upi}/>
                    <div style={{fontSize:11,color:C.muted}}>📲 A payment request will be sent to your UPI app</div>
                  </div>
                )}
              </div>
            )}

            {/* STEP 3 — Review */}
            {step===3&&(
              <div className="fade-in">
                <div style={{fontSize:17,fontWeight:900,marginBottom:20}}>📋 Review Your Order</div>
                {/* address summary */}
                <div style={{background:"#0a0a0f",border:`1px solid ${C.border}`,borderRadius:14,padding:14,marginBottom:14}}>
                  <div style={{fontSize:12,fontWeight:700,color:C.muted,marginBottom:8,textTransform:"uppercase",letterSpacing:.5}}>📦 Deliver To</div>
                  <div style={{fontWeight:700,fontSize:14}}>{addr.name} · {addr.phone}</div>
                  <div style={{fontSize:13,color:"#94a3b8",marginTop:2}}>{addr.line}, {addr.city} {addr.state&&`· ${addr.state}`} — {addr.pin}</div>
                </div>
                {/* payment summary */}
                <div style={{background:"#0a0a0f",border:`1px solid ${C.border}`,borderRadius:14,padding:14,marginBottom:14}}>
                  <div style={{fontSize:12,fontWeight:700,color:C.muted,marginBottom:8,textTransform:"uppercase",letterSpacing:.5}}>💳 Payment</div>
                  <div style={{fontWeight:700,fontSize:14}}>
                    {pay==="cod"?"💵 Cash on Delivery":pay==="card"?`💳 Card ending ••••${card.num.slice(-4)}`:`📲 UPI — ${upi}`}
                  </div>
                </div>
                {/* items */}
                <div style={{background:"#0a0a0f",border:`1px solid ${C.border}`,borderRadius:14,padding:14}}>
                  <div style={{fontSize:12,fontWeight:700,color:C.muted,marginBottom:10,textTransform:"uppercase",letterSpacing:.5}}>🛍️ Items ({cart.reduce((s,i)=>s+i.qty,0)})</div>
                  {cart.map(item=>(
                    <div key={item.id} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                      <div style={{width:40,height:40,background:"#fff",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",padding:3,flexShrink:0}}>
                        <img src={item.image} alt={item.title} style={{width:"100%",height:"100%",objectFit:"contain"}}/>
                      </div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:12,fontWeight:600,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{item.title}</div>
                        <div style={{fontSize:11,color:C.muted}}>Qty: {item.qty}</div>
                      </div>
                      <div style={{fontSize:13,fontWeight:700,color:C.yellow,flexShrink:0}}>${(item.price*item.qty).toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* nav buttons */}
            <div style={{display:"flex",justifyContent:"space-between",marginTop:22,gap:10}}>
              {step>1?(
                <button onClick={()=>setStep(s=>s-1)} style={{flex:1,padding:"12px",borderRadius:12,border:`1px solid ${C.border}`,background:"transparent",color:C.muted,cursor:"pointer",fontWeight:600,fontSize:14}}>← Back</button>
              ):(
                <button onClick={onClose} style={{flex:1,padding:"12px",borderRadius:12,border:`1px solid ${C.border}`,background:"transparent",color:C.muted,cursor:"pointer",fontWeight:600,fontSize:14}}>✕ Cancel</button>
              )}
              {step<3?(
                <button onClick={next} className="btn-hover" style={{flex:2,padding:"12px",borderRadius:12,border:"none",background:"linear-gradient(135deg,#facc15,#f97316)",color:"#000",fontWeight:900,cursor:"pointer",fontSize:14,transition:"all .2s"}}>
                  Continue →
                </button>
              ):(
                <button onClick={onSuccess} className="btn-hover" style={{flex:2,padding:"12px",borderRadius:12,border:"none",background:"linear-gradient(135deg,#22c55e,#16a34a)",color:"#fff",fontWeight:900,cursor:"pointer",fontSize:14,boxShadow:"0 4px 20px rgba(34,197,94,.3)",transition:"all .2s"}}>
                  ✅ Place Order — ${total}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── RIGHT: order summary ── */}
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:22,padding:20,position:"sticky",top:24}}>
          <div style={{fontSize:15,fontWeight:900,marginBottom:16}}>🧾 Order Summary</div>
          <div style={{maxHeight:260,overflowY:"auto",marginBottom:14}}>
            {cart.map(item=>(
              <div key={item.id} style={{display:"flex",gap:10,marginBottom:12,alignItems:"center"}}>
                <div style={{width:44,height:44,background:"#fff",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",padding:3,flexShrink:0}}>
                  <img src={item.image} alt={item.title} style={{width:"100%",height:"100%",objectFit:"contain"}}/>
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:11,fontWeight:600,lineHeight:1.4,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{item.title}</div>
                  <div style={{fontSize:11,color:C.muted}}>×{item.qty}</div>
                </div>
                <div style={{fontSize:13,fontWeight:700,color:C.yellow,flexShrink:0}}>${(item.price*item.qty).toFixed(2)}</div>
              </div>
            ))}
          </div>
          <div style={{borderTop:`1px solid ${C.border}`,paddingTop:12}}>
            {[["Subtotal",`$${cartTotal.toFixed(2)}`],["Shipping",shipping===0?"FREE":`$${shipping}`],["Tax (est.)","Included"]].map(([k,v])=>(
              <div key={k} style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:8,color:C.muted}}>
                <span>{k}</span><span style={{color:shipping===0&&k==="Shipping"?C.green:"#fff",fontWeight:600}}>{v}</span>
              </div>
            ))}
            <div style={{display:"flex",justifyContent:"space-between",fontSize:16,fontWeight:900,paddingTop:10,borderTop:`1px solid ${C.border}`,marginTop:4}}>
              <span>Total</span><span style={{color:C.yellow}}>${total}</span>
            </div>
          </div>
          <div style={{marginTop:14,background:"#052e16",border:"1px solid #166534",borderRadius:10,padding:"10px 12px",fontSize:11,color:"#4ade80",display:"flex",gap:6}}>
            🚚 Estimated delivery: <b>3–5 business days</b>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   ORDER SUCCESS SCREEN
══════════════════════════════════════════════════════════ */
function OrderSuccess({order,onContinue}){
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.92)",backdropFilter:"blur(10px)",zIndex:110,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div className="pop-in" style={{background:C.card,border:`1px solid #166534`,borderRadius:24,maxWidth:480,width:"100%",padding:36,textAlign:"center",boxShadow:"0 0 60px rgba(34,197,94,.15)"}}>
        {/* animated checkmark */}
        <div style={{width:80,height:80,borderRadius:"50%",background:"linear-gradient(135deg,#22c55e,#16a34a)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px",fontSize:36,animation:"tick .5s cubic-bezier(.34,1.56,.64,1)",boxShadow:"0 0 40px rgba(34,197,94,.4)"}}>✓</div>

        <div style={{fontSize:24,fontWeight:900,color:"#fff",marginBottom:6}}>Order Placed! 🎉</div>
        <div style={{fontSize:13,color:C.muted,marginBottom:24}}>Confirmation sent to your account</div>

        {/* order card */}
        <div style={{background:"#0a0a0f",border:`1px solid ${C.border}`,borderRadius:16,padding:20,marginBottom:20,textAlign:"left"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <div>
              <div style={{fontSize:11,color:C.muted}}>Order ID</div>
              <div style={{fontSize:15,fontWeight:900,color:C.yellow}}>#{order.id}</div>
            </div>
            <Badge color={C.green}>Confirmed ✓</Badge>
          </div>

          <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:14}}>
            {order.items.slice(0,3).map(item=>(
              <div key={item.id} style={{width:44,height:44,background:"#fff",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",padding:3}}>
                <img src={item.image} alt={item.title} style={{width:"100%",height:"100%",objectFit:"contain"}}/>
              </div>
            ))}
            {order.items.length>3&&<div style={{width:44,height:44,borderRadius:8,background:"#1e293b",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:C.muted}}>+{order.items.length-3}</div>}
          </div>

          {[["📦 Deliver to",`${order.addr.name} · ${order.addr.city} ${order.addr.pin}`],["💳 Payment",order.payLabel],["🚚 Estimated",order.delivery],["💰 Total Paid",`$${order.total}`]].map(([k,v])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:8}}>
              <span style={{color:C.muted}}>{k}</span>
              <span style={{fontWeight:600,color:k==="💰 Total Paid"?C.yellow:"#fff",maxWidth:200,textAlign:"right"}}>{v}</span>
            </div>
          ))}
        </div>

        {/* tracking steps */}
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:24,position:"relative"}}>
          <div style={{position:"absolute",top:14,left:"12%",right:"12%",height:2,background:"linear-gradient(90deg,#22c55e,#facc15,#64748b,#64748b)"}}/>
          {[["✅","Confirmed"],["📦","Packed"],["🚚","Shipped"],["🏠","Delivered"]].map(([icon,label],i)=>(
            <div key={label} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,position:"relative",zIndex:1}}>
              <div style={{width:28,height:28,borderRadius:"50%",background:i<2?"#22c55e":i===2?"#facc15":"#1e293b",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,border:`2px solid ${i<2?"#22c55e":i===2?"#facc15":"#334155"}`}}>{icon}</div>
              <div style={{fontSize:10,color:i<2?C.green:i===2?C.yellow:C.muted,fontWeight:600}}>{label}</div>
            </div>
          ))}
        </div>

        <button onClick={onContinue} className="btn-hover"
          style={{width:"100%",background:"linear-gradient(135deg,#facc15,#f97316)",color:"#000",fontWeight:900,padding:14,borderRadius:14,border:"none",cursor:"pointer",fontSize:15,boxShadow:"0 4px 20px rgba(250,204,21,.3)"}}>
          Continue Shopping 🛍️
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN APP
══════════════════════════════════════════════════════════ */
export default function ShopX(){
  const [products,setProducts]=useState([]);
  const [loading,setLoading]=useState(true);
  const [category,setCategory]=useState("all");
  const [search,setSearch]=useState("");
  const [cart,setCart]=useState([]);
  const [cartOpen,setCartOpen]=useState(false);
  const [checkoutOpen,setCheckoutOpen]=useState(false);
  const [orderSuccess,setOrderSuccess]=useState(null);
  const [selected,setSelected]=useState(null);
  const [slide,setSlide]=useState(0);
  const [toast,setToast]=useState(null);
  const [sortBy,setSortBy]=useState("default");
  const [wishlist,setWishlist]=useState([]);
  const [loginOpen,setLoginOpen]=useState(false);
  const [authTab,setAuthTab]=useState("login");
  const [user,setUser]=useState(null);
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [uname,setUname]=useState("");
  const [authErr,setAuthErr]=useState("");
  const [reviewTab,setReviewTab]=useState(false);
  const {h,m,s}=useCountdown(5);

  useEffect(()=>{const t=setInterval(()=>setSlide(v=>(v+1)%SLIDES.length),4500);return()=>clearInterval(t)},[]);
  useEffect(()=>{
    fetch("https://fakestoreapi.com/products")
      .then(r=>r.json()).then(d=>{setProducts(d);setLoading(false)})
      .catch(()=>setLoading(false));
  },[]);

  const showToast=useCallback((msg,type="success")=>setToast({msg,type}),[]);

  const filtered=products
    .filter(p=>category==="all"||p.category===category)
    .filter(p=>p.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a,b)=>sortBy==="price-asc"?a.price-b.price:sortBy==="price-desc"?b.price-a.price:sortBy==="rating"?b.rating.rate-a.rating.rate:0);

  const deals=products.filter(p=>p.rating.rate>=4.3).slice(0,4);

  const addToCart=useCallback((p,e)=>{
    e?.stopPropagation();
    setCart(c=>{const ex=c.find(i=>i.id===p.id);return ex?c.map(i=>i.id===p.id?{...i,qty:i.qty+1}:i):[...c,{...p,qty:1}]});
    showToast(p.title.slice(0,28)+"... added!");
  },[showToast]);

  const removeFromCart=id=>setCart(c=>c.filter(i=>i.id!==id));
  const updQty=(id,d)=>setCart(c=>c.map(i=>i.id===id?{...i,qty:Math.max(1,i.qty+d)}:i));
  const toggleWish=(id,e)=>{e?.stopPropagation();setWishlist(w=>w.includes(id)?w.filter(x=>x!==id):[...w,id]);};

  const cartTotal=cart.reduce((s,i)=>s+i.price*i.qty,0);
  const cartCount=cart.reduce((s,i)=>s+i.qty,0);
  const shipping=cartTotal>=49?0:4.99;

  const handleOrderSuccess=(payLabel,addr)=>{
    const orderId="SX"+Date.now().toString().slice(-6);
    const delivery=new Date(Date.now()+5*24*60*60*1000).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"});
    setOrderSuccess({id:orderId,items:[...cart],addr,payLabel,delivery,total:(cartTotal+shipping).toFixed(2)});
    setCart([]);
    setCheckoutOpen(false);
    setCartOpen(false);
  };

  const handleAuth=()=>{
    setAuthErr("");
    if(authTab==="login"){
      if(!email||!password){setAuthErr("Sab fields bharo!");return;}
      setUser({name:email.split("@")[0],email});
      setLoginOpen(false);setEmail("");setPassword("");
      showToast("Welcome back! 👋");
    } else {
      if(!uname||!email||!password){setAuthErr("Sab fields bharo!");return;}
      if(password.length<6){setAuthErr("Password 6+ characters chahiye!");return;}
      setUser({name:uname,email});
      setLoginOpen(false);setEmail("");setPassword("");setUname("");
      showToast("Account ban gaya! 🎉");
    }
  };

  const cur=SLIDES[slide];

  return(
    <div style={{minHeight:"100vh",background:C.dark}}>
      <style>{css}</style>

      {/* ── HEADER ── */}
      <header style={{position:"sticky",top:0,zIndex:40,background:"rgba(10,10,15,.95)",backdropFilter:"blur(16px)",borderBottom:`1px solid ${C.border}`}}>
        <div style={{background:"linear-gradient(90deg,#7c3aed,#db2777,#ea580c)",padding:"6px 16px",display:"flex",alignItems:"center",justifyContent:"center",gap:12}}>
          <span style={{fontSize:12,fontWeight:700,color:"#fff"}}>🔥 FLASH SALE — Ends in:</span>
          <div style={{display:"flex",gap:4,alignItems:"center"}}>
            {[h,":",m,":",s].map((v,i)=><span key={i} style={{fontSize:13,fontWeight:900,color:"#fff"}}>{v}</span>)}
          </div>
          <Badge color="#fff">UP TO 60% OFF</Badge>
        </div>
        <div style={{maxWidth:1200,margin:"0 auto",padding:"12px 16px",display:"flex",alignItems:"center",gap:12}}>
          <div style={{display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
            <div style={{width:36,height:36,background:"linear-gradient(135deg,#facc15,#f97316)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",color:"#000",fontWeight:900,fontSize:18}}>S</div>
            <span style={{fontSize:22,fontWeight:900}}>Shop<span style={{color:C.yellow}}>X</span></span>
          </div>
          <div style={{flex:1,display:"flex",alignItems:"center",background:"#0f1623",borderRadius:14,border:`1.5px solid ${C.border}`,padding:"0 14px",gap:8}}>
            <span style={{color:C.muted}}>🔍</span>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products, brands..."
              style={{flex:1,background:"none",border:"none",outline:"none",color:C.text,padding:"10px 0",fontSize:14}}/>
            {search&&<button onClick={()=>setSearch("")} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:18}}>✕</button>}
          </div>
          <div style={{display:"flex",gap:8,flexShrink:0}}>
            <button onClick={()=>setLoginOpen(true)} className="btn-hover"
              style={{display:"flex",alignItems:"center",gap:6,background:"#0f1623",border:`1px solid ${C.border}`,borderRadius:12,padding:"9px 14px",color:C.text,fontSize:13,fontWeight:600,cursor:"pointer",transition:"all .2s"}}>
              {user?`👤 ${user.name.slice(0,8)}`:"👤 Login"}
            </button>
            <button onClick={()=>setCartOpen(true)} className="btn-hover"
              style={{display:"flex",alignItems:"center",gap:6,background:C.yellow,color:"#000",fontWeight:700,padding:"9px 16px",borderRadius:12,border:"none",cursor:"pointer",fontSize:14,position:"relative",transition:"all .2s"}}>
              🛒 Cart
              {cartCount>0&&<span style={{position:"absolute",top:-8,right:-8,width:20,height:20,background:C.red,color:"#fff",borderRadius:"50%",fontSize:11,fontWeight:900,display:"flex",alignItems:"center",justifyContent:"center"}}>{cartCount}</span>}
            </button>
          </div>
        </div>
        <div style={{maxWidth:1200,margin:"0 auto",padding:"0 16px 12px",display:"flex",gap:8,overflowX:"auto"}}>
          {CATEGORIES.map(cat=>{
            const active=category===cat;
            return <button key={cat} onClick={()=>setCategory(cat)} className="btn-hover"
              style={{padding:"6px 18px",borderRadius:999,border:`1px solid ${active?C.yellow:C.border}`,cursor:"pointer",fontWeight:600,fontSize:12,background:active?"#facc1520":C.card,color:active?C.yellow:C.muted,flexShrink:0,transition:"all .2s"}}>
              {cat==="all"?"🏠 All":cat==="electronics"?"⚡ Electronics":cat==="jewelery"?"💎 Jewelery":cat==="men's clothing"?"👔 Men's":"👗 Women's"}
            </button>;
          })}
        </div>
      </header>

      {/* ── HERO ── */}
      <div style={{maxWidth:1200,margin:"20px auto 0",padding:"0 16px"}}>
        <div onClick={()=>setCategory(cur.cat)} style={{background:cur.bg,borderRadius:24,padding:"44px 52px",display:"flex",alignItems:"center",justifyContent:"space-between",cursor:"pointer",position:"relative",overflow:"hidden",minHeight:220,transition:"background .6s"}}>
          <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,.15)"}}/>
          <div style={{position:"relative",zIndex:1}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:6,background:"rgba(255,255,255,.15)",backdropFilter:"blur(8px)",color:"#fff",fontSize:12,fontWeight:700,padding:"5px 14px",borderRadius:999,marginBottom:14}}>
              <span style={{width:6,height:6,borderRadius:"50%",background:cur.color,display:"inline-block"}}/>
              {cur.badge}
            </div>
            <h1 style={{fontSize:40,fontWeight:900,color:"#fff",margin:"0 0 8px"}}>{cur.title}</h1>
            <p style={{color:"rgba(255,255,255,.8)",fontSize:15,margin:"0 0 22px"}}>{cur.sub}</p>
            <button className="btn-hover" style={{background:C.yellow,color:"#000",fontWeight:700,padding:"11px 28px",borderRadius:14,border:"none",cursor:"pointer",fontSize:14}}>Shop Now →</button>
          </div>
          <div style={{fontSize:110,opacity:.18,userSelect:"none",position:"relative",zIndex:1}}>{cur.emoji}</div>
          <div style={{position:"absolute",bottom:16,left:"50%",transform:"translateX(-50%)",display:"flex",gap:6,zIndex:2}}>
            {SLIDES.map((_,i)=><button key={i} onClick={e=>{e.stopPropagation();setSlide(i);}} style={{width:i===slide?24:8,height:8,borderRadius:999,background:i===slide?C.yellow:"rgba(255,255,255,.35)",border:"none",cursor:"pointer",transition:"all .3s"}}/>)}
          </div>
        </div>
      </div>

      {/* ── STATS ── */}
      <div style={{maxWidth:1200,margin:"14px auto",padding:"0 16px",display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
        {[["🚀","Free Shipping","On orders $49+"],["🔄","Easy Returns","30-day policy"],["🔒","Secure Pay","256-bit SSL"]].map(([icon,t,sub])=>(
          <div key={t} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"12px 16px",display:"flex",alignItems:"center",gap:12}}>
            <span style={{fontSize:26}}>{icon}</span>
            <div><div style={{fontSize:12,fontWeight:700}}>{t}</div><div style={{fontSize:11,color:C.muted}}>{sub}</div></div>
          </div>
        ))}
      </div>

      {/* ── FLASH DEALS ── */}
      {deals.length>0&&!search&&category==="all"&&(
        <div style={{maxWidth:1200,margin:"24px auto",padding:"0 16px"}}>
          <div style={{background:"linear-gradient(135deg,#1a0533,#0f1623)",border:"1px solid #7c3aed40",borderRadius:20,padding:"20px 24px"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontSize:24}}>⚡</span>
                <div><div style={{fontSize:18,fontWeight:900}}>Flash Deals</div><div style={{fontSize:12,color:C.muted}}>Limited time offers</div></div>
              </div>
              <div style={{display:"flex",gap:6,alignItems:"center"}}>
                <span style={{fontSize:12,color:C.muted,fontWeight:600}}>Ends in:</span>
                <TimeBox val={h} label="hrs"/><span style={{color:C.yellow,fontWeight:900}}>:</span>
                <TimeBox val={m} label="min"/><span style={{color:C.yellow,fontWeight:900}}>:</span>
                <TimeBox val={s} label="sec"/>
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:12}}>
              {deals.map(p=>{
                const disc=Math.floor(Math.random()*25+15);
                const orig=(p.price/(1-disc/100)).toFixed(2);
                return(
                  <div key={p.id} onClick={()=>setSelected(p)} className="card-hover"
                    style={{background:"#0a0a0f",border:`1px solid ${C.border}`,borderRadius:16,overflow:"hidden",cursor:"pointer",transition:"all .25s"}}>
                    <div style={{background:"#fff",padding:12,display:"flex",alignItems:"center",justifyContent:"center",height:140,position:"relative"}}>
                      <img src={p.image} alt={p.title} style={{height:110,objectFit:"contain"}}/>
                      <div style={{position:"absolute",top:8,left:8,background:"#dc2626",color:"#fff",fontSize:10,fontWeight:900,padding:"3px 8px",borderRadius:999}}>-{disc}%</div>
                    </div>
                    <div style={{padding:10}}>
                      <div style={{fontSize:12,fontWeight:600,lineHeight:1.4,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden",marginBottom:6}}>{p.title}</div>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <span style={{fontSize:15,fontWeight:900,color:C.yellow}}>${p.price.toFixed(2)}</span>
                        <span style={{fontSize:11,color:C.muted,textDecoration:"line-through"}}>${orig}</span>
                      </div>
                      <button onClick={e=>addToCart(p,e)} className="btn-hover" style={{width:"100%",marginTop:8,background:"#7c3aed",color:"#fff",border:"none",borderRadius:8,padding:"7px",fontSize:12,fontWeight:700,cursor:"pointer"}}>Add to Cart</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── PRODUCTS ── */}
      <main style={{maxWidth:1200,margin:"0 auto",padding:"24px 16px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
          <div>
            <h2 style={{fontSize:20,fontWeight:900,marginBottom:4}}>{search?`Results for "${search}"`:category==="all"?"All Products":<span style={{textTransform:"capitalize"}}>{category}</span>}</h2>
            <div style={{fontSize:12,color:C.muted}}>{filtered.length} products</div>
          </div>
          <select value={sortBy} onChange={e=>setSortBy(e.target.value)}
            style={{background:C.card,border:`1px solid ${C.border}`,color:C.text,padding:"9px 14px",borderRadius:10,fontSize:13,outline:"none",cursor:"pointer"}}>
            <option value="default">Sort: Default</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        {loading?(
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:16}}>
            {Array.from({length:8}).map((_,i)=><div key={i} style={{background:C.card,borderRadius:18,height:300,animation:"pulse 1.5s infinite"}}/>)}
          </div>
        ):filtered.length===0?(
          <div style={{textAlign:"center",padding:"80px 0"}} className="fade-in">
            <div style={{fontSize:64,marginBottom:16}}>🔍</div>
            <div style={{fontSize:20,fontWeight:700,marginBottom:8}}>No products found</div>
            <button onClick={()=>{setSearch("");setCategory("all");}} className="btn-hover"
              style={{background:C.yellow,color:"#000",fontWeight:700,padding:"10px 28px",borderRadius:12,border:"none",cursor:"pointer",marginTop:12}}>Clear Filters</button>
          </div>
        ):(
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:16}}>
            {filtered.map(p=>(
              <div key={p.id} onClick={()=>setSelected(p)} className="card-hover"
                style={{background:C.card,border:`1.5px solid ${C.border}`,borderRadius:18,overflow:"hidden",cursor:"pointer",transition:"all .25s",display:"flex",flexDirection:"column"}}>
                <div style={{background:"#fff",height:200,display:"flex",alignItems:"center",justifyContent:"center",padding:16,position:"relative"}}>
                  <img src={p.image} alt={p.title} style={{height:160,objectFit:"contain"}}/>
                  <button onClick={e=>toggleWish(p.id,e)} style={{position:"absolute",top:8,right:8,width:30,height:30,borderRadius:"50%",background:"rgba(10,10,15,.8)",border:"none",cursor:"pointer",fontSize:14}}>{wishlist.includes(p.id)?"❤️":"🤍"}</button>
                  {p.rating.rate>=4.5&&<div style={{position:"absolute",top:8,left:8,background:C.yellow,color:"#000",fontSize:10,fontWeight:900,padding:"2px 8px",borderRadius:999}}>⭐ TOP</div>}
                  {p.price<30&&<div style={{position:"absolute",bottom:8,left:8,background:"#dc2626",color:"#fff",fontSize:10,fontWeight:900,padding:"2px 8px",borderRadius:999}}>🔥 HOT</div>}
                </div>
                <div style={{padding:14,display:"flex",flexDirection:"column",flex:1}}>
                  <div style={{fontSize:10,color:C.muted,textTransform:"capitalize",marginBottom:4}}>{p.category}</div>
                  <div style={{fontSize:13,fontWeight:600,lineHeight:1.4,marginBottom:8,flex:1,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{p.title}</div>
                  <Stars r={p.rating.rate} count={p.rating.count}/>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:10}}>
                    <span style={{fontSize:18,fontWeight:900,color:C.yellow}}>${p.price.toFixed(2)}</span>
                    <button onClick={e=>addToCart(p,e)} className="btn-hover"
                      style={{background:C.yellow,color:"#000",fontWeight:700,padding:"7px 14px",borderRadius:10,border:"none",cursor:"pointer",fontSize:12}}>+ Add</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ── NEWSLETTER ── */}
      <div style={{maxWidth:1200,margin:"16px auto 40px",padding:"0 16px"}}>
        <div style={{background:"linear-gradient(135deg,#0f2027,#203a43)",border:`1px solid ${C.border}`,borderRadius:20,padding:"28px 36px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:20,flexWrap:"wrap"}}>
          <div>
            <div style={{fontSize:20,fontWeight:900,marginBottom:4}}>📧 Get <span style={{color:C.yellow}}>Exclusive Deals</span></div>
            <div style={{fontSize:13,color:C.muted}}>Subscribe & get 10% off your first order</div>
          </div>
          <div style={{display:"flex",gap:10}}>
            <input placeholder="Enter your email..." style={{background:"#0f1623",border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 16px",color:C.text,fontSize:13,outline:"none",width:200}}/>
            <button className="btn-hover" onClick={()=>showToast("Subscribed! 🎉")} style={{background:C.yellow,color:"#000",fontWeight:700,padding:"10px 18px",borderRadius:10,border:"none",cursor:"pointer",fontSize:13,whiteSpace:"nowrap"}}>Subscribe</button>
          </div>
        </div>
      </div>

      {/* ── PRODUCT MODAL ── */}
      {selected&&(
        <div className="fade-in" style={{position:"fixed",inset:0,background:"rgba(0,0,0,.85)",backdropFilter:"blur(6px)",zIndex:50,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={()=>{setSelected(null);setReviewTab(false);}}>
          <div style={{background:"#0f1623",border:`1px solid ${C.border}`,borderRadius:22,maxWidth:640,width:"100%",maxHeight:"90vh",overflowY:"auto",display:"flex",flexWrap:"wrap",position:"relative"}} onClick={e=>e.stopPropagation()}>
            <button onClick={()=>{setSelected(null);setReviewTab(false);}} style={{position:"absolute",top:12,right:12,width:30,height:30,background:"#1e293b",border:"none",borderRadius:"50%",color:C.muted,cursor:"pointer",fontSize:16,zIndex:2}}>✕</button>
            <div style={{background:"#fff",padding:32,display:"flex",alignItems:"center",justifyContent:"center",minWidth:220,flex:"0 0 220px",borderRadius:"22px 0 0 22px"}}>
              <img src={selected.image} alt={selected.title} style={{height:180,objectFit:"contain"}}/>
            </div>
            <div style={{padding:24,flex:1,minWidth:200}}>
              <div style={{fontSize:11,color:C.yellow,fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>{selected.category}</div>
              <div style={{fontSize:17,fontWeight:900,lineHeight:1.4,marginBottom:10}}>{selected.title}</div>
              <Stars r={selected.rating.rate} count={selected.rating.count}/>
              <p style={{fontSize:12,color:"#94a3b8",lineHeight:1.7,margin:"12px 0 16px"}}>{selected.description}</p>
              <div style={{display:"flex",gap:0,marginBottom:14,border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden",width:"fit-content"}}>
                {["Details","Reviews"].map(tab=>(
                  <button key={tab} onClick={()=>setReviewTab(tab==="Reviews")}
                    style={{padding:"7px 18px",border:"none",cursor:"pointer",fontWeight:600,fontSize:12,background:reviewTab===(tab==="Reviews")?"#facc1520":C.card,color:reviewTab===(tab==="Reviews")?C.yellow:C.muted,transition:"all .2s"}}>
                    {tab}{tab==="Reviews"&&` (${selected.rating.count})`}
                  </button>
                ))}
              </div>
              {reviewTab?(
                <div style={{maxHeight:160,overflowY:"auto"}}>
                  {MOCK_REVIEWS.map((r,i)=>(
                    <div key={i} style={{background:"#0a0a0f",border:`1px solid ${C.border}`,borderRadius:10,padding:10,marginBottom:8}}>
                      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                        <div style={{width:26,height:26,background:"#1d4ed8",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#fff"}}>{r.avatar}</div>
                        <div><div style={{fontSize:12,fontWeight:700}}>{r.name}</div><div style={{fontSize:10,color:C.muted}}>{r.date}</div></div>
                        <Stars r={r.rating} size={11}/>
                      </div>
                      <p style={{fontSize:12,color:"#94a3b8"}}>{r.text}</p>
                    </div>
                  ))}
                </div>
              ):(
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",borderTop:`1px solid ${C.border}`,paddingTop:14}}>
                  <div style={{fontSize:26,fontWeight:900,color:C.yellow}}>${selected.price.toFixed(2)}</div>
                  <div style={{display:"flex",gap:8}}>
                    <button onClick={()=>toggleWish(selected.id)} className="btn-hover" style={{padding:"10px 12px",borderRadius:12,border:`1px solid ${wishlist.includes(selected.id)?"#ef4444":C.border}`,background:"transparent",cursor:"pointer",fontSize:16}}>{wishlist.includes(selected.id)?"❤️":"🤍"}</button>
                    <button onClick={()=>{addToCart(selected);setSelected(null);setCartOpen(true);}} className="btn-hover"
                      style={{display:"flex",alignItems:"center",gap:6,background:C.yellow,color:"#000",fontWeight:900,padding:"10px 20px",borderRadius:12,border:"none",cursor:"pointer",fontSize:14}}>
                      🛒 Add to Cart
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── CART SIDEBAR ── */}
      {cartOpen&&(
        <div style={{position:"fixed",inset:0,zIndex:50,display:"flex",justifyContent:"flex-end"}}>
          <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,.65)",backdropFilter:"blur(4px)"}} onClick={()=>setCartOpen(false)}/>
          <div className="slide-in" style={{position:"relative",background:"#0f1623",borderLeft:`1px solid ${C.border}`,width:"100%",maxWidth:390,display:"flex",flexDirection:"column",boxShadow:"-12px 0 60px rgba(0,0,0,.6)"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"20px 20px 14px",borderBottom:`1px solid ${C.border}`}}>
              <div style={{fontSize:18,fontWeight:900,display:"flex",alignItems:"center",gap:8}}>🛒 Cart <span style={{color:C.yellow}}>({cartCount})</span></div>
              <button onClick={()=>setCartOpen(false)} style={{width:30,height:30,background:"#1e293b",border:"none",borderRadius:"50%",color:C.muted,cursor:"pointer",fontSize:16}}>✕</button>
            </div>
            <div style={{flex:1,overflowY:"auto",padding:14}}>
              {cart.length===0?(
                <div style={{textAlign:"center",padding:"60px 0"}}>
                  <div style={{fontSize:48,marginBottom:12}}>🛒</div>
                  <div style={{color:C.muted,fontWeight:600,marginBottom:16}}>Cart is empty!</div>
                  <button onClick={()=>setCartOpen(false)} className="btn-hover" style={{background:C.yellow,color:"#000",fontWeight:700,padding:"9px 22px",borderRadius:10,border:"none",cursor:"pointer"}}>Browse Products</button>
                </div>
              ):cart.map(item=>(
                <div key={item.id} style={{background:"#1a2235",border:`1px solid ${C.border}`,borderRadius:14,padding:12,display:"flex",gap:12,marginBottom:10}}>
                  <div style={{width:58,height:58,background:"#fff",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",padding:4,flexShrink:0}}>
                    <img src={item.image} alt={item.title} style={{width:"100%",height:"100%",objectFit:"contain"}}/>
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:12,fontWeight:600,lineHeight:1.4,marginBottom:4,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{item.title}</div>
                    <div style={{fontSize:14,fontWeight:900,color:C.yellow,marginBottom:8}}>${(item.price*item.qty).toFixed(2)}</div>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <div style={{display:"flex",alignItems:"center",background:"#0f1623",borderRadius:8,overflow:"hidden"}}>
                        <button onClick={()=>updQty(item.id,-1)} style={{background:"none",border:"none",color:C.muted,width:28,height:28,cursor:"pointer",fontSize:16,fontWeight:700}}>−</button>
                        <span style={{color:"#fff",fontWeight:700,fontSize:14,padding:"0 8px"}}>{item.qty}</span>
                        <button onClick={()=>updQty(item.id,1)} style={{background:"none",border:"none",color:C.muted,width:28,height:28,cursor:"pointer",fontSize:16,fontWeight:700}}>+</button>
                      </div>
                      <button onClick={()=>removeFromCart(item.id)} style={{background:"none",border:"none",color:"#f87171",cursor:"pointer",fontSize:18,marginLeft:"auto"}}>🗑</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {cart.length>0&&(
              <div style={{padding:16,borderTop:`1px solid ${C.border}`}}>
                {[["Subtotal",`$${cartTotal.toFixed(2)}`],["Shipping",shipping===0?"🎉 FREE":`$${shipping}`]].map(([k,v])=>(
                  <div key={k} style={{display:"flex",justifyContent:"space-between",fontSize:13,color:C.muted,marginBottom:8}}>
                    <span>{k}</span><span style={{color:shipping===0&&k==="Shipping"?C.green:"#fff",fontWeight:600}}>{v}</span>
                  </div>
                ))}
                <div style={{display:"flex",justifyContent:"space-between",fontSize:16,fontWeight:900,borderTop:`1px solid ${C.border}`,paddingTop:10,margin:"8px 0 14px"}}>
                  <span>Total</span><span style={{color:C.yellow}}>${(cartTotal+shipping).toFixed(2)}</span>
                </div>
                {shipping>0&&<div style={{fontSize:11,color:C.muted,textAlign:"center",marginBottom:10}}>Add ${(49-cartTotal).toFixed(2)} more for free shipping 🚚</div>}
                <button onClick={()=>{setCartOpen(false);setCheckoutOpen(true);}} className="btn-hover"
                  style={{width:"100%",background:"linear-gradient(135deg,#facc15,#f97316)",color:"#000",fontWeight:900,padding:14,borderRadius:12,border:"none",cursor:"pointer",fontSize:15,boxShadow:"0 4px 20px rgba(250,204,21,.3)"}}>
                  Proceed to Checkout →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── CHECKOUT ── */}
      {checkoutOpen&&(
        <CheckoutModal
          cart={cart}
          cartTotal={cartTotal}
          shipping={shipping}
          onClose={()=>setCheckoutOpen(false)}
          onSuccess={(payLabel,addr)=>handleOrderSuccess(payLabel,addr)}
        />
      )}

      {/* ── ORDER SUCCESS ── */}
      {orderSuccess&&<OrderSuccess order={orderSuccess} onContinue={()=>setOrderSuccess(null)}/>}

      {/* ── LOGIN MODAL ── */}
      {loginOpen&&(
        <div className="fade-in" style={{position:"fixed",inset:0,background:"rgba(0,0,0,.85)",backdropFilter:"blur(6px)",zIndex:60,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={()=>setLoginOpen(false)}>
          <div style={{background:"#0f1623",border:`1px solid ${C.border}`,borderRadius:22,width:"100%",maxWidth:400,padding:28,position:"relative"}} onClick={e=>e.stopPropagation()}>
            <button onClick={()=>setLoginOpen(false)} style={{position:"absolute",top:14,right:14,width:28,height:28,background:"#1e293b",border:"none",borderRadius:"50%",color:C.muted,cursor:"pointer",fontSize:14}}>✕</button>
            <div style={{textAlign:"center",marginBottom:20}}><div style={{fontSize:32}}>🛍️</div><div style={{fontSize:20,fontWeight:900}}>Shop<span style={{color:C.yellow}}>X</span></div></div>
            <div style={{display:"flex",background:"#0a0a0f",borderRadius:12,padding:4,marginBottom:22}}>
              {["login","signup"].map(t=>(
                <button key={t} onClick={()=>{setAuthTab(t);setAuthErr("");}} style={{flex:1,padding:"9px",borderRadius:9,border:"none",cursor:"pointer",fontWeight:700,fontSize:13,background:authTab===t?"#facc15":"transparent",color:authTab===t?"#000":C.muted,transition:"all .2s",textTransform:"capitalize"}}>
                  {t==="login"?"🔐 Login":"✨ Sign Up"}
                </button>
              ))}
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {authTab==="signup"&&<input value={uname} onChange={e=>setUname(e.target.value)} placeholder="👤 Full Name" style={{background:"#1a2235",border:`1px solid ${C.border}`,borderRadius:10,padding:"12px 14px",color:C.text,fontSize:13,outline:"none"}}/>}
              <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="📧 Email" type="email" style={{background:"#1a2235",border:`1px solid ${C.border}`,borderRadius:10,padding:"12px 14px",color:C.text,fontSize:13,outline:"none"}}/>
              <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="🔑 Password" type="password" style={{background:"#1a2235",border:`1px solid ${C.border}`,borderRadius:10,padding:"12px 14px",color:C.text,fontSize:13,outline:"none"}}/>
            </div>
            {authErr&&<div style={{background:"#dc262620",border:"1px solid #dc262640",borderRadius:8,padding:"9px 12px",fontSize:12,color:"#f87171",marginTop:10,animation:"shake .3s ease"}}>{authErr}</div>}
            <button onClick={handleAuth} className="btn-hover" style={{width:"100%",marginTop:16,background:"linear-gradient(135deg,#facc15,#f97316)",color:"#000",fontWeight:900,padding:14,borderRadius:12,border:"none",cursor:"pointer",fontSize:15}}>
              {authTab==="login"?"Login →":"Create Account →"}
            </button>
            {user&&<button onClick={()=>{setUser(null);setLoginOpen(false);showToast("Logged out!","info");}} style={{width:"100%",marginTop:10,background:"transparent",border:`1px solid ${C.border}`,color:C.muted,padding:"10px",borderRadius:10,cursor:"pointer",fontSize:12}}>Logout ({user.name})</button>}
            <div style={{textAlign:"center",fontSize:11,color:C.muted,marginTop:14}}>By continuing you agree to our Terms & Privacy Policy</div>
          </div>
        </div>
      )}

      {/* ── TOAST ── */}
      {toast&&<Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}

      {/* ── FOOTER ── */}
      <footer style={{background:"#080b12",borderTop:`1px solid ${C.border}`,padding:"40px 16px 24px"}}>
        <div style={{maxWidth:1200,margin:"0 auto"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:24}}>
            <div style={{width:34,height:34,background:"linear-gradient(135deg,#facc15,#f97316)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",color:"#000",fontWeight:900,fontSize:16}}>S</div>
            <span style={{fontSize:20,fontWeight:900}}>Shop<span style={{color:C.yellow}}>X</span></span>
            <Badge color={C.yellow}>Resume Project</Badge>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:24,marginBottom:28}}>
            {[["Company",["About Us","Careers","Press","Blog"]],["Support",["Help Center","Contact","Returns","Track Order"]],["Legal",["Privacy Policy","Terms","Cookies","Accessibility"]],["Follow Us",["Twitter / X","Instagram","YouTube","LinkedIn"]]].map(([title,links])=>(
              <div key={title}>
                <div style={{fontWeight:700,fontSize:13,marginBottom:10}}>{title}</div>
                {links.map(l=><div key={l} className="link" style={{fontSize:12,color:C.muted,marginBottom:7,cursor:"pointer",transition:"color .15s"}}>{l}</div>)}
              </div>
            ))}
          </div>
          <div style={{textAlign:"center",color:"#334155",fontSize:11,paddingTop:20,borderTop:`1px solid ${C.border}`}}>© 2026 ShopX · Built with React · Resume Project by Avi</div>
        </div>
      </footer>
    </div>
  );
}
