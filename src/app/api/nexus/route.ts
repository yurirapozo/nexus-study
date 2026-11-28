import {authorize} from '../../../lib/nexus/auth-server';
import {runCore,cloudflareCall} from '../../../lib/nexus/core';
import {parseMaterial,type Material} from '../../../lib/nexus/material';
import {parseSpec,type Event,type Spec} from '../../../lib/nexus/types';
export const runtime='nodejs';
export const maxDuration=300;
let running=false;
export async function POST(req:Request){
 if(process.env.NODE_ENV==='production'&&process.env.NEXUS_ENABLE_PRODUCTION!=='true')return Response.json({error:'IA online desativada. Configure NEXUS_ENABLE_PRODUCTION no servidor.'},{status:403});
 // Bloqueia chamadas de sites externos; não substitui autenticação em produção.
 const auth=await authorize(req);if(auth.error)return auth.error;
 const origin=req.headers.get('origin');if(origin&&origin!==new URL(req.url).origin)return Response.json({error:'Origem não autorizada.'},{status:403});
 if(!process.env.CLOUDFLARE_API_TOKEN||!process.env.CLOUDFLARE_ACCOUNT_ID)return Response.json({error:'Configure CLOUDFLARE_API_TOKEN e CLOUDFLARE_ACCOUNT_ID em .env.local e reinicie o servidor.'},{status:503});
 let spec:Spec;let material:Material|undefined;try{const raw=await req.text();if(raw.length>350000)throw new Error('Requisição muito grande.');const value=JSON.parse(raw);spec=parseSpec(value);material=parseMaterial(value.material);}catch{return Response.json({error:'Parâmetros inválidos.'},{status:400});}
 if(running)return Response.json({error:'Já há uma sessão em geração.'},{status:429});
 running=true;
 const abort=new AbortController();const timer=setTimeout(()=>abort.abort(),270000);
 const stop=()=>abort.abort();req.signal.addEventListener('abort',stop,{once:true});if(req.signal.aborted)stop();
 const encoder=new TextEncoder();
 const stream=new ReadableStream<Uint8Array>({start(controller){
  const emit=(event:Event)=>{if(!abort.signal.aborted)controller.enqueue(encoder.encode(JSON.stringify(event)+'\n'));};
  void (async()=>{try{const session=await runCore(spec,cloudflareCall(abort.signal),emit,abort.signal,undefined,material);emit({type:'result',session});}catch(e){try{controller.enqueue(encoder.encode(JSON.stringify({type:'error',message:abort.signal.aborted?'Sessão interrompida ou tempo limite atingido.':e instanceof Error?e.message:'Falha na geração.'})+'\n'));}catch{/* closed stream */}}finally{running=false;clearTimeout(timer);req.signal.removeEventListener('abort',stop);try{controller.close();}catch{/* closed stream */}}})();
 },cancel(){abort.abort();}});
 return new Response(stream,{headers:{'Content-Type':'application/x-ndjson; charset=utf-8','Cache-Control':'no-store','X-Accel-Buffering':'no'}});
}
