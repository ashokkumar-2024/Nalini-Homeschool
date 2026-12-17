const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
const rv=()=>$$('.rv:not(.in)').forEach((el,i)=>{el.style.transitionDelay=(i%4)*70+'ms';io.observe(el)});rv();
$('#bg').onclick=()=>$('#nav').classList.toggle('open');addEventListener('scroll',()=>{$('#hd').classList.toggle('sc',scrollY>10);$('#up').style.opacity=scrollY>400?1:0},{passive:true});
$('#up').onclick=()=>scrollTo({top:0,behavior:'smooth'});
document.addEventListener('click',e=>{const b=e.target.closest('.q button');if(!b)return;const q=b.parentElement,o=q.classList.contains('open');$$('.q').forEach(x=>x.classList.remove('open'));if(!o)q.classList.add('open')});
$$('form[data-wa]').forEach(f=>f.onsubmit=e=>{e.preventDefault();const d=[...new FormData(f)].map(([k,v])=>k+': '+v).join('\n');open('https://wa.me/918618692052?text='+encodeURIComponent(f.dataset.wa+'\n'+d),'_blank')});
$$('[data-tabs]').forEach(w=>{const t=$(w.dataset.tabs);w.querySelectorAll('button').forEach(b=>b.onclick=()=>{w.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');t.querySelectorAll('[data-k]').forEach(c=>c.style.display=(b.dataset.f=='all'||c.dataset.k.split(' ').includes(b.dataset.f))?'':'none')})});
