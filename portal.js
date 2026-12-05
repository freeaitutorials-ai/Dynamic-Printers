(function(){
var C=window.DP_CONFIG||{},root=document.getElementById("auth"),body=document.getElementById("abody"),sb=null,mode="in";
if(C.SUPABASE_URL&&C.SUPABASE_ANON_KEY&&window.supabase){try{sb=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY)}catch(e){}}
var TITLES=["Graphic designer","Printing operator","ICT and registration officer","Front desk","Customer relations","Manager"];
var SERV=["Document services","Large format printing","Graphic design","Branding","Corporate printing","ICT services","Online registration"];
var STAT=["Pending","In production","Ready for collection","Completed","On hold"];
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function inp(t,req){var i=el("input");i.type=t;i.required=!!req;return i}
function sel(o){var s=el("select");o.forEach(function(x){s.appendChild(el("option","",x))});return s}
function fld(l,n){var e=el("label","",l);e.appendChild(n);return e}
function btn(t,fn,c){var b=el("button","btn "+(c||""),t);b.type="button";b.addEventListener("click",fn);return b}
function open(){root.hidden=false;document.body.style.overflow="hidden";render()}
function close(){root.hidden=true;document.body.style.overflow=""}
document.querySelectorAll("[data-auth]").forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();open()})});
root.querySelector(".aclose").addEventListener("click",close);
root.addEventListener("click",function(e){if(e.target===root)close()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!root.hidden)close()});
async function render(){
  body.textContent="";
  if(!sb){body.appendChild(el("h3","","Staff login is not connected yet"));body.appendChild(el("p","","The site owner needs to add the Supabase project details in config.js. See SETUP.md in the website folder."));return}
  var r=await sb.auth.getSession(),s=r.data&&r.data.session;
  if(s)app(s.user);else authForm();
}
function authForm(){
  body.textContent="";
  var tabs=el("div","atabs");
  [["in","Sign in"],["up","Create account"]].forEach(function(t){var b=el("button",mode===t[0]?"on":"",t[1]);b.type="button";b.addEventListener("click",function(){mode=t[0];authForm()});tabs.appendChild(b)});
  body.appendChild(tabs);
  var f=el("form"),nm=inp("text",1),ph=inp("tel"),tt=sel(TITLES),em=inp("email",1),pw=inp("password",1),msg=el("div","amsg"),go=el("button","btn",mode==="in"?"Sign in":"Create account");
  em.autocomplete="email";pw.minLength=8;pw.autocomplete=mode==="in"?"current-password":"new-password";go.type="submit";
  if(mode==="up"){f.appendChild(fld("Full name",nm));f.appendChild(fld("Phone number",ph));f.appendChild(fld("Your role",tt))}
  f.appendChild(fld("Email",em));f.appendChild(fld(mode==="up"?"Password (at least 8 characters)":"Password",pw));
  f.appendChild(go);
  if(mode==="in"){var fg=el("button","alink","Forgot password?");fg.type="button";fg.addEventListener("click",async function(){if(!em.value){msg.textContent="Enter your email first.";return}var r=await sb.auth.resetPasswordForEmail(em.value,{redirectTo:location.origin+location.pathname});msg.textContent=r.error?r.error.message:"Check your email for a reset link."});f.appendChild(fg)}
  f.appendChild(msg);
  f.addEventListener("submit",async function(e){
    e.preventDefault();msg.textContent="Please wait…";go.disabled=true;
    try{
      if(mode==="in"){var r=await sb.auth.signInWithPassword({email:em.value,password:pw.value});if(r.error)throw r.error;render()}
      else{var u=await sb.auth.signUp({email:em.value,password:pw.value,options:{data:{full_name:nm.value,phone:ph.value,job_title:tt.value}}});if(u.error)throw u.error;
        if(u.data.session)render();else msg.textContent="Account created. Confirm your email, then sign in. The owner must approve your account before you can use the portal."}
    }catch(x){msg.textContent=x.message||"Something went wrong."}
    go.disabled=false;
  });
  body.appendChild(f);
}
async function app(user){
  body.textContent="";
  var r=await sb.from("profiles").select("*").eq("id",user.id).maybeSingle(),p=r.data;
  var head=el("div","prow"),w=el("div");head.style.borderTop="0";
  w.appendChild(el("strong","","Welcome, "+((p&&p.full_name)||user.email)));w.appendChild(el("small","",p?(p.role==="owner"?"Owner":p.job_title||""):""));
  head.appendChild(w);head.appendChild(btn("Sign out",async function(){await sb.auth.signOut();render()},"sm dark"));body.appendChild(head);
  if(!p||p.status!=="approved"){
    body.appendChild(el("p","",!p?"We could not find your profile. Please contact the owner.":p.status==="rejected"?"Your account was not approved. Please contact the owner.":"Your account is waiting for approval by the owner. Once approved you can use the job board."));
    body.appendChild(btn("Check again",render,"sm"));return;
  }
  if(p.role==="owner")ownerPanel(user);
  jobsPanel(p);
}
function ownerPanel(user){
  var box=el("div");body.appendChild(box);
  async function setS(id,s){await sb.from("profiles").update({status:s}).eq("id",id);load()}
  async function load(){
    var r=await sb.from("profiles").select("*").neq("id",user.id).order("created_at",{ascending:false}),rows=r.data||[];box.textContent="";
    [["Pending sign-ups","pending"],["Approved staff","approved"]].forEach(function(g){
      box.appendChild(el("h3","",g[0]));var list=rows.filter(function(x){return x.status===g[1]});
      if(!list.length)box.appendChild(el("p","","None."));
      list.forEach(function(x){
        var row=el("div","prow"),t=el("div"),a=el("div");a.style.display="flex";a.style.gap="8px";
        t.appendChild(el("strong","",x.full_name||x.email));t.appendChild(el("small","",[x.job_title,x.phone,x.email].filter(Boolean).join(" · ")));
        if(g[1]==="pending")a.appendChild(btn("Approve",function(){setS(x.id,"approved")},"sm"));
        a.appendChild(btn(g[1]==="pending"?"Reject":"Remove",function(){setS(x.id,"rejected")},"sm dark"));
        row.appendChild(t);row.appendChild(a);box.appendChild(row);
      });
    });
  }
  load();
}
function jobsPanel(p){
  body.appendChild(el("h3","","Job board"));
  var f=el("form"),c=inp("text",1),s=sel(SERV),d=inp("date"),err=el("div","perr"),b=el("button","btn","Add job"),l=el("div");
  b.type="submit";l.style.marginTop="18px";
  f.appendChild(fld("Customer name",c));f.appendChild(fld("Service",s));f.appendChild(fld("Deadline",d));f.appendChild(b);f.appendChild(err);
  async function load(){
    var r=await sb.from("jobs").select("*").order("created_at",{ascending:false}).limit(50);l.textContent="";
    if(r.error){l.textContent="Could not load jobs.";return}
    if(!r.data.length)l.appendChild(el("p","","No jobs yet. Add the first one above."));
    r.data.forEach(function(j){
      var row=el("div","prow"),t=el("div"),a=el("div"),st=sel(STAT);a.style.display="flex";a.style.gap="8px";
      t.appendChild(el("strong","",j.customer));t.appendChild(el("small","",(j.service||"")+(j.deadline?" · due "+j.deadline:"")));
      st.value=j.status;st.style.width="auto";st.setAttribute("aria-label","Status");
      st.addEventListener("change",async function(){await sb.from("jobs").update({status:st.value}).eq("id",j.id)});
      a.appendChild(st);
      if(p.role==="owner")a.appendChild(btn("Delete",async function(){await sb.from("jobs").delete().eq("id",j.id);load()},"sm dark"));
      row.appendChild(t);row.appendChild(a);l.appendChild(row);
    });
  }
  f.addEventListener("submit",async function(e){
    e.preventDefault();b.disabled=true;err.textContent="";
    var r=await sb.from("jobs").insert({customer:c.value,service:s.value,deadline:d.value||null});
    if(r.error)err.textContent="Could not add the job.";else{c.value="";load()}
    b.disabled=false;
  });
  body.appendChild(f);body.appendChild(l);body.appendChild(btn("Refresh",load,"sm dark"));load();
}
})();
