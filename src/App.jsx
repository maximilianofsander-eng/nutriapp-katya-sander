import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";

const TEAL="#1D9E75",TEAL_L="#E1F5EE",TEAL_D="#085041";
const AMBER="#BA7517",AMBER_L="#FAEEDA";
const CORAL="#D85A30";
const GREEN="#639922";
const BLUE="#3a7bd5",BLUE_L="#e8f0fd";
const PURPLE="#7F77DD";
const GRAY="#f8f9fa";
const AVISO="⚠️ Orientación nutricional. No reemplaza diagnóstico médico.";
const DIAS=["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];
const COMIDAS=["desayuno","colacion_manana","almuerzo","merienda","cena"];
const CI={desayuno:"🌅 Desayuno",colacion_manana:"🍌 Colación mañana",almuerzo:"☀️ Almuerzo",merienda:"🍵 Merienda",cena:"🌙 Cena"};
const OBJETIVOS_LIST=["Perder peso","Ganar masa muscular","Mejorar digestión","Reducir inflamación","Alimentación saludable general","Control de diabetes / azúcar","Mejorar perfil lipídico","Control de hipertensión","Mejorar función tiroidea","Otro"];
const MENU0={};
DIAS.forEach(d=>{MENU0[d]={desayuno:"",colacion_manana:"",almuerzo:"",merienda:"",cena:""};});
const calcImc=(p,h)=>h>0?(p/(h*h)).toFixed(1):"-";
const imcInfo=v=>v<18.5?["Bajo peso",AMBER]:v<25?["Peso normal",GREEN]:v<30?["Sobrepeso",AMBER]:["Obesidad",CORAL];
const ini=n=>n.trim().split(" ").slice(0,2).map(w=>w[0]?.toUpperCase()).join("");
const hoy=()=>new Date().toLocaleDateString("es-AR");
const calcEdad=fn=>{if(!fn)return "";try{const[a,m,d]=fn.split("-").map(Number);const h=new Date();let e=h.getFullYear()-a;if(h.getMonth()+1<m||(h.getMonth()+1===m&&h.getDate()<d))e--;return e;}catch{return "";}};
const MESES=["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];
const BLANK={nombre:"",apellido:"",fechaNac:"",sexo:"",peso:"",altura:"",objetivo:[],objetivoOtro:"",actividad:"",alergias:"",medicamentos:"",antecedentes:"",grasa_corporal:"",masa_muscular:"",grasa_visceral:"",tmb:""};

// Llama a la función serverless de Netlify (nunca expone la API key)
async function askAI({ system, messages, max_tokens }) {
  const res = await fetch("/.netlify/functions/ai-proxy", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ system, messages, max_tokens }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ? JSON.stringify(data.error) : "Error de IA");
  return data.text || "";
}

// ── Logo ──
function KatyaK({size=48}){
  return(
    <svg width={size} height={size*1.1} viewBox="0 0 80 88" xmlns="http://www.w3.org/2000/svg">
      <text x="2" y="78" fontFamily="Georgia,serif" fontSize="72" fontWeight="400" fill="#8bbfaa" opacity="0.9">k</text>
      <circle cx="44" cy="30" r="18" fill="#8890c4"/>
      <path d="M37 28 Q39 26 41 28" stroke="#4a4a8a" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      <path d="M47 28 Q49 26 51 28" stroke="#4a4a8a" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      <path d="M39 34 Q44 38 49 34" stroke="#4a4a8a" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <path d="M27 30 Q22 24 24 18" stroke="#8890c4" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
      <circle cx="23" cy="17" r="3" fill="#8890c4"/>
      <path d="M61 30 Q66 24 64 18" stroke="#8890c4" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
      <circle cx="65" cy="17" r="3" fill="#8890c4"/>
      <path d="M38 47 Q35 56 32 62" stroke="#8890c4" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
      <ellipse cx="30" cy="64" rx="5" ry="3" fill="#8890c4"/>
      <path d="M50 47 Q53 56 56 62" stroke="#8890c4" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
      <ellipse cx="58" cy="64" rx="5" ry="3" fill="#8890c4"/>
    </svg>
  );
}

function AppLogo({full=false}){
  return(
    <div style={{display:"flex",alignItems:"center",gap:full?10:6}}>
      <KatyaK size={full?54:36}/>
      <div>
        <div style={{fontSize:full?11:8,fontWeight:700,color:"#8bbfaa",letterSpacing:1.5,lineHeight:1}}>NUTRIAPP</div>
        <div style={{fontSize:full?19:13,fontWeight:700,color:"#5a6aaa",fontFamily:"Georgia,serif",lineHeight:1.1}}>Katya Sander</div>
        <div style={{fontSize:full?10:7,color:"#aab4d8",letterSpacing:0.8}}>Nutrición</div>
      </div>
    </div>
  );
}

function VegBg(){return(<svg style={{position:"fixed",top:0,left:0,width:"100%",height:"100%",zIndex:0,pointerEvents:"none",opacity:0.14}} viewBox="0 0 900 1000" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice"><g transform="translate(60,70) rotate(-25)"><ellipse cx="0" cy="0" rx="10" ry="32" fill="#F4874B"/><path d="M-4,-30 Q0,-50 4,-30" stroke="#6abf50" strokeWidth="3" fill="none"/><line x1="-6" y1="-10" x2="6" y2="-8" stroke="#d4693a" strokeWidth="1.2" opacity="0.5"/></g><g transform="translate(820,90)"><circle cx="0" cy="0" r="42" fill="#F5D76E"/><circle cx="0" cy="0" r="35" fill="#FDEEA0"/><line x1="0" y1="-42" x2="0" y2="42" stroke="#F5D76E" strokeWidth="1.5"/><line x1="-42" y1="0" x2="42" y2="0" stroke="#F5D76E" strokeWidth="1.5"/><line x1="-30" y1="-30" x2="30" y2="30" stroke="#F5D76E" strokeWidth="1.2"/><line x1="30" y1="-30" x2="-30" y2="30" stroke="#F5D76E" strokeWidth="1.2"/></g><g transform="translate(80,340)"><circle cx="0" cy="0" r="32" fill="#F07070"/><path d="M-6,-30 Q0,-44 6,-30" stroke="#6abf50" strokeWidth="2.5" fill="none"/></g><g transform="translate(440,180)"><ellipse cx="0" cy="0" rx="18" ry="30" fill="#7DB560"/><ellipse cx="0" cy="6" rx="11" ry="20" fill="#A8D878"/><ellipse cx="0" cy="8" rx="7" ry="13" fill="#C8A060"/></g><g transform="translate(760,350)"><circle cx="0" cy="0" r="28" fill="#C87090"/><path d="M-4,-26 Q0,-44 4,-26" stroke="#6abf50" strokeWidth="2.5" fill="none"/></g><g transform="translate(100,620)"><rect x="-5" y="0" width="10" height="28" rx="4" fill="#5a9e50" opacity="0.8"/><circle cx="0" cy="-5" r="18" fill="#6abf50"/><circle cx="-14" cy="-12" r="13" fill="#5aaa40"/><circle cx="14" cy="-12" r="13" fill="#5aaa40"/></g><g transform="translate(800,600)"><ellipse cx="0" cy="0" rx="38" ry="28" fill="#F4A030"/><rect x="-4" y="-30" width="8" height="14" rx="3" fill="#6abf50"/></g><g transform="translate(580,500) rotate(-20)"><ellipse cx="0" cy="0" rx="38" ry="14" fill="#90C840"/><circle cx="-18" cy="0" r="7" fill="#70a830"/><circle cx="-6" cy="0" r="7" fill="#70a830"/><circle cx="6" cy="0" r="7" fill="#70a830"/><circle cx="18" cy="0" r="7" fill="#70a830"/></g><g transform="translate(780,200)"><ellipse cx="0" cy="8" rx="22" ry="28" fill="#F05858"/><rect x="-3" y="-22" width="6" height="12" rx="3" fill="#6abf50"/></g></svg>);}

function SidebarBg(){return(<svg style={{position:"absolute",top:0,left:0,width:"100%",height:"100%",zIndex:0,pointerEvents:"none",opacity:0.18}} viewBox="0 0 220 900" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice"><g transform="translate(175,55)"><circle cx="0" cy="0" r="26" fill="#F5D76E"/><circle cx="0" cy="0" r="20" fill="#FDEEA0"/><line x1="0" y1="-26" x2="0" y2="26" stroke="#F5D76E" strokeWidth="1.2"/><line x1="-26" y1="0" x2="26" y2="0" stroke="#F5D76E" strokeWidth="1.2"/></g><g transform="translate(25,200) rotate(-20)"><ellipse cx="0" cy="0" rx="8" ry="24" fill="#F4874B"/><path d="M-3,-22 Q0,-36 3,-22" stroke="#6abf50" strokeWidth="2.5" fill="none"/></g><g transform="translate(165,310)"><circle cx="0" cy="0" r="20" fill="#F07070"/></g><g transform="translate(30,450)"><circle cx="0" cy="0" r="18" fill="#C87090"/></g><g transform="translate(170,570)"><ellipse cx="0" cy="0" rx="22" ry="16" fill="#F4A030"/></g><g transform="translate(25,680)"><circle cx="0" cy="-4" r="12" fill="#6abf50"/><circle cx="-9" cy="-8" r="8" fill="#5aaa40"/><circle cx="9" cy="-8" r="8" fill="#5aaa40"/></g></svg>);}

function Card({children,style={}}){return <div style={{background:"rgba(255,255,255,0.93)",border:"0.5px solid #e0e0e0",borderRadius:12,padding:"1rem 1.25rem",...style}}>{children}</div>;}
function BarProg({value,color}){return(<div style={{background:"#f0f0f0",borderRadius:99,height:8,overflow:"hidden"}}><div style={{width:`${Math.min(value||0,100)}%`,background:color,height:"100%",borderRadius:99,transition:"width .6s"}}/></div>);}
function Badge({text,color,bg}){return <span style={{background:bg,color,fontSize:11,fontWeight:500,padding:"2px 8px",borderRadius:99}}>{text}</span>;}

function Inp({label,name,value,onChange,type="text",options,required,placeholder}){
  return(
    <div style={{display:"flex",flexDirection:"column",gap:4}}>
      <label style={{fontSize:12,color:"#777",fontWeight:500}}>{label}{required&&<span style={{color:CORAL}}> *</span>}</label>
      {options
        ?<select name={name} value={value} onChange={onChange} style={{padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,background:"#fff"}}><option value="">Seleccionar...</option>{options.map(o=><option key={o} value={o}>{o}</option>)}</select>
        :<input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} style={{padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13}}/>
      }
    </div>
  );
}

function NavBtn({icon,label,active,onClick}){
  return(
    <button onClick={onClick} style={{display:"flex",alignItems:"center",gap:8,width:"100%",padding:"9px 12px",borderRadius:8,border:"none",cursor:"pointer",background:active?"rgba(29,158,117,0.15)":"transparent",color:active?TEAL_D:"#446",fontWeight:active?600:400,fontSize:12,textAlign:"left",position:"relative",zIndex:1}}>
      <span style={{fontSize:15}}>{icon}</span><span>{label}</span>
    </button>
  );
}

function MiniChart({data,color,label,unit=""}){
  if(!data||data.length<2)return <div style={{fontSize:12,color:"#bbb",padding:"14px 0",textAlign:"center"}}>Necesitás al menos 2 registros.</div>;
  const vals=data.map(d=>parseFloat(d.valor)||0);
  const mx=Math.max(...vals)+1,mn=Math.max(Math.min(...vals)-1,0),rng=mx-mn||1;
  const W=260,H=80,p=14;
  const pts=vals.map((v,i)=>[p+i*(W-2*p)/(vals.length-1),H-p-(v-mn)/rng*(H-2*p)]);
  const pathD=pts.map((pt,i)=>`${i===0?"M":"L"}${pt[0]},${pt[1]}`).join(" ");
  const area=pathD+` L${pts[pts.length-1][0]},${H-p} L${pts[0][0]},${H-p} Z`;
  const gid=`g${color.replace(/[^a-z0-9]/gi,"")}${label.replace(/\s/g,"").slice(0,8)}`;
  return(
    <div>
      <div style={{fontSize:12,color:"#555",marginBottom:6,fontWeight:600}}>{label}</div>
      <svg width={W} height={H} style={{overflow:"visible"}}>
        <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity="0.3"/><stop offset="100%" stopColor={color} stopOpacity="0"/></linearGradient></defs>
        <path d={area} fill={`url(#${gid})`}/>
        <path d={pathD} stroke={color} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        {pts.map((pt,i)=><g key={i}><circle cx={pt[0]} cy={pt[1]} r="4.5" fill={color}/><text x={pt[0]} y={pt[1]-9} textAnchor="middle" fontSize="9" fill={color} fontWeight="600">{vals[i]}{unit}</text></g>)}
      </svg>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:9,color:"#bbb",marginTop:3,width:W}}>{data.map((d,i)=><span key={i}>{d.fecha?.split("/").slice(0,2).join("/")}</span>)}</div>
    </div>
  );
}

// ── Pantalla pública de solo lectura para el paciente (vía link con token) ──
function PatientPublicView({ token }) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [diaMenu, setDiaMenu] = useState("Lunes");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/.netlify/functions/paciente-publico?token=${encodeURIComponent(token)}`);
        const d = await res.json();
        if (!res.ok) { setErr(d.error || "No se pudo cargar la información."); return; }
        setData(d);
      } catch { setErr("Error de conexión."); }
    })();
  }, [token]);

  if (err) return (
    <div style={{minHeight:"100vh",background:"#fafaf7",display:"flex",alignItems:"center",justifyContent:"center",padding:"2rem"}}>
      <Card><div style={{fontSize:14,color:CORAL}}>⚠️ {err}</div></Card>
    </div>
  );
  if (!data) return (
    <div style={{minHeight:"100vh",background:"#fafaf7",display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{fontSize:13,color:"#aaa"}}>Cargando tu información...</div>
    </div>
  );

  const { paciente: pac, consultas } = data;
  const imcV = +calcImc(pac.peso, pac.altura);
  const [imcLbl, imcColor] = imcInfo(imcV);
  const objetivos = Array.isArray(pac.objetivo) ? pac.objetivo : [];
  const menu = pac.menu && Object.keys(pac.menu).length ? pac.menu : MENU0;

  const buildEvo = (campo) => {
    const pts = [];
    if (pac[campo]) pts.push({ fecha: pac.fecha_registro?.slice(0,10)?.split("-").reverse().join("/"), valor: pac[campo] });
    [...consultas].reverse().forEach(c => { if (c[campo]) pts.push({ fecha: c.fecha?.split("-").reverse().join("/"), valor: c[campo] }); });
    return pts;
  };

  return (
    <div style={{minHeight:"100vh",background:"#fafaf7",position:"relative",overflow:"hidden"}}>
      <VegBg/>
      <div style={{position:"relative",zIndex:1,maxWidth:640,margin:"0 auto",padding:"2rem 1.25rem"}}>
        <div style={{textAlign:"center",marginBottom:20}}><AppLogo full/></div>
        <Card style={{marginBottom:16,textAlign:"center"}}>
          <div style={{fontSize:20,fontWeight:700,color:TEAL_D}}>Hola, {pac.nombre} 👋</div>
          <div style={{fontSize:13,color:"#888",marginTop:4}}>Este es tu espacio de seguimiento nutricional</div>
        </Card>

        <Card style={{marginBottom:16}}>
          <div style={{fontWeight:600,fontSize:14,marginBottom:12,color:TEAL_D}}>⚖️ Tu composición corporal</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:12}}>
            {[{label:"Peso",val:pac.peso,unit:"kg",color:PURPLE,ref:`IMC: ${imcV||"—"} ${imcLbl?`— ${imcLbl}`:""}`},{label:"% Grasa corporal",val:pac.grasa_corporal,unit:"%",color:CORAL},{label:"% Masa muscular",val:pac.masa_muscular,unit:"%",color:GREEN},{label:"TMB",val:pac.tmb,unit:"kcal",color:BLUE}].map(m=>(
              <div key={m.label} style={{padding:"12px",background:GRAY,borderRadius:10}}>
                <div style={{fontSize:11,color:"#888",marginBottom:4}}>{m.label}</div>
                <div style={{fontSize:20,fontWeight:700,color:m.color}}>{m.val||"—"}<span style={{fontSize:11,color:"#aaa",marginLeft:2}}>{m.val?m.unit:""}</span></div>
                {m.ref&&<div style={{fontSize:10,color:"#bbb",marginTop:4}}>{m.ref}</div>}
              </div>
            ))}
          </div>
          {objetivos.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:12}}>{objetivos.map(o=><span key={o} style={{padding:"4px 10px",background:TEAL_L,color:TEAL_D,fontSize:11,borderRadius:99}}>{o}</span>)}</div>}
        </Card>

        <Card style={{marginBottom:16}}>
          <div style={{fontWeight:600,fontSize:14,marginBottom:12,color:TEAL_D}}>📈 Tu evolución</div>
          <div style={{display:"flex",flexDirection:"column",gap:16}}>
            {[{campo:"peso",label:"Peso",unit:"kg",color:PURPLE},{campo:"grasa_corporal",label:"% Grasa corporal",unit:"%",color:CORAL},{campo:"masa_muscular",label:"% Masa muscular",unit:"%",color:GREEN}].map(({campo,label,unit,color})=>(
              <MiniChart key={campo} data={buildEvo(campo)} color={color} label={label} unit={unit}/>
            ))}
          </div>
        </Card>

        <Card style={{marginBottom:16}}>
          <div style={{fontWeight:600,fontSize:14,marginBottom:10,color:TEAL_D}}>🥗 Tu plan semanal</div>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>
            {DIAS.map(d=><button key={d} onClick={()=>setDiaMenu(d)} style={{padding:"5px 10px",borderRadius:7,border:diaMenu===d?"none":"0.5px solid #ddd",background:diaMenu===d?TEAL:"#fff",color:diaMenu===d?"#fff":"#555",fontSize:12,cursor:"pointer"}}>{d}</button>)}
          </div>
          {COMIDAS.map(c=>{
            const val=menu[diaMenu]?.[c]||"";
            return(
              <div key={c} style={{padding:"10px 12px",background:GRAY,borderRadius:8,marginBottom:8}}>
                <div style={{fontSize:12,color:"#888",marginBottom:3}}>{CI[c]}</div>
                <div style={{fontSize:13,color:val?"#333":"#bbb",fontStyle:val?"normal":"italic"}}>{val||"Sin comida registrada"}</div>
              </div>
            );
          })}
        </Card>

        {consultas.filter(c=>c.notas).length>0&&(
          <Card>
            <div style={{fontWeight:600,fontSize:14,marginBottom:10,color:TEAL_D}}>📝 Indicaciones recientes</div>
            {consultas.filter(c=>c.notas).slice(0,5).map((c,i)=>(
              <div key={i} style={{padding:"10px 12px",background:TEAL_L,borderRadius:8,marginBottom:8}}>
                <div style={{fontSize:11,color:TEAL_D,fontWeight:600}}>{c.fecha?.split("-").reverse().join("/")}</div>
                <div style={{fontSize:13,color:TEAL_D,marginTop:4,lineHeight:1.6}}>{c.notas}</div>
              </div>
            ))}
          </Card>
        )}

        <div style={{textAlign:"center",fontSize:10,color:"#bbb",marginTop:16}}>{AVISO}</div>
      </div>
    </div>
  );
}

// ── Pantalla de login / registro profesional ──
function AuthScreen({ onVolver }) {
  const [modo, setModo] = useState("login"); // login | signup
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const submit = async () => {
    if (!email.trim() || !pass.trim()) { setMsg("Completá email y contraseña."); return; }
    setLoading(true); setMsg("");
    if (modo === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
      if (error) setMsg(error.message);
    } else {
      const { error } = await supabase.auth.signUp({ email, password: pass });
      if (error) setMsg(error.message);
      else setMsg("✅ Cuenta creada. Si tu proyecto pide confirmación, revisá tu email antes de iniciar sesión.");
    }
    setLoading(false);
  };

  return (
    <div style={{minHeight:"100vh",background:"#fafaf7",display:"flex",alignItems:"center",justifyContent:"center",padding:"2rem 1rem",position:"relative",overflow:"hidden"}}>
      <VegBg/>
      <div style={{position:"relative",zIndex:1,width:"100%",maxWidth:400,background:"rgba(255,255,255,0.96)",borderRadius:20,padding:"2rem",boxShadow:"0 4px 32px rgba(58,123,213,0.10)"}}>
        <div style={{textAlign:"center",marginBottom:20}}><AppLogo full/></div>
        <div style={{display:"flex",gap:8,marginBottom:16}}>
          <button onClick={()=>setModo("login")} style={{flex:1,padding:"8px",borderRadius:8,border:"none",cursor:"pointer",background:modo==="login"?TEAL:"#eee",color:modo==="login"?"#fff":"#666",fontSize:13,fontWeight:500}}>Ingresar</button>
          <button onClick={()=>setModo("signup")} style={{flex:1,padding:"8px",borderRadius:8,border:"none",cursor:"pointer",background:modo==="signup"?TEAL:"#eee",color:modo==="signup"?"#fff":"#666",fontSize:13,fontWeight:500}}>Crear cuenta</button>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <Inp label="Email" name="email" value={email} onChange={e=>setEmail(e.target.value)} type="email"/>
          <Inp label="Contraseña" name="pass" value={pass} onChange={e=>setPass(e.target.value)} type="password"/>
          {msg && <div style={{fontSize:12,color:msg.startsWith("✅")?GREEN:CORAL}}>{msg}</div>}
          <button onClick={submit} disabled={loading} style={{padding:"10px",background:TEAL,color:"#fff",border:"none",borderRadius:8,fontSize:14,fontWeight:500,cursor:"pointer",opacity:loading?0.6:1}}>{loading?"...":modo==="login"?"Ingresar":"Crear cuenta"}</button>
        </div>
        <button onClick={onVolver} style={{width:"100%",marginTop:14,padding:"8px",background:"transparent",color:"#aaa",border:"none",fontSize:12,cursor:"pointer"}}>← Volver</button>
      </div>
    </div>
  );
}

// ── Demo ──
function DemoScreen({onVolver}){
  const [tab,setTab]=useState(0);
  const [dia,setDia]=useState("Lunes");
  return(
    <div style={{minHeight:"100vh",background:"#fafaf7",fontFamily:"system-ui,sans-serif",position:"relative",overflow:"hidden"}}>
      <VegBg/>
      <div style={{display:"flex",minHeight:"100vh",position:"relative",zIndex:1}}>
        <div style={{width:200,background:"rgba(255,255,255,0.93)",borderRight:"0.5px solid #dde",padding:"1rem 0.75rem",display:"flex",flexDirection:"column",gap:3,flexShrink:0,position:"relative",overflow:"hidden"}}>
          <SidebarBg/>
          <div style={{padding:"0 4px 1rem",borderBottom:"0.5px solid #eee",marginBottom:8,position:"relative",zIndex:1}}><AppLogo/></div>
          <div style={{position:"relative",zIndex:1,display:"flex",flexDirection:"column",gap:2}}>
            {["🥗 Plan semanal","💡 Alimentos","🌿 Servicios"].map((v,i)=>(
              <button key={v} onClick={()=>setTab(i)} style={{display:"flex",alignItems:"center",gap:8,width:"100%",padding:"9px 12px",borderRadius:8,border:"none",cursor:"pointer",background:tab===i?"rgba(29,158,117,0.15)":"transparent",color:tab===i?TEAL_D:"#446",fontWeight:tab===i?600:400,fontSize:12,textAlign:"left"}}>{v}</button>
            ))}
          </div>
          <div style={{marginTop:"auto",paddingTop:8,position:"relative",zIndex:1}}>
            <div style={{padding:"10px",background:BLUE_L,borderRadius:8,fontSize:11,color:BLUE,textAlign:"center",marginBottom:8}}>👀 Modo demo</div>
            <button onClick={onVolver} style={{width:"100%",padding:"7px",fontSize:12,color:"#888",border:"0.5px solid #e0e0e0",borderRadius:8,background:"#fff",cursor:"pointer"}}>← Volver</button>
          </div>
        </div>
        <div style={{flex:1,padding:"1.5rem",overflowY:"auto"}}>
          {tab===0&&<Card>
            <div style={{fontWeight:600,fontSize:14,marginBottom:12}}>🥗 Plan semanal de ejemplo</div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>{DIAS.map(d=><button key={d} onClick={()=>setDia(d)} style={{padding:"5px 10px",borderRadius:7,border:dia===d?"none":"0.5px solid #ddd",background:dia===d?TEAL:"#fff",color:dia===d?"#fff":"#555",fontSize:12,cursor:"pointer"}}>{d}</button>)}</div>
            {Object.entries(CI).map(([k,v])=><div key={k} style={{padding:"10px 12px",background:GRAY,borderRadius:8,marginBottom:8}}><div style={{fontSize:12,color:"#888",marginBottom:3}}>{v}</div><div style={{fontSize:13,color:"#bbb",fontStyle:"italic"}}>Sin comida registrada</div></div>)}
          </Card>}
          {tab===1&&<Card>
            <div style={{fontWeight:600,fontSize:14,marginBottom:12}}>💡 Alimentos saludables</div>
            {[{cat:"🌾 Cereales",items:["Avena","Quinoa","Arroz integral"]},{cat:"🥩 Proteínas",items:["Pollo","Merluza","Huevos","Tofu"]},{cat:"🥦 Verduras",items:["Espinaca","Brócoli","Zapallo"]},{cat:"🍎 Frutas",items:["Banana","Manzana","Arándanos"]},{cat:"🥑 Grasas sanas",items:["Palta","Nueces","Chía"]}].map(g=>(
              <div key={g.cat} style={{marginBottom:12}}><div style={{fontWeight:600,fontSize:13,marginBottom:6,color:TEAL_D}}>{g.cat}</div><div style={{display:"flex",flexWrap:"wrap",gap:6}}>{g.items.map(i=><span key={i} style={{padding:"4px 10px",background:TEAL_L,color:TEAL_D,fontSize:12,borderRadius:99}}>{i}</span>)}</div></div>
            ))}
          </Card>}
          {tab===2&&<Card>
            <div style={{fontWeight:600,fontSize:14,marginBottom:14}}>🌿 Servicios</div>
            {[{ico:"📋",t:"Consulta inicial",d:"Evaluación completa de composición corporal y objetivos."},{ico:"📈",t:"Seguimiento",d:"Gráficos evolutivos de composición corporal."},{ico:"🥗",t:"Plan alimentario",d:"Menú semanal con análisis nutricional completo."},{ico:"🧬",t:"Análisis bioquímico",d:"Perfil lipídico, hormonas tiroideas y más."},{ico:"💬",t:"Asistente IA",d:"Recetas y equivalencias basadas en SARA2, ARGENFOODS, USDA."}].map(s=>(
              <div key={s.t} style={{display:"flex",gap:12,padding:"12px",background:GRAY,borderRadius:8,marginBottom:8}}><span style={{fontSize:22}}>{s.ico}</span><div><div style={{fontWeight:600,fontSize:13}}>{s.t}</div><div style={{fontSize:12,color:"#666",marginTop:2}}>{s.d}</div></div></div>
            ))}
          </Card>}
        </div>
      </div>
    </div>
  );
}

// ── Agua ──
function AguaHidratacion({pac,onSave}){
  const vasosHoy=pac?.agua_hoy||0;
  const updateAgua=async(n)=>onSave({...pac,agua_hoy:n});
  return(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <Card>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:20}}>💧</span><div style={{fontWeight:600,fontSize:14,color:BLUE}}>Agua del día</div></div>
          <div style={{fontSize:13,color:"#888"}}>{vasosHoy} vaso{vasosHoy!==1?"s":""} · {vasosHoy*250} ml</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:8,flexWrap:"wrap"}}>
          {Array.from({length:8}).map((_,i)=>(
            <button key={i} onClick={()=>updateAgua(i<vasosHoy?i:i+1)} style={{background:"none",border:"none",cursor:"pointer",padding:2}}>
              <svg width="26" height="34" viewBox="0 0 28 36"><path d="M14 2 Q22 10 22 20 A8 8 0 0 1 6 20 Q6 10 14 2Z" fill={i<vasosHoy?BLUE:"none"} stroke={i<vasosHoy?BLUE:"#ccc"} strokeWidth="1.5"/></svg>
            </button>
          ))}
          <div style={{marginLeft:"auto",display:"flex",gap:6}}>
            <button onClick={()=>updateAgua(Math.max(0,vasosHoy-1))} style={{width:30,height:30,borderRadius:"50%",border:"0.5px solid #ddd",background:"#fff",fontSize:16,cursor:"pointer",color:"#888"}}>−</button>
            <button onClick={()=>updateAgua(Math.min(8,vasosHoy+1))} style={{width:30,height:30,borderRadius:"50%",border:"none",background:BLUE,fontSize:16,cursor:"pointer",color:"#fff"}}>+</button>
          </div>
        </div>
        <div style={{fontSize:11,color:"#bbb",marginBottom:8}}>Tocá un vaso para sumar. 1 vaso = 250 ml · Meta: 8 vasos / 2000 ml</div>
        <BarProg value={(vasosHoy/8)*100} color={BLUE}/>
        {vasosHoy>=8&&<div style={{marginTop:8,padding:"8px 12px",background:BLUE_L,borderRadius:8,fontSize:12,color:BLUE}}>🎉 ¡Alcanzaste tu meta de hidratación del día!</div>}
      </Card>
      <Card>
        <div style={{fontWeight:600,fontSize:13,marginBottom:8,color:TEAL_D}}>💡 Recomendaciones</div>
        <div style={{fontSize:13,color:"#555",lineHeight:1.8}}>• Tomá agua antes, durante y después de las comidas<br/>• En días de calor o actividad física, aumentá la ingesta<br/>• Las infusiones sin azúcar también cuentan<br/>• El agua saborizada casera (limón, menta) es una buena opción</div>
      </Card>
    </div>
  );
}

// ── Análisis Lab ──
function AnalisisLab({pac,archivos,setArchivos}){
  const [loadingId,setLoadingId]=useState(null);
  const [uploading,setUploading]=useState(false);

  const fileToBase64=(file)=>new Promise((resolve,reject)=>{
    const r=new FileReader();
    r.onload=()=>resolve(r.result);
    r.onerror=reject;
    if(file.type.startsWith("image/")||file.type==="application/pdf")r.readAsDataURL(file);
    else r.readAsText(file);
  });

  const cargarArchivo=async(e)=>{
    const file=e.target.files[0];if(!file||!pac?.id)return;
    setUploading(true);
    try{
      const { data:{ user } }=await supabase.auth.getUser();
      const path=`${user.id}/${pac.id}/${Date.now()}_${file.name}`;
      const { error:upErr }=await supabase.storage.from("lab-files").upload(path,file);
      if(upErr) throw upErr;
      const { data:ins,error:insErr }=await supabase.from("archivos_lab").insert({
        paciente_id:pac.id, nombre:file.name, tipo:file.type, url:path,
      }).select().single();
      if(insErr) throw insErr;
      setArchivos(prev=>[ins,...prev]);
    }catch(err){alert("Error al subir archivo: "+err.message);}
    setUploading(false);
  };

  const analizar=async(archivo)=>{
    setLoadingId(archivo.id);
    try{
      const { data:signed }=await supabase.storage.from("lab-files").createSignedUrl(archivo.url,300);
      const resp=await fetch(signed.signedUrl);
      const blob=await resp.blob();
      const file=new File([blob],archivo.nombre,{type:archivo.tipo});
      const b64=await fileToBase64(file);
      const isImg=archivo.tipo?.startsWith("image/");
      const messages=[{role:"user",content:isImg
        ?[{type:"image",source:{type:"base64",media_type:archivo.tipo,data:b64.split(",")[1]}},{type:"text",text:`Analizá este resultado de laboratorio/ecografía del paciente ${pac?.nombre||""} ${pac?.apellido||""}. Indicá: 1) Tipo de estudio, 2) Valores y si están en rangos normales, 3) Valores alterados, 4) Observaciones nutricionales relevantes.`}]
        :`Analizá este resultado de laboratorio: "${(b64||"").substring(0,2000)}". Indicá: 1) Tipo de estudio, 2) Valores y rangos normales, 3) Valores alterados, 4) Observaciones nutricionales.`
      }];
      const txt=await askAI({messages,max_tokens:1000});
      await supabase.from("archivos_lab").update({resumen:txt}).eq("id",archivo.id);
      setArchivos(prev=>prev.map(a=>a.id===archivo.id?{...a,resumen:txt}:a));
    }catch(err){alert("Error al analizar: "+err.message);}
    setLoadingId(null);
  };

  const borrar=async(archivo)=>{
    await supabase.storage.from("lab-files").remove([archivo.url]);
    await supabase.from("archivos_lab").delete().eq("id",archivo.id);
    setArchivos(prev=>prev.filter(a=>a.id!==archivo.id));
  };

  return(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <Card>
        <div style={{fontWeight:600,fontSize:14,marginBottom:4,color:TEAL_D}}>🔬 Análisis de laboratorio / Ecografías</div>
        <div style={{fontSize:12,color:"#888",marginBottom:12}}>Cargá resultados de exámenes. La IA analizará si los valores están alterados.</div>
        <label style={{display:"inline-block",padding:"9px 16px",background:TEAL,color:"#fff",borderRadius:8,fontSize:13,fontWeight:500,cursor:"pointer",opacity:uploading?0.6:1}}>
          {uploading?"Subiendo...":"+ Cargar archivo"}
          <input type="file" accept="image/*,.pdf,.txt" onChange={cargarArchivo} style={{display:"none"}} disabled={uploading}/>
        </label>
      </Card>
      {archivos.length===0&&<div style={{textAlign:"center",padding:"2rem",color:"#bbb",fontSize:13}}>Sin archivos cargados aún.</div>}
      {archivos.map(a=>(
        <Card key={a.id}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
            <div><div style={{fontWeight:600,fontSize:13}}>{a.nombre}</div><div style={{fontSize:11,color:"#aaa"}}>{a.fecha?new Date(a.fecha).toLocaleDateString("es-AR"):""}</div></div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>analizar(a)} disabled={loadingId===a.id} style={{padding:"5px 12px",background:BLUE,color:"#fff",border:"none",borderRadius:7,fontSize:12,cursor:"pointer",opacity:loadingId===a.id?0.6:1}}>{loadingId===a.id?"Analizando...":"🤖 Analizar con IA"}</button>
              <button onClick={()=>borrar(a)} style={{padding:"5px 10px",background:"#fff",color:CORAL,border:`0.5px solid ${CORAL}`,borderRadius:7,fontSize:12,cursor:"pointer"}}>✕</button>
            </div>
          </div>
          {a.resumen&&<div style={{padding:"12px",background:"#f0f7ff",borderRadius:8,border:`0.5px solid ${BLUE}`,fontSize:13,color:"#333",lineHeight:1.7,whiteSpace:"pre-wrap"}}>{a.resumen}</div>}
        </Card>
      ))}
    </div>
  );
}

// ── Plan Alimentario ──
function PlanAlimentario({pac}){
  const [input,setInput]=useState("");
  const [resultado,setResultado]=useState("");
  const [loadingAI,setLoadingAI]=useState(false);
  const [ideas,setIdeas]=useState([]);
  const [nuevaIdea,setNuevaIdea]=useState("");

  const analizar=async()=>{
    if(!input.trim())return;setLoadingAI(true);setResultado("");
    try{
      const txt=await askAI({
        max_tokens:1500,
        system:`Sos nutricionista IA. Usás bases SARA2 (Argentina), ARGENFOODS, USDA. Calculás aporte nutricional de menús. Respondé con tabla clara en kcal, proteínas(g), carbohidratos(g), grasas(g), calcio(mg), vitamina D(µg), vitamina C(mg), B6(mg), folato B9(µg), hierro(mg), zinc(mg), vitamina A(µg), vitamina E(mg). Sé preciso y profesional.`,
        messages:[{role:"user",content:`Calculá el aporte nutricional completo de este menú:\n\n${input}\n\nPaciente: ${pac?.nombre||""} ${pac?.apellido||""}. Indicá si el aporte es adecuado según valores de referencia.`}],
      });
      setResultado(txt||"Sin respuesta.");
    }catch{setResultado("Error al conectar.");}
    setLoadingAI(false);
  };

  return(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <Card>
        <div style={{fontWeight:600,fontSize:14,marginBottom:4,color:TEAL_D}}>📊 Analizador nutricional de menú</div>
        <div style={{fontSize:12,color:"#888",marginBottom:12}}>Ingresá una idea de menú y la IA calculará kcal, macros y micronutrientes con bases SARA2, ARGENFOODS y USDA.</div>
        <textarea value={input} onChange={e=>setInput(e.target.value)} placeholder="Ej: 2 huevos revueltos + 1 taza avena con leche + 1 banana + café sin azúcar" rows={4} style={{width:"100%",padding:"10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,resize:"vertical",boxSizing:"border-box",marginBottom:10}}/>
        <button onClick={analizar} disabled={loadingAI||!input.trim()} style={{padding:"9px 18px",background:TEAL,color:"#fff",border:"none",borderRadius:8,fontSize:13,fontWeight:500,cursor:"pointer",opacity:!input.trim()?0.5:1}}>{loadingAI?"Analizando...":"Analizar con IA 🤖"}</button>
        {resultado&&<div style={{marginTop:12,padding:"14px",background:GRAY,borderRadius:8,fontSize:12,color:"#333",lineHeight:1.7,whiteSpace:"pre-wrap"}}>{resultado}</div>}
      </Card>
      <Card>
        <div style={{fontWeight:600,fontSize:14,marginBottom:10,color:TEAL_D}}>📝 Ideas de menú guardadas</div>
        <div style={{display:"flex",gap:8,marginBottom:10}}>
          <input value={nuevaIdea} onChange={e=>setNuevaIdea(e.target.value)} placeholder="Escribí una idea de menú..." style={{flex:1,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13}}/>
          <button onClick={()=>{if(!nuevaIdea.trim())return;setIdeas(p=>[...p,{id:Date.now(),texto:nuevaIdea}]);setNuevaIdea("");}} style={{padding:"8px 14px",background:TEAL,color:"#fff",border:"none",borderRadius:8,fontSize:13,cursor:"pointer"}}>+ Agregar</button>
        </div>
        {ideas.length===0&&<div style={{fontSize:12,color:"#bbb",textAlign:"center",padding:"12px"}}>Sin ideas guardadas aún.</div>}
        {ideas.map(i=>(
          <div key={i.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 12px",background:GRAY,borderRadius:8,marginBottom:6}}>
            <div style={{fontSize:13,flex:1}}>{i.texto}</div>
            <div style={{display:"flex",gap:6}}>
              <button onClick={()=>setInput(i.texto)} style={{padding:"4px 10px",fontSize:11,background:BLUE_L,color:BLUE,border:"none",borderRadius:6,cursor:"pointer"}}>Analizar</button>
              <button onClick={()=>setIdeas(p=>p.filter(x=>x.id!==i.id))} style={{padding:"4px 8px",fontSize:11,background:"#fff",color:CORAL,border:`0.5px solid ${CORAL}`,borderRadius:6,cursor:"pointer"}}>✕</button>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ── Bioquímico ──
function BioquimicoScreen({sintomasSelec,setSintomasSelec,analizado,setAnalizado,loadingAI,setLoadingAI}){
  const PARAMETROS=["Colesterol total elevado","Colesterol LDL elevado","Colesterol HDL bajo","Triglicéridos elevados","Glucosa en ayunas elevada","Insulina basal elevada","TSH alterada","T3/T4 alteradas","Ferritina baja","Hemoglobina baja","ALT/AST elevadas","Vitamina D baja","Vitamina B12 baja","Ácido fólico bajo","Zinc bajo","PCR elevada (inflamación)"];
  const RESULTADOS=[
    {nombre:"Dislipemia",prob:78,color:CORAL,params:["Colesterol total elevado","Colesterol LDL elevado","Triglicéridos elevados"]},
    {nombre:"Resistencia a la insulina",prob:65,color:AMBER,params:["Glucosa en ayunas elevada","Insulina basal elevada","Triglicéridos elevados"]},
    {nombre:"Hipotiroidismo",prob:52,color:PURPLE,params:["TSH alterada","T3/T4 alteradas"]},
    {nombre:"Anemia ferropénica",prob:70,color:BLUE,params:["Ferritina baja","Hemoglobina baja"]},
    {nombre:"Disfunción hepática",prob:44,color:GREEN,params:["ALT/AST elevadas"]},
    {nombre:"Deficiencia vitamínica",prob:60,color:TEAL,params:["Vitamina D baja","Vitamina B12 baja","Ácido fólico bajo"]},
  ];
  const toggle=s=>setSintomasSelec(p=>p.includes(s)?p.filter(x=>x!==s):[...p,s]);
  const analizar=()=>{if(!sintomasSelec.length)return;setLoadingAI(true);setTimeout(()=>{setLoadingAI(false);setAnalizado(true);},1200);};
  const detectados=analizado?RESULTADOS.filter(r=>r.params.some(s=>sintomasSelec.includes(s))).sort((a,b)=>b.prob-a.prob):[];
  return(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <Card>
        <div style={{fontWeight:600,fontSize:14,marginBottom:4,color:TEAL_D}}>🧬 Evaluación de parámetros bioquímicos</div>
        <div style={{fontSize:12,color:"#888",marginBottom:12}}>Marcá los parámetros alterados del paciente.</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
          {PARAMETROS.map(s=>{const sel=sintomasSelec.includes(s);return(
            <button key={s} onClick={()=>toggle(s)} style={{padding:"6px 12px",borderRadius:99,fontSize:12,cursor:"pointer",border:sel?`1.5px solid ${TEAL}`:"1px solid #e0e0e0",background:sel?TEAL_L:"#fff",color:sel?TEAL_D:"#555",fontWeight:sel?500:400}}>{s}</button>
          );})}
        </div>
        <button onClick={analizar} disabled={!sintomasSelec.length||loadingAI} style={{marginTop:16,padding:"9px 20px",background:TEAL,color:"#fff",border:"none",borderRadius:8,fontSize:14,fontWeight:500,cursor:"pointer",opacity:!sintomasSelec.length?0.5:1}}>{loadingAI?"Analizando...":`Analizar perfil (${sintomasSelec.length} parámetros)`}</button>
      </Card>
      {analizado&&(detectados.length===0
        ?<Card><div style={{fontSize:13,color:"#888"}}>Sin correlaciones significativas.</div></Card>
        :detectados.map(r=>(
          <Card key={r.nombre}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}><div style={{fontWeight:600,fontSize:15}}>{r.nombre}</div><div style={{fontSize:18,fontWeight:600,color:r.color}}>{r.prob}%</div></div>
            <BarProg value={r.prob} color={r.color}/>
            <div style={{marginTop:8,fontSize:12,color:"#777"}}>Parámetros: {r.params.filter(s=>sintomasSelec.includes(s)).join(", ")}</div>
            <div style={{marginTop:8,padding:"8px 10px",background:GRAY,borderRadius:8,fontSize:12,color:"#555"}}>💡 Se recomienda revisión clínica y ajuste nutricional.</div>
          </Card>
        ))
      )}
    </div>
  );
}

// ── APP PRINCIPAL ──
export default function App(){
  const [session,setSession]=useState(null);
  const [screen,setScreen]=useState("inicio");
  const [pacList,setPacList]=useState([]);
  const [pac,setPac]=useState(null);
  const [form,setForm]=useState(BLANK);
  const [err,setErr]=useState({});
  const [step,setStep]=useState(1);
  const [view,setView]=useState(0);
  const [editando,setEditando]=useState(false);
  const [chatInput,setChatInput]=useState("");
  const [chatMsgs,setChatMsgs]=useState([{role:"bot",text:"¡Hola! Soy el asistente nutricional de la Lic. Katya Sander. Puedo darte recetas prácticas, calcular equivalencias y ayudarte con tu alimentación. ¿En qué te ayudo hoy?"}]);
  const [loadAI,setLoadAI]=useState(false);
  const [diaMenu,setDiaMenu]=useState("Lunes");
  const [menu,setMenu]=useState(MENU0);
  const [editCell,setEditCell]=useState(null);
  const [editVal,setEditVal]=useState("");
  const [busq,setBusq]=useState("");
  const [consultas,setConsultas]=useState([]);
  const [archivos,setArchivos]=useState([]);
  const [nuevaC,setNuevaC]=useState({fecha:hoy(),motivo:"",observaciones:"",peso:"",tension:"",notas:"",grasa_corporal:"",masa_muscular:"",grasa_visceral:"",tmb:""});
  const [showFC,setShowFC]=useState(false);
  const [cExp,setCExp]=useState(null);
  const [sintomasSelec,setSintomasSelec]=useState([]);
  const [analizado,setAnalizado]=useState(false);
  const [loadingBio,setLoadingBio]=useState(false);
  const [loadingList,setLoadingList]=useState(false);

  useEffect(()=>{
    supabase.auth.getSession().then(({data})=>setSession(data.session));
    const { data:sub }=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));
    return ()=>sub.subscription.unsubscribe();
  },[]);

  useEffect(()=>{
    if(session && screen==="selector") cargarPacientes();
  },[session,screen]);

  const cargarPacientes=async()=>{
    setLoadingList(true);
    const { data,error }=await supabase.from("pacientes").select("id,nombre,apellido").order("nombre");
    if(!error) setPacList((data||[]).map(p=>({key:p.id,nombre:`${p.nombre} ${p.apellido}`})));
    setLoadingList(false);
  };

  const loadPac=async(id)=>{
    const { data:p,error }=await supabase.from("pacientes").select("*").eq("id",id).single();
    if(error||!p)return;
    const { data:cons }=await supabase.from("consultas").select("*").eq("paciente_id",id).order("fecha",{ascending:false});
    const { data:labs }=await supabase.from("archivos_lab").select("*").eq("paciente_id",id).order("fecha",{ascending:false});
    setPac(p);setMenu(p.menu&&Object.keys(p.menu).length?p.menu:MENU0);setConsultas(cons||[]);setArchivos(labs||[]);
    setScreen("app");setView(0);
  };

  const delPac=async(id)=>{
    await supabase.from("pacientes").delete().eq("id",id);
    setPacList(prev=>prev.filter(x=>x.key!==id));
    if(pac?.id===id){setPac(null);setScreen("selector");}
  };

  const hc=e=>setForm(f=>({...f,[e.target.name]:e.target.value}));
  const toggleObj=o=>setForm(f=>{const cur=Array.isArray(f.objetivo)?f.objetivo:[];return{...f,objetivo:cur.includes(o)?cur.filter(x=>x!==o):[...cur,o]};});

  const v1=()=>{const e={};if(!form.nombre.trim())e.nombre="Req";if(!form.apellido.trim())e.apellido="Req";if(!form.fechaNac)e.fechaNac="Req";if(!form.sexo)e.sexo="Req";return e;};
  const v2=()=>{const e={};if(!form.peso||+form.peso<10)e.peso="Inválido";if(!form.altura||+form.altura<0.5)e.altura="Req";return e;};
  const v3=()=>{const e={};const obj=Array.isArray(form.objetivo)?form.objetivo:[];if(obj.length===0&&!form.objetivoOtro)e.objetivo="Seleccioná al menos 1";if(!form.actividad)e.actividad="Req";return e;};

  const submit=async()=>{
    const e=v3();if(Object.keys(e).length){setErr(e);return;}
    const { data:{ user } }=await supabase.auth.getUser();
    const row={
      profesional_id:user.id, nombre:form.nombre, apellido:form.apellido, fecha_nac:form.fechaNac||null,
      sexo:form.sexo, peso:form.peso?+form.peso:null, altura:form.altura?+form.altura:null,
      objetivo:Array.isArray(form.objetivo)?form.objetivo:[], objetivo_otro:form.objetivoOtro,
      actividad:form.actividad, alergias:form.alergias, medicamentos:form.medicamentos, antecedentes:form.antecedentes,
      grasa_corporal:form.grasa_corporal?+form.grasa_corporal:null, masa_muscular:form.masa_muscular?+form.masa_muscular:null,
      grasa_visceral:form.grasa_visceral?+form.grasa_visceral:null, tmb:form.tmb?+form.tmb:null,
      ultima_actualizacion:new Date().toISOString(),
    };
    let saved;
    if(editando && pac?.id){
      const { data,error }=await supabase.from("pacientes").update(row).eq("id",pac.id).select().single();
      if(error){alert(error.message);return;} saved=data;
    }else{
      const { data,error }=await supabase.from("pacientes").insert(row).select().single();
      if(error){alert(error.message);return;} saved=data;
    }
    setPac(saved);setMenu(saved.menu&&Object.keys(saved.menu).length?saved.menu:MENU0);
    setConsultas(consultas||[]);setEditando(false);setScreen("app");setView(0);
    cargarPacientes();
  };

  const saveCell=async()=>{
    if(!editCell||!pac)return;
    const nm={...menu,[editCell.dia]:{...menu[editCell.dia],[editCell.comida]:editVal}};
    setMenu(nm);setEditCell(null);setEditVal("");
    const { data }=await supabase.from("pacientes").update({menu:nm,ultima_actualizacion:new Date().toISOString()}).eq("id",pac.id).select().single();
    if(data) setPac(data);
  };

  const guardarC=async()=>{
    if(!nuevaC.motivo.trim()||!pac)return;
    const [d,m,y]=nuevaC.fecha.split("/");
    const fechaISO=y&&m&&d?`${y}-${m.padStart(2,"0")}-${d.padStart(2,"0")}`:new Date().toISOString().slice(0,10);
    const row={paciente_id:pac.id,fecha:fechaISO,motivo:nuevaC.motivo,observaciones:nuevaC.observaciones,peso:nuevaC.peso?+nuevaC.peso:null,tension:nuevaC.tension,notas:nuevaC.notas,grasa_corporal:nuevaC.grasa_corporal?+nuevaC.grasa_corporal:null,masa_muscular:nuevaC.masa_muscular?+nuevaC.masa_muscular:null,grasa_visceral:nuevaC.grasa_visceral?+nuevaC.grasa_visceral:null,tmb:nuevaC.tmb?+nuevaC.tmb:null};
    const { data,error }=await supabase.from("consultas").insert(row).select().single();
    if(error){alert(error.message);return;}
    setConsultas(prev=>[data,...prev]);
    setNuevaC({fecha:hoy(),motivo:"",observaciones:"",peso:"",tension:"",notas:"",grasa_corporal:"",masa_muscular:"",grasa_visceral:"",tmb:""});
    setShowFC(false);
  };

  const delC=async(id)=>{
    await supabase.from("consultas").delete().eq("id",id);
    setConsultas(prev=>prev.filter(c=>c.id!==id));
  };

  const fmtFechaLarga=(iso)=>{ if(!iso) return ""; const [y,m,d]=iso.split("-"); return `${d}/${m}/${y}`; };

  const buildEvo=(campo)=>{
    const pts=[];
    if(pac?.[campo])pts.push({fecha:fmtFechaLarga(pac.fecha_registro?.slice(0,10)),valor:pac[campo]});
    [...consultas].reverse().forEach(c=>{if(c[campo])pts.push({fecha:fmtFechaLarga(c.fecha),valor:c[campo]});});
    return pts;
  };

  const onSavePac=async(updated)=>{
    setPac(updated);
    const {id,...rest}=updated;
    await supabase.from("pacientes").update({...rest,ultima_actualizacion:new Date().toISOString()}).eq("id",id);
  };

  const exportPDF=()=>{
    const w=window.open("","_blank");
    w.document.write(`<!DOCTYPE html><html><head><title>Ficha ${pac?.nombre} ${pac?.apellido||""}</title><style>body{font-family:Arial,sans-serif;padding:30px;max-width:800px;margin:0 auto}h1{color:#1D9E75}h2{color:#085041;font-size:15px;margin-top:20px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}.box{background:#f8f9fa;padding:10px;border-radius:6px}table{width:100%;border-collapse:collapse;margin:8px 0}th{background:#E1F5EE;color:#085041;padding:8px;text-align:left;font-size:12px}td{padding:8px;border-bottom:1px solid #eee;font-size:12px}@media print{button{display:none}}</style></head><body>
    <h1>📋 Ficha Clínica — NutriApp Katya Sander</h1>
    <div class="grid"><div class="box"><b>${pac?.nombre} ${pac?.apellido||""}</b><br/>${pac?.sexo||""}</div><div class="box">Nac: ${pac?.fecha_nac||"—"}<br/>Registrada: ${pac?.fecha_registro?.slice(0,10)||""}</div></div>
    <h2>Composición corporal</h2><div class="grid"><div class="box">Peso: <b>${pac?.peso} kg</b></div><div class="box">% Grasa: <b>${pac?.grasa_corporal||"—"}%</b></div><div class="box">% Músculo: <b>${pac?.masa_muscular||"—"}%</b></div><div class="box">TMB: <b>${pac?.tmb||"—"} kcal</b></div></div>
    <h2>Historial</h2><table><tr><th>Fecha</th><th>Motivo</th><th>Observaciones</th></tr>${consultas.map(c=>`<tr><td>${fmtFechaLarga(c.fecha)}</td><td>${c.motivo}</td><td>${c.observaciones||"—"}</td></tr>`).join("")}</table>
    <div style="margin-top:20px;font-size:10px;color:#aaa">NutriApp Katya Sander · ${hoy()}</div>
    <button onclick="window.print()" style="margin-top:12px;padding:10px 20px;background:#1D9E75;color:#fff;border:none;border-radius:8px;cursor:pointer">🖨️ Imprimir / PDF</button>
    </body></html>`);
    w.document.close();
  };

  const logout=async()=>{ await supabase.auth.signOut(); setPac(null);setScreen("inicio"); };

  // ── Vista pública para el paciente (link con ?paciente=token) ──
  const publicToken = new URLSearchParams(window.location.search).get("paciente");
  if (publicToken) return <PatientPublicView token={publicToken} />;

  // ── INICIO ──
  if(screen==="inicio")return(
    <div style={{minHeight:"100vh",background:"#fafaf7",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"2rem 1rem",position:"relative",overflow:"hidden"}}>
      <VegBg/>
      <div style={{position:"relative",zIndex:1,width:"100%",maxWidth:440,background:"rgba(255,255,255,0.96)",borderRadius:24,padding:"2.5rem 2rem",boxShadow:"0 4px 32px rgba(58,123,213,0.10)",textAlign:"center"}}>
        <AppLogo full/>
        <div style={{height:1,background:"linear-gradient(90deg,transparent,#b8d8f0,transparent)",margin:"18px 0"}}/>
        <div style={{fontSize:14,color:"#888",marginBottom:24}}>Sistema de seguimiento nutricional clínico</div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <button onClick={()=>setScreen(session?"selector":"login")} style={{padding:"13px",background:TEAL,color:"#fff",border:"none",borderRadius:10,fontSize:15,fontWeight:500,cursor:"pointer"}}>🔐 Acceso profesional / pacientes</button>
          <button onClick={()=>setScreen("demo")} style={{padding:"13px",background:BLUE_L,color:BLUE,border:`1.5px solid ${BLUE}`,borderRadius:10,fontSize:15,fontWeight:500,cursor:"pointer"}}>👀 Ver demo</button>
        </div>
        <div style={{fontSize:11,color:"#bbb",marginTop:18}}>Lic. Katya Sander · Nutrición</div>
      </div>
    </div>
  );

  if(screen==="demo")return <DemoScreen onVolver={()=>setScreen("inicio")}/>;
  if(screen==="login")return <AuthScreen onVolver={()=>setScreen("inicio")}/>;

  // ── SELECTOR ──
  if(screen==="selector"){
    if(!session)return <AuthScreen onVolver={()=>setScreen("inicio")}/>;
    const fil=pacList.filter(p=>p&&p.nombre&&p.nombre.toLowerCase().includes(busq.toLowerCase()));
    return(
      <div style={{minHeight:"100vh",background:"#fafaf7",display:"flex",flexDirection:"column",alignItems:"center",padding:"2rem 1rem",position:"relative",overflow:"hidden"}}>
        <VegBg/>
        <div style={{position:"relative",zIndex:1,width:"100%",maxWidth:480,display:"flex",flexDirection:"column",gap:12}}>
          <div style={{textAlign:"center",marginBottom:8}}><AppLogo full/></div>
          <button onClick={()=>{setForm(BLANK);setStep(1);setErr({});setEditando(false);setScreen("registro");}} style={{padding:"12px",background:TEAL,color:"#fff",border:"none",borderRadius:10,fontSize:15,fontWeight:500,cursor:"pointer"}}>+ Nueva ficha de paciente</button>
          <Card>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
              <div style={{fontWeight:500,fontSize:14}}>Fichas guardadas ({pacList.length})</div>
              <button onClick={logout} style={{fontSize:11,padding:"3px 10px",background:"#fff",color:"#888",border:"0.5px solid #ddd",borderRadius:6,cursor:"pointer"}}>Cerrar sesión</button>
            </div>
            <input value={busq} onChange={e=>setBusq(e.target.value)} placeholder="Buscar paciente..." style={{width:"100%",padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,marginBottom:10,boxSizing:"border-box"}}/>
            {loadingList&&<div style={{fontSize:12,color:"#aaa",textAlign:"center",padding:8}}>Cargando...</div>}
            {!loadingList&&fil.length===0&&<div style={{fontSize:12,color:"#bbb",textAlign:"center",padding:8}}>Sin fichas todavía.</div>}
            {fil.map(p=>(
              <div key={p.key} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",background:GRAY,borderRadius:8,marginBottom:6}}>
                <div style={{width:36,height:36,borderRadius:"50%",background:TEAL_L,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:TEAL_D,fontWeight:500,flexShrink:0}}>{ini(p.nombre)}</div>
                <div style={{flex:1,fontSize:14,fontWeight:500}}>{p.nombre}</div>
                <button onClick={()=>loadPac(p.key)} style={{padding:"5px 12px",background:TEAL,color:"#fff",border:"none",borderRadius:7,fontSize:12,cursor:"pointer"}}>Abrir</button>
                <button onClick={()=>{if(window.confirm(`¿Eliminar ficha de ${p.nombre}?`))delPac(p.key);}} style={{padding:"5px 10px",background:"#fff",color:CORAL,border:`0.5px solid ${CORAL}`,borderRadius:7,fontSize:12,cursor:"pointer"}}>✕</button>
              </div>
            ))}
          </Card>
        </div>
      </div>
    );
  }

  // ── REGISTRO / EDICIÓN ──
  if(screen==="registro"||editando)return(
    <div style={{minHeight:"100vh",background:"#fafaf7",display:"flex",alignItems:"center",justifyContent:"center",padding:"2rem 1rem",position:"relative",overflow:"hidden"}}>
      <VegBg/>
      <div style={{width:"100%",maxWidth:520,position:"relative",zIndex:1}}>
        <div style={{textAlign:"center",marginBottom:"1.5rem"}}><AppLogo full/><div style={{fontSize:13,color:"#888",marginTop:8}}>{editando?"Editar ficha":"Nueva ficha clínica"}</div></div>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:"1.5rem",justifyContent:"center"}}>
          {[1,2,3].map(s=>(
            <div key={s} style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:28,height:28,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:500,background:step>=s?TEAL:"#e0e0e0",color:step>=s?"#fff":"#aaa"}}>{s}</div>
              {s<3&&<div style={{width:30,height:2,background:step>s?TEAL:"#e0e0e0",borderRadius:99}}/>}
            </div>
          ))}
        </div>
        <Card>
          {step===1&&(
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <div style={{fontWeight:600,fontSize:14,color:TEAL_D}}>Paso 1 — Datos personales</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                <div><Inp label="Nombre" name="nombre" value={form.nombre} onChange={hc} required/>{err.nombre&&<div style={{fontSize:11,color:CORAL}}>{err.nombre}</div>}</div>
                <div><Inp label="Apellido" name="apellido" value={form.apellido} onChange={hc} required/>{err.apellido&&<div style={{fontSize:11,color:CORAL}}>{err.apellido}</div>}</div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                <div>
                  <label style={{fontSize:12,color:"#777",fontWeight:500}}>Fecha de nacimiento <span style={{color:CORAL}}>*</span></label>
                  <input type="date" name="fechaNac" value={form.fechaNac} onChange={hc} style={{width:"100%",marginTop:4,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,boxSizing:"border-box"}}/>
                  {form.fechaNac&&<div style={{fontSize:11,color:TEAL_D,marginTop:2}}>Edad: {calcEdad(form.fechaNac)} años</div>}
                  {err.fechaNac&&<div style={{fontSize:11,color:CORAL}}>{err.fechaNac}</div>}
                </div>
                <div><Inp label="Sexo biológico" name="sexo" value={form.sexo} onChange={hc} required options={["Femenino","Masculino","Otro"]}/>{err.sexo&&<div style={{fontSize:11,color:CORAL}}>{err.sexo}</div>}</div>
              </div>
              <button onClick={()=>{const e=v1();if(Object.keys(e).length){setErr(e);return;}setErr({});setStep(2);}} style={{padding:"10px",background:TEAL,color:"#fff",border:"none",borderRadius:8,fontSize:14,fontWeight:500,cursor:"pointer"}}>Continuar →</button>
            </div>
          )}
          {step===2&&(
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <div style={{fontWeight:600,fontSize:14,color:TEAL_D}}>Paso 2 — Antropometría y composición corporal</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                <div><Inp label="Peso (kg)" name="peso" value={form.peso} onChange={hc} type="number" required/>{err.peso&&<div style={{fontSize:11,color:CORAL}}>{err.peso}</div>}</div>
                <div><Inp label="Altura (ej: 1.65 m)" name="altura" value={form.altura} onChange={hc} required/>{err.altura&&<div style={{fontSize:11,color:CORAL}}>{err.altura}</div>}</div>
              </div>
              {form.peso&&form.altura&&+form.altura>0&&(
                <div style={{padding:"10px 12px",background:TEAL_L,borderRadius:8,fontSize:13}}>
                  IMC: <strong style={{color:TEAL_D}}>{calcImc(+form.peso,+form.altura)}</strong> — <span style={{color:imcInfo(+calcImc(+form.peso,+form.altura))[1]}}>{imcInfo(+calcImc(+form.peso,+form.altura))[0]}</span>
                </div>
              )}
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                <Inp label="% Grasa corporal" name="grasa_corporal" value={form.grasa_corporal} onChange={hc} type="number" placeholder="Ej: 28.5"/>
                <Inp label="% Masa muscular" name="masa_muscular" value={form.masa_muscular} onChange={hc} type="number" placeholder="Ej: 42.0"/>
                <Inp label="% Grasa visceral" name="grasa_visceral" value={form.grasa_visceral} onChange={hc} type="number" placeholder="Ej: 8"/>
                <Inp label="TMB (kcal/día)" name="tmb" value={form.tmb} onChange={hc} type="number" placeholder="Ej: 1580"/>
              </div>
              <div style={{display:"flex",gap:8}}>
                <button onClick={()=>{setStep(1);setErr({});}} style={{flex:1,padding:"10px",background:"#fff",color:"#555",border:"0.5px solid #ddd",borderRadius:8,fontSize:14,cursor:"pointer"}}>← Atrás</button>
                <button onClick={()=>{const e=v2();if(Object.keys(e).length){setErr(e);return;}setErr({});setStep(3);}} style={{flex:2,padding:"10px",background:TEAL,color:"#fff",border:"none",borderRadius:8,fontSize:14,fontWeight:500,cursor:"pointer"}}>Continuar →</button>
              </div>
            </div>
          )}
          {step===3&&(
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <div style={{fontWeight:600,fontSize:14,color:TEAL_D}}>Paso 3 — Salud y objetivos</div>
              <div>
                <label style={{fontSize:12,color:"#777",fontWeight:500}}>Objetivos <span style={{color:CORAL}}>*</span> <span style={{fontSize:10,color:"#aaa"}}>(podés seleccionar varios)</span></label>
                <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:6}}>
                  {OBJETIVOS_LIST.map(o=>{const sel=(Array.isArray(form.objetivo)?form.objetivo:[]).includes(o);return(
                    <button key={o} onClick={()=>toggleObj(o)} style={{padding:"6px 12px",borderRadius:99,fontSize:12,cursor:"pointer",border:sel?`1.5px solid ${TEAL}`:"1px solid #e0e0e0",background:sel?TEAL_L:"#fff",color:sel?TEAL_D:"#555",fontWeight:sel?500:400}}>{o}</button>
                  );})}
                </div>
                {(Array.isArray(form.objetivo)?form.objetivo:[]).includes("Otro")&&(
                  <textarea name="objetivoOtro" value={form.objetivoOtro} onChange={hc} placeholder="Describí el objetivo..." rows={2} style={{width:"100%",marginTop:8,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,resize:"vertical",boxSizing:"border-box"}}/>
                )}
                {err.objetivo&&<div style={{fontSize:11,color:CORAL,marginTop:4}}>{err.objetivo}</div>}
              </div>
              <Inp label="Nivel de actividad física" name="actividad" value={form.actividad} onChange={hc} required options={["Sedentario","Leve (1-2 días/semana)","Moderado (3-4 días/semana)","Activo (5+ días/semana)","Atleta / diario"]}/>
              {err.actividad&&<div style={{fontSize:11,color:CORAL,marginTop:-8}}>{err.actividad}</div>}
              <div><label style={{fontSize:12,color:"#777",fontWeight:500}}>Alergias / intolerancias</label><input name="alergias" value={form.alergias} onChange={hc} placeholder="Ej: lactosa, gluten..." style={{width:"100%",marginTop:4,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,boxSizing:"border-box"}}/></div>
              <div><label style={{fontSize:12,color:"#777",fontWeight:500}}>Medicamentos</label><input name="medicamentos" value={form.medicamentos} onChange={hc} style={{width:"100%",marginTop:4,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,boxSizing:"border-box"}}/></div>
              <div><label style={{fontSize:12,color:"#777",fontWeight:500}}>Antecedentes</label><textarea name="antecedentes" value={form.antecedentes} onChange={hc} rows={2} style={{width:"100%",marginTop:4,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,resize:"vertical",boxSizing:"border-box"}}/></div>
              <div style={{display:"flex",gap:8}}>
                <button onClick={()=>{setStep(2);setErr({});}} style={{flex:1,padding:"10px",background:"#fff",color:"#555",border:"0.5px solid #ddd",borderRadius:8,fontSize:14,cursor:"pointer"}}>← Atrás</button>
                <button onClick={submit} style={{flex:2,padding:"10px",background:TEAL,color:"#fff",border:"none",borderRadius:8,fontSize:14,fontWeight:500,cursor:"pointer"}}>{editando?"Guardar ✓":"Crear ficha ✓"}</button>
              </div>
            </div>
          )}
        </Card>
        <button onClick={()=>{setEditando(false);setScreen(pac?"app":"selector");}} style={{width:"100%",marginTop:10,padding:"8px",background:"transparent",color:"#aaa",border:"none",fontSize:12,cursor:"pointer"}}>← Volver</button>
      </div>
    </div>
  );

  // ── APP ──
  if(!pac)return null;
  const imcV=+calcImc(pac.peso,pac.altura);
  const [imcLbl,imcColor]=imcInfo(imcV);
  const edadPac=calcEdad(pac.fecha_nac);
  const objetivos=Array.isArray(pac.objetivo)?pac.objetivo:[pac.objetivo].filter(Boolean);

  const sendChat=async()=>{
    if(!chatInput.trim())return;
    const msg=chatInput.trim();setChatInput("");
    setChatMsgs(p=>[...p,{role:"user",text:msg}]);setLoadAI(true);
    try{
      const txt=await askAI({
        max_tokens:1200,
        system:`Sos el asistente nutricional de la Lic. Katya Sander. Usás como base de datos SARA2 (Argentina), ARGENFOODS, USDA traducido. Podés dar recetas prácticas, calcular grupos de equivalencia de alimentos e intercambios sin cambiar calorías ni macros. Respondé claro y profesional. No reemplazás al médico. Paciente: ${JSON.stringify({nombre:pac.nombre,apellido:pac.apellido,objetivo:pac.objetivo,alergias:pac.alergias,actividad:pac.actividad})}`,
        messages:[...chatMsgs.map(m=>({role:m.role==="bot"?"assistant":"user",content:m.text})),{role:"user",content:msg}],
      });
      setChatMsgs(p=>[...p,{role:"bot",text:txt||"Sin respuesta."}]);
    }catch{setChatMsgs(p=>[...p,{role:"bot",text:"Error de conexión. Intentá de nuevo."}]);}
    setLoadAI(false);
  };

  const VNAV=[
    {icon:"👤",label:"Perfil del paciente"},
    {icon:"⚖️",label:"Composición corporal"},
    {icon:"🧬",label:"Análisis bioquímico"},
    {icon:"🔬",label:"Lab / Ecografías"},
    {icon:"📈",label:"Evolución"},
    {icon:"🥗",label:"Plan semanal"},
    {icon:"📊",label:"Plan alimentario"},
    {icon:"💧",label:"Agua e hidratación"},
    {icon:"📝",label:"Historial"},
    {icon:"💬",label:"Asistente IA"},
  ];

  return(
    <div style={{display:"flex",minHeight:"100vh",fontFamily:"system-ui,sans-serif",background:"#fafaf7",position:"relative",overflow:"hidden"}}>
      <VegBg/>
      <div style={{width:210,background:"rgba(255,255,255,0.93)",borderRight:"0.5px solid #dde",padding:"1rem 0.6rem",display:"flex",flexDirection:"column",gap:2,flexShrink:0,position:"relative",zIndex:2,overflow:"hidden"}}>
        <SidebarBg/>
        <div style={{padding:"0 4px .8rem",borderBottom:"0.5px solid #eee",marginBottom:6,position:"relative",zIndex:1}}><AppLogo/></div>
        <div style={{position:"relative",zIndex:1,display:"flex",flexDirection:"column",gap:1,flex:1,overflowY:"auto"}}>
          {VNAV.map((v,i)=><NavBtn key={v.label} icon={v.icon} label={v.label} active={view===i} onClick={()=>setView(i)}/>)}
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:5,paddingTop:8,position:"relative",zIndex:1}}>
          <button onClick={exportPDF} style={{width:"100%",padding:"6px 10px",fontSize:11,color:"#fff",background:BLUE,border:"none",borderRadius:7,cursor:"pointer"}}>📄 Exportar PDF</button>
          <button onClick={()=>{
            const link=`${window.location.origin}/?paciente=${pac.token_publico}`;
            navigator.clipboard.writeText(link).then(()=>alert("✅ Link copiado. Enviáselo al paciente por WhatsApp o email:\n\n"+link)).catch(()=>alert("Copiá este link manualmente:\n\n"+link));
          }} style={{width:"100%",padding:"6px 10px",fontSize:11,color:"#fff",background:PURPLE,border:"none",borderRadius:7,cursor:"pointer"}}>🔗 Compartir con paciente</button>
          <button onClick={()=>{
            const objArr=Array.isArray(pac.objetivo)?pac.objetivo:pac.objetivo?[pac.objetivo]:[];
            setForm({...BLANK,...pac,fechaNac:pac.fecha_nac||"",peso:String(pac.peso||""),altura:String(pac.altura||""),grasa_corporal:String(pac.grasa_corporal||""),masa_muscular:String(pac.masa_muscular||""),grasa_visceral:String(pac.grasa_visceral||""),tmb:String(pac.tmb||""),objetivo:objArr,objetivoOtro:pac.objetivo_otro||""});
            setStep(1);setErr({});setEditando(true);setScreen("registro");
          }} style={{width:"100%",padding:"6px 10px",fontSize:11,color:TEAL_D,border:`0.5px solid ${TEAL}`,borderRadius:7,background:TEAL_L,cursor:"pointer"}}>✏️ Editar ficha</button>
          <button onClick={()=>{setPac(null);setScreen("selector");}} style={{width:"100%",padding:"6px 10px",fontSize:11,color:"#888",border:"0.5px solid #e0e0e0",borderRadius:7,background:"#fff",cursor:"pointer"}}>← Fichas</button>
        </div>
        <div style={{fontSize:8,color:"#ccc",padding:"5px 4px 0",lineHeight:1.4,position:"relative",zIndex:1}}>{AVISO}</div>
      </div>

      <div style={{flex:1,padding:"1.5rem",overflowY:"auto",maxHeight:"100vh",position:"relative",zIndex:1}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.5rem"}}>
          <div><div style={{fontSize:19,fontWeight:700,color:TEAL_D}}>{VNAV[view].label}</div><div style={{fontSize:13,color:"#888"}}>{pac.nombre} {pac.apellido} · {pac.fecha_registro?.slice(0,10)}</div></div>
          <div style={{width:38,height:38,borderRadius:"50%",background:TEAL_L,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:TEAL_D,fontWeight:600}}>{ini((pac.nombre||"")+" "+(pac.apellido||""))}</div>
        </div>

        {view===0&&(
          <Card>
            <div style={{display:"flex",gap:16,alignItems:"center",marginBottom:16}}>
              <div style={{width:60,height:60,borderRadius:"50%",background:TEAL_L,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,color:TEAL_D,fontWeight:700}}>{ini((pac.nombre||"")+" "+(pac.apellido||""))}</div>
              <div>
                <div style={{fontSize:20,fontWeight:700,color:TEAL_D}}>{pac.nombre} {pac.apellido}</div>
                <div style={{fontSize:14,color:"#888"}}>Fecha de nacimiento: {pac.fecha_nac||"—"}</div>
                <div style={{fontSize:14,color:"#666",fontWeight:500}}>Edad: {edadPac} años · {pac.sexo}</div>
              </div>
            </div>
            <div style={{fontSize:11,color:"#aaa",borderTop:"0.5px solid #eee",paddingTop:10}}>Ficha registrada: {pac.fecha_registro?.slice(0,10)} · Actualizada: {pac.ultima_actualizacion?.slice(0,10)}</div>
          </Card>
        )}

        {view===1&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <Card>
              <div style={{fontWeight:600,fontSize:14,marginBottom:12,color:TEAL_D}}>⚖️ Composición corporal inicial</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:12}}>
                {[{label:"% Grasa corporal",val:pac.grasa_corporal,unit:"%",color:CORAL,ref:"Mujer: 20-30% · Hombre: 12-22%"},{label:"% Masa muscular",val:pac.masa_muscular,unit:"%",color:GREEN,ref:"Mujer: 30-40% · Hombre: 40-50%"},{label:"% Grasa visceral",val:pac.grasa_visceral,unit:"%",color:AMBER,ref:"Normal: < 10%"},{label:"TMB",val:pac.tmb,unit:"kcal",color:BLUE,ref:"Calorías en reposo"},{label:"Peso",val:pac.peso,unit:"kg",color:PURPLE,ref:`IMC: ${imcV} — ${imcLbl}`},{label:"Talla",val:pac.altura,unit:"m",color:TEAL,ref:""}].map(m=>(
                  <div key={m.label} style={{padding:"14px",background:GRAY,borderRadius:10}}>
                    <div style={{fontSize:11,color:"#888",marginBottom:4}}>{m.label}</div>
                    <div style={{fontSize:22,fontWeight:700,color:m.color}}>{m.val||"—"}<span style={{fontSize:12,color:"#aaa",marginLeft:2}}>{m.val?m.unit:""}</span></div>
                    <div style={{fontSize:10,color:"#bbb",marginTop:4}}>{m.ref}</div>
                  </div>
                ))}
              </div>
            </Card>
            {objetivos.length>0&&<Card><div style={{fontWeight:600,marginBottom:8,fontSize:14}}>🎯 Objetivos</div><div style={{display:"flex",flexWrap:"wrap",gap:6}}>{objetivos.map(o=><span key={o} style={{padding:"5px 12px",background:TEAL_L,color:TEAL_D,fontSize:12,borderRadius:99,fontWeight:500}}>{o}</span>)}{pac.objetivo_otro&&<span style={{padding:"5px 12px",background:AMBER_L,color:AMBER,fontSize:12,borderRadius:99}}>{pac.objetivo_otro}</span>}</div></Card>}
          </div>
        )}

        {view===2&&<BioquimicoScreen sintomasSelec={sintomasSelec} setSintomasSelec={setSintomasSelec} analizado={analizado} setAnalizado={setAnalizado} loadingAI={loadingBio} setLoadingAI={setLoadingBio}/>}
        {view===3&&<AnalisisLab pac={pac} archivos={archivos} setArchivos={setArchivos}/>}

        {view===4&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{display:"flex",justifyContent:"flex-end"}}><button onClick={exportPDF} style={{padding:"7px 14px",background:BLUE,color:"#fff",border:"none",borderRadius:8,fontSize:13,cursor:"pointer"}}>📄 Exportar PDF</button></div>
            {[{campo:"peso",label:"Evolución del peso",unit:"kg",color:PURPLE},{campo:"grasa_corporal",label:"% Grasa corporal",unit:"%",color:CORAL},{campo:"masa_muscular",label:"% Masa muscular",unit:"%",color:GREEN},{campo:"grasa_visceral",label:"% Grasa visceral",unit:"%",color:AMBER},{campo:"tmb",label:"TMB (kcal)",unit:"kcal",color:BLUE}].map(({campo,label,unit,color})=>(
              <Card key={campo}><MiniChart data={buildEvo(campo)} color={color} label={label} unit={unit}/></Card>
            ))}
          </div>
        )}

        {view===5&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{fontSize:12,color:"#888"}}>Hacé clic en cualquier comida para editar 📝</div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              {DIAS.map(d=><button key={d} onClick={()=>setDiaMenu(d)} style={{padding:"6px 12px",borderRadius:8,border:diaMenu===d?"none":"0.5px solid #e0e0e0",background:diaMenu===d?TEAL:"rgba(255,255,255,0.9)",color:diaMenu===d?"#fff":"#555",fontSize:12,cursor:"pointer"}}>{d}</button>)}
            </div>
            {COMIDAS.map(c=>{
              const val=menu[diaMenu]?.[c]||"";
              const isEd=editCell?.dia===diaMenu&&editCell?.comida===c;
              return(
                <Card key={c}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                    <span style={{fontSize:16}}>{CI[c].split(" ")[0]}</span>
                    <div style={{fontWeight:600,fontSize:13,color:TEAL_D,flex:1}}>{CI[c].slice(2)}</div>
                    {!isEd&&<button onClick={()=>{setEditCell({dia:diaMenu,comida:c});setEditVal(val);}} style={{fontSize:11,padding:"3px 10px",border:`0.5px solid ${TEAL}`,borderRadius:6,background:TEAL_L,color:TEAL_D,cursor:"pointer"}}>✏️ Editar</button>}
                  </div>
                  {isEd?(
                    <div style={{display:"flex",flexDirection:"column",gap:8}}>
                      <textarea value={editVal} onChange={e=>setEditVal(e.target.value)} rows={3} style={{width:"100%",padding:"8px 10px",borderRadius:8,border:`1.5px solid ${TEAL}`,fontSize:13,resize:"vertical",boxSizing:"border-box"}}/>
                      <div style={{display:"flex",gap:8}}>
                        <button onClick={saveCell} style={{flex:2,padding:"8px",background:TEAL,color:"#fff",border:"none",borderRadius:7,fontSize:13,fontWeight:500,cursor:"pointer"}}>Guardar ✓</button>
                        <button onClick={()=>{setEditCell(null);setEditVal("");}} style={{flex:1,padding:"8px",background:"#fff",color:"#888",border:"0.5px solid #ddd",borderRadius:7,fontSize:13,cursor:"pointer"}}>Cancelar</button>
                      </div>
                    </div>
                  ):val
                    ?<div style={{fontSize:14,color:"#333",lineHeight:1.6,cursor:"pointer"}} onClick={()=>{setEditCell({dia:diaMenu,comida:c});setEditVal(val);}}>{val}</div>
                    :<div onClick={()=>{setEditCell({dia:diaMenu,comida:c});setEditVal("");}} style={{fontSize:13,color:"#bbb",fontStyle:"italic",cursor:"pointer",padding:"8px",border:"1px dashed #ddd",borderRadius:8,textAlign:"center"}}>+ Agregar {CI[c].slice(2)}</div>
                  }
                </Card>
              );
            })}
          </div>
        )}

        {view===6&&<PlanAlimentario pac={pac}/>}
        {view===7&&<AguaHidratacion pac={pac} onSave={onSavePac}/>}

        {view===8&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{fontSize:13,color:"#888"}}>{consultas.length} consulta{consultas.length!==1?"s":""}</div>
              <button onClick={()=>setShowFC(v=>!v)} style={{padding:"7px 14px",background:TEAL,color:"#fff",border:"none",borderRadius:8,fontSize:13,fontWeight:500,cursor:"pointer"}}>{showFC?"✕ Cancelar":"+ Nueva consulta"}</button>
            </div>
            {showFC&&(
              <Card style={{border:`1.5px solid ${TEAL}`}}>
                <div style={{fontWeight:600,fontSize:14,marginBottom:12,color:TEAL_D}}>📝 Registrar consulta</div>
                <div style={{display:"flex",flexDirection:"column",gap:10}}>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
                    <div><label style={{fontSize:12,color:"#777",fontWeight:500}}>Fecha</label><input type="date" value={nuevaC.fecha.split("/").reverse().join("-")} onChange={e=>{const p=e.target.value.split("-");setNuevaC(v=>({...v,fecha:`${p[2]}/${p[1]}/${p[0]}`}));}} style={{width:"100%",marginTop:4,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,boxSizing:"border-box"}}/></div>
                    <div><label style={{fontSize:12,color:"#777",fontWeight:500}}>Peso (kg)</label><input type="number" placeholder="67.5" value={nuevaC.peso} onChange={e=>setNuevaC(v=>({...v,peso:e.target.value}))} style={{width:"100%",marginTop:4,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,boxSizing:"border-box"}}/></div>
                    <div><label style={{fontSize:12,color:"#777",fontWeight:500}}>Tensión</label><input placeholder="120/80" value={nuevaC.tension} onChange={e=>setNuevaC(v=>({...v,tension:e.target.value}))} style={{width:"100%",marginTop:4,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,boxSizing:"border-box"}}/></div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                    <div><label style={{fontSize:12,color:"#777",fontWeight:500}}>% Grasa corporal</label><input type="number" placeholder="28.5" value={nuevaC.grasa_corporal} onChange={e=>setNuevaC(v=>({...v,grasa_corporal:e.target.value}))} style={{width:"100%",marginTop:4,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,boxSizing:"border-box"}}/></div>
                    <div><label style={{fontSize:12,color:"#777",fontWeight:500}}>% Masa muscular</label><input type="number" placeholder="42.0" value={nuevaC.masa_muscular} onChange={e=>setNuevaC(v=>({...v,masa_muscular:e.target.value}))} style={{width:"100%",marginTop:4,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,boxSizing:"border-box"}}/></div>
                    <div><label style={{fontSize:12,color:"#777",fontWeight:500}}>% Grasa visceral</label><input type="number" placeholder="8" value={nuevaC.grasa_visceral} onChange={e=>setNuevaC(v=>({...v,grasa_visceral:e.target.value}))} style={{width:"100%",marginTop:4,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,boxSizing:"border-box"}}/></div>
                    <div><label style={{fontSize:12,color:"#777",fontWeight:500}}>TMB (kcal)</label><input type="number" placeholder="1580" value={nuevaC.tmb} onChange={e=>setNuevaC(v=>({...v,tmb:e.target.value}))} style={{width:"100%",marginTop:4,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,boxSizing:"border-box"}}/></div>
                  </div>
                  <div><label style={{fontSize:12,color:"#777",fontWeight:500}}>Motivo <span style={{color:CORAL}}>*</span></label><input placeholder="Ej: Control mensual..." value={nuevaC.motivo} onChange={e=>setNuevaC(v=>({...v,motivo:e.target.value}))} style={{width:"100%",marginTop:4,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,boxSizing:"border-box"}}/></div>
                  <div><label style={{fontSize:12,color:"#777",fontWeight:500}}>Observaciones clínicas</label><textarea value={nuevaC.observaciones} onChange={e=>setNuevaC(v=>({...v,observaciones:e.target.value}))} rows={3} style={{width:"100%",marginTop:4,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,resize:"vertical",boxSizing:"border-box"}}/></div>
                  <div><label style={{fontSize:12,color:"#777",fontWeight:500}}>Indicaciones para el paciente</label><textarea value={nuevaC.notas} onChange={e=>setNuevaC(v=>({...v,notas:e.target.value}))} rows={2} style={{width:"100%",marginTop:4,padding:"8px 10px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13,resize:"vertical",boxSizing:"border-box"}}/></div>
                  <button onClick={guardarC} disabled={!nuevaC.motivo.trim()} style={{padding:"10px",background:TEAL,color:"#fff",border:"none",borderRadius:8,fontSize:14,fontWeight:500,cursor:"pointer",opacity:!nuevaC.motivo.trim()?0.5:1}}>Guardar consulta ✓</button>
                </div>
              </Card>
            )}
            {consultas.length===0&&!showFC&&<div style={{textAlign:"center",padding:"3rem 0",color:"#bbb",fontSize:13}}>Sin consultas registradas aún.</div>}
            {consultas.map((c,idx)=>(
              <Card key={c.id}>
                <div style={{display:"flex",alignItems:"flex-start",gap:12}}>
                  <div style={{width:42,height:42,borderRadius:10,background:TEAL_L,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    <div style={{fontSize:12,fontWeight:600,color:TEAL_D}}>{c.fecha?.split("-")[2]}</div>
                    <div style={{fontSize:9,color:"#7aaad5"}}>{MESES[(+c.fecha?.split("-")[1]-1)||0]}</div>
                  </div>
                  <div style={{flex:1}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                      <div style={{fontWeight:600,fontSize:14}}>{c.motivo}</div>
                      <div style={{display:"flex",gap:6}}>
                        {idx===0&&<Badge text="Última" color={TEAL_D} bg={TEAL_L}/>}
                        <button onClick={()=>setCExp(cExp===c.id?null:c.id)} style={{fontSize:11,padding:"2px 8px",border:"0.5px solid #ddd",borderRadius:6,background:"#fff",cursor:"pointer",color:"#888"}}>{cExp===c.id?"▲":"▼"}</button>
                        <button onClick={()=>{if(window.confirm("¿Eliminar?"))delC(c.id);}} style={{fontSize:11,padding:"2px 8px",border:`0.5px solid ${CORAL}`,borderRadius:6,background:"#fff",cursor:"pointer",color:CORAL}}>✕</button>
                      </div>
                    </div>
                    <div style={{display:"flex",gap:10,flexWrap:"wrap",fontSize:12,color:"#666"}}>
                      {c.peso&&<span>⚖️ {c.peso}kg</span>}{c.tension&&<span>❤️ {c.tension}</span>}
                      {c.grasa_corporal&&<span style={{color:CORAL}}>🔴 {c.grasa_corporal}%</span>}
                      {c.masa_muscular&&<span style={{color:GREEN}}>💪 {c.masa_muscular}%</span>}
                      {c.tmb&&<span style={{color:BLUE}}>⚡ {c.tmb}kcal</span>}
                    </div>
                    {cExp===c.id&&(
                      <div style={{marginTop:10,display:"flex",flexDirection:"column",gap:8}}>
                        {c.observaciones&&<div style={{padding:"10px 12px",background:GRAY,borderRadius:8}}><div style={{fontSize:11,color:"#aaa",fontWeight:600}}>OBSERVACIONES</div><div style={{fontSize:13,color:"#555",lineHeight:1.6,marginTop:4}}>{c.observaciones}</div></div>}
                        {c.notas&&<div style={{padding:"10px 12px",background:TEAL_L,borderRadius:8}}><div style={{fontSize:11,color:TEAL_D,fontWeight:600}}>INDICACIONES</div><div style={{fontSize:13,color:TEAL_D,lineHeight:1.6,marginTop:4}}>{c.notas}</div></div>}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {view===9&&(
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <Card style={{background:"rgba(225,245,238,0.9)",border:`0.5px solid ${TEAL}`,fontSize:12,color:TEAL_D}}>{AVISO} · Bases: SARA2, ARGENFOODS, USDA</Card>
            <Card style={{minHeight:340}}>
              <div style={{display:"flex",flexDirection:"column",gap:12,maxHeight:360,overflowY:"auto",marginBottom:12}}>
                {chatMsgs.map((m,i)=>(
                  <div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start"}}>
                    <div style={{maxWidth:"82%",padding:"9px 13px",borderRadius:m.role==="user"?"12px 12px 3px 12px":"12px 12px 12px 3px",background:m.role==="user"?TEAL:"#f0f0f0",color:m.role==="user"?"#fff":"#333",fontSize:13,lineHeight:1.6,whiteSpace:"pre-wrap"}}>{m.text}</div>
                  </div>
                ))}
                {loadAI&&<div style={{display:"flex"}}><div style={{padding:"9px 13px",borderRadius:"12px 12px 12px 3px",background:"#f0f0f0",fontSize:13,color:"#888"}}>Escribiendo...</div></div>}
              </div>
            </Card>
            <div style={{display:"flex",gap:8}}>
              <input value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendChat()} placeholder="Pedí una receta, equivalencias, ideas de menú..." style={{flex:1,padding:"10px 14px",borderRadius:8,border:"0.5px solid #ddd",fontSize:13}}/>
              <button onClick={sendChat} disabled={loadAI||!chatInput.trim()} style={{padding:"10px 18px",background:TEAL,color:"#fff",border:"none",borderRadius:8,fontSize:14,cursor:"pointer",opacity:!chatInput.trim()?0.5:1}}>Enviar</button>
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
              {["Dame una receta con avena y banana","Equivalencias de lácteos sin lactosa","Fuentes de hierro para vegetarianos","Snack antiinflamatorio de 150 kcal","Receta alta en proteínas"].map(q=>(
                <button key={q} onClick={()=>setChatInput(q)} style={{padding:"5px 11px",fontSize:11,borderRadius:99,border:"0.5px solid #ddd",background:"rgba(255,255,255,0.9)",color:"#555",cursor:"pointer"}}>{q}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
