
const API_BASE = (window.MSUKASHA_API_BASE || localStorage.getItem("msukasha_api_base") || "https://msukasha-backend.vercel.app").replace(/\/$/,"");
const token = () => localStorage.getItem("ms_token") || "";
const currentUser = () => { try{return JSON.parse(localStorage.getItem("msukasha_user")||"null")}catch{return null} };
const saveSession = (data) => { if(data.token) localStorage.setItem("ms_token",data.token); if(data.user) localStorage.setItem("msukasha_user",JSON.stringify(data.user)); };
async function request(path, options={}) {
  const headers = {"Accept":"application/json", ...(options.headers||{})};
  if(options.body && !(options.body instanceof Blob)) headers["Content-Type"]="application/json";
  if(token()) headers.Authorization="Bearer "+token();
  const res=await fetch(API_BASE+path,{...options,headers});
  const raw=await res.text(); let data={};
  try{data=raw?JSON.parse(raw):{}}catch{data={message:raw}}
  if(!res.ok) throw new Error(data.error||data.message||`Request failed (${res.status})`);
  return data;
}
async function sellerRegister(form) {
  const data=await request("/api/register",{method:"POST",body:JSON.stringify({...form,role:"seller",accountType:"seller"})});
  saveSession(data); return data;
}
async function sellerLogin(email,password) {
  const data=await request("/api/login",{method:"POST",body:JSON.stringify({email,password})});
  if(data.user?.role!=="seller" && data.user?.role!=="admin") throw new Error("This account is not registered as an MSUKASHA supplier.");
  saveSession(data); return data;
}
function requireSeller(){const u=currentUser();if(!token()||!u){location.href="login.html";return null}if(!["seller","admin"].includes(u.role)){localStorage.removeItem("ms_token");location.href="login.html";return null}return u}
function logout(){localStorage.removeItem("ms_token");localStorage.removeItem("msukasha_user");location.href="login.html"}
window.MSU={API_BASE,request,token,currentUser,sellerRegister,sellerLogin,requireSeller,logout};
