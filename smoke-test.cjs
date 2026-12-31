const fs=require("fs"),vm=require("vm"),assert=require("assert");
const app={innerHTML:""},ctx={console,Intl,Date,Math,JSON,structuredClone,setTimeout,clearTimeout,localStorage:{getItem(){return null},setItem(){}},document:{documentElement:{dataset:{}},querySelector(s){return s==="#app"?app:null},addEventListener(){}},window:{scrollTo(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync("dist/data.js","utf8"),ctx);vm.runInContext(fs.readFileSync("dist/app.js","utf8"),ctx);
assert(app.innerHTML.includes("Practice by topic"));assert(vm.runInContext("bank.length",ctx)>=50);
vm.runInContext("view='grammar';render()",ctx);assert(app.innerHTML.includes("Essere"));
vm.runInContext("active=all().find(q=>q.skill==='grammar').id; render()",ctx);assert(app.innerHTML.includes("Check and save"));
assert(vm.runInContext("check(find(active),'sono')",ctx)==="correct");
vm.runInContext("active=null;state.level='A2';state.lang='fa';state.theme='dark';view='home';render()",ctx);assert(ctx.document.documentElement.dir==="rtl");assert(ctx.document.documentElement.dataset.theme==="dark");assert(app.innerHTML.includes("A2"));assert(app.innerHTML.includes("تمرین"));
vm.runInContext("view='settings';render()",ctx);assert(app.innerHTML.includes("English"));console.log("Smoke test passed: UI, levels, themes, language, and answer matching.");
