import { useState, useEffect, useCallback, useRef } from "react";
import { loadRegister, saveRegister, uploadImage, deleteImage } from "./supabase.js";

const C = {
  darkGreen:"#3A5C3A",sage:"#4A7C4E",lightSage:"#8FAF6A",
  cream:"#F7F5DC",creamMid:"#ECEBC8",creamDeep:"#E0DDB4",
  olive:"#3A3A2A",oliveLight:"#6A6A52",
  openBg:"#F5EAE7",openFg:"#8B3A2A",
  progBg:"#F5EDD4",progFg:"#7A5C1E",
  pendBg:"#EAE4F0",pendFg:"#5C3A7A",
  doneBg:"#E4EDD8",doneFg:"#3A5C3A",white:"#FFFFFF",
};

const INITIAL_ITEMS = [
  { id:"01", room:"kitchen", topic:"joinery layouts", threads:[{author:"client",lines:["Bench height: 930mm.","West side layout (total 4400mm): 550 drawers (2 pot) · 600 oven · 600 oven · 550 drawers · 600 dishwasher · 900 (1.5 sink) · 600 bin.","No handles preferred. Bin drawer to be power open (Blum Servo Drive).","Island — drawers on western side (total 2400mm): 3 × 800mm drawer banks. Heights to be sent to Tina & Stu.","Top drawer opening: minimum 125mm (100mm usable) — 100mm opening found too shallow.","Eastern side of island arrangement is OK.","Hanging rail and shelf over western wall — to be confirmed."],images:[]}] },
  { id:"02", room:"kitchen", topic:"appliances", threads:[{author:"client",lines:["2 × 600mm ovens (1 steam + 1 conventional). Cleaning function, not pyrolytic.","Cooktop: approximately 800mm.","Fridge: Fisher & Paykel RF610A — 940mm on drawing is OK.","Rangehood: to be discussed. Dual duct with laundry?","Microwave in pantry: Panasonic NN-ST75LBQPQ or similar (600W × 533D × 395H mm)."],images:[]}] },
  { id:"03", room:"kitchen", topic:"finishes", threads:[{author:"client",lines:["Timber: Australian species, medium tone — Spotted Gum, Sassafras, Blackwood or Tasmanian Oak. Subtle grain preferred.","Stainless steel benchtops acceptable on western side.","Splashback: prefer not too high if stainless.","Island top: undecided, not stainless."],images:[]}] },
  { id:"04", room:"kitchen", topic:"rubbish bin", threads:[{author:"client",lines:["Hailo Euro Cargo ST60 — allows rubbish, recycling and compost off bench/floor."],images:[]}] },
  { id:"05", room:"kitchen", topic:"general comments", threads:[{author:"client",lines:["What is the vision for the western wall with no wall cabinets or shelves?","Like the long light over island. Powerpoints required to island.","Tina has photo of preferred colour for internal appliance cupboard.","Flexible shelving in pantry — confirm how shelves are secured and load capacity.","Space for wine in pantry (1–2 dozen). Island shelf: 600mm may be too deep — consider wine rack at end (2 bottles wide).","Small step ladder to hang on southern pantry wall — confirm under-stair storage door works.","Tea towel rail: wall between kitchen and pantry."],images:[]}] },
  { id:"06", room:"living room", topic:"joinery layouts", threads:[{author:"client",lines:["Looks good so far.","Need detail of shelves in storage cupboard.","Curtains on doors?"],images:[]}] },
  { id:"07", room:"living room", topic:"finishes", threads:[{author:"client",lines:["Feature finish behind TV agreed — tile or contrast panelling preferred. No to timber slats."],images:[]}] },
  { id:"08", room:"living room", topic:"general comments", threads:[{author:"client",lines:["Will the area under the TV be strong and deep enough to sit on?","How does W16 on the south wall open — reads as 3m off FFL?"],images:[]}] },
  { id:"09", room:"laundry", topic:"joinery layouts", threads:[{author:"client",lines:["Cupboard to include: ironing board, clothes bin, broom, stick vacuum.","Dark green colour preferred.","Confirm shirt hanging distance."],images:[]}] },
  { id:"10", room:"laundry", topic:"appliances", threads:[{author:"client",lines:["2 appliances side-by-side — 620mm internal width each.","Intend to keep current washing machine (model/size to be advised).","Ceramic sink (plain finish), approximately 650–750mm.","Happy with bench-mounted taps."],images:[]}] },
  { id:"11", room:"laundry", topic:"general comments", threads:[{author:"client",lines:["JE to test door placement to ensure cupboards open freely.","Happy with deep colour tile — prefer colour other than brown."],images:[]}] },
  { id:"12", room:"hallway — ground floor", topic:"finishes", threads:[{author:"client",lines:["Would consider natural stone, large format, rough finish — could extend to courtyard."],images:[]}] },
  { id:"13", room:"hallway — ground floor", topic:"general comments", threads:[{author:"client",lines:["Low-level lighting preferred, in same style as stairs."],images:[]}] },
  { id:"14", room:"wc / shower", topic:"general comments", threads:[{author:"client",lines:["Deep colour tile — prefer colour other than brown (e.g. earthy red, green).","Move mixer to west wall (south end) for third-party temperature control.","Smooth hose on hand shower. No diverter — 2 mixers.","Hand shower to move into shower area."],images:[]}] },
  { id:"15", room:"main bedroom", topic:"joinery layouts", threads:[{author:"client",lines:["Discuss increasing wardrobe height and alignment with door and shelf.","Hanging rail height: 1800–1900mm (current long hanging too short for maxi dresses).","Prefer centre hanging with drawers at each end.","Hanging length minimum 1m — confirm. Add storage over height."],images:[]}] },
  { id:"16", room:"main bedroom", topic:"finishes", threads:[{author:"client",lines:["Unsure about concrete flooring — discussion required around balance of timber.","If cork (grey) → timber joinery. If timber flooring → wardrobe is white."],images:[]}] },
  { id:"17", room:"ensuite", topic:"joinery layouts", threads:[{author:"client",lines:["Last door near toilet does not need to be a mirror.","Size and type of vanity to be discussed."],images:[]}] },
  { id:"18", room:"ensuite", topic:"finishes & courtyard", threads:[{author:"client",lines:["Brief: sustainable, not too much grout. Brushed nickel tapware.","Rough floor to shower — possibly stone.","Outdoor courtyard: thinking Japanese-style landscaping."],images:[]}] },
  { id:"19", room:"rumpus", topic:"finishes & general", threads:[{author:"client",lines:["Simple stainless benchtop — consider welded-in sink for seamless finish.","JE to update sliding doors between garage and rumpus to allow bike storage."],images:[]}] },
  { id:"20", room:"garage", topic:"joinery layouts", threads:[{author:"client",lines:["Happy with south-east corner cupboard.","Removing fixed workbench from south-west corner — flexible area for bikes, freezer or free-standing bench.","Bracket shelves on eastern wall for ladders etc — layout subject to solar system size.","Long items: ladder, painting plank, trestles, sailboard. Eli to install — add to schedule."],images:[]}] },
  { id:"21", room:"garage", topic:"general comments", threads:[{author:"client",lines:["JE to update sliding doors between garage and rumpus to allow bike storage."],images:[]}] },
  { id:"22", room:"study", topic:"joinery layouts", threads:[{author:"client",lines:["Shelving not required.","Existing cupboard to be reused (1380W × 500D × 2060H mm).","Placement of desk drawers is good."],images:[]}] },
  { id:"23", room:"study", topic:"general comments", threads:[{author:"client",lines:["Ventilation of study to be addressed."],images:[]}] },
  { id:"24", room:"courtyard", topic:"general comments", threads:[{author:"client",lines:["Happy with current direction — will depend on landscaping choices."],images:[]}] },
  { id:"25", room:"outdoor room", topic:"joinery & finishes", threads:[{author:"client",lines:["Concrete top with timber slats considered (as seen at HIA centre).","Barbecue: Heatlie Island Gourmet Elite 850mm — flat plate 316 stainless, Australian made."],images:[]}] },
  { id:"26", room:"staircase", topic:"finishes", threads:[{author:"client",lines:["Baby/dog gate required.","Clothes bin to hallway joinery."],images:[]}] },
  { id:"27", room:"bathroom", topic:"finishes", threads:[{author:"client",lines:["Still to be confirmed."],images:[]}] },
  { id:"28", room:"beds 2, 3 & 4", topic:"joinery layouts", threads:[{author:"client",lines:["Similar to Bed 1. Need more detail but generally happy with the amount of space."],images:[]}] },
  { id:"29", room:"upstairs hallway", topic:"general comments", threads:[{author:"client",lines:["Low-level lighting preferred, in same style as stairs."],images:[]}] },
];

const INITIAL_SECTIONS = [
  { heading:"kitchen", ids:["01","02","03","04","05"] },
  { heading:"living room", ids:["06","07","08"] },
  { heading:"laundry", ids:["09","10","11"] },
  { heading:"hallway — ground floor", ids:["12","13"] },
  { heading:"wc / shower", ids:["14"] },
  { heading:"main bedroom", ids:["15","16"] },
  { heading:"ensuite", ids:["17","18"] },
  { heading:"rumpus", ids:["19"] },
  { heading:"garage", ids:["20","21"] },
  { heading:"study", ids:["22","23"] },
  { heading:"courtyard", ids:["24"] },
  { heading:"outdoor room", ids:["25"] },
  { heading:"staircase", ids:["26"] },
  { heading:"bathroom", ids:["27"] },
  { heading:"beds 2, 3 & 4", ids:["28"] },
  { heading:"upstairs hallway", ids:["29"] },
];

const STATUS = {
  open:            { label:"open",           bg:C.openBg, fg:C.openFg },
  "in-progress":   { label:"in progress",    bg:C.progBg, fg:C.progFg },
  "pending-review":{ label:"pending review", bg:C.pendBg, fg:C.pendFg },
  resolved:        { label:"resolved",       bg:C.doneBg, fg:C.doneFg },
};

const THREAD_CFG = {
  client:{ label:"client", bg:C.sage, fg:C.cream, inputBg:"#F7F5DC" },
  leaven:{ label:"leaven", bg:C.olive, fg:C.cream, inputBg:"#F9F8EE" },
};

function newId(items) {
  const nums=items.map(i=>parseInt(i.id)).filter(n=>!isNaN(n));
  return String(Math.max(0,...nums)+1).padStart(2,"0");
}
function autoResize(el){ el.style.height="auto"; el.style.height=el.scrollHeight+"px"; }
function useWindowWidth(){
  const [w,setW]=useState(typeof window!=="undefined"?window.innerWidth:800);
  useEffect(()=>{ const h=()=>setW(window.innerWidth); window.addEventListener("resize",h); return()=>window.removeEventListener("resize",h); },[]);
  return w;
}

function Lightbox({ url, onClose }){
  useEffect(()=>{ const h=(e)=>{if(e.key==="Escape")onClose();}; window.addEventListener("keydown",h); return()=>window.removeEventListener("keydown",h); },[onClose]);
  return (
    <div onClick={onClose} style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.88)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:2000,padding:20,cursor:"zoom-out" }}>
      <img src={url} alt="" style={{ maxWidth:"100%",maxHeight:"100%",objectFit:"contain",boxShadow:"0 8px 40px rgba(0,0,0,0.5)" }} onClick={e=>e.stopPropagation()} />
      <button onClick={onClose} style={{ position:"absolute",top:16,right:20,background:"none",border:"none",color:"white",fontSize:"2rem",cursor:"pointer",lineHeight:1,opacity:0.7 }}>×</button>
    </div>
  );
}

function ImageStrip({ images=[], onAdd, onDelete, uploading, inputBg }){
  const fileRef=useRef();
  const [lightbox,setLightbox]=useState(null);
  return (
    <div style={{ padding:(images.length>0||uploading)?"8px 12px 10px":"4px 12px 8px",background:inputBg }}>
      {(images.length>0||uploading)&&(
        <div style={{ display:"flex",flexWrap:"wrap",gap:8,marginBottom:8 }}>
          {images.map((url,i)=>(
            <div key={i} style={{ position:"relative",width:72,height:72,flexShrink:0 }}>
              <img src={url} alt="" onClick={()=>setLightbox(url)}
                style={{ width:72,height:72,objectFit:"cover",borderRadius:"2px",cursor:"zoom-in",border:`1px solid ${C.creamDeep}`,display:"block" }} />
              <button onClick={()=>onDelete(i)} style={{ position:"absolute",top:-6,right:-6,background:C.openFg,border:"none",color:"white",width:18,height:18,borderRadius:"50%",fontSize:"0.65rem",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",padding:0 }}>×</button>
            </div>
          ))}
          {uploading&&(
            <div style={{ width:72,height:72,background:C.creamMid,borderRadius:"2px",display:"flex",alignItems:"center",justifyContent:"center",border:`1px dashed ${C.creamDeep}` }}>
              <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.52rem",color:C.oliveLight,textAlign:"center",padding:"0 4px" }}>uploading…</span>
            </div>
          )}
        </div>
      )}
      <button onClick={()=>fileRef.current?.click()}
        style={{ background:"none",border:`1px dashed ${C.creamDeep}`,color:C.oliveLight,fontFamily:"'DM Mono',monospace",fontSize:"0.60rem",letterSpacing:"0.05em",padding:"4px 10px",borderRadius:"2px",cursor:"pointer",display:"flex",alignItems:"center",gap:5 }}
        onMouseEnter={e=>e.currentTarget.style.borderColor=C.sage}
        onMouseLeave={e=>e.currentTarget.style.borderColor=C.creamDeep}
      >
        <span style={{ fontSize:"0.85rem",lineHeight:1 }}>📎</span> attach image
      </button>
      <input ref={fileRef} type="file" accept="image/*" style={{ display:"none" }} onChange={e=>{ if(e.target.files[0])onAdd(e.target.files[0]); e.target.value=""; }} />
      {lightbox&&<Lightbox url={lightbox} onClose={()=>setLightbox(null)} />}
    </div>
  );
}

function ThreadBlock({ thread, threadIdx, itemId, onUpdate, onAddLine, onDeleteLine, onUpdateImages, isMobile }){
  const cfg=THREAD_CFG[thread.author]||THREAD_CFG.client;
  const [uploading,setUploading]=useState(false);
  const images=thread.images||[];
  async function handleAddImage(file){ setUploading(true); const url=await uploadImage(file,itemId,threadIdx); setUploading(false); if(url)onUpdateImages(threadIdx,[...images,url]); }
  function handleDeleteImage(i){ deleteImage(images[i]); onUpdateImages(threadIdx,images.filter((_,j)=>j!==i)); }
  return (
    <div style={{ borderBottom:`1px solid ${C.creamMid}` }}>
      {isMobile&&(
        <div style={{ background:cfg.bg,color:cfg.fg,fontFamily:"'DM Mono',monospace",fontSize:"0.58rem",letterSpacing:"0.09em",textTransform:"uppercase",padding:"8px 14px",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <span>{cfg.label}</span>
          <button onClick={()=>onAddLine(threadIdx)} style={{ background:"rgba(255,255,255,0.2)",border:"1px solid rgba(255,255,255,0.35)",color:cfg.fg,fontFamily:"'DM Mono',monospace",fontSize:"0.58rem",padding:"3px 8px",borderRadius:"2px",cursor:"pointer" }}>+ line</button>
        </div>
      )}
      <div style={{ display:isMobile?"block":"grid",gridTemplateColumns:"110px 1fr" }}>
        {!isMobile&&(
          <div style={{ background:cfg.bg,color:cfg.fg,fontFamily:"'DM Mono',monospace",fontSize:"0.58rem",letterSpacing:"0.09em",textTransform:"uppercase",padding:"12px 10px 12px 16px",borderRight:`1px solid rgba(255,255,255,0.12)`,display:"flex",flexDirection:"column",justifyContent:"space-between",gap:8 }}>
            <span>{cfg.label}</span>
            <button onClick={()=>onAddLine(threadIdx)} style={{ background:"rgba(255,255,255,0.15)",border:"1px solid rgba(255,255,255,0.3)",color:cfg.fg,fontFamily:"'DM Mono',monospace",fontSize:"0.55rem",padding:"3px 5px",borderRadius:"2px",cursor:"pointer",marginTop:"auto" }}>+ line</button>
          </div>
        )}
        <div style={{ background:cfg.inputBg }}>
          <div style={{ padding:isMobile?"6px 0 4px":"8px 0 4px" }}>
            {thread.lines.map((line,li)=>(
              <div key={li} style={{ display:"flex",alignItems:"flex-start",gap:4,padding:isMobile?"3px 12px":"2px 14px 2px 10px" }}>
                <span style={{ color:C.lightSage,fontFamily:"'DM Mono',monospace",fontSize:"0.72rem",marginTop:8,flexShrink:0 }}>–</span>
                <textarea value={line}
                  onChange={e=>{ onUpdate(threadIdx,li,e.target.value); autoResize(e.target); }}
                  onFocus={e=>{ e.target.style.borderBottomColor=C.lightSage; autoResize(e.target); }}
                  onBlur={e=>e.target.style.borderBottomColor="transparent"}
                  rows={2}
                  style={{ flex:1,background:"transparent",border:"none",borderBottom:"1px solid transparent",fontFamily:"'Jost',sans-serif",fontWeight:300,fontSize:isMobile?"0.9rem":"0.83rem",lineHeight:1.65,color:C.olive,padding:"5px 4px",resize:"none",outline:"none",overflow:"hidden" }}
                />
                <button onClick={()=>onDeleteLine(threadIdx,li)}
                  style={{ background:"none",border:"none",color:C.creamDeep,fontSize:"1rem",cursor:"pointer",padding:"4px 2px",lineHeight:1,flexShrink:0,marginTop:4,minWidth:24,minHeight:24 }}
                  onMouseEnter={e=>e.target.style.color=C.openFg} onMouseLeave={e=>e.target.style.color=C.creamDeep}
                >×</button>
              </div>
            ))}
          </div>
          <ImageStrip images={images} onAdd={handleAddImage} onDelete={handleDeleteImage} uploading={uploading} inputBg={cfg.inputBg} />
        </div>
      </div>
    </div>
  );
}

function FeedbackCard({ item, status, onStatusChange, onUpdateThreads, onDelete, visible, isMobile }){
  if(!visible) return null;
  const [confirmDelete,setConfirmDelete]=useState(false);
  function handleLineUpdate(ti,li,val){ onUpdateThreads(item.threads.map((t,i)=>i===ti?{...t,lines:t.lines.map((l,j)=>j===li?val:l)}:t)); }
  function handleAddLine(ti)         { onUpdateThreads(item.threads.map((t,i)=>i===ti?{...t,lines:[...t.lines,""]}:t)); }
  function handleDeleteLine(ti,li)   { onUpdateThreads(item.threads.map((t,i)=>i===ti?{...t,lines:t.lines.filter((_,j)=>j!==li)}:t).filter(t=>t.lines.length>0)); }
  function handleUpdateImages(ti,imgs){ onUpdateThreads(item.threads.map((t,i)=>i===ti?{...t,images:imgs}:t)); }
  function handleAddThread(author){
    onUpdateThreads([...item.threads,{author,lines:[""],images:[]}]);
    setTimeout(()=>{ const tas=document.getElementById(`card-${item.id}`)?.querySelectorAll("textarea"); if(tas?.length){tas[tas.length-1].focus();autoResize(tas[tas.length-1]);} },60);
  }
  return (
    <div id={`card-${item.id}`} style={{ background:C.white,border:`1px solid ${C.creamMid}`,boxShadow:"0 1px 4px rgba(58,58,42,0.07)",marginBottom:12,overflow:"hidden" }}>
      <div style={{ background:C.darkGreen,padding:isMobile?"10px 14px":"0 16px",minHeight:isMobile?"auto":42 }}>
        {isMobile?(
          <div>
            <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:8 }}>
              <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.58rem",color:C.lightSage,letterSpacing:"0.1em",flexShrink:0 }}>{item.id}</span>
              <span style={{ fontFamily:"'Jost',sans-serif",fontSize:"0.88rem",fontWeight:300,color:C.cream,flex:1 }}>{item.room} — {item.topic}</span>
            </div>
            <div style={{ display:"flex",gap:0,borderTop:`1px solid rgba(255,255,255,0.1)`,marginLeft:-14,marginRight:-14 }}>
              {Object.entries(STATUS).map(([key,cfg])=>{ const active=status===key;
                return <button key={key} onClick={()=>onStatusChange(key)} style={{ flex:1,fontFamily:"'DM Mono',monospace",fontSize:"0.52rem",padding:"9px 2px",border:"none",borderRight:`1px solid rgba(255,255,255,0.08)`,background:active?cfg.fg:"transparent",color:active?C.white:"rgba(247,245,220,0.4)",cursor:"pointer",textTransform:"lowercase",fontWeight:active?500:300,minHeight:36 }}>{cfg.label}</button>;
              })}
            </div>
            {confirmDelete?(
              <div style={{ display:"flex",alignItems:"center",gap:6,padding:"8px 14px",borderTop:`1px solid rgba(255,255,255,0.08)` }}>
                <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.58rem",color:"rgba(247,245,220,0.7)",flex:1 }}>delete this item?</span>
                <button onClick={()=>onDelete()} style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.58rem",padding:"5px 12px",borderRadius:"2px",border:"1px solid #8B3A2A",background:"#8B3A2A",color:C.white,cursor:"pointer",minHeight:32 }}>yes, delete</button>
                <button onClick={()=>setConfirmDelete(false)} style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.58rem",padding:"5px 12px",borderRadius:"2px",border:"1px solid rgba(255,255,255,0.2)",background:"transparent",color:"rgba(247,245,220,0.6)",cursor:"pointer",minHeight:32 }}>cancel</button>
              </div>
            ):(
              <button onClick={()=>setConfirmDelete(true)} style={{ width:"100%",fontFamily:"'DM Mono',monospace",fontSize:"0.58rem",padding:"7px 14px",border:"none",borderTop:`1px solid rgba(255,255,255,0.08)`,background:"transparent",color:"rgba(247,245,220,0.3)",cursor:"pointer",textAlign:"left" }}>delete item</button>
            )}
          </div>
        ):(
          <div style={{ display:"flex",alignItems:"stretch",height:"100%" }}>
            <div style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.60rem",color:C.lightSage,letterSpacing:"0.1em",display:"flex",alignItems:"center",paddingRight:14,flexShrink:0,borderRight:`1px solid rgba(255,255,255,0.1)` }}>{item.id}</div>
            <div style={{ fontFamily:"'Jost',sans-serif",fontSize:"0.86rem",fontWeight:300,color:C.cream,flex:1,display:"flex",alignItems:"center",padding:"0 16px" }}>{item.room} — {item.topic}</div>
            <div style={{ display:"flex",alignItems:"center",borderLeft:`1px solid rgba(255,255,255,0.1)` }}>
              {Object.entries(STATUS).map(([key,cfg])=>{ const active=status===key;
                return <button key={key} onClick={()=>onStatusChange(key)} style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.56rem",letterSpacing:"0.04em",padding:"0 11px",height:"100%",border:"none",borderRight:`1px solid rgba(255,255,255,0.08)`,background:active?cfg.fg:"transparent",color:active?C.white:"rgba(247,245,220,0.35)",cursor:"pointer",textTransform:"lowercase",fontWeight:active?500:300,minHeight:42,whiteSpace:"nowrap" }}>{cfg.label}</button>;
              })}
            </div>
            {confirmDelete?(
              <div style={{ display:"flex",alignItems:"center",gap:6,borderLeft:`1px solid rgba(255,255,255,0.1)`,padding:"0 12px" }}>
                <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.56rem",color:"rgba(247,245,220,0.7)" }}>delete?</span>
                <button onClick={()=>onDelete()} style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.56rem",padding:"3px 8px",borderRadius:"2px",border:"1px solid #8B3A2A",background:"#8B3A2A",color:C.white,cursor:"pointer" }}>yes</button>
                <button onClick={()=>setConfirmDelete(false)} style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.56rem",padding:"3px 8px",borderRadius:"2px",border:"1px solid rgba(255,255,255,0.2)",background:"transparent",color:"rgba(247,245,220,0.6)",cursor:"pointer" }}>no</button>
              </div>
            ):(
              <button onClick={()=>setConfirmDelete(true)} style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.58rem",padding:"0 12px",height:"100%",border:"none",borderLeft:`1px solid rgba(255,255,255,0.1)`,background:"transparent",color:"rgba(247,245,220,0.25)",cursor:"pointer",minHeight:42 }}
                onMouseEnter={e=>e.currentTarget.style.color="rgba(247,245,220,0.7)"}
                onMouseLeave={e=>e.currentTarget.style.color="rgba(247,245,220,0.25)"}
              >delete</button>
            )}
          </div>
        )}
      </div>
      {item.threads.map((thread,ti)=>(
        <ThreadBlock key={ti} thread={thread} threadIdx={ti} itemId={item.id}
          onUpdate={handleLineUpdate} onAddLine={handleAddLine} onDeleteLine={handleDeleteLine}
          onUpdateImages={handleUpdateImages} isMobile={isMobile} />
      ))}
      <div style={{ display:"flex",gap:6,padding:isMobile?"10px 14px":"8px 14px",background:C.creamMid,alignItems:"center",flexWrap:"wrap" }}>
        <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.60rem",color:C.oliveLight,letterSpacing:"0.06em",marginRight:2 }}>add comment:</span>
        {["client","leaven"].map(author=>{ const cfg=THREAD_CFG[author];
          return <button key={author} onClick={()=>handleAddThread(author)} style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.62rem",letterSpacing:"0.06em",padding:isMobile?"6px 14px":"4px 12px",borderRadius:"2px",border:`1px solid ${cfg.bg}`,background:cfg.bg,color:cfg.fg,cursor:"pointer",minHeight:isMobile?36:"auto" }}>+ {author}</button>;
        })}
      </div>
    </div>
  );
}

function Explainer({ isMobile }){
  const [open,setOpen]=useState(true);
  const steps=[
    {icon:"👁", title:"read through your items",  body:"Scroll down to see all the topics we've noted, organised by room. Each item shows your original comments and our responses beneath them."},
    {icon:"✏️",title:"edit your comments",         body:"Tap directly on any line of text to edit it. To add a new line, tap the small \"+ line\" button in the coloured label on the left."},
    {icon:"📎",title:"attach an image",            body:"Each comment block has an \"attach image\" button. Tap it to choose a photo from your camera roll — it appears as a thumbnail alongside your notes. Tap any thumbnail to view it full size."},
    {icon:"💬",title:"add a reply",                body:"At the bottom of each item, tap \"+ client\" to add your own follow-up or reply. We'll use \"+ leaven\" when we respond."},
    {icon:"＋",title:"raise something new",        body:"Tap the green \"+ new item\" button at the bottom of the page to raise a topic that isn't already listed."},
    {icon:"💾",title:"no need to save",            body:"Everything saves automatically as you type or upload. Your changes are live the moment you make them — nothing to submit or send."},
  ];
  return (
    <div style={{ background:C.white,border:`1px solid ${C.creamMid}`,borderLeft:`4px solid ${C.lightSage}`,marginBottom:32,overflow:"hidden" }}>
      <button onClick={()=>setOpen(o=>!o)} style={{ width:"100%",background:"none",border:"none",padding:isMobile?"14px 16px":"16px 22px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"space-between",gap:10 }}>
        <div style={{ display:"flex",alignItems:"center",gap:10,textAlign:"left" }}>
          <span style={{ fontSize:"1rem",flexShrink:0 }}>👋</span>
          <div>
            <div style={{ fontFamily:"'DM Serif Display',serif",fontSize:isMobile?"0.95rem":"1rem",color:C.darkGreen }}>welcome to your feedback register</div>
            <div style={{ fontFamily:"'Jost',sans-serif",fontWeight:300,fontSize:"0.76rem",color:C.oliveLight,marginTop:2 }}>{open?"tap to hide this guide":"tap to show how to use this page"}</div>
          </div>
        </div>
        <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.7rem",color:C.lightSage,flexShrink:0,display:"inline-block",transition:"transform 0.2s",transform:open?"rotate(180deg)":"rotate(0deg)" }}>▾</span>
      </button>
      {open&&(
        <div style={{ borderTop:`1px solid ${C.creamMid}` }}>
          <div style={{ padding:isMobile?"16px 16px 4px":"20px 22px 4px" }}>
            <p style={{ fontFamily:"'Jost',sans-serif",fontWeight:300,fontSize:"0.86rem",lineHeight:1.75,color:C.olive }}>
              This page is a shared record of all the feedback and decisions made during the design of your home. Anything either of us writes here is immediately visible to the other. There's nothing to install, no account needed, and nothing to save. Just read, tap, and type.
            </p>
          </div>
          <div style={{ padding:isMobile?"12px 16px 16px":"16px 22px 20px",display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:isMobile?0:"0 32px" }}>
            {steps.map((step,i)=>(
              <div key={i} style={{ padding:"12px 0",borderBottom:`1px solid ${C.creamMid}` }}>
                <div style={{ display:"flex",gap:12,alignItems:"flex-start" }}>
                  <div style={{ flexShrink:0,width:34,height:34,background:C.creamMid,borderRadius:"2px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.95rem" }}>{step.icon}</div>
                  <div>
                    <div style={{ fontFamily:"'Jost',sans-serif",fontWeight:500,fontSize:"0.82rem",color:C.darkGreen,marginBottom:4 }}>{step.title}</div>
                    <div style={{ fontFamily:"'Jost',sans-serif",fontWeight:300,fontSize:"0.79rem",lineHeight:1.7,color:C.oliveLight }}>{step.body}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ background:C.creamMid,borderTop:`1px solid ${C.creamDeep}`,padding:isMobile?"12px 16px":"12px 22px",display:"flex",alignItems:"flex-start",gap:8 }}>
            <span style={{ fontSize:"0.85rem",flexShrink:0,marginTop:1 }}>💡</span>
            <p style={{ fontFamily:"'Jost',sans-serif",fontWeight:300,fontSize:"0.77rem",color:C.oliveLight,lineHeight:1.6 }}>
              <strong style={{ color:C.olive,fontWeight:500 }}>Not sure about something?</strong> You can't break anything — all edits save automatically and James can restore a previous version if needed. If you'd prefer to send feedback by email instead, that's completely fine too.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

const inp=(isMobile)=>({ width:"100%",fontFamily:"'Jost',sans-serif",fontWeight:300,fontSize:isMobile?"1rem":"0.86rem",color:C.olive,background:C.white,border:`1px solid ${C.creamDeep}`,padding:isMobile?"10px 12px":"7px 11px",outline:"none",borderRadius:"2px" });

function AddItemModal({ existingRooms, onAdd, onClose, isMobile }){
  const [room,setRoom]=useState(""); const [newRoom,setNewRoom]=useState("");
  const [topic,setTopic]=useState(""); const [author,setAuthor]=useState("client");
  const [firstLine,setFirstLine]=useState("");
  const isNew=room==="__new__"; const finalRoom=isNew?newRoom.trim():room; const valid=finalRoom&&topic.trim();
  return (
    <div onClick={e=>e.target===e.currentTarget&&onClose()} style={{ position:"fixed",inset:0,background:"rgba(58,58,42,0.5)",display:"flex",alignItems:isMobile?"flex-end":"center",justifyContent:"center",zIndex:1000,backdropFilter:"blur(2px)" }}>
      <div style={{ background:C.cream,width:"100%",maxWidth:isMobile?"100%":500,borderTop:`4px solid ${C.sage}`,boxShadow:"0 -4px 40px rgba(0,0,0,0.2)",maxHeight:"90vh",overflowY:"auto" }}>
        <div style={{ background:C.darkGreen,padding:"14px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:1 }}>
          <span style={{ fontFamily:"'DM Serif Display',serif",fontStyle:"italic",fontSize:"1.05rem",color:C.cream }}>add new item</span>
          <button onClick={onClose} style={{ background:"none",border:"none",color:C.lightSage,fontSize:"1.4rem",cursor:"pointer",padding:"4px 6px",minWidth:36,minHeight:36 }}>×</button>
        </div>
        <div style={{ padding:"20px" }}>
          {[
            { label:"space", el:<>
                <select value={room} onChange={e=>setRoom(e.target.value)} style={{ ...inp(isMobile),appearance:"none",backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%236A6A52'/%3E%3C/svg%3E")`,backgroundRepeat:"no-repeat",backgroundPosition:"right 11px center",paddingRight:"28px" }}>
                  <option value="">— select a space —</option>
                  {existingRooms.map(r=><option key={r} value={r}>{r}</option>)}
                  <option value="__new__">+ create new space</option>
                </select>
                {isNew&&<input type="text" value={newRoom} onChange={e=>setNewRoom(e.target.value)} placeholder="e.g. master bathroom" style={{...inp(isMobile),marginTop:8}} />}
              </>
            },
            { label:"topic / title", el:<input type="text" value={topic} onChange={e=>setTopic(e.target.value)} placeholder="e.g. joinery layouts" style={inp(isMobile)} /> },
            { label:"raised by", el:
              <div style={{ display:"flex",gap:8,marginTop:6 }}>
                {["client","leaven"].map(a=>{ const cfg=THREAD_CFG[a]; const active=author===a;
                  return <button key={a} onClick={()=>setAuthor(a)} style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.65rem",padding:"8px 20px",borderRadius:"2px",border:`1px solid ${cfg.bg}`,background:active?cfg.bg:"transparent",color:active?cfg.fg:cfg.bg,cursor:"pointer",minHeight:40 }}>{a}</button>;
                })}
              </div>
            },
            { label:"opening note (optional)", el:<textarea value={firstLine} onChange={e=>setFirstLine(e.target.value)} placeholder="Add an opening note…" rows={2} style={{...inp(isMobile),resize:"vertical",minHeight:60}} /> },
          ].map(({label,el})=>(
            <div key={label} style={{ marginBottom:16 }}>
              <div style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.60rem",letterSpacing:"0.09em",textTransform:"uppercase",color:C.oliveLight,marginBottom:6 }}>{label}</div>
              {el}
            </div>
          ))}
          <div style={{ display:"flex",justifyContent:"flex-end",gap:8,marginTop:8 }}>
            <button onClick={onClose} style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.65rem",padding:"9px 18px",borderRadius:"2px",border:`1px solid ${C.creamDeep}`,background:"transparent",color:C.oliveLight,cursor:"pointer",minHeight:40 }}>cancel</button>
            <button onClick={()=>{if(valid){onAdd({room:finalRoom.toLowerCase(),topic:topic.trim().toLowerCase(),author,firstLine:firstLine.trim()});onClose();}}} disabled={!valid}
              style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.65rem",padding:"9px 18px",borderRadius:"2px",border:"none",background:valid?C.darkGreen:C.creamDeep,color:valid?C.cream:C.oliveLight,cursor:valid?"pointer":"not-allowed",minHeight:40 }}>add item</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App(){
  const width=useWindowWidth(); const isMobile=width<640; const pad=isMobile?"16px":"40px";
  const [items,setItems]=useState(INITIAL_ITEMS);
  const [sections,setSections]=useState(INITIAL_SECTIONS);
  const [statuses,setStatuses]=useState(()=>Object.fromEntries(INITIAL_ITEMS.map(i=>[i.id,"open"])));
  const [filter,setFilter]=useState("all");
  const [saveStatus,setSaveStatus]=useState("idle");
  const [loading,setLoading]=useState(true);
  const [showModal,setShowModal]=useState(false);
  const [summaryOpen,setSummaryOpen]=useState(true);
  const [resolvedOpen,setResolvedOpen]=useState(false);
  const saveTimer=useRef(null); const pending=useRef(null);

  useEffect(()=>{
    (async()=>{
      const saved=await loadRegister();
      if(saved){ if(saved.items)setItems(saved.items); if(saved.sections)setSections(saved.sections); if(saved.statuses)setStatuses(prev=>({...prev,...saved.statuses})); }
      setLoading(false);
    })();
  },[]);

  useEffect(()=>{
    if(loading) return;
    const t=setTimeout(()=>{ document.querySelectorAll("textarea").forEach(el=>autoResize(el)); },100);
    return ()=>clearTimeout(t);
  },[loading]);

  const scheduleSave=useCallback((data)=>{
    pending.current=data; setSaveStatus("saving"); clearTimeout(saveTimer.current);
    saveTimer.current=setTimeout(async()=>{ await saveRegister(pending.current); setSaveStatus("saved"); setTimeout(()=>setSaveStatus("idle"),2000); },800);
  },[]);

  function persist(i,sec,st){ scheduleSave({items:i,sections:sec,statuses:st}); }
  function setStatus(id,val){ const next={...statuses,[id]:val}; setStatuses(next); persist(items,sections,next); }
  function updateThreads(id,threads){ const next=items.map(i=>i.id===id?{...i,threads}:i); setItems(next); persist(next,sections,statuses); }
  function addItem({room,topic,author,firstLine}){
    const id=newId(items);
    const newItem={id,room,topic,threads:[{author,lines:firstLine?[firstLine]:[""],images:[]}]};
    const nextItems=[...items,newItem]; const nextStatuses={...statuses,[id]:"open"};
    let nextSections=sections.map(s=>s.heading===room?{...s,ids:[...s.ids,id]}:s);
    if(!nextSections.find(s=>s.heading===room))nextSections=[...nextSections,{heading:room,ids:[id]}];
    setItems(nextItems);setSections(nextSections);setStatuses(nextStatuses);
    persist(nextItems,nextSections,nextStatuses);
    setTimeout(()=>document.getElementById(`card-${id}`)?.scrollIntoView({behavior:"smooth",block:"start"}),100);
  }
  function deleteItem(id){
    const nextItems=items.filter(i=>i.id!==id);
    const nextSections=sections.map(s=>({...s,ids:s.ids.filter(sid=>sid!==id)}));
    const nextStatuses={...statuses}; delete nextStatuses[id];
    setItems(nextItems); setSections(nextSections); setStatuses(nextStatuses);
    persist(nextItems,nextSections,nextStatuses);
  }

  const counts={open:0,"in-progress":0,"pending-review":0,resolved:0};
  items.forEach(i=>{counts[statuses[i.id]||"open"]++;});
  const existingRooms=[...new Set(sections.map(s=>s.heading))];
  const fonts=`@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Mono:wght@300;400&family=Jost:wght@300;400;500&display=swap');`;

  if(loading) return (<div style={{ background:C.cream,minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center" }}><style>{fonts}</style><span style={{ fontFamily:"'DM Serif Display',serif",fontStyle:"italic",color:C.oliveLight,fontSize:"1.2rem" }}>loading…</span></div>);

  return (
    <div style={{ background:C.cream,minHeight:"100vh",fontFamily:"'Jost',sans-serif",fontWeight:300,color:C.olive }}>
      <style>{fonts+`* { box-sizing:border-box; margin:0; padding:0; } textarea { font-family:'Jost',sans-serif; } input,select,textarea { -webkit-appearance:none; border-radius:2px; } ::-webkit-scrollbar { width:5px; } ::-webkit-scrollbar-thumb { background:${C.creamDeep}; border-radius:3px; } button { -webkit-tap-highlight-color:transparent; }`}</style>

      {/* Header */}
      <div style={{ background:C.darkGreen,padding:isMobile?"18px 16px 14px":"24px 40px 18px",borderBottom:`3px solid ${C.lightSage}` }}>
        <div style={{ maxWidth:1200,margin:"0 auto" }}>
          {isMobile?(
            <div>
              <div style={{ fontFamily:"'DM Serif Display',serif",fontSize:"1.5rem",color:C.cream,lineHeight:1,marginBottom:3 }}>leaven</div>
              <div style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.62rem",color:C.lightSage,letterSpacing:"0.07em",marginBottom:10 }}>an architecture practice by james ellis</div>
              <div style={{ fontFamily:"'DM Serif Display',serif",fontStyle:"italic",fontSize:"0.9rem",color:C.cream,lineHeight:1.3 }}>construction documentation feedback register</div>
              <div style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.60rem",color:C.lightSage,letterSpacing:"0.05em",marginTop:3 }}>A908 — 15 Ajax Avenue, Nelson Bay</div>
            </div>
          ):(
            <div style={{ display:"flex",alignItems:"flex-end",justifyContent:"space-between" }}>
              <div>
                <div style={{ fontFamily:"'DM Serif Display',serif",fontSize:"1.65rem",color:C.cream,lineHeight:1,marginBottom:4 }}>leaven</div>
                <div style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.66rem",color:C.lightSage,letterSpacing:"0.07em" }}>an architecture practice by james ellis</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontFamily:"'DM Serif Display',serif",fontStyle:"italic",fontSize:"1rem",color:C.cream,lineHeight:1.2 }}>construction documentation feedback register</div>
                <div style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.63rem",color:C.lightSage,letterSpacing:"0.05em",marginTop:4 }}>A908 — 15 Ajax Avenue, Nelson Bay — Built by Eli</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div style={{ background:C.darkGreen,padding:isMobile?"0 16px 14px":"0 40px 16px" }}>
        <div style={{ maxWidth:1200,margin:"0 auto" }}>
          <div style={{ display:"flex",alignItems:"center",gap:6,flexWrap:"wrap",marginBottom:isMobile?10:6 }}>
            <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.63rem",letterSpacing:"0.1em",textTransform:"uppercase",color:C.lightSage,marginRight:2 }}>filter</span>
            {["all","open","in-progress","pending-review","resolved"].map(f=>{ const active=filter===f; const cfg=f!=="all"?STATUS[f]:null;
              return <button key={f} onClick={()=>setFilter(f)} style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.64rem",letterSpacing:"0.05em",padding:isMobile?"6px 10px":"4px 11px",borderRadius:"2px",border:`1px solid ${active&&cfg?cfg.fg:active?C.lightSage:"rgba(247,245,220,0.2)"}`,background:active&&cfg?cfg.fg:active?C.lightSage:"transparent",color:active?(cfg?"white":C.darkGreen):"rgba(247,245,220,0.45)",cursor:"pointer",textTransform:"lowercase",minHeight:isMobile?34:"auto",whiteSpace:"nowrap" }}>{f==="in-progress"?"in progress":f==="pending-review"?"pending review":f}</button>;
            })}
          </div>
          <div style={{ display:"flex",gap:12,alignItems:"center",flexWrap:"wrap" }}>
            {Object.entries(STATUS).map(([k,cfg])=>(
              <div key={k} style={{ display:"flex",alignItems:"center",gap:5,fontFamily:"'DM Mono',monospace",fontSize:"0.62rem" }}>
                <div style={{ width:6,height:6,borderRadius:"50%",background:cfg.fg,flexShrink:0 }} />
                <span style={{ color:C.cream }}>{counts[k]}</span>
                <span style={{ color:C.lightSage }}>{cfg.label}</span>
              </div>
            ))}
            <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.60rem",color:C.lightSage,opacity:saveStatus==="idle"?0:1,transition:"opacity 0.3s",marginLeft:4 }}>{saveStatus==="saving"?"saving…":"✓ saved"}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth:1200,margin:"0 auto",padding:isMobile?`28px ${pad} 100px`:`36px ${pad} 100px` }}>
        <Explainer isMobile={isMobile} />

        {/* Collapsible summary register */}
        <div style={{ marginBottom:36 }}>
          <button onClick={()=>setSummaryOpen(o=>!o)} style={{ width:"100%",background:"none",border:"none",padding:0,cursor:"pointer",display:"flex",alignItems:"baseline",justifyContent:"space-between",marginBottom:summaryOpen?12:0 }}>
            <div style={{ display:"flex",alignItems:"baseline",gap:10,flexWrap:"wrap" }}>
              <div style={{ fontFamily:"'DM Serif Display',serif",fontSize:isMobile?"1.25rem":"1.4rem",color:C.darkGreen }}>summary register</div>
              {!isMobile&&<div style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.63rem",color:C.oliveLight,textTransform:"uppercase",letterSpacing:"0.08em" }}>click any row to jump to detail</div>}
            </div>
            <div style={{ display:"flex",alignItems:"center",gap:6,flexShrink:0,marginLeft:12 }}>
              <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.60rem",color:C.oliveLight }}>{summaryOpen?"collapse":"expand"}</span>
              <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.7rem",color:C.lightSage,display:"inline-block",transition:"transform 0.2s",transform:summaryOpen?"rotate(180deg)":"rotate(0deg)" }}>▾</span>
            </div>
          </button>
          <div style={{ height:2,background:`linear-gradient(to right,${C.sage},transparent)`,marginBottom:summaryOpen?10:0 }} />

          {summaryOpen&&(isMobile?(
            <div style={{ marginBottom:8 }}>
              {items.filter(item=>filter==="all"||(statuses[item.id]||"open")===filter).map(item=>{ const st=statuses[item.id]||"open"; const scfg=STATUS[st];
                return (
                  <div key={item.id} onClick={()=>document.getElementById(`card-${item.id}`)?.scrollIntoView({behavior:"smooth",block:"start"})}
                    style={{ background:C.white,border:`1px solid ${C.creamMid}`,padding:"12px 14px",marginBottom:6,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"space-between",gap:10 }}>
                    <div style={{ flex:1,minWidth:0 }}>
                      <div style={{ fontFamily:"'Jost',sans-serif",fontSize:"0.84rem",fontWeight:400,color:C.darkGreen,marginBottom:2 }}>{item.room}</div>
                      <div style={{ fontFamily:"'Jost',sans-serif",fontSize:"0.76rem",color:C.oliveLight,fontStyle:"italic",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{item.topic}</div>
                    </div>
                    <div style={{ display:"flex",alignItems:"center",gap:8,flexShrink:0 }}>
                      <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.56rem",padding:"2px 7px",borderRadius:"2px",background:scfg.bg,color:scfg.fg,whiteSpace:"nowrap" }}>{scfg.label}</span>
                      <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.60rem",color:C.sage }}>↓</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ):(
            <div style={{ overflowX:"auto",marginBottom:8 }}>
              <table style={{ width:"100%",borderCollapse:"collapse",fontSize:"0.82rem",minWidth:500 }}>
                <thead><tr style={{ background:C.darkGreen }}>
                  {["#","room","topic","status"].map(h=><th key={h} style={{ fontFamily:"'DM Mono',monospace",fontWeight:400,fontSize:"0.60rem",letterSpacing:"0.1em",textTransform:"uppercase",color:C.lightSage,padding:"9px 14px",textAlign:"left",whiteSpace:"nowrap" }}>{h}</th>)}
                  <th></th>
                </tr></thead>
                <tbody>
                  {items.filter(item=>filter==="all"||(statuses[item.id]||"open")===filter).map((item,idx)=>{ const st=statuses[item.id]||"open"; const scfg=STATUS[st];
                    return (
                      <tr key={item.id} onClick={()=>document.getElementById(`card-${item.id}`)?.scrollIntoView({behavior:"smooth",block:"start"})}
                        style={{ background:idx%2===0?C.white:C.cream,borderBottom:`1px solid ${C.creamMid}`,cursor:"pointer" }}
                        onMouseEnter={e=>e.currentTarget.style.background=C.creamMid}
                        onMouseLeave={e=>e.currentTarget.style.background=idx%2===0?C.white:C.cream}
                      >
                        <td style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.63rem",color:C.oliveLight,padding:"8px 14px",whiteSpace:"nowrap" }}>{item.id}</td>
                        <td style={{ color:C.darkGreen,fontWeight:400,padding:"8px 14px",whiteSpace:"nowrap" }}>{item.room}</td>
                        <td style={{ color:C.oliveLight,fontStyle:"italic",padding:"8px 14px" }}>{item.topic}</td>
                        <td style={{ padding:"8px 14px" }}><span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.60rem",padding:"2px 8px",borderRadius:"2px",background:scfg.bg,color:scfg.fg,whiteSpace:"nowrap" }}>{scfg.label}</span></td>
                        <td style={{ padding:"8px 14px" }}><span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.60rem",color:C.sage }}>↓ detail</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div style={{ display:"flex",gap:isMobile?10:18,marginBottom:40,padding:"10px 14px",background:C.white,border:`1px solid ${C.creamMid}`,flexWrap:"wrap" }}>
          {Object.entries(STATUS).map(([key,cfg])=>(
            <div key={key} style={{ display:"flex",alignItems:"center",gap:6,fontFamily:"'DM Mono',monospace",fontSize:isMobile?"0.58rem":"0.63rem" }}>
              <div style={{ width:7,height:7,borderRadius:"50%",background:cfg.fg,flexShrink:0 }} />
              <span style={{ color:C.olive,fontWeight:500 }}>{cfg.label}</span>
              {!isMobile&&<span style={{ color:C.oliveLight }}>— {
                key==="open"?"not yet actioned":
                key==="in-progress"?"being addressed":
                key==="pending-review"?"actioned, awaiting client sign-off":
                "confirmed & closed"
              }</span>}
            </div>
          ))}
        </div>

        {/* Detail */}
        <div style={{ fontFamily:"'DM Serif Display',serif",fontSize:isMobile?"1.25rem":"1.4rem",color:C.darkGreen,marginBottom:12 }}>feedback detail</div>
        <div style={{ height:2,background:`linear-gradient(to right,${C.lightSage},transparent)`,marginBottom:28 }} />

        {sections.map(section=>{ const visible=section.ids.filter(id=>filter==="all"||(statuses[id]||"open")===filter); if(!visible.length) return null;
          return (
            <div key={section.heading}>
              <div style={{ fontFamily:"'DM Serif Display',serif",fontSize:isMobile?"1.1rem":"1.2rem",color:C.darkGreen,marginBottom:10,marginTop:36,paddingBottom:8,borderBottom:`2px solid ${C.sage}`,display:"flex",alignItems:"baseline",gap:10 }}>
                {section.heading}
                <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.58rem",color:C.lightSage,letterSpacing:"0.08em" }}>{visible.length} item{visible.length>1?"s":""}</span>
              </div>
              {section.ids.map(id=>{ const item=items.find(i=>i.id===id); if(!item) return null;
                const isResolved=(statuses[id]||"open")==="resolved"; return !isResolved ? <FeedbackCard key={id} item={item} status={statuses[id]||"open"} onStatusChange={val=>setStatus(id,val)} onUpdateThreads={threads=>updateThreads(id,threads)} onDelete={()=>deleteItem(id)} visible={filter==="all"||(statuses[id]||"open")===filter} isMobile={isMobile} /> : null;
              })}
            </div>
          );
        })}

        {/* Resolved section */}
        {(filter==="all"||filter==="resolved")&&items.some(i=>(statuses[i.id]||"open")==="resolved")&&(
          <div style={{ marginTop:48 }}>
            <button onClick={()=>setResolvedOpen(o=>!o)} style={{ width:"100%",background:"none",border:"none",padding:0,cursor:"pointer",display:"flex",alignItems:"baseline",justifyContent:"space-between",marginBottom:resolvedOpen?12:0 }}>
              <div style={{ display:"flex",alignItems:"baseline",gap:10 }}>
                <div style={{ fontFamily:"'DM Serif Display',serif",fontSize:isMobile?"1.1rem":"1.25rem",color:C.oliveLight }}>resolved items</div>
                <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.60rem",color:C.doneFg }}>{items.filter(i=>(statuses[i.id]||"open")==="resolved").length} items</span>
              </div>
              <div style={{ display:"flex",alignItems:"center",gap:6,flexShrink:0,marginLeft:12 }}>
                <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.60rem",color:C.oliveLight }}>{resolvedOpen?"collapse":"expand"}</span>
                <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.7rem",color:C.doneFg,display:"inline-block",transition:"transform 0.2s",transform:resolvedOpen?"rotate(180deg)":"rotate(0deg)" }}>▾</span>
              </div>
            </button>
            <div style={{ height:2,background:`linear-gradient(to right,${C.doneFg},transparent)`,marginBottom:resolvedOpen?16:0,opacity:0.4 }} />
            {resolvedOpen&&sections.map(section=>{
              const resolvedIds=section.ids.filter(id=>(statuses[id]||"open")==="resolved");
              if(!resolvedIds.length) return null;
              return (
                <div key={section.heading}>
                  <div style={{ fontFamily:"'DM Serif Display',serif",fontSize:isMobile?"1rem":"1.1rem",color:C.oliveLight,marginBottom:8,marginTop:24,paddingBottom:6,borderBottom:`1px solid ${C.creamDeep}`,display:"flex",alignItems:"baseline",gap:10 }}>
                    {section.heading}
                    <span style={{ fontFamily:"'DM Mono',monospace",fontSize:"0.56rem",color:C.doneFg,letterSpacing:"0.08em" }}>{resolvedIds.length} resolved</span>
                  </div>
                  {resolvedIds.map(id=>{ const item=items.find(i=>i.id===id); if(!item) return null;
                    return <FeedbackCard key={id} item={item} status="resolved" onStatusChange={val=>setStatus(id,val)} onUpdateThreads={threads=>updateThreads(id,threads)} onDelete={()=>deleteItem(id)} visible={true} isMobile={isMobile} />;
                  })}
                </div>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <div style={{ marginTop:48,paddingTop:16,borderTop:`1px solid ${C.creamDeep}`,fontFamily:"'DM Mono',monospace",fontSize:"0.60rem",color:C.oliveLight,letterSpacing:"0.05em" }}>
          {isMobile?(<div><div style={{ marginBottom:4 }}>leaven-ap.com · james@leaven-ap.com</div><div>changes sync automatically</div></div>):(<div style={{ display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:8 }}><span>leaven-ap.com · james@leaven-ap.com · Islington NSW</span><span>changes sync automatically · all parties see the same state</span></div>)}
        </div>
      </div>

      {/* Floating add button */}
      <button onClick={()=>setShowModal(true)} style={{ position:"fixed",bottom:isMobile?20:28,right:isMobile?16:28,background:C.darkGreen,color:C.cream,border:`2px solid ${C.lightSage}`,fontFamily:"'DM Mono',monospace",fontSize:isMobile?"0.78rem":"0.70rem",letterSpacing:"0.08em",padding:isMobile?"13px 22px":"11px 20px",borderRadius:"2px",cursor:"pointer",boxShadow:"0 4px 20px rgba(58,58,42,0.25)",zIndex:50,display:"flex",alignItems:"center",gap:7,minHeight:isMobile?48:"auto" }}
        onMouseEnter={e=>{e.currentTarget.style.background=C.sage;e.currentTarget.style.borderColor=C.cream;}}
        onMouseLeave={e=>{e.currentTarget.style.background=C.darkGreen;e.currentTarget.style.borderColor=C.lightSage;}}
      >
        <span style={{ fontSize:"1rem",lineHeight:1 }}>+</span> new item
      </button>

      {showModal&&<AddItemModal existingRooms={existingRooms} onAdd={addItem} onClose={()=>setShowModal(false)} isMobile={isMobile} />}
    </div>
  );
}
