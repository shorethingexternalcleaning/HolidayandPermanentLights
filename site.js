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
// Submissions are emailed by FormSubmit (https://formsubmit.co) to the
// address in formsubmitTo. The FIRST submission triggers an "Activate Form"
// email to that inbox: click it once to switch delivery on.
// After activating, FormSubmit sends a random alias string; you may paste it
// in place of the email below so the address isn't visible in this file.
// If sending ever fails, visitors can still finish by text or email.
// =====================================================================
const QUOTE_CONFIG={formsubmitTo:'contact@shorethingholidayandpermanentlights.com', to:'contact@shorethingholidayandpermanentlights.com', phone:'+18582554192'};

const svcOf=el=>el&&(el.dataset.service||el.closest('[data-service]')?.dataset.service);
function setService(form,value){if(!value)return;const r=[...form.querySelectorAll('input[name="service"]')].find(i=>i.value===value);if(r)r.checked=true;}
const pageService=document.body.dataset.service;
$$('form.qform').forEach(f=>setService(f,pageService));

// pop-up quote form: every "#quote" link or [data-quote] button opens it
const modal=$('#quoteModal');
if(modal){
  const mform=modal.querySelector('form.qform');
  const open=svc=>{setService(mform,svc||pageService);modal.showModal();setTimeout(()=>mform.elements.name.focus(),60);};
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

$$('form.qform').forEach(form=>{
  const wrap=form.closest('.qwrap'),done=wrap.querySelector('.qdone'),btn=form.querySelector('.qsubmit');
  const REQUIRED=['name','phone','email','address'];
  REQUIRED.forEach(n=>form.elements[n].addEventListener('input',()=>form.elements[n].classList.remove('bad')));
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const v=n=>(form.elements[n]?.value||'').trim();
    const name=v('name'),phone=v('phone'),email=v('email'),address=v('address');
    const checks={
      name:[!name,'Please add your name'],
      phone:[phone.replace(/\D/g,'').length<10,'Please add a valid phone number'],
      email:[!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email),'Please add a valid email address'],
      address:[address.length<6,'Please add your property address so we can measure your rooflines']
    };
    let firstBad=null;
    REQUIRED.forEach(n=>{const bad=checks[n][0];form.elements[n].classList.toggle('bad',bad);if(bad&&!firstBad)firstBad=n;});
    if(firstBad){form.elements[firstBad].focus();toast(checks[firstBad][1]);return;}
    const service=form.querySelector('input[name="service"]:checked')?.value||'Not specified';
    const details={Service:service,Name:name,Phone:phone,Email:email,'Property address':address,'Property type':form.querySelector('details[open]')?v('type'):'',Notes:v('notes'),Page:location.pathname.split('/').pop()||'home'};
    const lines=Object.entries(details).filter(([k,x])=>x&&k!=='Page').map(([k,x])=>k+': '+x);
    const message="Hi Shore Thing! I'd like a free quote.\n"+lines.join('\n');
    let sent=false;
    if(v('_honey')){sent=true;}  // spam bot filled the hidden field: pretend success, send nothing
    else if(QUOTE_CONFIG.formsubmitTo){
      btn.disabled=true;btn.textContent='Sending…';
      const payload=Object.assign({},details,{
        'Map (measure rooflines)':'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address),
        _subject:'New quote request: '+service+' – '+name,
        _replyto:email,
        _template:'table',
        _captcha:'false'
      });
      Object.keys(payload).forEach(k=>{if(payload[k]==='')delete payload[k];});
      try{
        const r=await fetch('https://formsubmit.co/ajax/'+QUOTE_CONFIG.formsubmitTo,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload)});
        const j=await r.json();
        sent=r.ok&&String(j.success)==='true';
      }catch(_){sent=false;}
      btn.disabled=false;btn.textContent='Get My Free Quote';
    }
    if(sent)track(service);
    const first=esc(name.split(' ')[0]);
    if(sent){
      done.innerHTML='<div class="qok">✓</div><h3>Thank you, '+first+'!</h3><p>Your request is in. We\'ll reach out at <b>'+esc(phone)+'</b> with your free quote.</p>'+
        '<p class="qnext">Want to speed things up? Text us a photo of the front of your home.</p><div class="cta-row"><a class="btn btn-gold" href="sms:'+QUOTE_CONFIG.phone+'">Text a Photo</a><a class="btn btn-ghost" href="tel:'+QUOTE_CONFIG.phone+'">Call Now</a></div>';
    }else{
      const sep=/iPhone|iPad|Mac/i.test(navigator.userAgent)?'&':'?';
      done.innerHTML='<h3>Last step, '+first+': send it to us</h3><p>Tap below and your request is ready to go. Just hit send.</p><pre>'+esc(message)+'</pre>'+
        '<div class="cta-row"><a class="btn btn-gold" href="sms:'+QUOTE_CONFIG.phone+sep+'body='+encodeURIComponent(message)+'">Send as Text</a>'+
        '<a class="btn btn-ghost" href="mailto:'+QUOTE_CONFIG.to+'?subject='+encodeURIComponent('Free quote request – '+name)+'&body='+encodeURIComponent(message)+'">Send by Email</a>'+
        '<a class="btn btn-ghost" href="tel:'+QUOTE_CONFIG.phone+'">Call Instead</a></div>';
    }
    done.insertAdjacentHTML('beforeend','<button type="button" class="linkbtn qedit">← Edit my request</button>');
    form.hidden=true;done.hidden=false;done.focus();
    done.querySelector('.qedit').addEventListener('click',()=>{done.hidden=true;form.hidden=false;form.elements.name.focus();});
  });
});
})();
