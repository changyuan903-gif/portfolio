(() => {
'use strict';
const $ = (s,p=document)=>p.querySelector(s);
const $$ = (s,p=document)=>Array.from(p.querySelectorAll(s));
const pad = i=>String(i).padStart(2,'0');
const icon = (name='arrow',dir='')=>'<svg class="ic '+dir+'" aria-hidden="true"><use href="#'+name+'"/></svg>';
const src = file=>(window.packed && window.packed[file]) || 'assets/'+file;
const find = id => projects.find(p=>p.id===id);
const asset = (p,i) => src(p.files?.[i] || p.id+'-'+i+'.webp');
const cover = p => p.special?asset(p,p.cover||1):src(p.id+'-cover.webp');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function swipe(el,move,should=()=>true){
  let start,ignoreUntil=0;
  el.addEventListener('touchstart',e=>{
    start=e.touches.length===1&&should()?e.touches[0]:null;
  },{passive:true});
  el.addEventListener('touchend',e=>{
    if(!start||!e.changedTouches.length)return;
    const x=e.changedTouches[0].clientX-start.clientX, y=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(x)>45 && Math.abs(x)>1.6*Math.abs(y)){
      move(x<0?1:-1);ignoreUntil=Date.now()+380;
    }
    start=null;
  },{passive:true});
  el.addEventListener('click',e=>{
    if(Date.now()<ignoreUntil){e.stopImmediatePropagation();e.preventDefault()}
  },true);
}
const menu=$('.menu'),nav=$('#navigation');
function showMenu(flag){
  nav.classList.toggle('shown',flag);
  menu.setAttribute('aria-expanded',String(flag));
  menu.setAttribute('aria-label',flag?'收起导航':'展开导航');
  $('use',menu).setAttribute('href',flag?'#close':'#open-menu');
}
menu.onclick=()=>showMenu(!nav.classList.contains('shown'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))showMenu(false)});
matchMedia('(max-width:740px)').addEventListener('change',()=>showMenu(false));
let raf;
function markLocation(){
  const line=$('.mast').offsetHeight+window.innerHeight*.23;
  const id=['practice','works','resume','home'].find(k=>$('#'+k).getBoundingClientRect().top<=line)||'home';
  $$('a',nav).forEach(el=>{
    if(el.hash==='#'+id)el.setAttribute('aria-current','location');
    else el.removeAttribute('aria-current');
  });
  raf=null;
}
const watch=()=>{if(!raf)raf=requestAnimationFrame(markLocation)};
window.addEventListener('scroll',watch,{passive:true});
window.addEventListener('resize',watch);

const focusLink=$('#focus-img'),label=$('#spot-label'),spotIndex=$('#spot-index');
let slide=0;
function changeSlide(by){
  slide=(slide+by+featured.length)%featured.length;
  const p=find(featured[slide]), image=new Image();
  image.src=asset(p,p.cover||1);image.alt=p.title+'，'+p.images[(p.cover||1)-1];
  image.dataset.item=p.id;image.className='enter';
  focusLink.href=label.href='#work/'+p.id;
  focusLink.setAttribute('aria-label','查看'+p.title+'项目');
  $('strong',label).textContent=p.title;$('span',label).textContent=p.short||p.category;
  spotIndex.textContent=pad(slide+1);
  image.title=p.special?'图片来源：俞思':'';
  focusLink.replaceChildren(image);
}
$('#back').onclick=()=>changeSlide(-1);
$('#forward').onclick=()=>changeSlide(1);
swipe(focusLink,changeSlide);
$('.spot').addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();changeSlide(e.key==='ArrowLeft'?-1:1)}
});

const grid=$('#gallery'),practice=$('#practice-grid'),filters=$('.filters');
const hex=$('.hex'),abilities=$$('g[role=button]',hex);
let fixed=null;
function highlightAbility(group){
  const refs=group?.getAttribute('aria-controls').split(' ')||[];
  abilities.forEach(el=>{
    el.classList.toggle('active',el===group);
    el.setAttribute('aria-pressed',String(el===fixed));
  });
  $$('.activities p').forEach(el=>el.classList.toggle('active',refs.includes(el.id)));
}
abilities.forEach(el=>{
  el.addEventListener('click',()=>{fixed=fixed===el?null:el;highlightAbility(fixed)});
  el.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();el.dispatchEvent(new Event('click'))}
    if(e.key==='Escape'){fixed=null;highlightAbility(null);el.blur()}
  });
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')highlightAbility(el)});
  el.addEventListener('pointerleave',()=>highlightAbility(fixed));
  el.addEventListener('focus',()=>highlightAbility(el));
  el.addEventListener('blur',()=>highlightAbility(fixed));
});
let selected=0;
const cards=projects.map((p,i)=>{
  const a=document.createElement('a');
  a.className='card';a.dataset.item=p.id;a.href='#work/'+p.id;
  a.innerHTML='<span class="frame"><img alt="" width="870" height="615"></span>'+
   '<div class="card-info"><div><h3>'+p.title+'</h3><p>'+p.category+'</p></div>'+icon('arrow','ne')+'</div>';
  if(p.special){
    a.classList.add('special');
    $('.card-info',a).innerHTML='<div><span class="kicker">近期策展　/　'+p.dates+'</span><h3>'+p.title+'</h3><p>'+p.subtitle+'</p><p>'+p.place+'</p><span class="read-more">查看策展项目'+icon('arrow','ne')+'</span></div>';
  }
  const img=$('img',a);if(p.special)img.title='图片来源：俞思';img.loading=i>2?'lazy':'eager';img.src=cover(p);img.alt=p.coverAlt||p.images[(p.cover||1)-1];
  (p.practice||p.special?practice:grid).appendChild(a);
  return a;
});
function filterProjects(n){
  selected=n;
  grid.dataset.filter=n;
  $$('.filters button').forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
  let count=0;
  cards.forEach((a,i)=>{
    if(projects[i].practice||projects[i].special)return;
    const show=!n||projects[i].tags.includes(n);
    a.hidden=!show;
    if(show){
      count++;
      if(!reduced.matches)a.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:280,fill:'backwards',delay:Math.min(5,count-1)*30});
    }
  });

  $('#result').textContent=categories[n]+'，显示 '+count+' 个设计项目';
  watch();
}
categories.forEach((name,i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=name;
  b.setAttribute('aria-pressed',String(i===0));b.onclick=()=>filterProjects(i);filters.appendChild(b);
});

const project=$('#project'), viewer=$('#viewer'),art=$('.full-art');
let big=$('img',art);
const spreads=$('.spreads'),title=$('#project-title');
let current,order=[],pos=0,originalScroll=0,origin=null,originURL='';
// 展板只展示未在页首出现的图文。预览和放大共用同一套原图坐标。
function imageSize(p,i){
  const [w,h]=sizes[p.id][i-1],view=p.boardViews?.[i];
  return [w,typeof view==='number'?h-view:(view?.height||h)];
}
function picture(p,i,full=false){
  const [width,height]=sizes[p.id][i-1],view=p.boardViews?.[i];
  const source=asset(p,i),label=p.images[i-1];
  function photo(alt){
    const img=new Image(width,height);
    img.alt=alt;
    img.loading=full||p.rows[0].includes(i)?'eager':'lazy';
    img.src=source;
    return img;
  }
  if(!view)return photo(label);
  const [,shown]=imageSize(p,i);
  const sheet=document.createElement('span');
  sheet.className='board-view';
  sheet.setAttribute('role','img');
  sheet.setAttribute('aria-label',label);
  sheet.style.setProperty('--ratio',width/shown);
  sheet.style.setProperty('--pixels',width+'px');
  sheet.style.background=view.background||'transparent';
  // 原图区域 x、y、宽、高，随后为在展板中的位置与显示宽度。
  const areas=view.areas||[[0,view,width,shown,0,0]];
  for(const [x,y,w,h,left,top,displayWidth=w] of areas){
    const frame=document.createElement('span'),img=photo('');
    frame.style.left=100*left/width+'%';
    frame.style.top=100*top/shown+'%';
    frame.style.width=100*displayWidth/width+'%';
    frame.style.height=100*h*displayWidth/w/shown+'%';
    img.style.width=100*width/w+'%';
    img.style.height=100*height/h+'%';
    img.style.left=-100*x/w+'%';
    img.style.top=-100*y/h+'%';
    frame.append(img);
    sheet.append(frame);
  }
  return sheet;
}
function fig(p,i){
  const b=document.createElement('button');
  b.type='button';b.setAttribute('aria-label','放大查看，'+p.images[i-1]);
  b.appendChild(picture(p,i));b.onclick=()=>openImage(i);
  return b;
}
// 插画先显示静帧。只有点播时才给播放器加载当前视频。
const cinema=$('#cinema'),film=$('video',cinema),filmError=$('[role=status]',cinema);
let filmIndex=0,filmURL='';
function filmGallery(p){
  const section=document.createElement('section');
  section.className='film-gallery';
  section.setAttribute('aria-labelledby','motion-title');
  section.innerHTML='<div class="film-heading"><h3 id="motion-title">动态插画</h3></div><div class="film-grid"></div>';
  p.films.forEach(({id,name,seconds},i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.setAttribute('aria-label','播放'+name+'，'+seconds+'秒');
    b.setAttribute('aria-haspopup','dialog');
    b.title=name;
    b.onclick=()=>playFilm(i);
    if(id==='story'){
      b.className='film-collection';
      b.innerHTML='<span class="play-sign" aria-hidden="true"></span>其其格系列连播 <span>00:'+pad(seconds)+'</span>';
      $('.film-heading',section).append(b);
    }else{
      const poster=new Image(720,720);
      poster.loading='lazy';poster.alt=name;poster.src=src('saqi-film-'+id+'.webp');
      b.className='film-tile';
      b.append(poster);
      b.insertAdjacentHTML('beforeend','<span class="play-sign" aria-hidden="true"></span>');
      $('.film-grid',section).append(b);
    }
  });
  return section;
}
function releaseFilm(){
  film.pause();
  film.removeAttribute('src');
  film.removeAttribute('poster');
  film.load();
  if(filmURL)URL.revokeObjectURL(filmURL);
  filmURL='';
}
function playFilm(index){
  const list=current.films;
  filmIndex=(index+list.length)%list.length;
  const {id,name}=list[filmIndex];
  releaseFilm();
  filmError.hidden=true;
  $('#film-title').textContent=name;
  $('#film-count').textContent=pad(filmIndex+1)+' / '+pad(list.length);
  film.poster=src('saqi-film-'+id+'.webp');
  const file=src('saqi-film-'+id+'.mp4');
  if(file.startsWith('data:')){
    const encoded=file.slice(file.indexOf(',')+1);
    const bytes=Uint8Array.fromBase64 ? Uint8Array.fromBase64(encoded) : Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
    filmURL=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
  }
  film.src=filmURL||file;
  if(!cinema.open)cinema.showModal();
  film.play().catch(e=>{
    if(e.name==='AbortError'||!cinema.open)return;
    filmError.textContent=e.name==='NotAllowedError'?'请按播放键开始观看':'视频暂时无法播放';
    filmError.hidden=false;
  });
}
film.onplaying=()=>{filmError.hidden=true};
$('.viewer-tools button',cinema).onclick=()=>cinema.close();
$('.film-stage',cinema).onclick=e=>{if(e.target===e.currentTarget)cinema.close()};
$$('.viewer-nav button',cinema).forEach((button,i)=>button.onclick=()=>playFilm(filmIndex+(i?1:-1)));
cinema.onkeydown=e=>{
  if(e.target===film)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    playFilm(filmIndex+(e.key==='ArrowLeft'?-1:1));
  }
};
cinema.onclose=()=>{if(!cinema.open)releaseFilm()};
window.addEventListener('pagehide',()=>{if(cinema.open)cinema.close()});
function addCaseSections(p) {
  const sections=p.chapters;
  const bar=document.createElement('nav');
  bar.className='case-nav';
  bar.setAttribute('aria-label','项目章节');
  const anchors=[];
  const links=[];
  let active=-1;
  sections.forEach((item,i)=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.innerHTML='<span>'+pad(i+1)+'</span>'+item.nav;
    btn.onclick=()=>{
      const target=anchors[i];
      const y=target.getBoundingClientRect().top+project.scrollTop-$('.project-bar').offsetHeight-bar.offsetHeight-20;
      project.scrollTo({top:y,behavior:reduced.matches?'instant':'smooth'});
    };
    bar.appendChild(btn);links.push(btn);
  });
  spreads.before(bar);
  function track(){
    const line=$('.project-bar').offsetHeight+bar.offsetHeight+40;
    let i=0;
    anchors.forEach((a,k)=>{if(a.getBoundingClientRect().top<=line)i=k});
    if(i===active)return;
    links.forEach((a,k)=>{if(k===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
    active=i;
  }
  project.onscroll=track;
  return {anchors,track}
}
function insertChapter(p,index,opening,chapters){
  if(!chapters)return;
  const chapter=p.chapters.find(c=>c.row===index);
  if(chapter){
    if(index===0)chapters.anchors.push(opening);
    else{
      const titleBlock=document.createElement('div');
      titleBlock.className='case-heading';
      titleBlock.innerHTML='<div><span>'+pad(chapters.anchors.length+1)+'　'+chapter.nav+'</span><h3>'+chapter.title+'</h3></div><p>'+chapter.text+'</p>';
      spreads.appendChild(titleBlock);
      chapters.anchors.push(titleBlock);
    }
  }
  if(p.subheads?.[index]){
    const caption=document.createElement('h4');
    caption.textContent=p.subheads[index];
    caption.className='case-subhead';
    spreads.appendChild(caption);
  }
  if(p.wideRows?.includes(index))opening.classList.add('readable');
  if(p.screenRows?.includes(index))opening.classList.add('screens');
}
function showProject(p){
  if(!project.open){
    originalScroll=scrollY;origin=document.activeElement;
    originURL=history.state?.from||'#works';
  }
  current=p;order=p.rows.flat();
  project.dataset.item=p.id;
  title.textContent=p.title;
  if(p.wordmark){
    const mark=new Image(1280,407);
    mark.src=src(p.wordmark);mark.alt='';
    const text=document.createElement('span');
    text.className='sr';text.textContent=p.title;
    title.replaceChildren(text,mark);
  }
  $('#project-kind').textContent=(p.practice?'实习项目  /  ':'')+(p.kind||p.category);
  $('#project-text').textContent=p.intro;
  const credits=$('.credits');
  credits.replaceChildren();
  if(p.special){
    $('#project-kind').textContent=p.category+'  /  '+p.dates;
    title.insertAdjacentHTML('beforeend','<small>'+p.subtitle+'</small>');
    $('#project-text').insertAdjacentHTML('beforeend','<span class="place">'+p.place+'</span>');
    credits.innerHTML='<span>图片来源　俞思</span><a target="_blank" rel="noopener noreferrer" href="'+p.source+'">阅读「我们的理想岛」展览原文 '+icon('arrow','ne')+'</a>';
  }
  const group=projects.filter(it=>!!(it.practice||it.special)===!!(p.practice||p.special));
  $('#project-cue').textContent=(p.practice||p.special?'设计实践':'个人创作')+'　'+pad(group.indexOf(p)+1)+' / '+pad(group.length);
  project.onscroll=null;
  $('.case-nav',project)?.remove();
  $('.project-title .glyphs',project)?.remove();
  spreads.replaceChildren();
  const chapters=p.chapters?addCaseSections(p):null;
  for(const [rowIndex,row] of p.rows.entries()){
    const line=document.createElement('div');
    line.className='spread';
    line.dataset.count=String(row.length);
    if(p.boardsAt!=null && rowIndex>=p.boardsAt)line.classList.add('boards');
    if (p.id==='bell' && rowIndex===1) line.classList.add('triptych');
    if (p.id==='taosu' && rowIndex===1) line.classList.add('patterns');
    insertChapter(p,rowIndex,line,chapters);
    if (p.openingLayout && row===p.rows[0]) line.classList.add(p.openingLayout);
    const ratio=row.map(i=>{const [w,h]=imageSize(p,i);return w/h});
    line.style.setProperty('--n',row.length);
    line.dataset.wide=String(row.length===2 && (ratio.some(v=>v>=1.15)||Math.max(...ratio)/Math.min(...ratio)>1.8));
    line.style.setProperty('--columns',ratio.map(r=>r+'fr').join(' '));
    row.forEach((i,idx)=>{
      const btn=fig(p,i);
      if(row.length===1&&ratio[idx]<.95)btn.classList.add('tall');
      if(line.classList.contains('screens')){
        const caption=document.createElement('span');
        caption.className='screen-name';
        caption.textContent=p.images[i-1];
        btn.appendChild(caption);
      }
      line.appendChild(btn)
    });
    if(p.id==='rice' && rowIndex===1)spreads.append($('#rice-study').content.cloneNode(true));
    if(p.id==='hongyan' && rowIndex===2)line.classList.add('dance-study');
    if(p.films && rowIndex===p.filmsAt){
      const products=document.createElement('h3');
      products.className='product-heading';
      products.textContent='文创应用';
      spreads.append(filmGallery(p),products);
    }
    if(p.id==='hongyan' && rowIndex===0){
      line.classList.add('glyphs');
      $('.project-title',project).append(line);
    }else spreads.appendChild(line);
  }
  if(p.chapters){
    let section;
    for(const element of Array.from(spreads.children)){
      if(!section || element.classList.contains('case-heading')){
        section=document.createElement('section');
        section.className='chapter';
        spreads.appendChild(section);
      }
      section.appendChild(element);
    }
    for(const [i,section] of Array.from(spreads.children).entries()){
      section.setAttribute('aria-label',p.chapters[i].nav);
    }
  }
  const chosen=projects.filter(it=>!selected||it.tags.includes(selected));
  const list=(!p.practice&&!p.special&&selected&&chosen.length>1&&chosen.includes(p))?chosen:group;
  const n=list.indexOf(p);
  for(const d of [-1,1]){
    const next=list[(n+d+list.length)%list.length];
    const a=$(d<0?'.prev':'.next',project);a.href='#work/'+next.id;
    a.innerHTML='<span>'+(d<0?icon('arrow','left')+'上一个项目':'下一个项目'+icon())+'</span><b>'+next.title+'</b>';
  }
  if(!project.open)project.showModal();
  project.scrollTop=0;chapters?.track();$('.exit',project).focus({preventScroll:true});
}
function restore(){
  if(viewer.open)viewer.close();
  if(project.open){
    project.close();window.scrollTo({top:originalScroll,behavior:'instant'});
    if(origin?.isConnected)origin.focus({preventScroll:true});
  }
  watch();
}
function route(){
  const id=location.hash.startsWith('#work/')?location.hash.slice(6):null;
  if(cinema.open)cinema.close();
  if(viewer.open)viewer.close();
  if(id&&find(id))showProject(find(id));
  else restore();
}
function exitProject(){
  if(history.state?.detail)history.back();
  else{
    history.replaceState(null,'',originURL||'#works');restore();
    $(current.practice||current.special?'#practice':'#works').scrollIntoView({behavior:'instant'});
  }
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#work/"]');
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
  e.preventDefault();
  if(project.open)history.replaceState(history.state,'',a.hash);
  else{
    a.focus({preventScroll:true});
    history.pushState({detail:true,from:location.hash||'#home'},'',a.hash);
  }
  route();
});
window.addEventListener('popstate',route);
window.addEventListener('hashchange',()=>{
  if(!project.open && location.hash.startsWith('#work/'))route();
});
$$('.exit',project).forEach(b=>b.onclick=exitProject);
project.addEventListener('cancel',e=>{e.preventDefault();exitProject()});
function zoom(on,loc){
  art.classList.toggle('big',on);
  $('.magnify').setAttribute('aria-label',on?'缩小图片':'放大图片');
  $('.magnify').setAttribute('aria-pressed',String(on));
  $('.magnify use').setAttribute('href',on?'#zoom-out':'#zoom');
  if(on){
    art.scrollLeft=art.scrollWidth*(loc?.x??.5)-art.clientWidth/2;
    art.scrollTop=art.scrollHeight*(loc?.y??.5)-art.clientHeight/2;
  }else{art.scrollTop=art.scrollLeft=0}
}
function stepImage(d){
  pos=(pos+d+order.length)%order.length;
  const idx=order[pos];
  zoom(false);
  big=picture(current,idx,true);
  art.replaceChildren(big);
  art.classList.toggle('detailed',!!current.images[idx-1].startsWith('设计展板')||(current.id==='bell'&&(idx<=12||idx>=25))||(current.id==='hongyan'&&[3,13].includes(idx)));
  $('#fig-label').textContent=current.images[idx-1];$('#fig-count').textContent=pad(pos+1)+' / '+pad(order.length);
}
function openImage(i){
  pos=order.indexOf(i);
  viewer.showModal();stepImage(0);
}
$('.x',viewer).onclick=()=>viewer.close();
$('.magnify',viewer).onclick=()=>zoom(!art.classList.contains('big'));
art.onclick=e=>{
  if(art.classList.contains('big'))return zoom(false);
  const [iw,ih]=imageSize(current,order[pos]);
  const box=big.getBoundingClientRect(),k=Math.min(box.width/iw,box.height/ih);
  const x=.5+(e.clientX-box.left-box.width/2)/(iw*k);
  const y=.5+(e.clientY-box.top-box.height/2)/(ih*k);
  if(x<0||x>1||y<0||y>1)viewer.close();
  else zoom(true,{x,y});
};
swipe(art,stepImage,()=>!art.classList.contains('big'));
$$('.viewer-nav button',viewer).forEach((b,i)=>b.onclick=()=>stepImage(i?1:-1));
document.addEventListener('keydown',e=>{
  if(viewer.open&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();stepImage(e.key==='ArrowRight'?1:-1);
  }else if(e.key==='Escape' && nav.classList.contains('shown')){showMenu(false);menu.focus()}
});
let toast;
$$('[data-copy]').forEach(b=>{
 b.onclick=async()=>{
  const value=b.dataset.copy;
  let success=false;
  try{await navigator.clipboard.writeText(value);success=true}catch{
    const t=document.createElement('textarea');t.value=value;t.style='position:fixed;top:0;left:-2000px';
    document.body.appendChild(t);t.select();
    try{success=document.execCommand('copy')}catch{}
    t.remove();b.focus({preventScroll:true});
  }
  if(!success){
    const selection=window.getSelection();selection.removeAllRanges();selection.selectAllChildren(b.previousElementSibling);
  }
  $('#message').textContent=success?(value.includes('@')?'邮箱已复制':'手机号已复制'):'已选中，请手动复制';
  clearTimeout(toast);toast=setTimeout(()=>$('#message').textContent='',2100);
 };
});
route();
markLocation();
if(['#resume','#works','#practice','#contact'].includes(location.hash))requestAnimationFrame(()=>$(location.hash).scrollIntoView({behavior:'instant'}));
})();
