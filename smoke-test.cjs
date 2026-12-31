const fs=require("fs"),vm=require("vm"),assert=require("assert");
const app={innerHTML:""},ctx={console,Intl,Date,Math,JSON,structuredClone,setTimeout,clearTimeout,localStorage:{getItem(){return null},setItem(){}},document:{documentElement:{dataset:{}},querySelector(s){return s==="#app"?app:null},addEventListener(){}},window:{scrollTo(){}}};
vm.createContext(ctx);for(const f of ["data.js","lessons.js","study-guide.js","grammar-course.js","lesson-ui.js","book-pdf.js","grammar-ui.js","app.js"])vm.runInContext(fs.readFileSync("dist/"+f,"utf8"),ctx);
assert(app.innerHTML.includes("Practice by topic"));assert(vm.runInContext("bank.length",ctx)>=50);
vm.runInContext("view='grammar';render()",ctx);assert(app.innerHTML.includes("Essere"));assert(app.innerHTML.includes("Learn by lesson"));assert(app.innerHTML.includes("All grammar exercises"));
vm.runInContext("active=all().find(q=>q.skill==='grammar').id; render()",ctx);assert(app.innerHTML.includes("Check and save"));
assert(vm.runInContext("check(find(active),'sono')",ctx)==="correct");
vm.runInContext("active=null;state.level='A2';state.lang='fa';state.theme='dark';view='home';render()",ctx);assert(ctx.document.documentElement.dir==="rtl");assert(ctx.document.documentElement.dataset.theme==="dark");assert(app.innerHTML.includes("A2"));assert(app.innerHTML.includes("تمرین"));
vm.runInContext("view='settings';render()",ctx);assert(app.innerHTML.includes("English"));
assert(vm.runInContext("LESSONS.A1.length===10 && LESSONS.A2.length===10",ctx));
assert(vm.runInContext("bank.every(q=>q.lesson>=1&&q.lesson<=10)",ctx));
assert(vm.runInContext("new Set(bank.map(q=>q.id)).size===bank.length",ctx));
for(const level of ["A1","A2"]){
 vm.runInContext(`state.level='${level}';state.lang='en';active=null;view='lessons';selectedLesson=null;render()`,ctx);
 assert(app.innerHTML.includes("Practice by lesson"));
 for(let n=1;n<=10;n++){
  vm.runInContext(`openLesson(${n})`,ctx);
  assert(vm.runInContext(`lessonQuestions(${n}).length>=3`,ctx));
  assert(vm.runInContext(`filtered().every(q=>q.level==='${level}'&&q.lesson===${n})`,ctx));
  assert(app.innerHTML.includes("Lesson practice"));assert(app.innerHTML.includes("Lesson study notes"));assert(app.innerHTML.includes("My books"));assert(app.innerHTML.includes("Choose PDF"));
 }
}
vm.runInContext("state.lang='fa';openLesson(10);render()",ctx);assert(app.innerHTML.includes("تمرین‌های درس"));assert(ctx.document.documentElement.dir==="rtl");
assert(vm.runInContext("bank.length===273",ctx));
assert(vm.runInContext("pdfPage(5,2)===7&&pdfPage(5,-9)===1",ctx));
assert(vm.runInContext("STUDY_GUIDES.A1.length===10&&STUDY_GUIDES.A2.length===10",ctx));
assert(vm.runInContext("bank.filter(q=>q.id.startsWith(\"guide_\")).length===60",ctx));
assert(vm.runInContext("bank.filter(q=>q.grammarUnit).length===120",ctx));
for(const level of ["A1","A2"]){
 vm.runInContext(`state.level='${level}';state.lang='en';openGrammarMode('learn')`,ctx);
 assert(app.innerHTML.includes("Continue grammar lessons"));
 for(let n=1;n<=10;n++){
  vm.runInContext(`openGrammarLesson(${n})`,ctx);
  assert(vm.runInContext(`grammarUnits(${n}).length===2 && grammarQuestions(${n}).length===6 && grammarQuestions(${n},1).length===3 && grammarQuestions(${n},2).length===3`,ctx));
  assert(vm.runInContext(`grammarQuestions(${n}).every(q=>q.level==='${level}'&&q.lesson===${n}&&check(q,q.answer)==='correct')`,ctx));
  assert(app.innerHTML.includes("How it works")&&app.innerHTML.includes("Apply the rule"));
  vm.runInContext(`openQ(grammarQuestions(${n},1)[0].id);grammarNext()`,ctx);
  assert(vm.runInContext(`find(active).lesson===${n}&&find(active).grammarUnit===1`,ctx));
 }
}
vm.runInContext("state.lang='fa';openGrammarLesson(10);render()",ctx);assert(ctx.document.documentElement.dir==="rtl");assert(app.innerHTML.includes("تمرین همین قاعده"));
vm.runInContext("state.lang='en';openGrammarMode('all')",ctx);assert(app.innerHTML.includes("All grammar exercises")&&app.innerHTML.includes("Learn by lesson")&&app.innerHTML.includes("exerciseList"));
console.log("Smoke test passed: 20 lessons, level separation, unique IDs, all lesson filters, UI, themes, language, and answer matching.");
