
(async function(){
"use strict";
const host=document.getElementById("lm-ps-loader");
if(!host || host.dataset.loading==="yes" || host.dataset.ready==="yes") return;
host.dataset.loading="yes";
const root=host.querySelector("#lm-ps-toolkit-root");
const status=host.querySelector("#lm-ps-loader-status");
const OWNER="AUrhino", REPO="LogicMonitor_PS_Toolkit", FALLBACK="2.2.1";
const raw=`https://raw.githubusercontent.com/${OWNER}/${REPO}/main/manifest.json`;
const cdn=`https://cdn.jsdelivr.net/gh/${OWNER}/${REPO}`;
const valid=v=>typeof v==="string" && /^\d+\.\d+\.\d+$/.test(v);
const tokens=Object.create(null);
host.querySelectorAll("[data-token]").forEach(el=>{
 const k=el.dataset.token, v=el.textContent;
 tokens[k]=v;
});
const read=(k,f)=>{const v=(tokens[k]||"").trim();return !v||v==="##"+k+"##"?f:v;};
function asset(tag,url){
 return new Promise((resolve,reject)=>{
   const el=document.createElement(tag);
   if(tag==="link"){el.rel="stylesheet";el.href=url;}else{el.src=url;el.async=true;}
   const timeout=setTimeout(()=>fail("Timed out"),15000);
   function fail(reason){clearTimeout(timeout);el.onload=el.onerror=null;el.remove();reject(new Error(reason+": "+url));}
   el.onload=()=>{clearTimeout(timeout);resolve(el);};
   el.onerror=()=>fail("Failed to load");
   document.head.appendChild(el);
 });
}
async function fetchManifest(){
 const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),8000);
 try{
  const r=await fetch(raw,{cache:"no-store",credentials:"omit",signal:ctl.signal});
  if(!r.ok)throw new Error("Manifest HTTP "+r.status);
  const m=await r.json();
  if(!valid(m.version)||m.channel!=="stable")throw new Error("Invalid stable manifest");
  return m.version;
 }finally{clearTimeout(timer);}
}
async function load(v){
 const path=cdn+"@v"+v+"/src/LogicMonitor_PS_Toolkit";
 const style=await asset("link",path+".css");
 try{
   await asset("script",path+".js");
   const entry=window.LMPS_Releases && window.LMPS_Releases[v];
   if(!entry || entry.version!==v || typeof entry.init!=="function")throw new Error("Release registration missing");
   return entry;
 }catch(e){style.remove();throw e;}
}
try{
 const pin=read("PSPinnedVersion","");
 const auto=read("PSAutoUpdate","true").toLowerCase()!=="false";
 const channel=read("PSUpdateChannel","stable");
 if(pin&&!valid(pin))throw new Error("PSPinnedVersion must be x.y.z");
 if(channel!=="stable")throw new Error("Only the stable channel is supported");
 let target=pin||FALLBACK, note=pin?"Pinned release":auto?"Stable release":"Auto-update disabled; baseline release";
 if(!pin&&auto){
  try{target=await fetchManifest();}
  catch(e){note="Manifest unavailable; baseline fallback";console.warn("PS Toolkit",e);}
 }
 let entry;
 try{entry=await load(target);}
 catch(e){
  if(pin||target===FALLBACK)throw e;
  console.warn("PS Toolkit release failed",e);
  target=FALLBACK;note="Update unavailable; baseline fallback";
  entry=await load(target);
 }
 // Never automatically retry after initialization starts: command scripts may have side effects.
 await entry.init({root,tokens,version:target,status:note+" | v"+target});
 host.dataset.ready="yes";status.hidden=true;
}catch(e){
 status.textContent="Unable to load PS Toolkit: "+e.message+" — check CDN access, release tag and browser console; reload to retry.";
 console.error("PS Toolkit",e);
}finally{host.dataset.loading="no";}
})();
