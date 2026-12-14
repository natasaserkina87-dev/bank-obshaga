const fs=require("fs"),assert=require("node:assert/strict");
const code=["quizzes.js","extra.js","practice.js"].map(p=>fs.readFileSync(p,"utf8")).join("\n");
const {quizzes,evaluateQuiz,expected,layouts}=new Function("norm",code+"\nreturn {quizzes,evaluateQuiz,expected,layouts}")(s=>s.toLowerCase().trim());
const data=JSON.parse(fs.readFileSync("data/tasks.json"));
const tests=data.filter(t=>t.type_group==="Тесты");
for(const t of tests)assert(quizzes[t.task_id],t.task_id);
let attempts=0;
for(const [id,q] of Object.entries(quizzes)){
 const cells=q.kind==="cells";
 assert(data.some(t=>t.task_id===id));
 let key;
 if(cells){
  assert.equal(q.options.length,q.values.length);
  assert.equal(q.labels.length,q.values.length);
  key=q.values.map((v,i)=>{
   const answers=expected(q,i);
   if(!q.options[i].length)return answers[0];
   assert(answers.every(a=>q.options[i].includes(a)),id);
   return answers;
  });
  if(q.distinct){
   const [a,b]=q.distinct;
   if(key[a]===key[b])key[b]=expected(q,b)[1];
  }
 }else{
  key=q.blocks.flatMap(b=>b[2]);
  for(const b of q.blocks)assert.equal(b[1].length,b[2].length);
 }
 const {score,matches}=evaluateQuiz(q,key);
 assert.equal(score,q.max,id);assert(matches.every(Boolean),id);
 for(let i=0;i<key.length;i++){
  const sample=key.slice();sample[i]=cells?(q.options[i].length?[]:"?"):!sample[i];
  const r=evaluateQuiz(q,sample);attempts++;
  assert.equal(r.matches.filter(v=>!v).length,1,id);
  assert(r.score>=0&&r.score<q.max,id);
 }
}
for(const blocks of Object.values(layouts))for(const b of blocks){
 if(typeof b!=="string")assert(b[1].every(row=>row.length===b[0].length));
}
console.log("checked",tests.length,"tests,",attempts,"incorrect attempts,",Object.keys(layouts).length,"layouts");
