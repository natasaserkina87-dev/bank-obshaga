const fs=require('fs'),assert=require('node:assert/strict');
const run=new Function(fs.readFileSync('quizzes.js','utf8')+'\n'+fs.readFileSync('practice.js','utf8')+'\nreturn {quizzes,evaluateQuiz,repairs,mentions}');
const {quizzes,evaluateQuiz,repairs,mentions}=run();
const data=JSON.parse(fs.readFileSync('data/tasks.json'));
let attempts=0;
for(const [id,q] of Object.entries(quizzes)){
 const key=q.blocks.flatMap(b=>b[2]);
 assert(data.some(t=>t.task_id===id));
 for(const b of q.blocks)assert.equal(b[1].length,b[2].length);
 const {score,matches}=evaluateQuiz(q,key);
 assert.equal(score,q.max,id);assert(matches.every(Boolean));
 for(let i=0;i<key.length;i++){
  const sample=key.slice();sample[i]=!sample[i];
  const r=evaluateQuiz(q,sample);attempts++;
  assert.equal(r.matches.filter(v=>!v).length,1);
  assert(r.score>=0&&r.score<q.max,id);
 }
}
console.log(Object.keys(quizzes).length,attempts,Object.keys(repairs).length);
