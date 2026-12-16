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
