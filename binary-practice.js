const supplementalBinary={"3b6f707bd979dcf9":{"flags":[true,true,false,false,true,true,true,true,false,true],"max":10,"heading":"Автопроверка ответов «да/нет»"},"14fdd5cf77f28205":{"flags":[true,true,false,true,false,true],"max":6,"heading":"Автопроверка ответов «да/нет»"},"806d389dd607a519":{"flags":[false,true,false,false,false,true,false,true],"max":16,"heading":"Автопроверка ответов «да/нет»"},"97e2240edcdad30e":{"flags":[true,true,false,true,true,false],"max":12,"heading":"Автопроверка ответов «да/нет»"},"e3f498bfd53027a0":{"flags":[false,false,true,true,false,true,false,true,true],"max":5,"heading":"Автопроверка ответов «да/нет»","mode":"penalty"},"e8479de746714e0e":{"flags":[true,false,true,false,false,true,true,true,false],"max":5,"heading":"Автопроверка ответов «да/нет»","mode":"penalty"},"29680ddacf6a7e0c":{"flags":[true,true,true,false,false,true,false,true,false],"max":5,"heading":"Автопроверка ответов «да/нет»","mode":"penalty"},"8ee7842aa7af972b":{"flags":[false,true,true,false],"max":4,"heading":"6.1. Автопроверка суждений"},"d77ae7d7647a9fc7":{"flags":[false,true,true,true,false],"max":5,"heading":"6.1. Автопроверка суждений"},"4a504c143427104c":{"flags":[false,true,true,false],"max":4,"heading":"6.1. Автопроверка суждений"},"b94ca64d52e8ff03":{"flags":[false,false,true,true,true,true],"max":6,"heading":"7.1. Автопроверка"},"d41b02b2ea213cbc":{"flags":[false,false,false,true],"max":4,"heading":"Автопроверка ответов «да/нет»","labels":["А","Б","В","Г"]},"53ebd33e34668220":{"flags":[true,true,false,false],"max":4,"heading":"8.1. Автопроверка суждений","labels":["А","Б","В","Г"]},"88a78326b208b832":{"flags":[false,false,true,false,true,true],"max":2,"heading":"Автопроверка ответов «да/нет»","scale":[0,0,0,0,0,1,2]},"a32a4d2ca6daf19c":{"flags":[true,true,true],"max":3,"heading":"Автопроверка суждений","mark":false,"choices":["Верно","Неверно"]},"8259930b6445c597":{"flags":[true,false,true],"max":3,"heading":"Автопроверка суждений","mark":true,"choices":["Верно","Неверно"]},"4271f1c6ea9bb36c":{"flags":[false,true,true,true,false],"max":5,"heading":"Задание 9. Проверка суждений","mark":false,"choices":["Верно","Неверно"]},"17f6afd7e9a8b7f4":{"flags":[true,true,false,true,false,false],"max":6,"heading":"Автопроверка соответствия","choices":["Соответствует","Не соответствует"]},"88794638e261b00a":{"flags":[false,false,true,false,false,true],"max":6,"heading":"Автопроверка соответствия","choices":["Соответствует","Не соответствует"]},"4dd6393b2765c8e4":{"flags":[false,false,true],"max":6,"heading":"Автопроверка соответствия","choices":["Соответствует","Не соответствует"]},"42158af333ecf5f9":{"flags":[true],"max":1,"heading":"Пункт 1. Автопроверка"},"d50631752cd0d6d2":{"flags":[false],"max":1,"heading":"Проверка краткого ответа"},"92e484289c888fac":{"flags":[true,false,true,true,false,false,true,true,false,true],"max":10,"heading":"Автопроверка ответов «да/нет»"},"eb8fc26008afc59e":{"flags":[true,false,true,false,false,false,true,true,false,true],"max":10,"heading":"Автопроверка ответов «да/нет»"}};
/* Supplemental binary grading preserves the full task, including written follow-ups. */
(()=>{
 const classic=quizzes["974e241236a5902e"];
 if(classic?.kind==="pick"){
  const key="draft.quiz.974e241236a5902e",saved=read(key,[]);
  if(Array.isArray(saved)&&saved.length&&saved.every(x=>typeof x==="boolean"))store(key,saved.map(x=>x?"да":"нет"));
  classic.kind="yn";
 }
 const officialAnswer=formattedAnswer;
 formattedAnswer=function(k,t){
  const original=officialAnswer(k,t),q=supplementalBinary[t.task_id];
  if(!q||quizzes[t.task_id])return original;
  const labels=q.labels||q.flags.map((_,i)=>String(i+1));
  const options=q.choices||["Да","Нет"];
  return '<strong>'+esc(q.heading)+'</strong>'+gridTable(labels,[q.flags.map(flag=>options[flag?0:1])])+original;
 };
 const renderBefore=render;
 function binaryValue(raw,q){
  const v=raw.trim().toLocaleLowerCase("ru").replace(/\s+/g," ").replace(/[.!?;]+$/,"");
  const [yes,no]=(q.choices||["Да","Нет"]).map(x=>x.toLocaleLowerCase("ru"));
  return v===yes ? true : v===no ? false : null;
 }
 function mount(t,cfg){
  const task=$("content").querySelector(".task"),prompt=task?.querySelector(".prompt");
  if(!prompt||task.querySelector("[data-supplemental-binary]"))return;
  const labels=cfg.labels||cfg.flags.map((_,i)=>String(i+1));
  const options=cfg.choices||["Да","Нет"],id="draft.binary."+t.task_id;
  const tableCandidates=Array.from(prompt.querySelectorAll("table")).map(table=>{
   const cells=Array.from(table.querySelectorAll("[data-table-draft]"));
   const headings=Array.from(table.querySelectorAll("thead th")).map(th=>th.textContent.trim());
   const numbered=headings.length===labels.length&&headings.every((h,i)=>h===labels[i]);
   return cells.length===labels.length && (numbered||/да\s*\/\s*нет|верно\s*\/\s*неверно|соответств/i.test(headings.join(" ")))?cells:null;
  }).filter(Boolean);
  const inline=tableCandidates.length===1;
  const panel=document.createElement("section");
  panel.className="quiz";panel.dataset.supplementalBinary="";
  const resultRows=labels.map(label=>'<tr><th scope="row">'+esc(label)+'</th><td><select aria-label="Ответ '+esc(label)+'" data-binary-choice><option value="">Не выбрано</option>'+options.map(o=>'<option>'+esc(o)+'</option>').join("")+'</select></td></tr>').join("");
  panel.innerHTML='<div class="line"><strong>'+esc(cfg.heading)+'</strong><strong>'+(cfg.mark?'Без оценки за обоснование':'Максимум баллов · '+cfg.max)+'</strong></div>'+
   (inline?'<p>Заполните таблицу выше.</p>':'<div class="table-wrap"><table class="gridtable response"><thead><tr><th scope="col">Пункт</th><th scope="col">Ваш ответ</th></tr></thead><tbody>'+resultRows+'</tbody></table></div>')+
   '<div class="row"><button type="button" class="primary" data-binary-check>Проверить ответы</button><button type="button" class="outline" data-binary-clear>Заново</button></div><div role="status" data-binary-result></div>';
  prompt.after(panel);
  const fields=inline?tableCandidates[0]:Array.from(panel.querySelectorAll("[data-binary-choice]"));
  const button=panel.querySelector("[data-binary-check]"),box=panel.querySelector("[data-binary-result]");
  const cells=fields.map(f=>f.closest("td"));
  if(!inline){
   const old=read(id,[]);
   fields.forEach((f,i)=>{
    f.value=typeof old?.[i]==="string"?old[i]:"";
    f.addEventListener("change",()=>store(id,fields.map(input=>input.value)));
   });
  }else{
   const list=document.createElement("datalist");list.id="binary-options";
   options.forEach(value=>{const option=document.createElement("option");option.value=value;list.append(option)});
   panel.append(list);
   fields.forEach(f=>{if(f.tagName==="INPUT")f.setAttribute("list",list.id)});
  }
  const resetMarks=()=>{
   button.disabled=false;box.textContent="";
   fields.forEach((f,i)=>{
    f.disabled=false;
    cells[i]?.classList.remove("right","wrong");
    cells[i]?.querySelector("[data-binary-mark]")?.remove();
   });
  };
  panel.querySelector("[data-binary-clear]").onclick=()=>{
   resetMarks();
   fields.forEach(f=>{f.value="";if(inline)f.dispatchEvent(new Event("input",{bubbles:true}));});
   if(!inline)store(id,[]);
   fields[0]?.focus();
  };
  button.onclick=()=>{
   const entries=fields.map(f=>binaryValue(f.value,cfg));
   const missing=entries.indexOf(null);
   if(missing>=0){box.textContent="Заполните пункт "+labels[missing]+".";fields[missing].focus();return;}
   const flags=cfg.flags,correct=entries.map((v,i)=>v===flags[i]),hits=correct.filter(Boolean).length;
   const picks=entries.filter(Boolean).length,rightPicks=entries.filter((v,i)=>v&&flags[i]).length;
   const score=cfg.mode==="penalty"?Math.max(0,2*rightPicks-picks):cfg.scale?cfg.scale[hits]:hits*cfg.max/flags.length;
   fields.forEach((f,i)=>{
    const cell=cells[i],mark=document.createElement("b");
    mark.dataset.binaryMark="";mark.textContent=correct[i]?"✓ Верно":"✗ "+options[flags[i]?0:1];
    cell?.classList.add(correct[i]?"right":"wrong");cell?.append(mark);f.disabled=true;
   });
   box.textContent=(cfg.mark?"":"Баллы · "+score.toLocaleString("ru")+" из "+cfg.max+" · ")+(hits===flags.length?"Всё верно!":"Ошибок · "+(flags.length-hits));
   button.disabled=true;
  };
 }
 const eraseBefore=eraseLocal;
 eraseLocal=function(everything){
  const panel=$("content").querySelector("[data-supplemental-binary]");
  const result=eraseBefore.apply(this,arguments);
  if(!everything&&panel?.isConnected)render();
  return result;
 };
 render=function(){
  const result=renderBefore.apply(this,arguments),t=current;
  if(mode!=="list"&&t&&Object.hasOwn(supplementalBinary,t.task_id)&&!quizzes[t.task_id]){
   queueMicrotask(()=>{if(current===t&&mode!=="list")mount(t,supplementalBinary[t.task_id])});
  }
  return result;
 };
})();
