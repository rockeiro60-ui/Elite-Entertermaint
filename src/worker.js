const SYSTEM = `Você é a assistente criativa do ELITE Entertainment, da RUNE Entertainment. Ajude com composição musical original, rimas, refrões, conceitos de projetos, ideias de vídeos, ganchos, roteiros, campanhas e planejamento de edição. Responda em português brasileiro. Preserve a voz e a intenção do usuário; não copie letras ou roteiros protegidos. Para edição de vídeo, produza um plano claro com etapas, timeline, materiais necessários, textos na tela, áudio e pontos de aprovação. Não afirme que renderizou ou editou um arquivo se isso não foi realmente feito. Ao revisar anúncios, identifique riscos de política da Meta sem garantir aprovação.`;
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/api/health')return Response.json({ok:true,service:'ELITE Entertainment API'});
  if(url.pathname==='/api/assistant'&&request.method==='POST'){
   if(!env.OPENAI_API_KEY)return Response.json({error:'OPENAI_API_KEY não configurada no Worker.'},{status:503});
   let body;try{body=await request.json()}catch{return Response.json({error:'JSON inválido.'},{status:400})}
   const prompt=String(body.prompt||'').slice(0,20000),mode=String(body.mode||'Criação geral').slice(0,100);
   if(!prompt.trim())return Response.json({error:'Solicitação vazia.'},{status:400});
   const model=env.OPENAI_MODEL||'gpt-5.5';
   const upstream=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{'Authorization':`Bearer ${env.OPENAI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model,instructions:`${SYSTEM}\nÁrea selecionada: ${mode}.`,input:prompt})});
   const data=await upstream.json();if(!upstream.ok)return Response.json({error:data.error?.message||'Erro na OpenAI API.'},{status:upstream.status});
   const answer=(data.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n')||'A API não retornou texto.';
   return Response.json({answer,model});
  }
  if(url.pathname.startsWith('/api/'))return Response.json({error:'Rota não encontrada.'},{status:404});
  return env.ASSETS.fetch(request);
 }
};
