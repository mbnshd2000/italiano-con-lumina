// User-owned PDFs never leave the browser. A separate IndexedDB keeps the
// selected books out of the progress backup and the published source tree.
const localBooks=new Map();
const bookSessionOnly=new Set();
let bookDbPromise=null, bookLibraryReady=false;
const bookKey=(level,part)=>`${level}:${part}`;
const bookOffsetKey=key=>`italiano-pdf-offset:${key}`;
function pdfOffset(key){try{const n=Number(localStorage.getItem(bookOffsetKey(key)));return Number.isInteger(n)&&Math.abs(n)<=999?n:0}catch{return 0}}
function pdfPage(printed,offset){return Math.max(1,Number(printed)+Number(offset))}
function bookDB(){
 if(!bookDbPromise)bookDbPromise=new Promise((resolve,reject)=>{
  if(typeof indexedDB==="undefined"){reject(Error("IndexedDB unavailable"));return}
  const request=indexedDB.open("italiano-lumina-private-books",1);
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains("pdfs"))request.result.createObjectStore("pdfs")};
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);request.onblocked=()=>reject(Error("Book storage is blocked"));
 });
 return bookDbPromise;
}
async function bookTransaction(mode,handler){
 const db=await bookDB();return new Promise((resolve,reject)=>{
  const tx=db.transaction("pdfs",mode),request=handler(tx.objectStore("pdfs"));
  tx.oncomplete=()=>resolve(request.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error("Storage failed"));
 });
}
async function initPdfBooks(){
 if(typeof indexedDB==="undefined"){bookLibraryReady=true;return}
 try{for(const level of ["A1","A2"])for(const part of ["text","workbook"]){
   const key=bookKey(level,part),file=await bookTransaction("readonly",store=>store.get(key));
   if(file&&!localBooks.has(key))localBooks.set(key,file);
  }}catch{}finally{bookLibraryReady=true;refreshPdfPanel()}
}
function refreshPdfPanel(){const panel=document.getElementById?.("bookPdfPanel");if(panel)panel.outerHTML=bookPdfPanel(selectedLesson)}
function bookLabel(part){return part==="text"?tr("Textbook PDF","PDF کتاب درسی"):tr("Workbook PDF","PDF کتاب تمرین")}
function slotHtml(part,n){
 const key=bookKey(state.level,part),file=localBooks.get(key),fallback=part==="workbook"&&!file?localBooks.get(bookKey(state.level,"text")):null;
 const source=file?key:fallback?bookKey(state.level,"text"):null,chosen=file||fallback;
 const printed=n?lessonData(n)[part==="text"?0:1]:1,offset=source?pdfOffset(source):0;
 const filename=file?file.name:fallback?fallback.name:"";
 return `<div class="book-slot"><div class="book-slot-head"><div><h3>${bookLabel(part)}</h3><p class="muted book-filename" ${filename?'title="'+esc(filename)+'"':""}>${filename?esc(filename):tr("No PDF selected","هنوز فایل انتخاب نشده")}</p></div><span class="chip">${file?bookSessionOnly.has(key)?tr("This session","این جلسه"):tr("On this device","روی این دستگاه"):fallback?tr("Using textbook","از کتاب درسی"):tr("Optional","اختیاری")}</span></div><input type="file" class="book-file-input" id="book-file-${part}" data-book-file="${part}" accept="application/pdf,.pdf" aria-label="${bookLabel(part)}"><div class="book-slot-actions"><button type="button" class="btn secondary" data-pdf-action="choose" data-part="${part}">${file?tr("Replace PDF","تعویض PDF"):tr("Choose PDF","انتخاب PDF")}</button>${file?`<button type="button" class="btn secondary" data-pdf-action="remove" data-part="${part}">${tr("Remove","حذف")}</button>`:""}${chosen?`<button type="button" class="btn" data-pdf-action="open" data-part="${part}" data-printed="${printed}">${n?tr("Open page ","باز کردن صفحه ")+num(printed):tr("Open PDF","باز کردن PDF")}</button>`:""}</div>${chosen&&n?`<p class="muted book-page-see">${tr("Printed page","صفحه چاپی")} ${num(printed)} · ${tr("PDF page","صفحه PDF")} ${num(pdfPage(printed,offset))}</p>`:""}${file?`<div class="book-calibration"><label for="book-offset-${part}">${tr("Page offset (PDF page − printed page)","اختلاف شماره صفحه PDF و چاپی")}</label><input type="number" id="book-offset-${part}" data-book-offset="${part}" min="-999" max="999" value="${pdfOffset(key)}" step="1"><small>${tr("Example: printed page 5 is PDF page 7 → enter 2.","مثال: صفحه چاپی ۵ در PDF صفحه ۷ است؛ عدد ۲ را وارد کن.")}</small></div>`:""}</div>`;
}
function bookPdfPanel(n){
 return `<section id="bookPdfPanel" class="panel book-pdf-panel section-spaced"><div class="section-head"><div><h2>${tr("My books","کتاب‌های من")}</h2><p class="muted">${tr("Attach your own PDF to open the corresponding book page while studying.","PDF شخصی‌ات را انتخاب کن تا هنگام مطالعه مستقیماً صفحه مرتبط کتاب را باز کنی.")}</p></div>${!bookLibraryReady?`<small>${tr("Checking local files…","در حال بررسی فایل‌های محلی…")}</small>`:""}</div><div class="book-slots">${slotHtml("text",n)}${slotHtml("workbook",n)}</div><p class="book-privacy muted">${tr("Files stay in this browser and are not uploaded. A single complete PDF can serve both sections; if your file lacks workbook pages, attach a separate workbook. Page references follow the printed edition, so adjust the offset if your scan differs.","فایل‌ها فقط در همین مرورگر می‌مانند و آپلود نمی‌شوند. اگر PDF کامل باشد می‌توانی برای هر دو بخش از همان فایل استفاده کنی؛ اگر صفحات تمرین در آن نیست، فایل جدا انتخاب کن. شماره صفحات مطابق نسخه چاپی است؛ اگر در اسکن متفاوت است، اختلاف صفحات را تنظیم کن.")}</p></section>`;
}
document.addEventListener("click",async e=>{
 const button=e.target.closest?.("button[data-pdf-action]");if(!button)return;
 const part=button.dataset.part,level=state.level,key=bookKey(level,part),action=button.dataset.pdfAction;
 if(action==="choose")document.getElementById(`book-file-${part}`)?.click();
 else if(action==="remove"){
  try{await bookTransaction("readwrite",store=>store.delete(key))}catch{if(!bookSessionOnly.has(key)){notify(tr("Could not clear the saved file. Try again.","حذف فایل ذخیره‌شده ممکن نشد؛ دوباره تلاش کن."));return}}
  localBooks.delete(key);bookSessionOnly.delete(key);try{localStorage.removeItem(bookOffsetKey(key))}catch{}refreshPdfPanel();notify(tr("Local copy removed. Your original file is unchanged.","نسخه محلی حذف شد؛ فایل اصلی تغییری نکرد."));
 }else if(action==="open"){
  const source=localBooks.has(key)?key:bookKey(level,"text"),file=localBooks.get(source);if(!file)return;
  const page=pdfPage(button.dataset.printed,pdfOffset(source)),url=URL.createObjectURL(file),a=document.createElement("a");
  a.href=url+`#page=${page}`;a.target="_blank";a.rel="noopener";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),120000);
 }
});
document.addEventListener("change",async e=>{
 const input=e.target,part=input.dataset?.bookFile,offsetPart=input.dataset?.bookOffset;
 if(offsetPart){const key=bookKey(state.level,offsetPart),n=Number(input.value);if(!Number.isInteger(n)||Math.abs(n)>999){notify(tr("Enter a whole number between −999 and 999.","عدد صحیح بین ۹۹۹ منفی و ۹۹۹ وارد کن."));input.value=pdfOffset(key);return}try{localStorage.setItem(bookOffsetKey(key),String(n))}catch{}refreshPdfPanel();return}
 if(!part||!input.files?.length)return;
 const key=bookKey(state.level,part),file=input.files[0];
 try{const header=await file.slice(0,5).text();if(header!=="%PDF-")throw Error("Not PDF")}catch{notify(tr("Please choose a valid PDF.","لطفاً یک PDF معتبر انتخاب کن."));return}
 localBooks.set(key,file);bookSessionOnly.add(key);try{localStorage.setItem(bookOffsetKey(key),"0")}catch{}
 refreshPdfPanel();
 try{await bookTransaction("readwrite",store=>store.put(file,key));bookSessionOnly.delete(key);notify(tr("PDF saved privately on this device.","PDF به‌صورت خصوصی روی این دستگاه ذخیره شد."))}catch{notify(tr("PDF is available this session; browser storage is unavailable or full.","PDF در این جلسه قابل استفاده است؛ حافظه مرورگر در دسترس نیست یا پر است."))}
 refreshPdfPanel();
});
