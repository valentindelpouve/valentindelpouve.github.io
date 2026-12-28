(function(){
  // Année
  document.getElementById('year').textContent = new Date().getFullYear();

  // Menu mobile
  var header = document.getElementById('header'), toggle = document.getElementById('toggle');
  toggle.addEventListener('click', function(){
    header.classList.toggle('header-show');
    toggle.firstElementChild.className = header.classList.contains('header-show') ? 'bi bi-x' : 'bi bi-list';
  });
  document.querySelectorAll('#navmenu a').forEach(function(a){
    a.addEventListener('click', function(){
      header.classList.remove('header-show'); toggle.firstElementChild.className = 'bi bi-list';
    });
  });

  // Effet machine à écrire
  var items = ['étudiant en R&T','passionné de réseaux','cycliste en club','futur alternant'];
  var el = document.getElementById('typed'), i = 0, j = 0, del = false;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tick(){
    var word = items[i];
    el.textContent = word.slice(0, j);
    if(!del && j === word.length){ del = true; return setTimeout(tick, 1600); }
    if(del && j === 0){ del = false; i = (i+1) % items.length; }
    j += del ? -1 : 1;
    setTimeout(tick, del ? 40 : 80);
  }
  if(el && !reduce){ j = 0; el.textContent = ''; tick(); }

  // Apparition + compteurs + barres
  function count(n){
    var end = +n.dataset.count, t0 = null;
    function step(t){ if(!t0) t0 = t; var p = Math.min((t - t0)/1000, 1); n.textContent = Math.round(p*end); if(p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll('.num').forEach(count);
      e.target.querySelectorAll('.bar > div').forEach(function(b){ b.style.width = b.dataset.w + '%'; });
      io.unobserve(e.target);
    });
  }, {threshold:.15});
  document.querySelectorAll('.reveal').forEach(function(n){ io.observe(n); });

  // Filtres projets
  var filters = document.querySelectorAll('#filters li'), cards = document.querySelectorAll('.card');
  filters.forEach(function(f){
    f.addEventListener('click', function(){
      filters.forEach(function(x){ x.classList.remove('active'); });
      f.classList.add('active');
      var v = f.dataset.f;
      cards.forEach(function(c){
        c.classList.toggle('hide', v !== 'all' && c.dataset.cat.split(' ').indexOf(v) === -1);
      });
    });
  });

  // Lien actif au scroll (page d'accueil) + bouton haut de page
  var links = Array.prototype.slice.call(document.querySelectorAll('#navmenu a'));
  var secs = links.map(function(a){ var id = a.getAttribute('data-section'); return id ? document.getElementById(id) : null; });
  var top = document.getElementById('top');
  var isIndex = document.body.getAttribute('data-page') === 'index';
  function spy(){
    if(isIndex){
      var y = window.scrollY + window.innerHeight/3, cur = 0;
      secs.forEach(function(s, k){ if(s && s.offsetTop <= y) cur = k; });
      links.forEach(function(a, k){ a.classList.toggle('active', k === cur); });
    }
    top.classList.toggle('active', window.scrollY > 300);
  }
  window.addEventListener('scroll', spy, {passive:true}); spy();

  // Formulaire : ouvre le client mail (site statique, pas de serveur)
  var fm = document.getElementById('form'); if(fm) fm.addEventListener('submit', function(e){
    e.preventDefault();
    var n = document.getElementById('name').value, m = document.getElementById('email').value,
        s = document.getElementById('subject').value, b = document.getElementById('message').value;
    var body = b + '\n\n— ' + n + ' (' + m + ')';
    window.location.href = 'mailto:valentin.delpouve@outlook.fr?subject=' + encodeURIComponent(s) + '&body=' + encodeURIComponent(body);
  });

  // ===== V2 =====
  // Barre de progression + lueur du curseur
  var prog = document.getElementById('progress'), glow = document.getElementById('glow');
  window.addEventListener('scroll', function(){
    var h = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.width = (h > 0 ? window.scrollY / h * 100 : 0) + '%';
  }, {passive:true});
  if(window.matchMedia('(hover:hover)').matches){
    window.addEventListener('mousemove', function(e){ glow.style.opacity = 1; glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });
  }

  // Thème clair / sombre
  var themeBtn = document.getElementById('theme');
  function setTheme(t){
    document.body.setAttribute('data-theme', t);
    document.documentElement.style.colorScheme = t;
    themeBtn.firstElementChild.className = t === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
    try{ localStorage.setItem('theme', t); }catch(e){}
  }
  var saved = null; try{ saved = localStorage.getItem('theme'); }catch(e){}
  setTheme(saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeBtn.addEventListener('click', function(){ setTheme(document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); });

  // Réseau de nœuds animé (hero, page d'accueil)
  if(document.getElementById('net')){
  var cv = document.getElementById('net'), ctx = cv.getContext('2d'), nodes = [], mouse = {x:-999,y:-999}, W, H, raf;
  function size(){
    var r = cv.parentElement.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    W = r.width; H = r.height; cv.width = W*d; cv.height = H*d; ctx.setTransform(d,0,0,d,0,0);
    var n = Math.min(90, Math.floor(W*H/16000)); nodes = [];
    for(var k=0;k<n;k++) nodes.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.5,vy:(Math.random()-.5)*.5,r:Math.random()*1.6+1});
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    for(var a=0;a<nodes.length;a++){
      var p = nodes[a]; p.x += p.vx; p.y += p.vy;
      if(p.x<0||p.x>W) p.vx*=-1; if(p.y<0||p.y>H) p.vy*=-1;
      var dm = Math.hypot(p.x-mouse.x,p.y-mouse.y);
      if(dm<140){ p.x += (p.x-mouse.x)/dm*1.2; p.y += (p.y-mouse.y)/dm*1.2; }
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.283); ctx.fillStyle='rgba(123,224,255,.9)'; ctx.fill();
      for(var b=a+1;b<nodes.length;b++){
        var q = nodes[b], d = Math.hypot(p.x-q.x,p.y-q.y);
        if(d<130){ ctx.strokeStyle='rgba(20,157,221,'+(1-d/130)*.55+')'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke(); }
      }
      if(dm<170){ ctx.strokeStyle='rgba(255,255,255,'+(1-dm/170)*.6+')'; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(mouse.x,mouse.y); ctx.stroke(); }
    }
    raf = requestAnimationFrame(draw);
  }
  size();
  window.addEventListener('resize', size);
  var heroEl = document.getElementById('hero');
  heroEl.addEventListener('mousemove', function(e){ var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  heroEl.addEventListener('mouseleave', function(){ mouse.x = mouse.y = -999; });
  if(!reduce){
    new IntersectionObserver(function(en){ if(en[0].isIntersecting){ if(!raf) draw(); } else { cancelAnimationFrame(raf); raf = 0; } }).observe(heroEl);
  } else { draw(); cancelAnimationFrame(raf); }
  }

  // Cartes : inclinaison 3D + spot lumineux
  document.querySelectorAll('.card').forEach(function(c){
    c.addEventListener('mousemove', function(e){
      var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--mx', x+'px'); c.style.setProperty('--my', y+'px');
      if(!reduce){ c.style.transition = 'transform .15s ease-out, box-shadow .35s'; c.style.transitionDelay = '0s'; c.style.transform = 'rotateX('+((y/r.height-.5)*-10)+'deg) rotateY('+((x/r.width-.5)*10)+'deg) translateY(-6px)'; }
    });
    c.addEventListener('mouseleave', function(){ c.style.transition = 'transform .5s ease, box-shadow .35s'; c.style.transform = ''; });
  });
  // Animation d'entrée lors du filtrage
  document.querySelectorAll('#filters li').forEach(function(f){
    f.addEventListener('click', function(){
      document.querySelectorAll('.card:not(.hide)').forEach(function(c){ c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); });
    });
  });

  // Mentions légales (fenêtre modale)
  var lm = document.getElementById('legal-modal'), lo = document.getElementById('legal-open'), lc = document.getElementById('legal-close');
  function openLegal(){
    if(typeof lm.showModal === 'function'){ if(!lm.open) lm.showModal(); } else { lm.setAttribute('open',''); }
    document.body.classList.add('modal-open');
  }
  function closeLegal(){
    if(typeof lm.close === 'function'){ lm.close(); } else { lm.removeAttribute('open'); }
    document.body.classList.remove('modal-open');
  }
  lo.addEventListener('click', function(e){ e.preventDefault(); openLegal(); });
  lc.addEventListener('click', closeLegal);
  lm.addEventListener('click', function(e){ if(e.target === lm) closeLegal(); });
  lm.addEventListener('close', function(){ document.body.classList.remove('modal-open'); });
  if(location.hash === '#mentions-legales') openLegal();

  // Impression du CV
  var pb = document.getElementById('print-cv');
  if(pb) pb.addEventListener('click', function(){ window.print(); });

  // Captures : on masque celles dont le fichier image n'existe pas
  function checkCaps(){
    document.querySelectorAll('.caps').forEach(function(box){
      box.querySelectorAll('img').forEach(function(img){
        if(img.complete && img.naturalWidth === 0){ img.closest('figure').remove(); }
      });
      if(!box.querySelector('figure')) box.remove();
    });
  }
  document.querySelectorAll('.caps img').forEach(function(img){ img.addEventListener('error', checkCaps); });
  window.addEventListener('load', checkCaps);
})();
