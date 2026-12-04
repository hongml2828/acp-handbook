(function(){
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var store=null;try{store=window.localStorage;store.setItem('__t','1');store.removeItem('__t');}catch(e){store=null;}
  function sget(k){if(!store)return null;try{return store.getItem(k);}catch(e){return null;}}
  function sset(k,v){if(!store)return;try{if(v===null)store.removeItem(k);else store.setItem(k,v);}catch(e){}}

  /* 閱讀進度與章節高亮 */
  var prog=$('.prog');
  var rail=$$('.rail a');
  function onScroll(){
    var h=document.documentElement, max=h.scrollHeight-h.clientHeight;
    if(prog)prog.style.width=(max>0?(h.scrollTop/max*100):0)+'%';
    var tt=$('.totop'); if(tt)tt.classList.toggle('show',h.scrollTop>700);
    if(rail.length){
      var cur=null;
      rail.forEach(function(a){var s=document.getElementById(a.getAttribute('href').slice(1));if(s&&s.getBoundingClientRect().top<140)cur=a;});
      rail.forEach(function(a){a.classList.toggle('on',a===cur);});
      if(cur&&cur!==onScroll.last){onScroll.last=cur;var w=cur.parentNode;w.scrollTo({left:cur.offsetLeft-w.clientWidth/2+cur.clientWidth/2,behavior:'smooth'});}
    }
  }
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  var tt=$('.totop');if(tt)tt.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});

  /* 分頁切換 */
  $$('.tabs').forEach(function(t){
    var btns=$$('[role=tab]',t), panels=$$('.tabpanel',t);
    btns.forEach(function(b,i){b.addEventListener('click',function(){
      btns.forEach(function(x,j){x.setAttribute('aria-selected',j===i?'true':'false');panels[j].hidden=j!==i;});
    });});
  });

  /* 步驟卡 */
  $$('.stepper').forEach(function(sp){
    var ol=$('.steps',sp), items=$$('li',ol), fill=$('.fill',sp), cnt=$('.cnt',sp);
    function upd(){
      var w=items[0].offsetWidth+10, i=Math.min(items.length-1,Math.round(ol.scrollLeft/w));
      var end=ol.scrollLeft+ol.clientWidth>=ol.scrollWidth-4; if(end)i=items.length-1;
      fill.style.width=((i+1)/items.length*100)+'%'; cnt.textContent=String(i+1).padStart(2,'0')+'/'+String(items.length).padStart(2,'0');
      sp._i=i;
    }
    ol.addEventListener('scroll',upd,{passive:true});upd();
    $$('.sbar button',sp).forEach(function(b){b.addEventListener('click',function(){
      var d=b.getAttribute('data-d')==='1'?1:-1, i=Math.max(0,Math.min(items.length-1,(sp._i||0)+d));
      ol.scrollTo({left:items[i].offsetLeft-ol.offsetLeft-16,behavior:'smooth'});
    });});
  });

  /* 迷思翻卡 */
  $$('.myth').forEach(function(m){m.addEventListener('click',function(){m.setAttribute('aria-expanded',m.getAttribute('aria-expanded')==='true'?'false':'true');});});

  /* 勾選與筆記（僅存本機） */
  function cprog(list){
    var box=list.previousElementSibling; if(!box||!box.classList.contains('cprog'))return;
    var all=$$('input',list), on=all.filter(function(x){return x.checked;}).length;
    $('b',box).style.width=(all.length?on/all.length*100:0)+'%'; $('span',box).textContent=on+' / '+all.length;
  }
  $$('[data-key]').forEach(function(el){
    var k='acp2:'+el.getAttribute('data-key'), v=sget(k);
    if(v!==null){if(el.type==='checkbox')el.checked=v==='1';else el.value=v;}
    el.addEventListener(el.type==='checkbox'?'change':'input',function(){
      sset(k,el.type==='checkbox'?(el.checked?'1':'0'):el.value);
      if(el.type==='checkbox')cprog(el.closest('.check'));
    });
  });
  $$('.check').forEach(cprog);
  if(store){['f2obs-note','f2ref-1','f2ref-2','f2ref-3'].forEach(function(k){sset('acp2:'+k,null);});}
  $$('[data-clear]').forEach(function(b){b.addEventListener('click',function(){
    var p=b.getAttribute('data-clear'), box=b.closest('.blk');
    if(box)$$('textarea[data-nosave]',box).forEach(function(t){t.value='';});
    $$('[data-key^="'+p+'"]').forEach(function(el){if(el.type==='checkbox')el.checked=false;else el.value='';sset('acp2:'+el.getAttribute('data-key'),null);});
    $$('.check').forEach(cprog);
  });});

  /* AD 十格練習 */
  var OPT={0:['—','點選'],1:['1','不接受'],2:['2','限時嘗試'],3:['3','代理人決定'],4:['4','接受']};
  $$('.adgrid').forEach(function(g){
    var cells=$$('.cell',g), fb=$('.adfb',g);
    function feedback(){
      var vals=cells.map(function(c){return +c.getAttribute('data-v');}), done=vals.filter(Boolean).length, out=[];
      if(vals.indexOf(2)>-1)out.push(['warn','選項 2：請確認限時期限；未委任 HCA 就沒有人能提前終止，須執行到所寫的期限。']);
      if(vals.indexOf(3)>-1)out.push(['warn','選項 3：未附醫療委任代理人委任書，系統無法上傳；並確認代理人願意承擔、屆時找得到。']);
      if(done===10&&vals.every(function(v){return v===vals[0];}))out.push(['info','十格都選同一個選項：可以，但請確認意願人逐款理解，不要整批勾選而不解釋。']);
      if(vals.indexOf(1)>-1)out.push(['ok','選項 1：確認他理解「不接受，仍會有緩和醫療」。']);
      fb.innerHTML='<div class="cprog"><i><b style="width:'+(done*10)+'%"></b></i><span>'+done+' / 10</span></div>'+out.map(function(o){return '<div class="co '+o[0]+'"><p>'+o[1]+'</p></div>';}).join('');
    }
    cells.forEach(function(c){c.addEventListener('click',function(){
      var v=(+c.getAttribute('data-v')+1)%5;c.setAttribute('data-v',v);
      $('.o',c).textContent=OPT[v][0];$('.t',c).textContent=OPT[v][1];feedback();
    });});
    var r=$('.adreset',g);if(r)r.addEventListener('click',function(){cells.forEach(function(c){c.setAttribute('data-v',0);$('.o',c).textContent='—';$('.t',c).textContent='點選';});feedback();});
    feedback();
  });

  /* 浮層 */
  function openOv(id){var o=document.getElementById(id);if(!o)return;o.classList.add('open');document.body.style.overflow='hidden';var i=$('input',o);if(i)setTimeout(function(){i.focus();},50);}
  function closeOv(o){o.classList.remove('open');document.body.style.overflow='';}
  $$('.ov').forEach(function(o){o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.x'))closeOv(o);});});
  $$('[data-open]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();openOv(b.getAttribute('data-open'));var q=b.getAttribute('data-q');if(q){var i=$('#q');i.value=q;search(q);}});});
  document.addEventListener('keydown',function(e){
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openOv('ov-search');}
    else if(e.key==='/'&&!/input|textarea/i.test(document.activeElement.tagName)){e.preventDefault();openOv('ov-search');}
    else if(e.key==='Escape'){$$('.ov.open').forEach(closeOv);}
  });
  $$('.ov a[href]').forEach(function(a){a.addEventListener('click',function(){var o=a.closest('.ov');if(o)closeOv(o);});});

  /* 全站搜尋 */
  var IDX=window.ACP_INDEX||[], q=$('#q'), res=$('#sres'), act=-1;
  function esc(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function hl(s,terms){var h=esc(s);terms.forEach(function(t){if(!t)return;h=h.split(esc(t)).join('<mark>'+esc(t)+'</mark>');});return h;}
  function snip(text,t){var i=text.indexOf(t);if(i<0)return text.slice(0,70);var a=Math.max(0,i-22);return (a>0?'…':'')+text.slice(a,a+80);}
  function search(v){
    v=(v||'').trim(); act=-1;
    if(!v){res.innerHTML='<li class="sempty">輸入關鍵字，例如：見證人、選項 2、DNR、轉介</li>';return;}
    var terms=v.split(/\s+/).filter(Boolean), lt=terms.map(function(t){return t.toLowerCase();});
    var hits=IDX.map(function(d){
      var T=d.t.toLowerCase(), X=d.x.toLowerCase(), s=0;
      for(var i=0;i<lt.length;i++){var a=T.indexOf(lt[i])>-1, b=X.indexOf(lt[i])>-1; if(!a&&!b)return null; s+=a?5:1;}
      return {d:d,s:s};
    }).filter(Boolean).sort(function(a,b){return b.s-a.s;}).slice(0,30);
    if(!hits.length){res.innerHTML='<li class="sempty">找不到「'+esc(v)+'」。試試較短的詞，例如「代理人」。</li>';return;}
    res.innerHTML=hits.map(function(h){var d=h.d;return '<li><a href="'+d.u+'"><span class="where">'+esc(d.p)+'</span><b>'+hl(d.t,terms)+'</b><small>'+hl(snip(d.x,terms[0]),terms)+'</small></a></li>';}).join('');
    $$('a',res).forEach(function(a){a.addEventListener('click',function(){var o=a.closest('.ov');if(o)closeOv(o);setTimeout(flash,60);});});
  }
  if(q){q.addEventListener('input',function(){search(q.value);});search('');
    q.addEventListener('keydown',function(e){var L=$$('a',res);if(!L.length)return;
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();act=(act+(e.key==='ArrowDown'?1:-1)+L.length)%L.length;L.forEach(function(a,i){a.classList.toggle('act',i===act);});L[act].scrollIntoView({block:'nearest'});}
      else if(e.key==='Enter'){(L[act>=0?act:0]).click();}
    });}

  /* 錨點閃爍 */
  function flash(){var h=location.hash.slice(1);if(!h)return;var el=document.getElementById(h);if(!el)return;
    var b=el.classList.contains('blk')?el:el.closest('.blk');if(!b)return;b.classList.add('flash');setTimeout(function(){b.classList.remove('flash');},1800);}
  window.addEventListener('hashchange',flash);if(location.hash)setTimeout(flash,300);
})();
