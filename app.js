// 1) Create a Supabase project, then paste its Project URL and anon/public key below.
const SUPABASE_URL = "https://vpmdixbljvtjlpuseyld.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_yX7l1Ad88valvEvhl5PquA_Gk3SDM80";
const supabaseReady = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_");
const db = supabaseReady ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const $ = id => document.getElementById(id);
let user = null, tasks = [], selectedDate = localDate(new Date()), view = "daily";
function localDate(d){const x=new Date(d.getTime()-d.getTimezoneOffset()*60000);return x.toISOString().slice(0,10)}
function dateObj(s){return new Date(s+"T12:00:00")}
function say(el,msg){$(el).textContent=msg}
function showAuth(){ $("authScreen").classList.remove("hidden"); $("app").classList.add("hidden"); }
function showApp(){ $("authScreen").classList.add("hidden"); $("app").classList.remove("hidden"); $("userEmail").textContent=user?.email||""; render(); }

async function authAction(mode){
  const email=$("email").value.trim(), password=$("password").value;
  if(!db){say("authMessage","Connect Supabase first. See README.md for setup.");return}
  say("authMessage","");
  let result;
  if(mode==="signup") result=await db.auth.signUp({email,password});
  else result=await db.auth.signInWithPassword({email,password});
  if(result.error){say("authMessage",result.error.message);return}
  if(mode==="signup" && !result.data.session){say("authMessage","Account created. Check your email to confirm, then log in.");return}
  user=result.data.user; await loadTasks(); showApp();
}
$("authForm").addEventListener("submit",e=>{e.preventDefault();authAction("login")});
$("signUpBtn").onclick=()=>authAction("signup");
$("forgotBtn").onclick=async()=>{
  if(!db){say("authMessage","Connect Supabase first. See README.md.");return}
  const email=$("email").value.trim();if(!email){say("authMessage","Enter your email address first.");return}
  const {error}=await db.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname+"#reset"});
  say("authMessage",error?error.message:"Password reset link sent. Check your email.");
};
$("logoutBtn").onclick=async()=>{if(db)await db.auth.signOut();user=null;tasks=[];showAuth()};
$("todayBtn").onclick=()=>{selectedDate=localDate(new Date());render()};
$("selectedDate").onchange=e=>{selectedDate=e.target.value||localDate(new Date());render()};
$("prevDate").onclick=()=>{let d=dateObj(selectedDate);d.setDate(d.getDate()-1);selectedDate=localDate(d);render()};
$("nextDate").onclick=()=>{let d=dateObj(selectedDate);d.setDate(d.getDate()+1);selectedDate=localDate(d);render()};
document.querySelectorAll(".nav-tab").forEach(b=>b.onclick=()=>{view=b.dataset.view;document.querySelectorAll(".nav-tab").forEach(x=>x.classList.toggle("active",x===b));render()});

async function loadTasks(){
  if(!db||!user)return;
  const {data,error}=await db.from("planner_tasks").select("*").eq("user_id",user.id).order("created_at");
  if(error){alert("Could not load tasks: "+error.message);return}
  tasks=data||[];
}
async function persistTask(task){
  if(!db||!user){alert("Please connect Supabase and log in to save tasks.");return}
  const {data,error}=await db.from("planner_tasks").upsert({...task,user_id:user.id}).select().single();
  if(error){alert("Save failed: "+error.message);return data}
  return data;
}
$("taskForm").onsubmit=async e=>{
  e.preventDefault();if(!user)return;
  const title=$("taskTitle").value.trim();if(!title)return;
  const saved=await persistTask({title,category:$("taskCategory").value,task_date:selectedDate,task_time:$("taskTime").value||null,task_url:$("taskUrl").value.trim()||null,completed:false});
  if(saved){tasks.push(saved);$("taskTitle").value="";$("taskTime").value="";$("taskUrl").value="";render()}
};
async function toggleTask(task,completed){
  const {data,error}=await db.from("planner_tasks").update({completed}).eq("id",task.id).eq("user_id",user.id).select().single();
  if(error){alert(error.message);return}
  task.completed=data.completed;render();
}
async function deleteTask(task){
  if(!confirm("Delete this task?"))return;
  const {error}=await db.from("planner_tasks").delete().eq("id",task.id).eq("user_id",user.id);
  if(error){alert(error.message);return}
  tasks=tasks.filter(t=>t.id!==task.id);render();
}
function tasksFor(date){return tasks.filter(t=>t.task_date===date)}
function render(){
  $("selectedDate").value=selectedDate;
  const d=dateObj(selectedDate);$("todayLabel").textContent=d.toLocaleDateString(undefined,{weekday:"long",year:"numeric",month:"long",day:"numeric"});
  $("dailyView").classList.toggle("hidden",view!=="daily");$("weeklyView").classList.toggle("hidden",view!=="weekly");$("monthlyView").classList.toggle("hidden",view!=="monthly");
  $("viewTitle").textContent={daily:"Daily planner",weekly:"Weekly planner",monthly:"Monthly planner"}[view];
  $("viewEyebrow").textContent={daily:"YOUR DAY, YOUR WAY",weekly:"LITTLE STEPS ALL WEEK",monthly:"A MONTH OF POSSIBILITIES"}[view];
  if(view==="daily")renderDaily();if(view==="weekly")renderWeekly();if(view==="monthly")renderMonthly();renderGrowth();
}
function renderDaily(){
  const list=$("taskList"),items=tasksFor(selectedDate);$("taskSummary").textContent=`${items.filter(t=>t.completed).length}/${items.length} completed`;
  list.innerHTML="";
  if(!items.length){list.innerHTML='<div class="empty">🌱 No tasks yet. Add one small step above.</div>';return}
  items.forEach(t=>{
    const row=document.createElement("div");row.className="task-row"+(t.completed?" done":"");
    const check=document.createElement("input");check.type="checkbox";check.checked=t.completed;check.setAttribute("aria-label","Mark task complete");check.onchange=()=>toggleTask(t,check.checked);
    const main=document.createElement("div");main.className="task-main";
    const title=document.createElement("div");title.className="task-title";title.textContent=t.title;
    const meta=document.createElement("div");meta.className="task-meta";meta.textContent=[t.category,t.task_time].filter(Boolean).join(" · ");
    main.append(title,meta);
    const del=document.createElement("button");del.className="delete-task";del.textContent="Delete";del.onclick=()=>deleteTask(t);
    row.append(check,main);
    if(t.task_url){const open=document.createElement("a");open.className="task-open";open.textContent="Open ↗";open.href=t.task_url;open.target="_blank";open.rel="noopener noreferrer";row.append(open)}
    row.append(del);list.append(row);
  });
}
function renderWeekly(){
  const start=dateObj(selectedDate);start.setDate(start.getDate()-((start.getDay()+6)%7));
  const end=new Date(start);end.setDate(end.getDate()+6);
  const wrap=$("weeklyView");wrap.innerHTML=`<div class="quote-card">🌷 Week of ${start.toLocaleDateString(undefined,{month:"short",day:"numeric"})} – ${end.toLocaleDateString(undefined,{month:"short",day:"numeric"})}. Choose a date above to edit its tasks.</div>`;
  const grid=document.createElement("div");grid.className="week-grid";
  for(let i=0;i<7;i++){const day=new Date(start);day.setDate(start.getDate()+i);const key=localDate(day),items=tasksFor(key),card=document.createElement("div");card.className="week-card";card.innerHTML=`<h3>${day.toLocaleDateString(undefined,{weekday:"short"})}</h3><div class="day-num">${day.getDate()}</div>`;
    items.forEach(t=>{const mini=document.createElement("div");mini.className="mini-task";mini.textContent=(t.completed?"✓ ":"• ")+t.title;card.append(mini)});
    card.onclick=()=>{selectedDate=key;view="daily";document.querySelectorAll(".nav-tab").forEach(b=>b.classList.toggle("active",b.dataset.view==="daily"));render()};card.title="Click to open this day";grid.append(card)}
  wrap.append(grid);
}
function renderMonthly(){
  const d=dateObj(selectedDate),year=d.getFullYear(),month=d.getMonth(),first=new Date(year,month,1),days=new Date(year,month+1,0).getDate();
  const wrap=$("monthlyView");wrap.innerHTML=`<h2 class="month-name">${d.toLocaleDateString(undefined,{month:"long",year:"numeric"})}</h2>`;
  const grid=document.createElement("div");grid.className="month-grid";
  ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].forEach(n=>{const h=document.createElement("div");h.className="tiny";h.textContent=n;grid.append(h)});
  const offset=(first.getDay()+6)%7;for(let i=0;i<offset;i++){grid.append(document.createElement("div"))}
  for(let day=1;day<=days;day++){const key=localDate(new Date(year,month,day)),items=tasksFor(key),cell=document.createElement("div");cell.className="month-cell"+(key===localDate(new Date())?" today":"");cell.innerHTML=`<strong>${day}</strong><span class="count">${items.length?items.length+" tasks · "+items.filter(t=>t.completed).length+" done":" "}</span>`;cell.onclick=()=>{selectedDate=key;view="daily";document.querySelectorAll(".nav-tab").forEach(b=>b.classList.toggle("active",b.dataset.view==="daily"));render()};cell.title="Click to edit this date";grid.append(cell)}
  wrap.append(grid);
}
function renderGrowth(){
  const completed=tasks.filter(t=>t.completed).length,stages=[["🫘","A little bean","Your journey begins."],["🌱","Tiny sprout","A new leaf is growing."],["🌿","Growing plant","Look how far you have come."],["🪴","Little tree","Your habits are taking root."],["🌳","Blooming tree","You grew a whole little tree!"]];
  const level=Math.min(4,Math.floor(completed/3)),progress=completed===0?0:Math.min(100,Math.round((completed%3)/3*100));
  $("tree").textContent=stages[level][0];$("treeStage").textContent=stages[level][1];$("treeHint").textContent=completed===0?"Complete your first task to plant the seed.":stages[level][2];
  $("doneCount").textContent=completed;$("growthLabel").textContent=(completed>=12?100:Math.round((completed/12)*100))+"%";$("growthBar").style.width=(completed>=12?100:(completed/12)*100)+"%";
}
async function init(){
  if(!db){say("authMessage","Preview mode: add your Supabase URL and anon key in app.js to enable accounts and cloud saving.");return}
  const {data:{session}}=await db.auth.getSession();
  if(session){user=session.user;await loadTasks();showApp()}
  db.auth.onAuthStateChange(async(event,session)=>{
    if(event==="PASSWORD_RECOVERY"){const next=prompt("Enter your new password (at least 6 characters):");if(next&&next.length>=6){const {error}=await db.auth.updateUser({password:next});alert(error?error.message:"Password updated. Please log in again.");await db.auth.signOut()}else if(next)alert("Password must be at least 6 characters.");}
    if(!session&&user){user=null;tasks=[];showAuth()}
  });
}
init();
