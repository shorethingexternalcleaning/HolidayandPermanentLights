/* Shore Thing — shared site script */
(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
document.documentElement.classList.add('js');
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// year
$$('#yr').forEach(e=>e.textContent=new Date().getFullYear());

// toast
function toast(msg){const t=$('#toast');if(!t)return;t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2200);}

// mobile menu
const menuBtn=$('#menuBtn'), navLinks=$('#navLinks');
if(menuBtn&&navLinks){
  const close=()=>{navLinks.classList.remove('open');menuBtn.setAttribute('aria-expanded',false);menuBtn.setAttribute('aria-label','Open menu');};
  menuBtn.addEventListener('click',()=>{const o=navLinks.classList.toggle('open');menuBtn.setAttribute('aria-expanded',o);menuBtn.setAttribute('aria-label',o?'Close menu':'Open menu');});
  navLinks.addEventListener('click',e=>{if(e.target.closest('a'))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
}

// header shade on scroll
const header=$('header');
if(header){const f=()=>header.classList.toggle('solid',scrollY>20);f();addEventListener('scroll',f,{passive:true});}

// reveal on scroll
if('IntersectionObserver' in window && !reduce){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px'});
  $$('.reveal').forEach(el=>io.observe(el));
}else $$('.reveal').forEach(el=>el.classList.add('in'));

// hero slideshow
const slides=$$('.phero-slides img');
if(slides.length>1){
  let i=0,timer;const cap=$('#pheroCap'),dots=$('#pheroDots');
  const go=n=>{slides[i].classList.remove('on');i=(n+slides.length)%slides.length;const s=slides[i];
    if(!s.src&&s.dataset.src)s.src=s.dataset.src; if(s.dataset.srcset&&!s.srcset)s.srcset=s.dataset.srcset;
    s.classList.add('on'); if(cap)cap.textContent=s.dataset.cap||'';
    if(dots)[...dots.children].forEach((d,k)=>d.setAttribute('aria-current',k===i));};
  if(dots)slides.forEach((s,k)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Show photo '+(k+1));b.addEventListener('click',()=>{go(k);restart();});dots.appendChild(b);});
  const restart=()=>{clearInterval(timer);if(!reduce)timer=setInterval(()=>go(i+1),6500);};
  go(0);restart();
  document.addEventListener('visibilitychange',()=>document.hidden?clearInterval(timer):restart());
}

// ---------- lightbox ----------
const d=document.createElement('dialog');d.className='lightbox';d.setAttribute('aria-label','Photo viewer');
d.innerHTML='<button class="lb-btn lb-close" type="button" aria-label="Close">✕</button><button class="lb-btn lb-prev" type="button" aria-label="Previous photo">‹</button><button class="lb-btn lb-next" type="button" aria-label="Next photo">›</button><figure><img alt=""><p></p></figure>';
document.body.appendChild(d);
const lbImg=d.querySelector('img'),lbCap=d.querySelector('p');
let list=[],idx=0;
const item=el=>({src:el.dataset.full||el.querySelector('img')?.src||el.src,alt:el.dataset.cap||el.querySelector('img')?.alt||el.alt||''});
function show(n){idx=(n+list.length)%list.length;const it=list[idx];lbImg.src=it.src;lbImg.alt=it.alt;
  lbCap.innerHTML='';lbCap.append(it.alt);if(list.length>1){const c=document.createElement('span');c.className='lb-count';c.textContent=(idx+1)+' / '+list.length;lbCap.append(c);}
  const nx=list[(idx+1)%list.length];if(nx){const p=new Image();p.src=nx.src;}}
function openLB(items,start){list=items;if(!list.length)return;d.querySelector('.lb-prev').hidden=d.querySelector('.lb-next').hidden=list.length<2;show(start);d.showModal();}
window.stOpenLightbox=openLB;
d.querySelector('.lb-close').onclick=()=>d.close();
d.querySelector('.lb-prev').onclick=e=>{e.stopPropagation();show(idx-1);};
d.querySelector('.lb-next').onclick=e=>{e.stopPropagation();show(idx+1);};
d.addEventListener('click',e=>{if(e.target===d||e.target.tagName==='FIGURE')d.close();});
d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(idx-1);if(e.key==='ArrowRight')show(idx+1);});
let tx=null;d.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;},{passive:true});
d.addEventListener('touchend',e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>50)show(idx+(dx<0?1:-1));tx=null;});

// grouped triggers: [data-lb="group"] — opens among visible members of the group
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-lb]');if(t){
    e.preventDefault();
    const group=$$('[data-lb="'+t.dataset.lb+'"]').filter(el=>!el.hidden);
    openLB(group.map(item),group.indexOf(t));return;}
  const p=e.target.closest('[data-project]');if(p&&p.tagName==='BUTTON'&&!p.closest('.gallery')){
    const g=$$('.gallery [data-project="'+p.dataset.project+'"]');openLB(g.map(item),0);return;}
  const z=e.target.closest('img.zoomable');if(z){
    const all=$$('img.zoomable');openLB(all.map(item),all.indexOf(z));}
});
$$('img.zoomable').forEach(m=>{if(!m.closest('button,a')){m.tabIndex=0;m.setAttribute('role','button');
  m.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();m.click();}});}});

// ---------- portfolio filters ----------
const gallery=$('#gallery');
if(gallery){
  const tiles=[...gallery.children],moreBtn=$('#moreBtn'),moreTxt=$('#moreTxt');const STEP=12;let filter='all',shown=STEP;
  const render=()=>{const match=tiles.filter(t=>filter==='all'||t.dataset.cat===filter);
    tiles.forEach(t=>t.hidden=true);match.forEach((t,k)=>{t.hidden=k>=shown;});
    const left=match.length-Math.min(shown,match.length);moreBtn.hidden=left<=0;
    moreTxt.textContent='Showing '+Math.min(shown,match.length)+' of '+match.length+' photos';};
  $$('.filters button').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.f;shown=STEP;
    $$('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));render();}));
  moreBtn.addEventListener('click',()=>{shown+=STEP;render();});
  render();
}

// ---------- permanent color switcher ----------
const sw=$('#switcher');
if(sw){const imgs=[...sw.querySelectorAll('img')],label=$('#swLabel'),box=$('#presets');
  imgs.forEach((im,k)=>{const b=document.createElement('button');b.type='button';b.className='preset';
    b.innerHTML='<span class="sw" aria-hidden="true">'+im.dataset.colors.split(',').map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>'+im.dataset.name;
    b.addEventListener('click',()=>pick(k,true));box.appendChild(b);});
  let cur=0,auto;
  function pick(k,user){cur=k;imgs.forEach((im,j)=>{im.classList.toggle('on',j===k);if(j===k&&!im.src)im.src=im.dataset.src;});
    label.textContent=imgs[k].dataset.name;[...box.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===k));if(user)clearInterval(auto);}
  pick(0);
  if(!reduce&&'IntersectionObserver' in window){const io=new IntersectionObserver(es=>{es.forEach(e=>{clearInterval(auto);if(e.isIntersecting)auto=setInterval(()=>pick((cur+1)%imgs.length),3200);});},{threshold:.4});io.observe(sw);
    box.addEventListener('click',()=>io.disconnect(),{once:true});}
}

// one video at a time
$$('.reel video').forEach(v=>v.addEventListener('play',()=>$$('.reel video').forEach(o=>{if(o!==v)o.pause();})));

// =====================================================================
// QUOTE FORMS
// Submissions are emailed by Web3Forms (https://web3forms.com) to the inbox
// the access key below was created for. The key is meant to be public
// (Web3Forms designs it to sit in page code). To change the receiving inbox,
// create a new key at web3forms.com and paste it here.
// If a send fails, the form retries once automatically, then shows
// a short message with a Try Again button (nothing they typed is lost).
// =====================================================================
const QUOTE_CONFIG={web3formsKey:'8f40c9cb-f411-42ae-b064-88a4cdc12d76', phone:'+18582554192'};

const svcOf=el=>el&&(el.dataset.service||el.closest('[data-service]')?.dataset.service);
function setService(form,value){if(!value)return;const r=[...form.querySelectorAll('input[name="service"]')].find(i=>i.value===value);if(r)r.checked=true;}
const pageService=document.body.dataset.service;
$$('form.qform').forEach(f=>setService(f,pageService));

// pop-up quote form: every "#quote" link or [data-quote] button opens it
const modal=$('#quoteModal');
if(modal){
  const mform=modal.querySelector('form.qform');
  const open=svc=>{
    if(mform.dataset.sent==='1')mform._reset();          // fresh form if the last request already went through
    setService(mform,svc||pageService);modal.showModal();
    if(!mform.hidden)setTimeout(()=>mform.elements.name.focus(),60);
  };
  modal.querySelector('.qm-close').addEventListener('click',()=>modal.close());
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href$="#quote"],[data-quote]');
    if(!a||a.closest('.qmodal'))return;
    e.preventDefault();
    if(navLinks)navLinks.classList.remove('open');
    open(svcOf(a));
  });
  window.stOpenQuote=open;
}

function track(svc){try{(window.dataLayer=window.dataLayer||[]).push({event:'quote_submit',service:svc});if(window.gtag)gtag('event','generate_lead',{service:svc});if(window.fbq)fbq('track','Lead');}catch(_){}}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// US phone auto-format: 8585550123 -> (858) 555-0123
function fmtPhone(x){const d=x.replace(/\D/g,'').replace(/^1(?=\d{10})/,'').slice(0,10);
  if(d.length<4)return d;if(d.length<7)return '('+d.slice(0,3)+') '+d.slice(3);return '('+d.slice(0,3)+') '+d.slice(3,6)+'-'+d.slice(6);}

$$('form.qform').forEach(form=>{
  const wrap=form.closest('.qwrap'),done=wrap.querySelector('.qdone'),btn=form.querySelector('.qsubmit');
  const REQUIRED=['name','phone','email','address'];
  const clearErr=el=>{el.classList.remove('bad');el.removeAttribute('aria-invalid');el.closest('label')?.querySelector('.qerr')?.remove();};
  const setErr=(el,msg)=>{el.classList.add('bad');el.setAttribute('aria-invalid','true');const l=el.closest('label');if(l&&!l.querySelector('.qerr'))l.insertAdjacentHTML('beforeend','<span class="qerr" role="alert">'+msg+'</span>');};
  REQUIRED.forEach(n=>form.elements[n].addEventListener('input',()=>clearErr(form.elements[n])));
  const ph=form.elements.phone;
  ph.addEventListener('input',e=>{if(e.inputType&&e.inputType.startsWith('delete'))return;const f=fmtPhone(ph.value);if(/\d/.test(ph.value)&&!/[a-z]/i.test(ph.value))ph.value=f;});
  ph.addEventListener('blur',()=>{if(ph.value.replace(/\D/g,'').length>=10)ph.value=fmtPhone(ph.value);});
  const showForm=()=>{done.hidden=true;form.hidden=false;form.elements.name.focus();};
  form._reset=()=>{form.reset();delete form.dataset.sent;form.querySelector('.qfail')?.remove();btn.textContent='Get My Free Quote';REQUIRED.forEach(n=>clearErr(form.elements[n]));done.hidden=true;form.hidden=false;};
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(form.dataset.busy==='1')return;                       // no double submissions
    const v=n=>(form.elements[n]?.value||'').trim();
    const name=v('name'),phone=v('phone'),email=v('email'),address=v('address');
    const checks={
      name:[!name,'Please add your name'],
      phone:[phone.replace(/\D/g,'').length<10,'Please add a valid phone number'],
      email:[!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email),'Please add a valid email address'],
      address:[address.length<6,'Please add your property address so we can measure your rooflines']
    };
    let firstBad=null;
    const short={name:'Please enter your name',phone:'Please enter a 10-digit phone number',email:'Please enter a valid email',address:'Please enter your property address'};
    REQUIRED.forEach(n=>{const el=form.elements[n];clearErr(el);if(checks[n][0]){setErr(el,short[n]);if(!firstBad)firstBad=n;}});
    if(firstBad){form.elements[firstBad].focus();return;}
    const phoneOut=fmtPhone(phone);
    const service=form.querySelector('input[name="service"]:checked')?.value||'Not specified';
    const details={Service:service,Name:name,Phone:phoneOut,Email:email,'Property Address':address,'Property Type':form.querySelector('details[open]')?v('type'):'',Notes:v('notes'),Page:location.pathname.split('/').pop()||'home'};
    // SMS consent record (A2P 10DLC): both boxes optional and unchecked by default
    const ck=n=>form.elements[n]?.checked;
    const lab=n=>(form.elements[n]?.closest('label')?.textContent||'').replace(/\s+/g,' ').trim();
    Object.assign(details,{
      'SMS Consent - Customer Care':ck('sms_care')?'YES':'No',
      'SMS Consent - Marketing':ck('sms_marketing')?'YES':'No',
      'Consent Timestamp':new Date().toISOString()+' ('+new Date().toLocaleString('en-US',{timeZone:'America/Los_Angeles'})+' Pacific)',
      'Consent Page':location.href.split('#')[0]
    });
    if(ck('sms_care'))details['Customer Care Consent Text']=lab('sms_care');
    if(ck('sms_marketing'))details['Marketing Consent Text']=lab('sms_marketing');
    form.querySelector('.qfail')?.remove();
    let sent=false;
    if(v('_honey')){sent=true;}  // spam bot filled the hidden field: pretend success, send nothing
    else{
      form.dataset.busy='1';btn.disabled=true;btn.classList.add('is-sending');btn.textContent='Sending your request…';
      const payload=Object.assign({},details,{
        'Google Maps Link':'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address),
        access_key:QUOTE_CONFIG.web3formsKey,
        subject:'New quote request: '+service+' – '+name,
        from_name:'Shore Thing Website',
        replyto:email
      });
      Object.keys(payload).forEach(k=>{if(payload[k]==='')delete payload[k];});
      const sendOnce=async()=>{
        const ctrl='AbortController' in window?new AbortController():null;
        const timer=setTimeout(()=>ctrl&&ctrl.abort(),15000);   // never leave visitors stuck on "Sending"
        try{
          const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload),signal:ctrl?ctrl.signal:undefined});
          const j=await r.json();
          return r.ok&&j.success===true;
        }catch(_){return false;}
        finally{clearTimeout(timer);}
      };
      sent=await sendOnce();
      if(!sent){await new Promise(r=>setTimeout(r,1200));sent=await sendOnce();}   // one automatic retry
      delete form.dataset.busy;btn.disabled=false;btn.classList.remove('is-sending');btn.textContent='Get My Free Quote';
    }
    if(!sent){
      // keep everything they typed; show a short message and let them try again
      btn.insertAdjacentHTML('beforebegin','<div class="qfail" role="alert"><b>We couldn\'t send your request.</b> Please check your connection and tap <b>Get My Free Quote</b> again, or call <a href="tel:'+QUOTE_CONFIG.phone+'">(858) 255-4192</a>.</div>');
      btn.textContent='Try Again';
      return;
    }
    track(service);
    const first=esc(name.split(' ')[0]);
    form.dataset.sent='1';
    done.innerHTML='<div class="qok" aria-hidden="true">✓</div><h3>Thank you, '+first+'!</h3><p>Your request is in. We\'ll reach out at <b>'+esc(phoneOut)+'</b> with your free quote.</p>'+
      '<p class="qnext">Want to speed things up? Text us a photo of the front of your home.</p><div class="cta-row"><a class="btn btn-gold" href="sms:'+QUOTE_CONFIG.phone+'">Text a Photo</a><a class="btn btn-ghost" href="tel:'+QUOTE_CONFIG.phone+'">Call Now</a></div>'+
      '<button type="button" class="linkbtn qagain">Submit another request</button>';
    form.hidden=true;done.hidden=false;
    done.focus({preventScroll:true});
    const box=done.getBoundingClientRect();
    if(!form.closest('dialog')&&(box.top<70||box.top>innerHeight-120))done.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});
    done.querySelector('.qagain').addEventListener('click',()=>{form._reset();form.elements.name.focus();});
  });
});
})();
