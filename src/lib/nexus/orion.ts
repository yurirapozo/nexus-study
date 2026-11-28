import {expandSimulationRecords} from './simulation';
import type {MemoryRecord} from './memory';
import type {Spec} from './types';
export type ReviewError={prompt:string;chosen:string;expected:string;solution:string};
export type TopicReport={topic:string;level:Spec['level'];style:Spec['style'];answers:number;hits:number;exams:number;percent:number;status:'insufficient'|'reinforce'|'practice'|'advance';difficulty:Spec['difficulty'];errors:ReviewError[]};
export function analyzeHistory(records:MemoryRecord[]){
 const groups=new Map<string,TopicReport>();const seen=new Set<string>();let incomplete=0;
 const ordered=expandSimulationRecords(records).sort((a,b)=>b.updated_at.localeCompare(a.updated_at));
 for(const record of ordered){
  if(record.kind!=='exam')continue;
  const {session,answers,examMode}=record.payload;if(!session||!session.id||!session.spec||!Array.isArray(session.questions)||!answers||seen.has(session.id))continue;
  seen.add(session.id);
  const valid=session.questions.flatMap((q,i)=>{const selected=answers[i];return q&&Array.isArray(q.options)&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.options.length&&Number.isInteger(selected)&&selected>=0&&selected<q.options.length?[{q,selected}]:[];});
  if(examMode&&valid.length<session.questions.length){incomplete++;continue;}
  if(!valid.length)continue;
  const {topic,level,style}=session.spec; if(typeof topic!=='string'||!topic.trim())continue;
  const key=level+'|'+topic.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
  const group=groups.get(key)??{topic,level,style,answers:0,hits:0,exams:0,percent:0,status:'insufficient',difficulty:'Intermediário',errors:[]};
  group.exams++;group.answers+=valid.length;
  for(const {q,selected} of valid){if(selected===q.correct)group.hits++;else if(group.errors.length<5)group.errors.push({prompt:q.prompt,chosen:q.options[selected],expected:q.options[q.correct],solution:q.solution});}
  groups.set(key,group);
 }
 const topics=[...groups.values()].map(g=>{g.percent=Math.round(100*g.hits/g.answers);const ratio=g.hits/g.answers;g.status=g.answers<5?'insufficient':ratio<.6?'reinforce':ratio<.8?'practice':'advance';g.difficulty=g.status==='reinforce'?'Básico':g.status==='advance'?'Difícil':'Intermediário';return g;});
 const rank={reinforce:0,practice:1,insufficient:2,advance:3};topics.sort((a,b)=>rank[a.status]-rank[b.status]||a.percent-b.percent||b.answers-a.answers);
 return {topics,incomplete,answers:topics.reduce((s,t)=>s+t.answers,0),hits:topics.reduce((s,t)=>s+t.hits,0)};
}
export function tutorContext(t:TopicReport){
 const evidence=t.errors.slice(0,3).map((e,i)=>`Erro ${i+1}: ${e.prompt.slice(0,450)} | Resposta escolhida: ${e.chosen.slice(0,160)} | Gabarito registrado: ${e.expected.slice(0,160)}.`).join('\n');
 return `Histórico de treino salvo: ${t.hits} acertos em ${t.answers} respostas sobre ${t.topic}. ${t.status==='insufficient'?'Amostra pequena; não presuma domínio ou dificuldade.':t.status==='reinforce'?'Reforce os fundamentos com exemplos simples.':t.status==='advance'?'Proponha exemplos mais desafiadores após revisar os fundamentos.':'Revise os conceitos com exemplos progressivos.'}\n${evidence}`.slice(0,2400);
}
