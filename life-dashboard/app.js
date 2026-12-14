(()=>{'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const defaults={tasks:[],meals:'',finance:'',business:'',wellness:'',content:'',care:'',journal:'',habits:[],appointments:'',priorities:''};
let data={...defaults},client=null,user=null,saveTimer=null,view='overview';
const sections={planner:['Daily planner','Plan the day without overcomplicating it.'],finances:['Personal finances','Keep an eye on the numbers.'],business:['Business management','The moving parts behind the business.'],meals:['Meal planning','Simple meals and a plan for the week.'],wellness:['Fitness + wellness','Movement, recovery, and how you feel.'],content:['Content planning','Ideas worth capturing before they disappear.'],care:['Skincare + haircare','Your personal care notes and routines.'],journal:['Journal + notebook','A place to get thoughts out of your head.'],habits:['Reminders + habits','Small things, repeated consistently.']};
function status(t){$('#sync-status').textContent=t}
function card(title,body,cls=''){return `<section class="card ${cls}"><h3>${title}</h3>${body}</section>`}
function area(key,placeholder,rows=4){return `<div class="field"><textarea data-key="${key}" rows="${rows}" placeholder="${placeholder}">${esc(data[key]||'')}</textarea></div>`}
function checklist(key,items){return items.map((x,i)=>`<label class="checkrow"><input type="checkbox" data-list="${key}" data-index="${i}" ${x.done?'checked':''}><span>${esc(x.text)}</span></label>`).join('')||'<p class="empty">Nothing here yet. Add the first item below.</p>'}
function listEditor(key,placeholder){return `<div class="list-items">${(data[key]||[]).map((x,i)=>`<div class="item"><label><input type="checkbox" data-list="${key}" data-index="${i}" ${x.done?'checked':''}> ${esc(x.text)}</label><button data-remove="${key}" data-index="${i}" aria-label="Remove item">×</button></div>`).join('')||'<p class="empty">Nothing added yet.</p>'}</div><div class="add-row"><input id="add-${key}" placeholder="${placeholder}"><button data-add="${key}">Add</button></div>`}
function render(){
const today=new Date();$('#today-date').textContent=today.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
let out='';
if(view==='overview'){
out='<div class="section-head"><div><h2>Today at a glance</h2><p class="muted">A home base for the things on your plate.</p></div></div><div class="grid">';
out+=card('Today’s priorities',`<div class="list-items">${checklist('tasks',data.tasks)}</div><div class="add-row"><input id="add-tasks" placeholder="Add a priority"><button data-add="tasks">Add</button></div>`,'wide');
out+=card('Appointments + plans',area('appointments','Appointments, errands, school, commitments…',5));
out+=card('Personal finances',`<p class="metric">Your numbers</p><p class="metric-note">Bills, spending notes, upcoming expenses</p>${area('finance','What needs attention this week?',3)}`);
out+=card('Business pulse',area('business','Clients, admin, income goals, next steps…',4));
out+=card('Meals this week',area('meals','Meals, groceries, prep notes…',4));
out+=card('Wellness check-in',area('wellness','Movement, energy, sleep, recovery…',4));
out+=card('Content ideas',area('content','Hooks, stories, posts to create…',4));
out+=card('Habits to keep',listEditor('habits','Add a habit'));
out+='</div>';
}else{
const [title,desc]=sections[view];out=`<div class="section-head"><div><h2>${title}</h2><p class="muted">${desc}</p></div></div><div class="grid">`;
if(view==='planner')out+=card('Priorities',`<div class="list-items">${checklist('tasks',data.tasks)}</div><div class="add-row"><input id="add-tasks" placeholder="Add a priority"><button data-add="tasks">Add</button></div>`,'wide')+card('Appointments + plans',area('appointments','Appointments, errands, commitments…',8))+card('Notes for today',area('priorities','What matters most today?',8));
if(view==='finances')out+=card('Money notes',area('finance','Bills, spending, income, savings, upcoming expenses…',12),'wide')+card('Quick reminder','<p class="muted">Avoid storing full account numbers, passwords, or other sensitive credentials here.</p>');
if(view==='business')out+=card('Business dashboard',area('business','Clients, admin, revenue goals, launches, follow-ups…',14),'wide')+card('Next actions','<p class="muted">Use your daily priorities to capture the next concrete step.</p>');
if(view==='meals')out+=card('Meal plan + grocery notes',area('meals','Breakfast, lunch, dinner, groceries, prep…',14),'wide');
if(view==='wellness')out+=card('Fitness + wellness log',area('wellness','Workouts, steps, energy, sleep, recovery, notes…',14),'wide');
if(view==='content')out+=card('Content notebook',area('content','Ideas, hooks, scripts, captions, posting plan…',14),'wide');
if(view==='care')out+=card('Skincare + haircare',area('care','AM/PM routines, products to replace, appointments…',14),'wide');
if(view==='journal')out+=card('Journal',area('journal','What is on your mind today?',16),'wide');
if(view==='habits')out+=card('Reminders + habits',listEditor('habits','Add a habit'),'wide');
out+='</div>';
}
$('#view').innerHTML=out+'<p class="save-note" id="save-note">Changes sync to your account when connected.</p>';
}
async function save(){if(!client||!user)return;status('Saving…');const {error}=await client.from('life_dashboard_data').upsert({user_id:user.id,data,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error){status('Sync issue');$('#save-note').textContent='Could not sync: '+error.message}else{status('All changes saved');$('#save-note').textContent='Saved to your account.'}}
function scheduleSave(){if(!user)return;status('Unsaved changes');clearTimeout(saveTimer);saveTimer=setTimeout(save,700)}
function showApp(){ $('#login').classList.add('hidden');$('#app').classList.remove('hidden');render()}
async function init(){const C=window.FSC_CONFIG;if(!window.supabase||!C?.SUPABASE_URL||!C?.SUPABASE_PUBLISHABLE_KEY){$('#login-error').textContent='Dashboard configuration is missing. Check the site setup.';return}client=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_PUBLISHABLE_KEY);const {data:s}=await client.auth.getSession();if(s.session){user=s.session.user;await load()}client.auth.onAuthStateChange(async(_event,session)=>{if(session){user=session.user;await load()}else{user=null;$('#app').classList.add('hidden');$('#login').classList.remove('hidden')}})}
async function load(){status('Loading…');const {data:row,error}=await client.from('life_dashboard_data').select('data').eq('user_id',user.id).maybeSingle();if(error){status('Database setup needed');$('#login-error').textContent=error.message;return}data={...defaults,...(row?.data||{})};showApp();status('Synced')}
$('#connection-test').addEventListener('click',async()=>{const out=$('#connection-result');out.textContent='Checking browser-to-Supabase connection…';try{const C=window.FSC_CONFIG;const response=await fetch(C.SUPABASE_URL+'/auth/v1/health',{method:'GET',headers:{apikey:C.SUPABASE_PUBLISHABLE_KEY}});const body=await response.text();out.textContent='Connection reached Supabase (HTTP '+response.status+'). '+body.slice(0,180);}catch(err){out.textContent='Browser connection failed: '+(err?.message||String(err))+'. This may be a browser, network, or CORS issue.';}});
$('#login-form').addEventListener('submit',async e=>{e.preventDefault();$('#login-error').textContent='Signing in…';try{const {data,error}=await client.auth.signInWithPassword({email:$('#email').value,password:$('#password').value});if(error)$('#login-error').textContent='Supabase sign-in response: '+error.message;else if(data?.user)$('#login-error').textContent='Signed in. Loading your dashboard…';}catch(err){$('#login-error').textContent='Sign-in request could not complete: '+(err?.message||String(err))+'. Try Test connection below.';}});
$('#signout').addEventListener('click',()=>client.auth.signOut());
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(!b)return;view=b.dataset.view;render()});
$('#view').addEventListener('input',e=>{const k=e.target.dataset.key;if(k){data[k]=e.target.value;scheduleSave()}});
$('#view').addEventListener('change',e=>{const k=e.target.dataset.list;if(k){const i=Number(e.target.dataset.index);if(data[k]?.[i]){data[k][i].done=e.target.checked;scheduleSave();if(k==='tasks'||k==='habits')render()}}});
$('#view').addEventListener('click',e=>{const add=e.target.closest('[data-add]');if(add){const k=add.dataset.add,inp=$('#add-'+k),v=inp?.value.trim();if(v){data[k]=data[k]||[];data[k].push({text:v,done:false});scheduleSave();render()}return}const rm=e.target.closest('[data-remove]');if(rm){const k=rm.dataset.remove;data[k].splice(Number(rm.dataset.index),1);scheduleSave();render()}});
init();
})();