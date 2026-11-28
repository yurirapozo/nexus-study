'use client';
import {createClient,type SupabaseClient,type User} from '@supabase/supabase-js';
import {createContext,useContext,useEffect,useState,type ReactNode,type FormEvent} from 'react';
import {BrainCircuit,Cloud,Lock,LogOut} from 'lucide-react';
import type {MemoryKind,MemoryPayload,MemoryRecord} from '../../lib/nexus/memory';
import css from './intelligence.module.css';
let instance:SupabaseClient|undefined;
function getClient(){const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;if(!url||!key)return undefined;return instance??=createClient(url,key);}
function requireClient(){const db=getClient();if(!db)throw Error('Supabase não configurado.');return db;}
type Access={user:User;request:(url:string,init?:RequestInit)=>Promise<Response>;save:<K extends MemoryKind>(kind:K,title:string,payload:MemoryPayload[K],id?:string)=>Promise<string>;list:(kind?:MemoryKind)=>Promise<MemoryRecord[]>;remove:(id:string)=>Promise<void>};
const Context=createContext<Access|null>(null);
export function useMemory(){const c=useContext(Context);if(!c)throw Error('Sessão ausente');return c;}
export default function MemoryProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(null);const [ready,setReady]=useState(false);const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [error,setError]=useState('');const [busy,setBusy]=useState(false);const [configured,setConfigured]=useState(true);
 useEffect(()=>{let alive=true;try{const db=getClient();if(!db){setConfigured(false);setReady(true);return;}const {data:{subscription}}=db.auth.onAuthStateChange((_event,session)=>{if(alive){setUser(session?.user??null);setReady(true);}});return()=>{alive=false;subscription.unsubscribe();};}catch{setConfigured(false);setReady(true);}},[]);
 async function login(e:FormEvent){e.preventDefault();setBusy(true);setError('');try{const {error}=await requireClient().auth.signInWithPassword({email:email.trim(),password});if(error)throw Error('Não foi possível entrar. Confira e-mail e senha.');setPassword('');}catch(e){setError(e instanceof Error?e.message:'Falha ao entrar.');}finally{setBusy(false);}}
 async function logout(){setError('');try{const {error}=await requireClient().auth.signOut();if(error)throw error;setUser(null);}catch{setError('Não foi possível sair. Tente novamente.');}}
 if(!ready||!configured||!user)return <main className={css.shell}><section className={css.academyHero}><BrainCircuit size={42}/><h2>NEXUS MEMORY</h2><p>Seu espaço privado de aprendizagem, na nuvem.</p></section>{!ready?<p>Carregando sessão…</p>:!configured?<section className={css.panel}><h2>Conecte o Supabase</h2><p>Configure as variáveis do arquivo .env.local conforme o guia da versão 0.8 e reinicie.</p></section>:<form className={css.panel} onSubmit={login}><h2><Lock size={20}/> Acesso privado</h2><label>E-mail<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Senha<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className={css.primary} disabled={busy}>{busy?'Entrando…':'Entrar no NEXUS'}</button><p className={css.muted}>Use a conta criada em Authentication → Users no projeto Supabase. Cadastro público não disponível.</p>{error&&<p role="alert" className={css.error}>{error}</p>}</form>}</main>;
 const uid=user.id;
 const access:Access={user,
  async request(url,init){const {data:{session}}=await requireClient().auth.getSession();if(!session||session.user.id!==uid)throw Error('Sessão encerrada. Entre novamente.');const headers=new Headers(init?.headers);headers.set('Authorization',`Bearer ${session.access_token}`);return fetch(url,{...init,headers});},
  async save(kind,title,payload,id=crypto.randomUUID()){const {error}=await requireClient().from('nexus_memory').upsert({id,user_id:uid,kind,title:title.slice(0,200),payload,updated_at:new Date().toISOString()});if(error)throw Error('Não foi possível salvar na nuvem: '+error.message);return id;},
  async list(kind){let query=requireClient().from('nexus_memory').select('id,kind,title,payload,updated_at').eq('user_id',uid).order('updated_at',{ascending:false}).limit(100);if(kind)query=query.eq('kind',kind);const {data,error}=await query;if(error)throw Error('Não foi possível carregar a memória: '+error.message);return (data??[]) as MemoryRecord[];},
  async remove(id){const {error}=await requireClient().from('nexus_memory').delete().eq('user_id',uid).eq('id',id);if(error)throw Error('Não foi possível excluir.');}
 };
 return <Context.Provider value={access}><div className={css.accountBar}><span><Cloud size={16}/> {user.email}</span><button className={css.linkButton} onClick={logout}><LogOut size={16}/> Sair</button>{error&&<span role="alert">{error}</span>}</div><div key={uid}>{children}</div></Context.Provider>;
}
