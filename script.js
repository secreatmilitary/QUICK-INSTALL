// QUICK INSTALL v2.0 - public website interactions and Firebase features
(() => {
  const $ = (id) => document.getElementById(id);
  const menuToggle = $('menuToggle'), navLinks = $('navLinks');
  menuToggle?.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  });
  navLinks?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { navLinks.classList.remove('open'); menuToggle?.setAttribute('aria-expanded','false'); if(menuToggle) menuToggle.innerHTML='<i class="fa-solid fa-bars"></i>'; }));
  if ($('year')) $('year').textContent = new Date().getFullYear();
  const observer = ('IntersectionObserver' in window) ? new IntersectionObserver((entries,obs)=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target);}}),{threshold:.1}) : null;
  document.querySelectorAll('.reveal').forEach(el => observer ? observer.observe(el) : el.classList.add('visible'));

  // Theme preference is stored locally in this browser only.
  const themeToggle = $('themeToggle');
  const savedTheme = localStorage.getItem('qi-theme');
  if (savedTheme === 'light') document.body.classList.add('light-theme');
  function updateThemeButton(){ if(themeToggle) themeToggle.innerHTML = document.body.classList.contains('light-theme') ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>'; }
  updateThemeButton();
  themeToggle?.addEventListener('click',()=>{document.body.classList.toggle('light-theme');localStorage.setItem('qi-theme',document.body.classList.contains('light-theme')?'light':'dark');updateThemeButton();});

  // Whole-page Kinyarwanda / English translation (Google Translate widget).
  // This covers text throughout the page, including service cards, forms, FAQs and chatbot UI.
  let language = localStorage.getItem('qi-language') || 'rw';
  const languageButton = $('languageToggle');
  function setLanguageButton(){ if(languageButton){languageButton.textContent=language==='rw'?'EN':'RW';languageButton.title=language==='rw'?'Switch website to English':'Hindura urubuga mu Kinyarwanda';} }
  function applyWholePageLanguage(){
    const select=document.querySelector('.goog-te-combo');
    if(!select)return false;
    select.value=language;
    select.dispatchEvent(new Event('change',{bubbles:true}));
    setLanguageButton();
    return true;
  }
  setLanguageButton();
  let translateAttempts=0;
  function applyWhenReady(){if(applyWholePageLanguage())return;if(translateAttempts++<30)window.setTimeout(applyWhenReady,350);}
  window.addEventListener('qi-translate-ready',applyWhenReady);
  if(language==='en')applyWhenReady();
  languageButton?.addEventListener('click',()=>{
    language=language==='rw'?'en':'rw';localStorage.setItem('qi-language',language);setLanguageButton();
    if(!applyWholePageLanguage())applyWhenReady();
  });

  const config = window.QUICK_INSTALL_FIREBASE_CONFIG;
  const firebaseReady = !!(config?.apiKey && config.apiKey !== 'PASTE_YOUR_API_KEY_HERE' && window.firebase);
  let db = null;
  if(firebaseReady){try{if(!firebase.apps.length)firebase.initializeApp(config);db=firebase.firestore();}catch(e){console.error('Firebase initialization failed:',e);}}

  // Customer reviews: preserve the existing collection and pending -> approved moderation workflow.
  const reviewForm=$('reviewForm'), publicReviews=$('publicReviews'), reviewStatus=$('reviewStatus'), reviewSubmit=$('reviewSubmit'), ratingInput=$('ratingInput');
  function updateRatingStars(){if(!ratingInput)return;const selected=Number(ratingInput.querySelector('input[name="rating"]:checked')?.value||0);ratingInput.querySelectorAll('label').forEach((l,i)=>l.classList.toggle('selected',i<selected));}
  ratingInput?.querySelectorAll('input[name="rating"]').forEach(r=>r.addEventListener('change',updateRatingStars));
  function safeDate(v){if(!v)return 'Itariki ntiraboneka';const d=v.toDate?v.toDate():new Date(v);return Number.isNaN(d.getTime())?'Itariki ntiraboneka':d.toLocaleDateString(language==='rw'?'rw-RW':'en-GB',{year:'numeric',month:'long',day:'numeric'});}
  function renderReviews(items){if(!publicReviews)return;publicReviews.replaceChildren();if(!items.length){const p=document.createElement('p');p.className='review-empty';p.textContent=language==='rw'?'Nta review yemejwe iraboneka. Ushobora kuba uwa mbere utanze igitekerezo!':'No approved reviews yet. You could be the first to share feedback!';publicReviews.append(p);return;}items.forEach(r=>{const card=document.createElement('article');card.className='review-card reveal visible';const stars=document.createElement('div');stars.className='stars';const rating=Math.max(1,Math.min(5,Number(r.rating)||1));stars.textContent='★'.repeat(rating)+'☆'.repeat(5-rating);const msg=document.createElement('p');msg.textContent='“'+(r.message||'')+'”';const person=document.createElement('div');person.className='review-person';const avatar=document.createElement('span');avatar.className='avatar';avatar.textContent=(r.name||'C').trim().charAt(0).toUpperCase();const info=document.createElement('span'),name=document.createElement('b'),date=document.createElement('small');name.textContent=r.name||'Umukiriya';date.className='review-date';date.textContent=safeDate(r.createdAt);info.append(name,date);person.append(avatar,info);card.append(stars,msg,person);publicReviews.append(card);});}
  if(db){db.collection('reviews').where('status','==','approved').get().then(s=>{const a=s.docs.map(d=>({id:d.id,...d.data()}));a.sort((x,y)=>(y.createdAt?.toMillis?.()||0)-(x.createdAt?.toMillis?.()||0));renderReviews(a);}).catch(e=>{console.error('Review read failed:',e);if(publicReviews)publicReviews.innerHTML='<p class="review-empty">Reviews ntizashoboye kuzana ubu. Ongera ugerageze nyuma.</p>';});}
  else if(publicReviews)publicReviews.innerHTML='<p class="review-empty">Firebase configuration ntiboneka. Nyiri website agomba kugenzura firebase-config.js.</p>';
  reviewForm?.addEventListener('submit',async e=>{e.preventDefault();if(!db){reviewStatus.textContent='Firebase ntiraboneka. Ongera ugerageze nyuma.';reviewStatus.className='form-status error';return;}reviewSubmit.disabled=true;reviewStatus.textContent='Turimo kohereza review yawe...';reviewStatus.className='form-status';try{const name=$('reviewName').value.trim(),message=$('reviewMessage').value.trim(),rating=Number(reviewForm.querySelector('input[name="rating"]:checked')?.value);if(name.length<2||message.length<5||![1,2,3,4,5].includes(rating))throw new Error('Uzuza izina, ubutumwa nibura inyuguti 5, n’amanota yawe.');await db.collection('reviews').add({name,message,rating,status:'pending',createdAt:firebase.firestore.FieldValue.serverTimestamp()});reviewForm.reset();updateRatingStars();reviewStatus.textContent='Murakoze! Review yawe yakiriwe kandi izagaragara nyuma yo kuyigenzura.';reviewStatus.classList.add('success');}catch(err){console.error('Review submit failed:',err);reviewStatus.textContent=err.message||'Habaye ikibazo. Ongera ugerageze.';reviewStatus.classList.add('error');}finally{reviewSubmit.disabled=false;}});


  // Service catalogue and package cards pre-select the requested item in the booking form.
  document.querySelectorAll('[data-booking-service]').forEach(button=>button.addEventListener('click',()=>{
    const select=$('bookingService');
    if(select){select.value=button.dataset.bookingService;select.dispatchEvent(new Event('change',{bubbles:true}));}
    $('booking')?.scrollIntoView({behavior:'smooth',block:'start'});
    window.setTimeout(()=>$('bookingName')?.focus({preventScroll:true}),450);
  }));

  // Online booking. Requests are always pending until the admin confirms them.
  const dateInput=$('bookingDate');if(dateInput){const today=new Date();dateInput.min=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');}
  const bookingForm=$('bookingForm'),bookingStatus=$('bookingStatus'),bookingSubmit=$('bookingSubmit');
  bookingForm?.addEventListener('submit',async e=>{e.preventDefault();if(!db){bookingStatus.textContent='Booking ntiyoherejwe: Firebase ntiboneka.';bookingStatus.className='form-status error';return;}bookingSubmit.disabled=true;bookingStatus.textContent='Turimo kohereza ubusabe...';bookingStatus.className='form-status';try{const data={name:$('bookingName').value.trim(),phone:$('bookingPhone').value.trim(),service:$('bookingService').value,date:$('bookingDate').value,time:$('bookingTime').value||'Flexible',location:$('bookingLocation').value.trim(),details:$('bookingDetails').value.trim(),status:'pending',createdAt:firebase.firestore.FieldValue.serverTimestamp()};if(data.name.length<2||data.phone.length<7||!data.service||!data.date||!data.location)throw new Error('Reba ko wujuje ibisabwa byose.');await db.collection('bookings').add(data);bookingForm.reset();if(dateInput)dateInput.min=new Date().toISOString().slice(0,10);bookingStatus.textContent='Ubusabe bwawe bwoherejwe! QUICK INSTALL izakuvugisha kugira ngo yemeze booking.';bookingStatus.classList.add('success');}catch(err){console.error('Booking submit failed:',err);bookingStatus.textContent=err.message||'Ntibyashobotse kohereza booking. Ongera ugerageze.';bookingStatus.classList.add('error');}finally{bookingSubmit.disabled=false;}});

  // FAQ helper chatbot: local answers only; it does not pretend to be a live human agent.
  const panel=$('chatbotPanel'),launch=$('chatbotLaunch'),messages=$('chatbotMessages');
  function addChat(text,who='bot'){const p=document.createElement('p');p.className=who==='user'?'user-message':'bot-message';p.textContent=text;messages.append(p);messages.scrollTop=messages.scrollHeight;}
  const answers={services:'Dutanga Windows 11/10/7/8.1 na Linux, PC games, drivers, Office na design software, antivirus, coding tools, CCTV, Wi-Fi na computer repair. Reba serivisi zirambuye n’amapackage ku rubuga.',price:'Ibiciro bya packages bisabwa quotation kuko biterwa na model ya PC, software / game, license, ibikoresho n’aho serivisi ikorerwa. Hitamo package mu gice cya Ibiciro na Packages, wohereze booking, tuzagusubiza igiciro mbere yo gutangira.',booking:'Uzuza form ya Online Booking kuri uru rubuga. Ubusabe bujya kuri admin, hanyuma QUICK INSTALL ikakwemeza igihe.',contact:'Duhamagare kuri 0785 334 020 cyangwa utwandikire kuri WhatsApp: https://wa.me/250785334020',location:'Headquarters ya QUICK INSTALL iri i Muhanga, mu Ntara y’Amajyepfo. Dukorera no mu tundi turere tw’u Rwanda bitewe na serivisi n’aho uherereye.'};
  const answersEn={services:'We provide Windows and Linux installation, PC game setup and fixes, device drivers, Office and design software, security tools, coding software, CCTV, Wi-Fi and computer repair. See the full service catalogue and packages on this website.',price:'Package prices are quoted based on the PC model, software or game, licensing, hardware and service location. Choose a package in Pricing and Packages, then submit a booking request for a quote before work begins.',booking:'Complete the Online Booking form on this website. The request goes to the admin and QUICK INSTALL will confirm the appointment.',contact:'Call 0785 334 020 or message us on WhatsApp: https://wa.me/250785334020',location:'Our headquarters is in Muhanga, Southern Province. We serve customers across Rwanda subject to availability; include your location in the booking form.'};
  function answerQuestion(q){const text=q.toLowerCase();let key=text.includes('price')||text.includes('cost')||text.includes('igiciro')||text.includes('faranga')?'price':text.includes('book')||text.includes('booking')||text.includes('appointment')||text.includes('saba')?'booking':text.includes('contact')||text.includes('phone')||text.includes('whatsapp')||text.includes('telefone')?'contact':text.includes('where')||text.includes('location')||text.includes('mukorera')?'location':'services';addChat((language==='en'?answersEn:answers)[key]);}
  launch?.addEventListener('click',()=>{const open=panel.hidden;panel.hidden=!open;launch.setAttribute('aria-expanded',String(open));if(open)$('chatbotInput')?.focus();});$('chatbotClose')?.addEventListener('click',()=>{panel.hidden=true;launch?.setAttribute('aria-expanded','false');});
  document.querySelectorAll('[data-question]').forEach(b=>b.addEventListener('click',()=>{const key=b.dataset.question;addChat(b.textContent,'user');addChat((language==='en'?answersEn:answers)[key]||answers.services);}));
  $('chatbotForm')?.addEventListener('submit',e=>{e.preventDefault();const input=$('chatbotInput'),q=input.value.trim();if(!q)return;addChat(q,'user');answerQuestion(q);input.value='';});
})();
