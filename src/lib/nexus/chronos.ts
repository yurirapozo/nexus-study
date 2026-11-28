import type {TopicReport} from './orion';
import type {Spec} from './types';
export type Goal={id:string;name:string;date:string;topics:string[];style:Spec['style']};
export type Task={id:string;goal:string;date:string;minutes:number;mode:'academy'|'exam';report:TopicReport};
export const initialGoals:Goal[]=[{id:'math',name:'Prova de matemática',date:'2026-12-01',style:'Prova escolar',topics:['Produtos notáveis e fatoração','Equações do segundo grau','Funções do primeiro grau','Ângulos na circunferência','Estatística','Pesquisa e porcentagem','Proporcionalidade com mais de duas grandezas','Volumes','Probabilidade']},{id:'bolsa',name:'Prova de bolsa',date:'2026-12-04',style:'Prova escolar',topics:['Interpretação de textos','Gramática','Matemática do 9º ano']}];
export const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
export function todayISO(now=new Date()){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);return ['year','month','day'].map(k=>parts.find(p=>p.type===k)?.value).join('-');}
export function daysUntil(date:string,today:string){return Math.round((Date.parse(date+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000);}
export function buildPlan(goals:Goal[],reports:TopicReport[],minutes:number,today:string):Task[]{
 const active=goals.filter(g=>Number.isFinite(daysUntil(g.date,today))&&daysUntil(g.date,today)>=0&&g.topics.some(t=>t.trim())).sort((a,b)=>a.date.localeCompare(b.date));
 if(!active.length||!Number.isFinite(minutes)||minutes<20)return [];
 const usable=Math.floor(minutes/5)*5; const chosen=active.slice(0,Math.min(active.length,Math.floor(usable/20)));
 const allocation=chosen.map(()=>20); let remaining=usable-20*chosen.length;
 // Nearer exams get the first and largest share, but the second exam gets a block too.
 const weights=chosen.map(g=>1/Math.sqrt(daysUntil(g.date,today)+1));const total=weights.reduce((a,b)=>a+b,0);
 const extras=weights.map(w=>Math.floor(remaining*w/total/5)*5);extras.forEach((v,i)=>allocation[i]+=v);remaining-=extras.reduce((a,b)=>a+b,0);allocation[0]+=remaining;
 return chosen.flatMap((g,i)=>{
  const unique=[...new Map(g.topics.filter(t=>t.trim()).map(t=>[norm(t),t.trim()])).values()];
  const candidates=unique.map((topic,index)=>{
   const known=reports.find(r=>norm(r.topic)===norm(topic)&&r.level==='9º ano');
   const report:TopicReport=known?{...known,style:g.style}:{topic,level:'9º ano',style:g.style,answers:0,hits:0,exams:0,percent:0,status:'insufficient',difficulty:'Intermediário',errors:[]};
   const priority=report.status==='reinforce'?0:report.status==='practice'?1:report.status==='insufficient'?2:3;
   return {report,priority,index};
  }).sort((a,b)=>a.priority-b.priority||a.report.percent-b.report.percent||a.index-b.index);
  const task=(r:TopicReport,mode:Task['mode'],duration:number):Task=>({id:`${today}|${g.id}|${norm(r.topic)}|${mode}`,goal:g.name,date:g.date,minutes:duration,mode,report:r});
  const first=candidates[0];
  const time=allocation[i];const lesson=Math.max(10,Math.floor(time*.6/5)*5);return [task(first.report,'academy',lesson),task(first.report,'exam',time-lesson)];
 });
}
