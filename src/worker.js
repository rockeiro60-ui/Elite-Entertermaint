
const SYSTEM = `Você é a assistente criativa do ELITE Entertainment, da RUNE Entertainment.

Ajude com composição musical original, rimas, refrões, conceitos de projetos, ideias de vídeos, ganchos, roteiros, campanhas e planejamento de edição.

Responda sempre em português brasileiro. Preserve a voz e a intenção do usuário. Não copie letras ou roteiros protegidos.

Para edição de vídeo, produza planos claros com etapas, timeline, materiais necessários, textos na tela, áudio e pontos de aprovação.

Não afirme que renderizou ou editou um arquivo se isso não foi realmente feito. Ao revisar anúncios, identifique riscos de política da Meta sem garantir aprovação.`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({
        ok: true,
        service: "ELITE Entertainment API",
        provider: "Google Gemini"
      });
    }

    if (url.pathname === "/api/assistant" && request.method === "POST") {
      if (!env.GEMINI_API_KEY) {
        return Response.json(
          { error: "GEMINI_API_KEY não configurada no Worker." },
          { status: 503 }
        );
      }

      let body;

      try {
        body = await request.json();
      } catch {
        return Response.json(
          { error: "JSON inválido." },
          { status: 400 }
        );
      }

      const prompt = String(body.prompt || "").slice(0, 20000);
      const mode = String(body.mode || "Criação geral").slice(0, 100);

      if (!prompt.trim()) {
        return Response.json(
          { error: "Solicitação vazia." },
          { status: 400 }
        );
      }

      const model = "gemini-3.5-flash-lite";

      try {
        const upstream = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/interactions",
          {
            method: "POST",
            headers: {
              "x-goog-api-key": env.GEMINI_API_KEY,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              model,
              store: false,
              system_instruction: `${SYSTEM}\nÁrea selecionada: ${mode}.`,
              input: prompt
            })
          }
        );

        const data = await upstream.json();

        if (!upstream.ok) {
          return Response.json(
            {
              error:
                data.error?.message ||
                data.message ||
                "Erro na API do Gemini."
            },
            { status: upstream.status }
          );
        }

        const answer = (data.steps || [])
          .filter(step => step.type === "model_output")
          .flatMap(step => step.content || [])
          .filter(part => part.type === "text")
          .map(part => part.text)
          .join("\n");

        if (!answer) {
          return Response.json(
            { error: "O Gemini não retornou texto." },
            { status: 502 }
          );
        }

        return Response.json({
          answer,
          model,
          provider: "Google Gemini"
        });

      } catch (error) {
        return Response.json(
          { error: "Falha ao conectar com o Gemini: " + error.message },
          { status: 502 }
        );
      }
    }

    if (url.pathname.startsWith("/api/")) {
      return Response.json(
        { error: "Rota não encontrada." },
        { status: 404 }
      );
    }

    return env.ASSETS.fetch(request);
  }
};
