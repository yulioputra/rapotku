
(function(){
  var reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DEFAULT=["Pendidikan Agama Islam","Pendidikan Pancasila","Bahasa Indonesia","PJOK","Sejarah","Matematika","Bahasa Inggris","RPL","Kewirausahaan","DKV","Bahasa Daerah"];
  var KEY='erapot-v7', nama='', kelas='', editing=false, sortMode='off';
  var items=DEFAULT.map(function(m){return {name:m,score:null}});

  function clean(arr){
    return arr.filter(function(x){return x&&typeof x.name==='string'&&x.name.trim()})
      .map(function(x){return {name:x.name,score:typeof x.score==='number'?x.score:null}});
  }
  try{
    var s=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('erapot-v6')||'null');
    if(s){
      if(typeof s.nama==='string') nama=s.nama;
      if(typeof s.kelas==='string') kelas=s.kelas;
      if(Array.isArray(s.items)) items=clean(s.items);
    } else {
      var old=JSON.parse(localStorage.getItem('erapot-v5')||'null');
      if(old){
        if(typeof old.nama==='string') nama=old.nama;
        if(Array.isArray(old.scores)&&old.scores.length===DEFAULT.length) items=DEFAULT.map(function(m,i){return {name:m,score:typeof old.scores[i]==='number'?old.scores[i]:null}});
      }
    }
  }catch(e){}

  function $(i){return document.getElementById(i)}
  function mk(tag,cls){var e=document.createElement(tag);if(cls)e.className=cls;return e;}
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify({nama:nama,kelas:kelas,items:items.map(function(x){return {name:x.name,score:x.score}})}));}catch(e){}
  }
  function fmt(x){return String(Math.round(x*100)/100).replace('.',',')}
  function pred(n){return n>=90?'A':n>=80?'B':n>=70?'C':'D'}
  function vibe(){try{if(navigator.vibrate)navigator.vibrate(8);}catch(e){}}
  function raf2(f){requestAnimationFrame(function(){requestAnimationFrame(f);});}

  var IC={
    pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>',
    down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m6 6 1 14h10l1-14"/><path d="M10 11v5M14 11v5"/></svg>',
    moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
    sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
  };

  /* ================= tema gelap/terang ================= */
  var html=document.documentElement;
  function iconPop(){var ic=$('mode').firstElementChild;if(ic&&!reduced&&ic.animate)ic.animate([{transform:'rotate(-140deg) scale(.2)',opacity:0},{transform:'none',opacity:1}],{duration:550,easing:'cubic-bezier(.2,.9,.3,1.2)'});}
  function applyTheme(dark){
    html.setAttribute('data-theme',dark?'dark':'light');
    var m=$('mode');m.innerHTML=dark?IC.sun:IC.moon;
    m.setAttribute('aria-label',dark?'Ganti ke mode terang':'Ganti ke mode gelap');
    m.setAttribute('aria-pressed',dark?'true':'false');
  }
  var busy=false;
  function setMode(dark,origin){
    if(busy)return;
    try{localStorage.setItem('erapot-theme',dark?'dark':'light');}catch(e){}
    if(reduced){applyTheme(dark);return;}
    busy=true;html.classList.add('theming');
    var guard=setTimeout(function(){busy=false;html.classList.remove('theming');},2000);
    function done(){clearTimeout(guard);busy=false;html.classList.remove('theming');iconPop();}
    if(document.startViewTransition&&origin&&!html.classList.contains('lite')){
      var x=origin.x,y=origin.y,r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
      var vt=document.startViewTransition(function(){applyTheme(dark);});
      vt.ready.then(function(){
        html.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+r+'px at '+x+'px '+y+'px)']},
          {duration:700,easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'});
      }).catch(function(){});
      vt.finished.then(done,done);
    } else {
      var f=mk('div','fade');f.style.background=getComputedStyle(document.body).backgroundColor;
      document.body.appendChild(f);applyTheme(dark);
      var end=function(){f.remove();done();};
      if(f.animate){var a=f.animate([{opacity:1},{opacity:0}],{duration:520,easing:'ease-out',fill:'forwards'});a.onfinish=end;}else end();
    }
  }
  applyTheme(html.getAttribute('data-theme')==='dark');
  $('mode').addEventListener('click',function(){
    var b=this.getBoundingClientRect();
    setMode(html.getAttribute('data-theme')!=='dark',{x:b.left+b.width/2,y:b.top+b.height/2});
  });

  $('nama').value=nama; $('kelas').value=kelas;
  $('nama').addEventListener('input',function(){nama=this.value;save();syncMiniText();});
  $('kelas').addEventListener('input',function(){kelas=this.value;save();});

  /* ================= angka berhitung naik ================= */
  var shown={};
  function setNum(ids,val,asInt){
    ids.forEach(function(id){
      var el=$(id), from=shown[id]==null?0:shown[id];
      shown[id]=val;
      if(!reduced&&el.animate&&from!==val&&val!=null)el.animate([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:340,easing:'ease-out'});
      cancelAnimationFrame(el._raf);
      if(val==null){el.textContent='–';return;}
      if(reduced||from===val){el.textContent=fmt(val);return;}
      var t0=performance.now(),d=750;
      (function step(t){
        var k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3),v=from+(val-from)*e;
        if(k<1){el.textContent=asInt?String(Math.round(v)):fmt(v);el._raf=requestAnimationFrame(step);}
        else el.textContent=fmt(val);
      })(t0);
    });
  }

  /* ================= daftar ================= */
  var list=$('list'), viewRows=[];

  function paintRow(it,e,pop){
    var n=it.score, p=n==null?'':pred(n);
    e.fill.style.width=n==null?'0%':n+'%';
    e.fill.className=(n!=null&&n<75)?'low':'';
    e.chip.textContent=p;e.chip.className='chip'+(n==null?'':' on '+p);if(e.chip.parentNode)e.chip.parentNode.dataset.g=p;
    if(pop&&p&&p!==e.last&&!reduced&&e.chip.animate)
      e.chip.animate([{transform:'scale(.3)'},{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.3,1.4,.5,1)'});
    e.last=p;
  }
  function shake(el){
    if(reduced||!el.animate)return;
    el.animate([{transform:'translateX(0)'},{transform:'translateX(-7px)'},{transform:'translateX(7px)'},{transform:'translateX(-4px)'},{transform:'translateX(0)'}],{duration:320});
  }

  function renderView(){
    viewRows=[];
    if(!items.length){
      var li0=mk('li','empty');
      li0.textContent='Belum ada mapel. Ketuk "Edit mapel" di atas untuk menambah.';
      list.appendChild(li0);return;
    }
    sortedItems().forEach(function(it,idx){
      var li=mk('li','row');li._it=it;
      var nm=mk('div','nm'), b=mk('b');b.textContent=it.name;
      var bar=mk('div','bar'), fill=mk('i');bar.appendChild(fill);
      nm.appendChild(b);nm.appendChild(bar);
      var inp=mk('input','sc');inp.type='number';inp.min=0;inp.max=100;inp.step='any';inp.inputMode='decimal';
      inp.placeholder='–';inp.setAttribute('aria-label','Nilai '+it.name);
      inp.setAttribute('enterkeyhint',idx<items.length-1?'next':'done');
      inp.value=it.score==null?'':it.score;
      var chip=mk('div','chip');
      var e={fill:fill,chip:chip,last:''};
      li.addEventListener('click',function(ev){if(ev.target!==inp)inp.focus();});
      inp.addEventListener('focus',function(){
        try{inp.select();}catch(x){}
        setTimeout(function(){inp.scrollIntoView({block:'center',behavior:reduced?'auto':'smooth'});},280);
      });
      inp.addEventListener('input',function(){
        if(inp.value===''){it.score=null;}
        else{
          var n=parseFloat(inp.value); if(isNaN(n))return;
          if(n>100){n=100;inp.value=100;shake(inp);vibe();}
          if(n<0){n=0;inp.value=0;shake(inp);vibe();}
          it.score=n;
        }
        save();paintRow(it,e,true);stats();
      });
      inp.addEventListener('keydown',function(ev){
        if(ev.key==='Enter'){ev.preventDefault();var nx=viewRows[idx+1];if(nx)nx.inp.focus();else inp.blur();}
      });
      li.appendChild(nm);li.appendChild(inp);li.appendChild(chip);
      list.appendChild(li);
      viewRows.push({it:it,inp:inp,e:e});
    });
    raf2(function(){viewRows.forEach(function(r){paintRow(r.it,r.e,false);});});
  }
  function refreshView(){
    viewRows.forEach(function(r){r.inp.value=r.it.score==null?'':r.it.score;paintRow(r.it,r.e,true);});
  }

  /* animasi baris: menutup / membuka (tinggi) */
  function collapse(li,cb){
    if(reduced||!li.animate){cb&&cb();return;}
    var h=li.offsetHeight;li.style.overflow='hidden';li.style.pointerEvents='none';
    var a=li.animate([
      {height:h+'px',opacity:getComputedStyle(li).opacity,marginBottom:'0px',transform:getComputedStyle(li).transform==='none'?'scale(1)':getComputedStyle(li).transform},
      {height:'0px',opacity:0,marginBottom:'-8px',transform:li.dataset.sw?'translateX(-110%)':'scale(.94)',paddingTop:'0px',paddingBottom:'0px',borderTopWidth:'0px',borderBottomWidth:'0px'}
    ],{duration:340,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
    a.onfinish=function(){cb&&cb();};
  }
  function expand(li){
    if(reduced||!li||!li.animate)return;
    var h=li.offsetHeight;li.style.overflow='hidden';
    var a=li.animate([
      {height:'0px',opacity:0,marginBottom:'-8px',transform:'scale(.94)',paddingTop:'0px',paddingBottom:'0px'},
      {height:h+'px',opacity:1,marginBottom:'0px',transform:'scale(1)'}
    ],{duration:420,easing:'cubic-bezier(.2,.9,.3,1.05)'});
    a.onfinish=function(){li.style.overflow='';};
  }
  function findLi(it){
    var c=list.children;for(var i=0;i<c.length;i++){if(c[i]._it===it)return c[i];}return null;
  }
  function rects(){
    var m=new Map();
    Array.prototype.forEach.call(list.children,function(li){if(li._it)m.set(li._it,li.getBoundingClientRect().top);});
    return m;
  }
  function flip(before){
    if(reduced)return;
    Array.prototype.forEach.call(list.children,function(li){
      if(!li._it||!li.animate)return;
      var o=before.get(li._it);if(o==null)return;
      var d=o-li.getBoundingClientRect().top;
      if(d)li.animate([{transform:'translateY('+d+'px)'},{transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.9,.3,1)'});
    });
  }

  function move(it,dir){
    var k=items.indexOf(it), j=k+dir;
    if(k<0||j<0||j>=items.length)return;
    var before=rects();
    items.splice(k,1);items.splice(j,0,it);save();vibe();
    render({});flip(before);
    var li=findLi(it);
    if(li){var bs=li.querySelectorAll('.mv button');var b=bs[dir<0?0:1];if(b.disabled)b=bs[dir<0?1:0];b.focus({preventScroll:true});}
  }

  function renderEdit(){
    items.forEach(function(it,idx){
      var li=mk('li','row edit');li._it=it;
      var mv=mk('div','mv');
      var up=mk('button');up.type='button';up.innerHTML=IC.up;up.setAttribute('aria-label','Naikkan');up.disabled=idx===0;
      var dn=mk('button');dn.type='button';dn.innerHTML=IC.down;dn.setAttribute('aria-label','Turunkan');dn.disabled=idx===items.length-1;
      up.addEventListener('click',function(){move(it,-1);});
      dn.addEventListener('click',function(){move(it,1);});
      mv.appendChild(up);mv.appendChild(dn);

      var ni=mk('input','nin');ni.type='text';ni.maxLength=40;ni.value=it.name;ni.placeholder='Nama mapel';
      ni.setAttribute('aria-label','Nama mapel');ni.autocomplete='off';
      ni.addEventListener('input',function(){if(ni.value.trim()){it.name=ni.value;it.isNew=false;save();}});
      ni.addEventListener('blur',function(){if(!ni.value.trim()&&!it.isNew)ni.value=it.name;});
      ni.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();ni.blur();}});

      var del=mk('button','del');del.type='button';del.innerHTML=IC.trash;del.setAttribute('aria-label','Hapus mapel');
      del.addEventListener('click',function(){
        if(li._busy)return;li._busy=true;vibe();
        var k=items.indexOf(it);if(k<0)return;
        var label=it.name.trim()||'Mapel';
        collapse(li,function(){
          var kk=items.indexOf(it);if(kk>-1)items.splice(kk,1);
          save();render({});
        });
        showToast('"'+label+'" dihapus','Urungkan',function(){
          items.splice(Math.min(k,items.length),0,it);save();render({});
          expand(findLi(it));
        });
      });
      li.appendChild(mv);li.appendChild(ni);li.appendChild(del);
      var sx=0,sy=0,dx=0,dr=false,lk=false,arm=false;
      li.addEventListener('pointerdown',function(e){if(e.target.closest('button')||e.button>0)return;sx=e.clientX;sy=e.clientY;dx=0;dr=true;lk=false;arm=false;});
      li.addEventListener('pointermove',function(e){
        if(!dr)return;var mx=e.clientX-sx,my=e.clientY-sy;
        if(!lk){if(Math.abs(my)>10){dr=false;return;}if(Math.abs(mx)>10){lk=true;try{li.setPointerCapture(e.pointerId);}catch(x){}}else return;}
        dx=Math.min(0,mx);li.style.transform='translateX('+dx+'px)';li.style.opacity=String(Math.max(.3,1+dx/320));
        var a=dx<-100;if(a!==arm){arm=a;li.classList.toggle('arm',a);if(a)vibe();}
      });
      function endSw(){
        if(!dr)return;dr=false;
        if(lk&&dx<-100){li.dataset.sw=1;del.click();return;}
        li.classList.remove('arm');li.style.transition='transform .4s cubic-bezier(.2,.9,.3,1.2),opacity .3s';li.style.transform='';li.style.opacity='';
        setTimeout(function(){li.style.transition='';},420);
      }
      li.addEventListener('pointerup',endSw);li.addEventListener('pointercancel',endSw);
      list.appendChild(li);
    });
    var la=mk('li'), add=mk('button','addrow');add.type='button';add.innerHTML=IC.plus+'<span>Tambah mapel</span>';
    add.addEventListener('click',function(){
      var it={name:'',score:null,isNew:true};items.push(it);vibe();
      render({});
      var li=findLi(it);expand(li);
      var ni=li&&li.querySelector('.nin');
      if(ni){ni.focus({preventScroll:true});setTimeout(function(){ni.scrollIntoView({block:'center',behavior:reduced?'auto':'smooth'});},120);}
    });
    la.appendChild(add);list.appendChild(la);
  }

  function setEditButton(){
    var b=$('edt');
    b.className='pill'+(editing?' on':'');
    b.innerHTML='<span class="pc">'+(editing?IC.ok+'<span>Selesai</span>':IC.pen+'<span>Edit mapel</span>')+'</span>';
    b.setAttribute('aria-pressed',editing?'true':'false');
  }

  function render(opt){
    opt=opt||{};
    list.innerHTML='';
    list.classList.toggle('stagger',!!opt.anim&&!reduced);
    document.body.classList.toggle('editing',editing);
    $('hint').hidden=!editing;
    setEditButton();
    if(editing)renderEdit();else renderView();
    Array.prototype.forEach.call(list.children,function(li,i){li.style.setProperty('--i',Math.min(i,12));});
    if(!opt.noStats)stats();
    syncMini();
  }

  /* ================= ringkasan ================= */
  function stats(){
    var sum=0,cnt=0,total=0;
    items.forEach(function(it){
      if(!it.name.trim())return;
      total++;
      if(it.score!=null){sum+=it.score;cnt++;}
    });
    var a=cnt?sum/cnt:null;
    setNum(['avg','ravg','mavg'],a,false);
    setNum(['sum'],cnt?sum:null,true);
    $('fg').style.strokeDashoffset=276.46*(1-(cnt?a/100:0));
    $('cnt').textContent=total+' mapel · '+cnt+' terisi';
    var pct=total?cnt/total*100:0;
    $('progi').style.width=pct+'%';$('mpi').style.width=pct+'%';
    $('mcnt').textContent=cnt+' dari '+total+' mapel terisi';
    syncMiniText();great(a);chartUpd(cnt);
  }
  function syncMiniText(){$('mnm').textContent=nama.trim()||'Rata-rata nilai';}

  /* bar kecil muncul waktu hero ke-scroll */
  var heroVisible=true;
  function syncMini(){
    var show=!heroVisible&&!editing;
    $('mini').classList.toggle('show',show);
    $('mini').setAttribute('aria-hidden',show?'false':'true');
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){heroVisible=es[0].isIntersecting;syncMini();},{threshold:0,rootMargin:'-30px 0px 0px 0px'}).observe($('hero'));
  }

  /* ================= toast + urungkan ================= */
  var toastEl=$('toast'), tt;
  function showToast(msg,label,act){
    clearTimeout(tt);toastEl.innerHTML='';
    var sp=mk('span');sp.textContent=msg;toastEl.appendChild(sp);
    if(label){
      var bt=mk('button');bt.type='button';bt.textContent=label;
      bt.addEventListener('click',function(){hideToast();act&&act();});
      toastEl.appendChild(bt);
    }
    toastEl.classList.remove('show');void toastEl.offsetWidth;toastEl.classList.add('show');
    tt=setTimeout(hideToast,5500);
  }
  function hideToast(){toastEl.classList.remove('show');}

  /* ================= tombol ================= */
  $('edt').addEventListener('click',function(){
    if(editing){
      items=items.filter(function(x){return x.name.trim()});
      items.forEach(function(x){delete x.isNew});
      save();
    }
    editing=!editing;hideToast();
    render({anim:true});
    $('sec').scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'});
  });

  $('reset').addEventListener('click',function(){
    var snap=items.map(function(x){return x.score});
    if(snap.every(function(v){return v==null}))return;
    items.forEach(function(it){it.score=null});save();vibe();
    refreshView();stats();
    showToast('Semua nilai dikosongkan','Urungkan',function(){
      items.forEach(function(it,i){it.score=snap[i]==null?null:snap[i]});save();refreshView();stats();
    });
  });

  /* ================= ripple, parallax, confetti ================= */
  document.addEventListener('pointerdown',function(e){
    var b=e.target.closest&&e.target.closest('.btn,.pill,.mode,.addrow');if(!b||reduced)return;
    var r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,sp=mk('span','rip');
    sp.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';
    b.appendChild(sp);sp.addEventListener('animationend',function(){sp.remove();});
  });
  var ringEl=document.querySelector('.ring'),px=false;
  if(!reduced)addEventListener('scroll',function(){
    if(px)return;px=true;requestAnimationFrame(function(){px=false;var y=Math.max(0,scrollY);
      ringEl.style.transform='translateY('+Math.min(y*.18,40)+'px) scale('+(1-Math.min(y/1500,.15))+')';});
  },{passive:true});
  var wasGreat=false;
  function great(a){var g=a!=null&&a>=90;ringEl.classList.toggle('great',g);wasGreat=g;}
  function confetti(){
    var cv=$('cf'),c=cv.getContext('2d');cv.width=innerWidth;cv.height=innerHeight;
    var cols=['#f4b942','#3ed1b8','#fff','#ff8f80','#8ab4ff'],P=[],i;
    for(i=0;i<90;i++)P.push({x:innerWidth/2,y:innerHeight*.3,vx:(Math.random()-.5)*14,vy:-Math.random()*13-3,s:5+Math.random()*6,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[i%5]});
    var t0=performance.now();
    (function f(t){
      c.clearRect(0,0,cv.width,cv.height);var k=(t-t0)/2200;if(k>=1)return;
      P.forEach(function(p){p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;c.save();c.globalAlpha=1-k;c.translate(p.x,p.y);c.rotate(p.r);c.fillStyle=p.c;c.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6);c.restore();});
      requestAnimationFrame(f);
    })(t0);
  }

  /* ================= kartu rapor ================= */
  var TH=[{n:'Hijau',a:'#0a4f45',b:'#12a48c'},{n:'Emas',a:'#6b4e0a',b:'#f4b942',c:'#fff'},{n:'Samudra',a:'#0b2545',b:'#3a86c8'},{n:'Mentari',a:'#b8481f',b:'#f4b942',c:'#fff'},{n:'Gelap',a:'#0b1412',b:'#27483f'}];
  var QS=['Terus semangat belajar!','Bangga sama diri sendiri','Usaha tidak mengkhianati hasil','Satu langkah lebih maju'];
  var cardTh=0,cardQ=QS[0],cardSm=true;
  function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
  function fit(c,t,w){if(c.measureText(t).width<=w)return t;while(t.length>1&&c.measureText(t+'…').width>w)t=t.slice(0,-1);return t+'…';}
  function wrap(c,t,x,y,w,lh,max){var ws=t.split(' '),ln='',n=0,i,x2;for(i=0;i<ws.length;i++){x2=ln?ln+' '+ws[i]:ws[i];if(c.measureText(x2).width>w&&ln){c.fillText(ln,x,y+n*lh);ln=ws[i];if(++n>=max)return;}else ln=x2;}c.fillText(ln,x,y+n*lh);}
  function avgNow(){var s=0,n=0;items.forEach(function(it){if(it.name.trim()&&it.score!=null){s+=it.score;n++;}});return n?s/n:null;}
  function drawCard(){
    var c=$('cv').getContext('2d'),T=TH[cardTh],W=1080,H=1350,a=avgNow(),F=' Nunito,sans-serif';
    var g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,T.a);g.addColorStop(1,T.b);c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(255,255,255,.08)';c.beginPath();c.arc(960,110,280,0,7);c.fill();c.beginPath();c.arc(60,1260,320,0,7);c.fill();
    c.textAlign='left';c.fillStyle='#f4b942';rr(c,70,80,230,64,32);c.fill();
    c.fillStyle='#3a2a00';c.font='900 32px'+F;c.fillText('E-RAPOT',103,124);
    c.fillStyle='#fff';c.font='900 78px'+F;c.fillText(fit(c,nama.trim()||'Namamu',940),70,255);
    c.globalAlpha=.85;c.font='700 40px'+F;c.fillText(kelas.trim()||'Kelas',70,315);c.globalAlpha=1;
    c.lineWidth=36;c.lineCap='round';c.strokeStyle='rgba(255,255,255,.2)';c.beginPath();c.arc(540,590,190,0,7);c.stroke();
    if(a!=null){c.strokeStyle=T.c||'#f4b942';c.beginPath();c.arc(540,590,190,-1.5708,-1.5708+6.2832*a/100);c.stroke();}
    c.textAlign='center';c.fillStyle='#fff';c.font='900 130px'+F;c.fillText(a==null?'–':fmt(a),540,625);
    c.globalAlpha=.85;c.font='700 34px'+F;c.fillText('rata-rata',540,680);c.globalAlpha=1;
    if(a!=null){c.fillStyle=T.c||'#f4b942';c.font='900 46px'+F;c.fillText('Predikat '+pred(a),540,860);}
    if(cardSm){
      c.fillStyle='rgba(255,255,255,.96)';rr(c,70,890,940,270,28);c.fill();
      items.filter(function(x){return x.name.trim()}).slice(0,10).forEach(function(it,i){
        var x=i<5?105:565,y=952+(i%5)*48;
        c.textAlign='left';c.fillStyle='#12302b';c.font='700 30px'+F;c.fillText(fit(c,it.name,320),x,y);
        c.textAlign='right';c.fillStyle=T.a;c.font='900 30px'+F;c.fillText(it.score==null?'–':fmt(it.score),x+370,y);
      });
    }
    c.textAlign='center';c.fillStyle='#fff';c.font=(cardSm?'800 46px':'800 70px')+F;
    wrap(c,cardQ,540,cardSm?1218:980,900,cardSm?54:84,cardSm?2:4);
    c.globalAlpha=.6;c.font='700 26px'+F;
    c.fillText('dibuat dengan E-Rapot oleh Yulio · '+new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}),540,1322);c.globalAlpha=1;
  }
  function redraw(){drawCard();var v=$('cv');if(!reduced&&v.animate)v.animate([{opacity:.4,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.9,.3,1)'});}
  function buildChips(){
    var th=$('thm'),q=$('qchips');th.innerHTML='';q.innerHTML='';
    TH.forEach(function(t,i){var b=mk('button','sw'+(i===cardTh?' on':''));b.type='button';b.style.background='linear-gradient(135deg,'+t.a+','+t.b+')';b.setAttribute('aria-label','Warna '+t.n);b.onclick=function(){cardTh=i;buildChips();redraw();};th.appendChild(b);});
    QS.forEach(function(t){var b=mk('button','qc');b.type='button';b.textContent=t;b.onclick=function(){cardQ=t;$('qt').value=t;redraw();};q.appendChild(b);});
  }
  function openCard(){
    $('qt').value=cardQ;buildChips();$('ov').hidden=false;document.body.style.overflow='hidden';
    (document.fonts&&document.fonts.load?document.fonts.load('900 40px Nunito'):Promise.resolve()).then(drawCard,drawCard);
    raf2(function(){$('ov').classList.add('open');});
  }
  function closeCard(){$('ov').classList.remove('open');document.body.style.overflow='';setTimeout(function(){$('ov').hidden=true;},reduced?0:420);}
  $('kartu').onclick=openCard;$('cls').onclick=closeCard;
  $('ov').addEventListener('click',function(e){if(e.target===this)closeCard();});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('ov').hidden)closeCard();});
  $('qt').oninput=function(){cardQ=this.value;drawCard();};
  $('sm').onchange=function(){cardSm=this.checked;redraw();};
  $('dl').onclick=function(){$('cv').toBlob(function(b){var u=URL.createObjectURL(b),a=mk('a');a.href=u;a.download='kartu-rapor.png';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);showToast('Gambar disimpan');},'image/png');};
  $('shr').onclick=function(){$('cv').toBlob(function(b){var f=new File([b],'kartu-rapor.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:'Kartu E-Rapot'}).catch(function(){});
    else showToast('Bagikan belum didukung di sini, pakai Simpan');},'image/png');};

  var gp=document.querySelector('.grip'),sh=document.querySelector('.sheet'),gy=0,gd=0;
  gp.style.touchAction='none';
  gp.addEventListener('pointerdown',function(e){gy=e.clientY;gd=1;try{gp.setPointerCapture(e.pointerId);}catch(x){}sh.style.transition='none';});
  gp.addEventListener('pointermove',function(e){if(gd)sh.style.transform='translateY('+Math.max(0,e.clientY-gy)+'px)';});
  function gEnd(e){if(!gd)return;gd=0;var d=Math.max(0,e.clientY-gy);sh.style.transition='';sh.style.transform='';if(d>110)closeCard();}
  gp.addEventListener('pointerup',gEnd);gp.addEventListener('pointercancel',gEnd);
  if('IntersectionObserver' in window&&!reduced){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.15});
    document.querySelectorAll('.total,.actions').forEach(function(el){el.classList.add('rv');io.observe(el);});
  }

  function hilo(cnt){
    var hi=null,lo=null,hl=$('hl');
    items.forEach(function(it){if(!it.name.trim()||it.score==null)return;if(!hi||it.score>hi.score)hi=it;if(!lo||it.score<lo.score)lo=it;});
    if(cnt>=2&&hi&&lo&&hi.score!==lo.score){
      hl.innerHTML='';
      [['▲ Tertinggi',hi,'u'],['▼ Terendah',lo,'d']].forEach(function(p){
        var d=mk('div','hp '+p[2]),s=mk('small'),b=mk('b'),v=mk('span');
        s.textContent=p[0];b.textContent=p[1].name;v.textContent=fmt(p[1].score);
        d.appendChild(s);d.appendChild(b);d.appendChild(v);hl.appendChild(d);
      });
      hl.classList.add('on');
    } else hl.classList.remove('on');
  }
  var upb=$('up'),upT=false;upb.innerHTML=IC.up;
  addEventListener('scroll',function(){
    if(upT)return;upT=true;
    requestAnimationFrame(function(){
      upT=false;var m=document.documentElement.scrollHeight-innerHeight;
      upb.classList.toggle('show',scrollY>420);
    });
  },{passive:true});
  upb.addEventListener('click',function(){vibe();scrollTo({top:0,behavior:reduced?'auto':'smooth'});});
  var rb=$('rall'),rt;
  rb.addEventListener('click',function(){
    if(!rb.classList.contains('arm')){
      rb.classList.add('arm');rb.textContent='Yakin? Ketuk lagi untuk reset';vibe();
      rt=setTimeout(function(){rb.classList.remove('arm');rb.textContent='Reset semua data';},3000);return;
    }
    clearTimeout(rt);rb.classList.remove('arm');rb.textContent='Reset semua data';
    var sn={n:nama,k:kelas,i:items.map(function(x){return {name:x.name,score:x.score}})};
    nama='';kelas='';items=DEFAULT.map(function(m){return {name:m,score:null}});
    $('nama').value='';$('kelas').value='';save();vibe();render({anim:true});syncMiniText();
    scrollTo({top:0,behavior:reduced?'auto':'smooth'});
    showToast('Semua data direset','Urungkan',function(){
      nama=sn.n;kelas=sn.k;items=sn.i;$('nama').value=nama;$('kelas').value=kelas;save();render({anim:true});syncMiniText();
    });
  });

  function sortedItems(){
    if(sortMode==='off')return items;
    var a=items.map(function(x,i){return {x:x,i:i};});
    a.sort(function(p,q){var u=p.x.score,v=q.x.score;
      if(u==null&&v==null)return p.i-q.i;if(u==null)return 1;if(v==null)return -1;
      return (sortMode==='desc'?v-u:u-v)||p.i-q.i;});
    return a.map(function(o){return o.x;});
  }
  function buildSort(){
    var el=$('srt'),s=mk('small');el.innerHTML='';s.textContent='Urutkan';el.appendChild(s);
    [['off','Urutan asli'],['desc','Tertinggi'],['asc','Terendah']].forEach(function(p){
      var b=mk('button','sc2'+(sortMode===p[0]?' on':''));b.type='button';b.textContent=p[1];
      b.addEventListener('click',function(){var before=rects();sortMode=p[0];vibe();buildSort();render({noStats:true});flip(before);});
      el.appendChild(b);
    });
  }
  var stsT='';
  function stsUpd(a){
    var t=a==null?'Isi nilai pertamamu ✍️':a<70?'Tetap semangat, kamu pasti bisa 💪':a<80?'Lumayan! Terus tingkatkan 📈':a<90?'Bagus sekali! 🌟':'Luar biasa, pertahankan! 🏆';
    if(t===stsT)return;stsT=t;
    var sp=$('sts').firstElementChild;
    if(reduced||!sp.animate||!sp.textContent){sp.textContent=t;return;}
    var a1=sp.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-8px)'}],{duration:160,fill:'forwards'});
    a1.onfinish=function(){a1.cancel();sp.textContent=t;sp.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.9,.3,1)'});};
  }
  var cgSig='';
  function ab(n){n=n.trim();var w=n.split(/\s+/);if(w.length>1)return w.map(function(x){return x.charAt(0);}).join('').toUpperCase().slice(0,3);return n.length>5?n.slice(0,4):n;}
  function chartUpd(cnt){
    var cg=$('cg'),ns=items.filter(function(x){return x.name.trim();}),sig=ns.map(function(x){return x.name;}).join('|'),rebuilt=false;
    $('cc').classList.toggle('on',cnt>0);
    if(sig!==cgSig){
      cgSig=sig;rebuilt=true;cg.innerHTML='';
      ns.forEach(function(it){var c=mk('div','cb'),v=mk('div','cv'),bw=mk('div','bw'),l=mk('div','cl');l.textContent=ab(it.name);bw.appendChild(mk('i'));c.appendChild(v);c.appendChild(bw);c.appendChild(l);cg.appendChild(c);});
    }
    function upd(){
      Array.prototype.forEach.call(cg.children,function(c,k){
        var it=ns[k],i=c.querySelector('i');if(!it)return;
        c.firstChild.textContent=it.score==null?'':fmt(it.score);
        i.style.transform='scaleY('+(it.score==null?0:it.score/100)+')';
        i.className=(it.score!=null&&it.score<75)?'low':'';
      });
    }
    if(rebuilt)raf2(upd);else upd();
    $('clg').textContent='pudar = di bawah 75';
  }
  buildSort();

  /* ================= mulai ================= */
  render({anim:true,noStats:true});
  raf2(stats);
})();
