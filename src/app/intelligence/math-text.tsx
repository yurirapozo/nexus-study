'use client';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import css from './intelligence.module.css';
export function normalizeMath(value:string){return value.replace(/R\$/g,'R\\$').replace(/\\\[([\s\S]*?)\\\]/g,(_,m:string)=>'\n\n$$\n'+m.trim()+'\n$$\n\n').replace(/\\\(([\s\S]*?)\\\)/g,(_,m:string)=>'$'+m.trim()+'$');}
export default function MathText({value,inline=false}:{value:string;inline?:boolean}){if(inline)return <span className={css.mathText}><Markdown remarkPlugins={[remarkMath]} rehypePlugins={[[rehypeKatex,{trust:false,strict:'ignore'}]]} components={{p:({children})=><span>{children}</span>}} skipHtml>{normalizeMath(value)}</Markdown></span>;return <div className={css.mathText}><Markdown remarkPlugins={[remarkMath]} rehypePlugins={[[rehypeKatex,{trust:false,strict:'ignore'}]]} skipHtml>{normalizeMath(value)}</Markdown></div>;}
