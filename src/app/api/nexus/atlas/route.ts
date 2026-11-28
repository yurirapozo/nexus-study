import {authorize} from '../../../../lib/nexus/auth-server';
import {archives,allowedPdf,extractDocuments,filterDocuments,type AtlasDocument} from '../../../../lib/nexus/atlas';
import {MAX_MATERIAL} from '../../../../lib/nexus/material';
export const runtime='nodejs';
export const maxDuration=180;
let importing=false;
async function limited(response:Response,max:number){if(!response.ok||!response.body)throw Error(`Fonte indisponível (HTTP ${response.status}).`);if(Number(response.headers.get('content-length')||0)>max)throw Error('Arquivo acima do limite.');const reader=response.body.getReader();const chunks:Uint8Array[]=[];let size=0;try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max)throw Error('Arquivo acima do limite.');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});reader.releaseLock();}const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}return bytes;}
export async function POST(req:Request){
 if(process.env.NODE_ENV==='production'&&process.env.NEXUS_ENABLE_PRODUCTION!=='true')return Response.json({error:'ATLAS online desativado.'},{status:403});
 const auth=await authorize(req);if(auth.error)return auth.error;
 const origin=req.headers.get('origin');if(origin&&origin!==new URL(req.url).origin)return Response.json({error:'Origem não autorizada.'},{status:403});
 let v;try{const raw=await req.text();if(raw.length>5000)throw Error();v=JSON.parse(raw);}catch{return Response.json({error:'Solicitação inválida.'},{status:400});}
 const archive=archives.find(a=>a.id===v?.archive);if(!archive)return Response.json({error:'Acervo inválido.'},{status:400});
 if(v.action==='search'){
  if(typeof v.query!=='string'||v.query.length>150||!['all','prova','gabarito','material'].includes(v.kind))return Response.json({error:'Filtro inválido.'},{status:400});
  const results=await Promise.all(archive.pages.map(async page=>{try{const r=await fetch(page,{redirect:'error',cache:'no-store',signal:AbortSignal.any([req.signal,AbortSignal.timeout(14000)]),headers:{Accept:'text/html','User-Agent':'NexusStudy educational archive'}});if(!r.headers.get('content-type')?.includes('text/html'))throw Error();const html=new TextDecoder().decode(await limited(r,2_000_000));return {page,docs:extractDocuments(html,page,archive.id),ok:true};}catch{return {page,docs:[] as AtlasDocument[],ok:false};}}));
  const unique=[...new Map(results.flatMap(r=>r.docs).map(d=>[d.url,d])).values()];return Response.json({documents:filterDocuments(unique,v.query,v.kind),total:unique.length,consulted:results.filter(r=>r.ok).map(r=>r.page),failed:results.filter(r=>!r.ok).map(r=>r.page)});
 }
 if(v.action!=='import'||v.consent!==true||typeof v.url!=='string'||v.url.length>2000||!allowedPdf(v.url,archive.id))return Response.json({error:'PDF ou autorização inválidos.'},{status:400});
 if(importing)return Response.json({error:'Uma importação já está em andamento.'},{status:429});
 const token=process.env.CLOUDFLARE_API_TOKEN,account=process.env.CLOUDFLARE_ACCOUNT_ID;if(!token||!account||! /^[a-f0-9]{32}$/i.test(account))return Response.json({error:'Confira as credenciais da Cloudflare.'},{status:503});
 importing=true;const signal=AbortSignal.any([req.signal,AbortSignal.timeout(165000)]);
 try{const response=await fetch(v.url,{redirect:'error',cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(25000)])});const bytes=await limited(response,4*1024*1024);if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw Error('A fonte não retornou um PDF válido.');const name=decodeURIComponent(new URL(v.url).pathname.split('/').pop()||'prova.pdf').slice(-170);const form=new FormData();form.append('files',new Blob([bytes.buffer as ArrayBuffer],{type:'application/pdf'}),name);form.append('conversionOptions',JSON.stringify({pdf:{metadata:false}}));const r=await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/tomarkdown`,{method:'POST',headers:{Authorization:`Bearer ${token}`},body:form,signal,cache:'no-store'});if(!r.ok)throw Error(`Cloudflare retornou HTTP ${r.status}. Confira o limite e permissões.`);const data=await r.json();const item=data.result?.[0];if(!data.success||item?.format==='error'||typeof item?.data!=='string'||!item.data.trim())throw Error('Não foi possível extrair texto. Importe manualmente no Vision.');const text=item.data.trim();return Response.json({material:{name:`${archive.name} · ${name}`.slice(0,200),kind:'pdf',text:text.slice(0,MAX_MATERIAL),sourceUrl:v.url},truncated:text.length>MAX_MATERIAL});}catch(e){return Response.json({error:signal.aborted?'Importação cancelada ou tempo limite.':e instanceof Error?e.message:'Falha na importação.'},{status:502});}finally{importing=false;}
}
