(function(){
  // 章節目錄高亮
  var links=[].slice.call(document.querySelectorAll('.toc a'));
  if(links.length && 'IntersectionObserver' in window){
    var map={};links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a;});
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){
          links.forEach(function(a){a.classList.remove('on');});
          var a=map[e.target.id];
          if(a){a.classList.add('on');a.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});}
        }
      });
    },{rootMargin:'-130px 0px -60% 0px'});
    Object.keys(map).forEach(function(id){var s=document.getElementById(id);if(s)io.observe(s);});
  }
  // 回到頂端
  var t=document.querySelector('.totop');
  if(t){
    window.addEventListener('scroll',function(){t.classList.toggle('show',window.scrollY>600);},{passive:true});
    t.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});
  }
  // 勾選與筆記：僅存於本機瀏覽器
  var store=null;
  try{store=window.localStorage;store.setItem('__acp','1');store.removeItem('__acp');}catch(e){store=null;}
  [].slice.call(document.querySelectorAll('[data-key]')).forEach(function(el){
    var k='acp:'+el.getAttribute('data-key');
    if(store){
      try{
        var v=store.getItem(k);
        if(v!==null){ if(el.type==='checkbox'){el.checked=v==='1';} else {el.value=v;} }
      }catch(e){}
    }
    var ev=el.type==='checkbox'?'change':'input';
    el.addEventListener(ev,function(){
      if(!store)return;
      try{store.setItem(k,el.type==='checkbox'?(el.checked?'1':'0'):el.value);}catch(e){}
    });
  });
  // 舊版曾儲存的筆記一律清除（筆記改為不儲存）
  if(store){['fobs-note','fref-1','fref-2','fref-3'].forEach(function(k){try{store.removeItem('acp:'+k);}catch(e){}});}
  [].slice.call(document.querySelectorAll('[data-clear]')).forEach(function(clr){
    clr.addEventListener('click',function(e){
      e.preventDefault();
      var scope=clr.getAttribute('data-clear');
      var box=clr.closest('.card');
      if(box)[].slice.call(box.querySelectorAll('textarea[data-nosave]')).forEach(function(t){t.value='';});
      [].slice.call(document.querySelectorAll('[data-key^="'+scope+'"]')).forEach(function(el){
        if(el.type==='checkbox')el.checked=false;else el.value='';
        if(store){try{store.removeItem('acp:'+el.getAttribute('data-key'));}catch(err){}}
      });
    });
  });
})();
