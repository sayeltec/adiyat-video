// Runs only after unlocking the editor. The article stays in this tab.
(()=>{
 const origin='https://aladiyattimes.com',source=window.opener;
 if(!source||location.hash!=='#newsroom')return;
 const by=id=>document.getElementById(id);
 const input=by('file'),shelf=by('first');
 function receive(event){
  if(event.source!==source||event.origin!==origin||event.data?.type!=='adiyat-video')return;
  removeEventListener('message',receive);
  const d=event.data;
  if(shelf.hidden||!document.body.classList.contains('atHome'))return;
  const picture=d.picture instanceof Blob&&/^image\/(webp|jpeg|png)$/.test(d.picture.type)?d.picture:null;
  const box=document.createElement('dialog');
  box.id='newsStart';box.dir='rtl';
  box.innerHTML='<style>#newsStart{margin:auto;inset:0;box-sizing:border-box;border:0;width:min(94vw,480px);max-height:90dvh;padding:20px;color:#14233c;background:#fff;border-radius:21px;font:16px/1.6 "AT Plex",system-ui;overflow:auto}#newsStart::backdrop{background:#061326ba}#newsStart form{display:grid;gap:12px;margin:0}#newsStart b{font-size:19px}#newsStart small{color:#52627a}#newsStart img{width:100%;max-height:23vh;object-fit:contain;background:#eef2f7;border-radius:12px}#newsStart textarea{display:block;box-sizing:border-box;background:#f5f7fb;color:#14233c;resize:vertical;width:100%;border:1px solid #c6d0de;border-radius:10px;font:inherit;padding:9px}#newsStart button{font:inherit;font-weight:bold;border:0;padding:10px;border-radius:12px;min-height:45px;background:#edf1f8;color:#14233c;cursor:pointer}#newsStart button.primary{background:#14233c;color:white}#newsStart button:disabled{opacity:.55}#newsStart [hidden]{display:none!important}#newsStart p,#newsReference p{white-space:pre-line;overflow-wrap:anywhere;max-height:32vh;overflow:auto;margin:8px 0;font-size:15px;line-height:1.65;user-select:text}#newsReference{margin-top:8px;padding:9px;max-width:100%}#newsStart summary,#newsReference summary{cursor:pointer}</style><form method="dialog"><b>مشروع من غرفة الأخبار</b><small></small><img hidden alt="صورة الخبر"><label>عنوان الفيديو<textarea rows="3"></textarea></label><details><summary>نص المادة</summary><p></p></details><small role="status"></small><button class="primary" type="button">ابدأ بصورة الخبر</button><button type="button">اختر فيديو أو صورة من الجهاز</button><button>إلغاء</button></form>';
  shelf.append(box);
  const [cover,choose,cancel]=box.querySelectorAll('button'),title=box.querySelector('textarea'),info=box.querySelector('[role=status]');
  const full=[d.title,d.details,d.body,d.credit].filter(Boolean).join('\n\n');
  box.querySelector('small').textContent=[d.section,d.place,d.date].filter(Boolean).join(' · ');
  title.value=d.title;
  box.querySelector('p').textContent=full;
  cover.hidden=!picture;
  if(!picture)choose.className='primary';
  const preview=box.querySelector('img');
  if(picture){preview.src=URL.createObjectURL(picture);preview.hidden=false}
  let loading=false;
  const validate=()=>{
   const n=title.value.trim().length;
   info.textContent=loading?'جارٍ فتح الوسائط…':n>200?'اختصر العنوان إلى 200 حرف أو أقل':!n?'اكتب عنواناً':'سيُفتح مشروع جديد دون تغيير المسودات السابقة.';
   cover.disabled=choose.disabled=!n||n>200||loading;
   cancel.disabled=loading;
  };
  title.oninput=validate;validate();
  box.oncancel=e=>{if(loading)e.preventDefault()};
  box.onclose=()=>{if(picture)URL.revokeObjectURL(preview.src);history.replaceState(null,'',location.pathname+location.search)};
  async function start(file){
   if(loading||!file||shelf.hidden||input.disabled)return;
   loading=true;validate();
   try{
    const dt=new DataTransfer();dt.items.add(file);input.files=dt.files;
    // Use the editor's ordinary new-project loader including its format and size checks.
    input.dispatchEvent(new Event('change',{bubbles:true}));
    const progress=by('load');
    if(!progress.hidden)await new Promise(done=>{
     const watch=new MutationObserver(()=>{if(progress.hidden){watch.disconnect();done()}});
     watch.observe(progress,{attributes:true,attributeFilter:['hidden']});
    });
    if(shelf.hidden){
     for(const [id,val] of [['tag',d.place||''],['date',d.date],['text',title.value.trim()]]){
      const el=by(id);el.value=val.slice(0,el.maxLength);el.dispatchEvent(new Event('input',{bubbles:true}));
     }
     document.head.append(box.querySelector('style'));
     const ref=box.querySelector('details').cloneNode(true);ref.id='newsReference';ref.open=false;
     ref.querySelector('summary').textContent='نص الخبر من غرفة الأخبار';
     by('t-txt').querySelector('.tab').append(ref);
     box.close();source.postMessage('adiyat-video-done',origin);
     return;
    }
   }catch{ /* Leave the source and project picker available for another attempt. */ }
   loading=false;validate();info.textContent='تعذّر فتح الوسائط. اختر ملفاً آخر.';
  }
  cover.onclick=()=>start(new File([picture],'aladiyat.'+picture.type.split('/')[1],{type:picture.type}));
  const picker=document.createElement('input');picker.type='file';picker.accept=input.accept;
  picker.onchange=()=>{const file=picker.files[0];picker.value='';start(file)};
  choose.onclick=()=>picker.click();
  box.showModal();
 }
 addEventListener('message',receive);
 const ready=()=>source.postMessage('adiyat-video-ready',origin);
 if(!input.disabled)ready();
 else{
  const watch=new MutationObserver(()=>{if(!input.disabled){watch.disconnect();ready()}});
  watch.observe(input,{attributes:true,attributeFilter:['disabled']});
 }
})();
