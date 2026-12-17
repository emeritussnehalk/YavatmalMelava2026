const results=document.querySelector('#results'), search=document.querySelector('#search'), count=document.querySelector('#count'), empty=document.querySelector('#empty');
let filter='all', size=1;
const readingButton=document.createElement('button');
readingButton.type='button';
readingButton.className='reading-toggle';
readingButton.textContent='वाचन मोड';
readingButton.setAttribute('aria-pressed','false');
document.querySelector('.font-controls').prepend(readingButton);
readingButton.addEventListener('click',()=>{
 const enabled=document.body.classList.toggle('reading-mode');
 readingButton.setAttribute('aria-pressed',String(enabled));
 readingButton.textContent=enabled?'वाचन मोड बंद करा':'वाचन मोड';
});
const backToSearch=document.createElement('button');
backToSearch.type='button';
backToSearch.className='back-to-search';
backToSearch.textContent='↑ शोधाकडे';
backToSearch.hidden=true;
document.body.append(backToSearch);
backToSearch.addEventListener('click',()=>{
 search.focus({preventScroll:true});
 search.scrollIntoView({behavior:'smooth',block:'center'});
});
function updateBackToSearch(){backToSearch.hidden=search.getBoundingClientRect().bottom>=0;}
window.addEventListener('scroll',updateBackToSearch,{passive:true});
window.addEventListener('resize',updateBackToSearch);
const escapeHTML=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Consonant-based matching tolerates common informal Marathi spellings such as
// swagat/svaagat and vivah/vivaah. Exact Marathi search remains available.
const devanagariSounds = {
 'क':'k','ख':'k','ग':'g','घ':'g','ङ':'n','च':'c','छ':'c','ज':'j','झ':'j','ञ':'n',
 'ट':'t','ठ':'t','ड':'d','ढ':'d','ण':'n','त':'t','थ':'t','द':'d','ध':'d','न':'n',
 'प':'p','फ':'f','ब':'b','भ':'b','म':'m','य':'y','र':'r','ल':'l','ळ':'l',
 'व':'v','श':'s','ष':'s','स':'s','ह':'h','क्ष':'ks','ज्ञ':'gy','ं':'n','ँ':'n'
};
function phonetic(text){
 return text.normalize('NFC').toLowerCase()
  .replace(/क्ष|ज्ञ|[\u0900-\u097f]/g, char=>devanagariSounds[char] || '')
  .replace(/sh|ch/g, match=>match==='sh'?'s':'c')
  .replace(/w/g,'v').replace(/[aeiouh]/g,'').replace(/(.)\1+/g,'$1')
  .replace(/[^a-z0-9]+/g,' ').trim();
}
const searchIndex = CONTENT.map(item=>{
 const text=JSON.stringify(item).toLocaleLowerCase('mr');
 return {item,text,sounds:phonetic(text)};
});
function renderBody(body, coded){
 return body.map(b=>{
  if(b.type==='table') return `<div class="table-wrap"><table>${b.rows.map((row,i)=>`<tr>${row.map(cell=>i===0?`<th scope="col">${escapeHTML(cell)}</th>`:`<td>${escapeHTML(cell)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  if(b.type==='subheading') return `<h3>${escapeHTML(b.text)}</h3>`;
  if(b.text.startsWith('कधी वापरावे:')) return `<p class="context"><strong>कधी वापरावे</strong> ${escapeHTML(b.text.slice('कधी वापरावे:'.length).trim())}</p>`;
  if(b.text.startsWith('सूत्रसंचालक टिप')) return `<p class="tip">${escapeHTML(b.text)}</p>`;
  return `<p${coded?' class="dialogue"':''}>${escapeHTML(b.text)}</p>`;
 }).join('');
}
function render(){
 const query=search.value.trim().toLocaleLowerCase('mr');
 const roman=/^[a-z\s]+$/i.test(query) && query.replace(/\s/g,'').length>=2;
 const words=roman?query.split(/\s+/).map(phonetic).filter(Boolean):[];
 const items=searchIndex.filter(({item,text,sounds})=>(filter==='all'?!!item.code:item.group===filter)&&(!query||text.includes(query)||(words.length>0&&words.every(word=>sounds.includes(word))))).map(({item})=>item);
 results.innerHTML=items.map(item=>`<details><summary>${item.code?`<span class="code">${escapeHTML(item.code)}</span>`:'<span class="code">संदर्भ</span>'}<span>${escapeHTML(item.title)}</span></summary><div class="detail-body">${renderBody(item.body,!!item.code)}</div></details>`).join('');
 count.textContent=`${items.length} विभाग`; empty.hidden=items.length>0;
}
search.addEventListener('input',render);
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>{const on=b===button;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on)});render()}));
document.querySelector('#smaller').addEventListener('click',()=>{size=Math.max(.9,size-.1);document.documentElement.style.setProperty('--reading-size',size+'rem')});
document.querySelector('#larger').addEventListener('click',()=>{size=Math.min(1.5,size+.1);document.documentElement.style.setProperty('--reading-size',size+'rem')});
render();

// Separate searchable tab for the scanned Melawa 2026 PDF.
(async function initMelawaTab(){
 const tabNav=document.querySelector('.filters');
 const melawaTab=document.createElement('button');
 melawaTab.type='button';
 melawaTab.className='melawa-tab';
 melawaTab.dataset.tab='melawa';
 melawaTab.setAttribute('aria-pressed','false');
 melawaTab.textContent='उपवर उपवधू यादी';
 tabNav.insertBefore(melawaTab,tabNav.firstElementChild);
 const panel=document.createElement('section');
 panel.id='melawaPanel'; panel.className='pdf-panel embedded'; panel.hidden=true;
 panel.innerHTML='<div class="section-heading"><p class="search-hint">नाव, ID, शिक्षण, व्यवसाय, शहर किंवा पृष्ठ/ब्लॉक क्रमांक शोधा</p><div class="font-controls"><span>अक्षर आकार</span><button id="melawaSmaller">अ−</button><button id="melawaLarger">अ+</button></div></div><label class="search"><span aria-hidden="true">⌕</span><input id="melawaSearch" type="search" placeholder="उदा. नाव, शिक्षण, P01-B01..." aria-label="उपवर उपवधू यादी शोधा"><kbd>शोधा</kbd></label><div class="melawa-controls"><button id="melawaPrev">← मागील</button><span id="melawaPosition" role="status"></span><button id="melawaNext">पुढील →</button><button id="melawaAnnouncer">उद्घोषक मोड</button><button id="melawaSpeak">🔊 ऐका</button></div><div class="result-head"><p id="melawaCount" role="status"></p><span>मूळ ब्लॉक क्रमाने दाखवले आहे</span></div><div id="melawaResults"></div><p id="melawaEmpty" hidden>कोणताही निकाल सापडला नाही. दुसरा शब्द किंवा पृष्ठ क्रमांक वापरून पहा.</p>';
 document.querySelector('.explore').appendChild(panel);
 let pages;
 try{
  const source=await fetch('melawa-content.js').then(r=>r.text());
  pages=new Function(source+';return window.MELAWA_CONTENT;')();
 }catch(fetchError){
  await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='melawa-content.js';script.onload=resolve;script.onerror=reject;document.head.appendChild(script)});
  pages=window.MELAWA_CONTENT;
 }
 const ms=panel.querySelector('#melawaSearch'), mr=panel.querySelector('#melawaResults'), mc=panel.querySelector('#melawaCount'), me=panel.querySelector('#melawaEmpty'), position=panel.querySelector('#melawaPosition');
 const index=pages.map(item=>({item,text:JSON.stringify(item).toLocaleLowerCase('mr'),sounds:phonetic(JSON.stringify(item))}));
 const esc=s=>escapeHTML(s);
 const phoneticVariants=text=>{const base=phonetic(text);return [...new Set([base,base.replace(/r/g,''),base.replace(/v/g,'w'),base.replace(/w/g,'v')].filter(Boolean))]};
 const fieldSpecs=[
  {match:s=>s.startsWith('नाव'),label:'नाव',section:'वैयक्तिक माहिती'},
  {match:s=>s.startsWith('अनुबंध'),label:'अनुबंंध आयडी',section:'वैयक्तिक माहिती'},
  {match:s=>s.startsWith('वय'),label:'वय',section:'वैयक्तिक माहिती'},
  {match:s=>s.startsWith('उंची'),label:'उंची',section:'वैयक्तिक माहिती'},
  {match:s=>s.startsWith('स्वगोत्र')||s.startsWith('rama'),label:'स्वगोत्र',section:'वैयक्तिक माहिती'},
  {match:s=>s.startsWith('मामेगोत्र')||s.startsWith('मामे गोत्र'),label:'मामेगोत्र',section:'वैयक्तिक माहिती'},
  {match:s=>s.startsWith('शिक्षण'),label:'शिक्षण',section:'शिक्षण'},
  {match:s=>s.startsWith('व्यवसाय'),label:'व्यवसाय',section:'कारकीर्द'},
  {match:s=>s.startsWith('वार्षिक'),label:'वार्षिक उत्पन्न',section:'कारकीर्द'},
  {match:s=>s.startsWith('मोबाईल'),label:'मोबाईल क्रमांक',section:'संपर्क'},
  {match:s=>s.startsWith('संपर्क'),label:'संपर्क पत्ता',section:'संपर्क'},
  {match:s=>s.startsWith('टेबल'),label:'टेबल नंबर',section:'संपर्क'}
 ];
 function parseFields(item){
  const fields=[]; let current;
  item.body.forEach(({text})=>{
   const line=text.trim(); const spec=fieldSpecs.find(x=>x.match(line));
   if(spec){const value=line.replace(/^[^:：]*[:：]?\s*/,'').trim();current={...spec,value};fields.push(current)}
   else if(current&&line) current.value+=' '+line;
  });
  return fields;
 }
 const parsed=new Map(pages.map(item=>[item.code,parseFields(item)]));
 const highlight=(text,q)=>{let out=esc(text);if(!q)return out;q.split(/\s+/).filter(x=>x.length>1).forEach(term=>{const safe=term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');out=out.replace(new RegExp(safe,'giu'),m=>'<mark>'+m+'</mark>')});return out};
 let announcerMode=false, activeIndex=0, visibleItems=[];
 function card(item,q){
  const groups={}; parsed.get(item.code).forEach(f=>(groups[f.section]??=[]).push(f));
  const sections=Object.entries(groups).map(([name,fields])=>'<section class="profile-section"><h4>'+esc(name)+'</h4><dl>'+fields.map(f=>'<div><dt>'+esc(f.label)+'</dt><dd>'+highlight(f.value,q)+'</dd></div>').join('')+'</dl></section>').join('');
  const pageNumber=parseInt(item.page.slice(1),10);
  return '<article class="profile-card"><header><div><span class="code">'+esc(item.code)+'</span><h3>'+highlight(item.title,q)+'</h3><small>पृष्ठ '+pageNumber+' · ब्लॉक '+item.block+'</small></div><a class="source-link" href="Melawa%202026.pdf#page='+pageNumber+'" target="_blank" rel="noopener">मूळ PDF पृष्ठ ↗</a></header><img class="profile-image" src="'+esc(item.image)+'" alt="'+esc(item.title)+' - '+esc(item.code)+'"><details class="ocr-details" '+(announcerMode?'open':'')+'><summary>शोध व उद्घोषणेसाठी मजकूर</summary><div class="profile-sections">'+sections+'</div></details></article>';
 }
 function renderMelawa(){
  const q=ms.value.trim().toLocaleLowerCase('mr');
  const roman=/^[a-z\s0-9]+$/i.test(q)&&q.replace(/\s/g,'').length>=2;
  const words=roman?q.split(/\s+/).map(phoneticVariants).filter(v=>v.length):[];
  const items=index.filter(({text,sounds})=>!q||text.includes(q)||(words.length>0&&words.every(variants=>variants.some(w=>sounds.includes(w))))).map(x=>x.item);
  visibleItems=items; if(activeIndex>=items.length)activeIndex=Math.max(0,items.length-1);
  const shown=announcerMode&&items.length?[items[activeIndex]]:items;
  let lastPage=''; mr.innerHTML=shown.map(item=>{const heading=item.page!==lastPage?'<h3 class="page-group">पृष्ठ '+parseInt(item.page.slice(1),10)+'</h3>':'';lastPage=item.page;return heading+card(item,q)}).join('');
  mc.textContent=items.length+' ब्लॉक'; me.hidden=items.length>0; position.textContent=items.length?(announcerMode?'ब्लॉक '+(activeIndex+1)+' / '+items.length:'सर्व '+items.length+' ब्लॉक'):'0 ब्लॉक';
 }
 renderMelawa(); ms.addEventListener('input',()=>{activeIndex=0;renderMelawa()});
 panel.querySelector('#melawaPrev').onclick=()=>{if(visibleItems.length){activeIndex=(activeIndex-1+visibleItems.length)%visibleItems.length;renderMelawa()}};
 panel.querySelector('#melawaNext').onclick=()=>{if(visibleItems.length){activeIndex=(activeIndex+1)%visibleItems.length;renderMelawa()}};
 panel.querySelector('#melawaAnnouncer').onclick=()=>{announcerMode=!announcerMode;panel.classList.toggle('announcer-mode',announcerMode);panel.querySelector('#melawaAnnouncer').setAttribute('aria-pressed',String(announcerMode));renderMelawa()};
 panel.querySelector('#melawaSpeak').onclick=()=>{if(!visibleItems.length||!window.speechSynthesis)return;const item=visibleItems[activeIndex];const text=[item.title,...parsed.get(item.code).map(f=>f.label+' '+f.value)].join('. ');window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='mr-IN';window.speechSynthesis.speak(utterance)};
 document.addEventListener('keydown',event=>{if(panel.hidden||!announcerMode)return;if(event.key==='ArrowLeft')panel.querySelector('#melawaPrev').click();if(event.key==='ArrowRight')panel.querySelector('#melawaNext').click();if(event.key===' '){event.preventDefault();panel.querySelector('#melawaSpeak').click()}});
 let melawaSize=1; panel.querySelector('#melawaSmaller').onclick=()=>{melawaSize=Math.max(.9,melawaSize-.1);panel.style.setProperty('--reading-size',melawaSize+'rem')}; panel.querySelector('#melawaLarger').onclick=()=>{melawaSize=Math.min(1.5,melawaSize+.1);panel.style.setProperty('--reading-size',melawaSize+'rem')};
 const playbookElements=[document.querySelector('.explore > .section-heading'),document.querySelector('.explore > .search'),document.querySelector('.explore > .result-head'),document.querySelector('#results'),document.querySelector('#empty')];
 const showPlaybook=()=>{panel.hidden=true;playbookElements.forEach(el=>el.hidden=false);melawaTab.classList.remove('active');melawaTab.setAttribute('aria-pressed','false')};
 document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',showPlaybook));
 melawaTab.addEventListener('click',()=>{playbookElements.forEach(el=>el.hidden=true);document.querySelectorAll('[data-filter]').forEach(btn=>{btn.classList.remove('active');btn.setAttribute('aria-pressed','false')});panel.hidden=false;melawaTab.classList.add('active');melawaTab.setAttribute('aria-pressed','true');ms.focus({preventScroll:true})});
})().catch(error=>console.error('Melawa tab failed to load',error));
