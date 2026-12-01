# ELITE Entertainment — RUNE Entertainment

Primeira base funcional da plataforma privada: painel, assistente conectado à OpenAI Responses API via Cloudflare Worker, biblioteca de comandos fornecidos pelo usuário, estilos, favoritos e rascunhos locais.

## O que já está incluído
- Logo original RUNE Entertainment copiada sem edição para `public/assets/rune-entertainment-original.jpeg`.
- Interface responsiva em português.
- Biblioteca com os comandos de edição listados no briefing.
- Catálogo de estilos de legenda, ganchos e temas.
- Assistente IA por Cloudflare Worker. A chave nunca vai para o navegador.
- Favoritos e rascunhos locais para demonstração.

## O que ainda NÃO está implementado
- Renderização/corte real de vídeos, geração de prévias e processamento de áudio.
- Upload de mídia para armazenamento persistente R2.
- Persistência de projetos entre dispositivos via D1.
- Controle de acesso configurado. A publicação deve ficar protegida pelo Cloudflare Access antes de uso real.

Não apresente a interface atual como um editor de vídeo que já renderiza arquivos: ela prepara briefings e conversa com a IA. A etapa de processamento audiovisual será uma integração própria.

## Publicar na Cloudflare
1. Envie este projeto ao repositório privado `entertainment` no GitHub.
2. Na Cloudflare, instale/abra Workers & Pages e conecte o repositório.
3. Configure o deploy do Worker com este `wrangler.toml`.
4. Em Worker > Settings > Variables and Secrets, crie o secret `OPENAI_API_KEY` com a chave da OpenAI. Nunca a coloque no GitHub nem no HTML.
5. `OPENAI_MODEL` está definido como `gpt-5.5`; ajuste para um modelo habilitado na sua conta API se necessário.
6. Configure Cloudflare Access (Zero Trust) para permitir somente seu e-mail. Faça isso antes de compartilhar/publicar o endereço.
7. Teste `/api/health` e depois o Assistente IA.

## Próximas etapas de desenvolvimento
- Criar D1 e ativar persistência de projetos com identidade do Cloudflare Access.
- Criar R2 para upload de vídeos, imagens e músicas.
- Integrar pipeline de processamento com FFmpeg/WASM ou serviço de renderização apropriado, geração de proxy/preview e fila de jobs.
- Implementar fluxo de aprovação antes de renderização final.
- Só então ativar botões com ações de edição real.

## Desenvolvimento local
Requer Node.js e Wrangler:
```bash
npm install -g wrangler
wrangler dev
```
Configure `OPENAI_API_KEY` como secret local do Wrangler (`.dev.vars`) e não faça commit desse arquivo.
