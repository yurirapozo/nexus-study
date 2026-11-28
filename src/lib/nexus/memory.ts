import type {RecallDeck} from './recall';
import type {Material} from './material';
import type {Session,Spec} from './types';
export type Message={role:'user'|'assistant';content:string};
export type LessonSnapshot={topic:string;level:Spec['level'];steps:{history:Message[]}[];step:number;material?:Material};
export type ExamSnapshot={session:Session;answers:Record<number,number>;examMode?:boolean};
export type MemoryPayload={lesson:LessonSnapshot;exam:ExamSnapshot;material:Material;recall:RecallDeck};
export type MemoryKind=keyof MemoryPayload;
export type MemoryRecord={ [K in MemoryKind]:{id:string;kind:K;title:string;payload:MemoryPayload[K];updated_at:string} }[MemoryKind];
