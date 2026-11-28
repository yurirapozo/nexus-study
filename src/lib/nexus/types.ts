export const styles = ['ENEM','OBMEP','Institutos Federais','Vestibulares','Concursos','Prova escolar'] as const;
export const levels = ['9º ano','Ensino Médio','Avançado'] as const;
export const difficulties = ['Básico','Intermediário','Difícil'] as const;
export type Spec = {topic:string; style:typeof styles[number]; level:typeof levels[number]; difficulty:typeof difficulties[number]; count:3|5};
export type Source = {title:string;url:string};
export type Question = {prompt:string;options:string[];correct:number;hint:string;solution:string};
export type Agent = 'CORE'|'ATLAS'|'ATHENA'|'LOGOS';
export type Stage = {type:'stage';agent:Agent;status:'running'|'done';message:string};
export type Session = {id:string;spec:Spec;questions:Question[];sources:Source[];research:string;rejected:number;createdAt:string};
export type Event = Stage | {type:'result';session:Session} | {type:'error';message:string};
export function parseSpec(value:unknown):Spec {
  if(!value||typeof value!=='object') throw new Error('Informe os parâmetros da sessão.');
  const v=value as Record<string,unknown>;
  if(typeof v.topic!=='string'||!v.topic.trim()||v.topic.length>200||!styles.some(x=>x===v.style)||!levels.some(x=>x===v.level)||!difficulties.some(x=>x===v.difficulty)||(v.count!==3&&v.count!==5)) throw new Error('Confira os parâmetros da sessão.');
  return {topic:v.topic.trim(),style:v.style,level:v.level,difficulty:v.difficulty,count:v.count} as Spec;
}
export function parseQuestions(raw:string,count:number):Question[]{
  const data=JSON.parse(raw) as {questions?:Question[]};
  if(!Array.isArray(data.questions)||data.questions.length!==count||data.questions.some(q=>!q||typeof q.prompt!=='string'||!q.prompt.trim()||!Array.isArray(q.options)||q.options.length!==4||q.options.some(o=>typeof o!=='string'||!o.trim())||new Set(q.options.map(o=>o.trim().toLowerCase())).size!==4||!Number.isInteger(q.correct)||q.correct<0||q.correct>3||typeof q.hint!=='string'||!q.hint.trim()||typeof q.solution!=='string'||!q.solution.trim())||new Set(data.questions.map(q=>q.prompt.trim().toLowerCase())).size!==count) throw new Error('ATHENA retornou questões inválidas.');
  return data.questions;
}
export type Verdict={index:number;correct:number;valid:boolean;solution:string};
export function approvedQuestions(questions:Question[],raw:string):Question[]{
  const {verdicts}=JSON.parse(raw) as {verdicts?:Verdict[]};
  if(!Array.isArray(verdicts)||verdicts.length!==questions.length||verdicts.some(v=>!v||!Number.isInteger(v.index)||v.index<0||v.index>=questions.length||!Number.isInteger(v.correct)||v.correct< -1||v.correct>3||typeof v.valid!=='boolean'||typeof v.solution!=='string'||!v.solution.trim())||new Set(verdicts.map(v=>v.index)).size!==questions.length) throw new Error('LOGOS não retornou uma revisão válida.');
  return questions.flatMap((q,i)=>{const v=verdicts.find(x=>x.index===i);return v?.valid&&v.correct===q.correct?[{...q,solution:v.solution}]:[];});
}
