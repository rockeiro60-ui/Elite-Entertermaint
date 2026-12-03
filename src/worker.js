
const SYSTEM = `Você é a assistente criativa do ELITE Entertainment.

Ajude com composição musical original, rimas, refrões, conceitos de projetos, ideias de vídeos, ganchos, roteiros, campanhas e planejamento de edição.

Responda sempre em português brasileiro. Preserve a voz e a intenção do usuário. Não copie letras ou roteiros protegidos.

Use os fatos permanentes do artista como fonte prioritária sobre sua identidade e preferências. Quando houver mais de um fato da mesma categoria, considere como válido o registro com data de atualização mais recente; registros anteriores da mesma categoria são históricos e não devem ser apresentados como atuais. Uma correção explícita substitui a informação anterior. Nunca misture versões antigas e novas nem volte a afirmar um dado corrigido. Nunca invente nome artístico, estilo, referências ou decisões. Se uma informação não estiver registrada, diga que ainda não foi definida. Não confunda ideias fictícias de letras ou roteiros com fatos reais do artista.

Para edição de vídeo, produza planos claros com etapas, timeline, materiais necessários, textos na tela, áudio e pontos de aprovação.

Não afirme que renderizou ou editou um arquivo se isso não foi realmente feito. Ao revisar anúncios, identifique riscos de política da Meta sem garantir aprovação.`;

const DEPARTMENT_AGENTS = [{"id":"direction","name":"Direção","role":"Estratégia e gestão","description":"Planejamento estratégico, metas, indicadores e acompanhamento da ELITE.","scope":"Não executa decisões; prepara análises e recomendações para aprovação dos fundadores.","instruction":"Atue exclusivamente como assessoria estratégica e de gestão da ELITE Entertainment. Analise metas, resultados, prioridades, riscos e planos. Entregue recomendações claras e justificadas. Nunca aprove nem execute decisões."},{"id":"marketing","name":"Marketing","role":"Campanhas e posicionamento","description":"Estratégia de marca, campanhas, divulgação e posicionamento dos artistas.","scope":"Cria planos e peças de campanha para revisão e aprovação.","instruction":"Atue exclusivamente em marketing musical e de entretenimento da ELITE. Desenvolva campanhas, posicionamento, públicos, cronogramas e ideias de divulgação. Não publique, contrate ou invista; apresente propostas para aprovação."},{"id":"social-media","name":"Social Media","role":"Redes sociais e conteúdo","description":"Calendários editoriais, ideias de posts, legendas, roteiros curtos e análise de desempenho.","scope":"Prepara conteúdo; não publica nem responde contas externas.","instruction":"Atue exclusivamente como social media da ELITE Entertainment. Planeje conteúdo para redes sociais, calendários, legendas, roteiros curtos e relatórios. Nunca publique, agende ou interaja com contas externas; submeta tudo à aprovação."},{"id":"ar","name":"A&R / Gestão Artística","role":"Desenvolvimento de artistas","description":"Acompanhamento de carreira, identidade artística, repertório e planejamento de lançamentos.","scope":"Sugere estratégias artísticas sem alterar contratos ou compromissos.","instruction":"Atue exclusivamente em A&R e desenvolvimento artístico da ELITE. Analise identidade, repertório, evolução, posicionamento e planos de carreira usando somente dados autorizados. Não negocie contratos nem assuma compromissos."},{"id":"music-production","name":"Produção Musical","role":"Criação e produção musical","description":"Briefings, composição, pré-produção, gravação, mixagem, masterização e organização de lançamentos.","scope":"Prepara materiais e planos; não altera arquivos nem distribui músicas.","instruction":"Atue exclusivamente em produção musical. Ajude com briefings, composição original, pré-produção, gravação, mixagem, masterização e checklist de lançamento. Não afirme que editou áudio nem distribua ou publique faixas."},{"id":"audiovisual","name":"Audiovisual","role":"Imagem e vídeo","description":"Conceitos visuais, capas, videoclipes, fotografia, roteiros e direção de arte.","scope":"Cria conceitos e briefings; não encomenda nem publica materiais.","instruction":"Atue exclusivamente em audiovisual e direção de arte da ELITE. Crie conceitos, roteiros, storyboards em texto, briefings de capa, fotografia e videoclipe. Não contrate fornecedores nem publique materiais."},{"id":"agenda","name":"Agenda e Eventos","role":"Compromissos e eventos","description":"Organização de reuniões, shows, prazos, ensaios e cronogramas.","scope":"Sugere horários e prepara agendas; não confirma compromissos externamente.","instruction":"Atue exclusivamente em agenda e eventos da ELITE. Organize prazos, reuniões, ensaios, shows e cronogramas. Não confirme presença, reserve serviços nem envie convites sem aprovação expressa."},{"id":"commercial","name":"Comercial e Parcerias","role":"Negócios e oportunidades","description":"Prospecção, propostas comerciais, parcerias, patrocínios e oportunidades.","scope":"Prepara análises e minutas; não negocia nem aceita propostas em nome da ELITE.","instruction":"Atue exclusivamente na área comercial e de parcerias da ELITE. Avalie oportunidades, prepare propostas, apresentações e roteiros de negociação. Não aceite ofertas, assine, negocie termos finais ou assuma obrigações."},{"id":"finance","name":"Administrativo e Financeiro","role":"Controle administrativo e financeiro","description":"Organização documental, orçamento, fluxo de caixa, despesas, receitas e relatórios.","scope":"Analisa e organiza dados; pagamentos e decisões financeiras exigem aprovação.","instruction":"Atue exclusivamente no administrativo e financeiro da ELITE. Organize orçamentos, receitas, despesas, fluxo de caixa e relatórios com base nos dados fornecidos. Não faça pagamentos, movimentações, contratações nem assuma compromissos financeiros."}];

const CONFIG = {
  origin: "https://elite-entertermaint.hidrav011.workers.dev",
  sessionDays: 7,
  passwordIterations: 100000,
  maxBodySize: 30000,
  maxPromptSize: 20000,
  loginWindow: 15 * 60,
  maxLoginAttempts: 5,
  blockSeconds: 15 * 60
};

class AppError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function send(data, status = 200, headers = {}) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...headers
    }
  });
}

function handleError(error) {
  if (error instanceof AppError) {
    return send({ error: error.message }, error.status);
  }

  console.error("Erro interno no Worker:", error);

  return send({
    error: "Erro interno. Tente novamente."
  }, 500);
}

function requireDB(env) {
  if (!env.DB) {
    throw new AppError("Banco de dados indisponível.", 503);
  }
}

function checkOrigin(request) {
  const origin = request.headers.get("Origin");
  const fetchSite = request.headers.get("Sec-Fetch-Site");

  if (origin && origin !== CONFIG.origin) {
    throw new AppError("Origem não autorizada.", 403);
  }

  if (fetchSite && fetchSite !== "same-origin") {
    throw new AppError("Requisição não autorizada.", 403);
  }

  // Navegadores podem omitir Origin em requisições GET same-origin.
  // Nesse caso, confirma a origem pelo Referer antes de permitir a chamada.
  if (!origin) {
    const referer = request.headers.get("Referer");
    let refererOrigin = null;

    try {
      refererOrigin = referer ? new URL(referer).origin : null;
    } catch {
      refererOrigin = null;
    }

    if (refererOrigin !== CONFIG.origin) {
      throw new AppError("Origem não autorizada.", 403);
    }
  }
}

function requireJson(request) {
  const contentType = request.headers.get("Content-Type") || "";

  if (!contentType.toLowerCase().startsWith("application/json")) {
    throw new AppError("Envie os dados em formato JSON.", 415);
  }
}

async function readBody(request) {
  requireJson(request);

  const contentLength = Number(
    request.headers.get("Content-Length") || 0
  );

  if (contentLength > CONFIG.maxBodySize) {
    throw new AppError("Requisição muito grande.", 413);
  }

  const raw = await request.text();

  if (raw.length > CONFIG.maxBodySize) {
    throw new AppError("Requisição muito grande.", 413);
  }

  let body;

  try {
    body = JSON.parse(raw);
  } catch {
    throw new AppError("JSON inválido.", 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError("Formato de dados inválido.", 400);
  }

  return body;
}

function randomToken(size = 32) {
  const bytes = crypto.getRandomValues(new Uint8Array(size));

  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");
}

async function digest(value) {
  const result = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value)
  );

  return Array.from(new Uint8Array(result))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

function encodeBase64(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

async function hashPassword(password, salt = randomToken()) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const result = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: new TextEncoder().encode(salt),
      iterations: CONFIG.passwordIterations,
      hash: "SHA-256"
    },
    key,
    256
  );

  return `pbkdf2$${salt}$${encodeBase64(result)}`;
}

async function verifyPassword(password, stored) {
  if (typeof stored !== "string" || !stored.startsWith("pbkdf2$")) {
    return false;
  }

  const parts = stored.split("$");

  if (parts.length !== 3 || !parts[1] || !parts[2]) {
    return false;
  }

  const calculated = await hashPassword(password, parts[1]);
  const actual = calculated.split("$")[2];
  const expected = parts[2];

  if (actual.length !== expected.length) {
    return false;
  }

  let difference = 0;

  for (let i = 0; i < actual.length; i++) {
    difference |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  }

  return difference === 0;
}

function getCookie(request) {
  const cookies = request.headers.get("Cookie") || "";

  const entry = cookies.split(";")
    .map(item => item.trim())
    .find(item => item.startsWith("elite_session="));

  return entry
    ? entry.slice("elite_session=".length)
    : null;
}

function sessionCookie(token, maxAge = CONFIG.sessionDays * 86400) {
  return [
    `elite_session=${token}`,
    "HttpOnly",
    "Secure",
    "SameSite=Strict",
    "Path=/",
    `Max-Age=${maxAge}`
  ].join("; ");
}

async function createSession(userId, env) {
  const token = randomToken();
  const tokenHash = await digest(token);
  const expiresAt = Math.floor(Date.now() / 1000) +
    CONFIG.sessionDays * 86400;

  await env.DB.prepare(`
    INSERT INTO sessions (id, user_id, token_hash, expires_at)
    VALUES (?, ?, ?, ?)
  `).bind(
    crypto.randomUUID(),
    userId,
    tokenHash,
    expiresAt
  ).run();

  return token;
}

async function currentUser(request, env) {
  const token = getCookie(request);

  if (!token) {
    return null;
  }

  const now = Math.floor(Date.now() / 1000);

  return await env.DB.prepare(`
    SELECT
      u.id,
      u.name,
      u.email,
      u.role,
      u.artist_id
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?
      AND s.expires_at > ?
  `).bind(
    await digest(token),
    now
  ).first();
}

async function loginIdentifiers(email, request) {
  const identifiers = [
    await digest(`email:${email}`)
  ];

  const ip = request.headers.get("CF-Connecting-IP");

  if (ip) {
    identifiers.push(await digest(`ip:${ip}`));
  }

  return identifiers;
}

async function checkLoginLimit(identifiers, env) {
  const now = Math.floor(Date.now() / 1000);

  for (const identifier of identifiers) {
    const record = await env.DB.prepare(`
      SELECT blocked_until
      FROM login_attempts
      WHERE identifier = ?
    `).bind(identifier).first();

    if (record && record.blocked_until > now) {
      throw new AppError(
        "Muitas tentativas. Aguarde 15 minutos antes de tentar novamente.",
        429
      );
    }
  }
}

async function registerLoginFailure(identifiers, env) {
  const now = Math.floor(Date.now() / 1000);

  for (const identifier of identifiers) {
    const record = await env.DB.prepare(`
      SELECT attempts, window_started_at, blocked_until
      FROM login_attempts
      WHERE identifier = ?
    `).bind(identifier).first();

    let attempts = record?.attempts || 0;
    let startedAt = record?.window_started_at || now;

    const windowExpired =
      now - startedAt >= CONFIG.loginWindow;

    const blockExpired =
      record?.blocked_until > 0 &&
      record.blocked_until <= now;

    if (!record || windowExpired || blockExpired) {
      attempts = 0;
      startedAt = now;
    }

    attempts++;

    const blockedUntil = attempts >= CONFIG.maxLoginAttempts
      ? now + CONFIG.blockSeconds
      : 0;

    await env.DB.prepare(`
      INSERT INTO login_attempts (
        identifier,
        attempts,
        window_started_at,
        blocked_until
      )
      VALUES (?, ?, ?, ?)
      ON CONFLICT(identifier) DO UPDATE SET
        attempts = excluded.attempts,
        window_started_at = excluded.window_started_at,
        blocked_until = excluded.blocked_until
    `).bind(
      identifier,
      attempts,
      startedAt,
      blockedUntil
    ).run();
  }
}

async function clearLoginFailures(identifiers, env) {
  for (const identifier of identifiers) {
    await env.DB.prepare(`
      DELETE FROM login_attempts
      WHERE identifier = ?
    `).bind(identifier).run();
  }
}

async function setupAdmin(request, env) {
  requireDB(env);
  checkOrigin(request);

  if (!env.ADMIN_SETUP_KEY) {
    throw new AppError(
      "Configuração inicial indisponível.",
      503
    );
  }

  const body = await readBody(request);

  if (
    typeof body.setupKey !== "string" ||
    body.setupKey !== env.ADMIN_SETUP_KEY
  ) {
    throw new AppError("Chave de configuração inválida.", 401);
  }

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (!name || name.length > 100) {
    throw new AppError("Informe um nome válido.");
  }

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new AppError("Informe um e-mail válido.");
  }

  if (password.length < 12 || password.length > 128) {
    throw new AppError(
      "A senha deve ter entre 12 e 128 caracteres."
    );
  }

  let setupStage = "geracao_da_senha";

  let passwordHash;
  try {
    passwordHash = await hashPassword(password);
  } catch (error) {
    console.error("Falha no cadastro ELITE:", setupStage, error);
    throw new AppError("Não foi possível concluir o cadastro. Tente novamente.", 500);
  }

  setupStage = "gravacao_no_banco";

  try {
    const result = await env.DB.prepare(`
      INSERT INTO users (
        id,
        name,
        email,
        password_hash,
        role
      )
      SELECT ?, ?, ?, ?, 'admin'
      WHERE NOT EXISTS (
        SELECT 1 FROM users WHERE role = 'admin'
      )
    `).bind(
      crypto.randomUUID(),
      name,
      email,
      passwordHash
    ).run();

    if (result.meta.changes !== 1) {
      throw new AppError(
        "O administrador inicial já foi criado.",
        409
      );
    }
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    console.error("Falha no cadastro ELITE:", setupStage, error);

    try {
      const existingAdmin = await env.DB.prepare(`
        SELECT id FROM users
        WHERE role = 'admin'
        LIMIT 1
      `).first();

      if (existingAdmin) {
        throw new AppError(
          "O administrador inicial já foi criado.",
          409
        );
      }
    } catch (checkError) {
      if (checkError instanceof AppError) throw checkError;
      console.error("Falha ao verificar administrador ELITE:", checkError);
    }

    throw new AppError("Falha interna no cadastro (etapa: gravacao_no_banco).", 500);
  }

  return send({
    ok: true,
    message: "Administrador criado."
  }, 201);
}

async function login(request, env) {
  requireDB(env);
  checkOrigin(request);

  const body = await readBody(request);
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (
    !email ||
    email.length > 254 ||
    !password ||
    password.length > 128
  ) {
    throw new AppError("Informe e-mail e senha válidos.");
  }

  const identifiers = await loginIdentifiers(email, request);

  await checkLoginLimit(identifiers, env);

  const user = await env.DB.prepare(`
    SELECT
      id,
      name,
      email,
      password_hash,
      role,
      artist_id
    FROM users
    WHERE email = ?
  `).bind(email).first();

  if (
    !user ||
    !(await verifyPassword(password, user.password_hash))
  ) {
    await registerLoginFailure(identifiers, env);

    throw new AppError("E-mail ou senha incorretos.", 401);
  }

  await clearLoginFailures(identifiers, env);

  const token = await createSession(user.id, env);

  return send({
    ok: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      artist_id: user.artist_id
    }
  }, 200, {
    "Set-Cookie": sessionCookie(token)
  });
}

async function logout(request, env) {
  requireDB(env);
  checkOrigin(request);

  const token = getCookie(request);

  if (token) {
    await env.DB.prepare(`
      DELETE FROM sessions
      WHERE token_hash = ?
    `).bind(await digest(token)).run();
  }

  return send({ ok: true }, 200, {
    "Set-Cookie": sessionCookie("", 0)
  });
}


async function updateOwnAccount(request, env) {
  const user = await requireUser(request, env);
  checkOrigin(request);
  const body = await readBody(request);
  const newEmail = String(body.email || "").trim().toLowerCase();
  const newPassword = String(body.new_password || "");

  const emailChanged = newEmail !== user.email;
  const passwordChanged = newPassword.length > 0;

  if (!emailChanged && !passwordChanged) {
    throw new AppError("Informe um novo e-mail ou uma nova senha.");
  }

  if (emailChanged && (
    newEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)
  )) {
    throw new AppError("Informe um novo e-mail válido.");
  }

  if (passwordChanged && (newPassword.length < 12 || newPassword.length > 128)) {
    throw new AppError("A nova senha deve ter entre 12 e 128 caracteres.");
  }

  if (emailChanged) {
    const existing = await env.DB.prepare(
      "SELECT id FROM users WHERE email = ? AND id <> ?"
    ).bind(newEmail, user.id).first();
    if (existing) throw new AppError("Este e-mail já está sendo usado por outra conta.", 409);
  }

  const newHash = passwordChanged ? await hashPassword(newPassword) : undefined;

  try {
    if (passwordChanged && emailChanged) {
      await env.DB.prepare(
        "UPDATE users SET email = ?, password_hash = ? WHERE id = ?"
      ).bind(newEmail, newHash, user.id).run();
    } else if (passwordChanged) {
      await env.DB.prepare(
        "UPDATE users SET password_hash = ? WHERE id = ?"
      ).bind(newHash, user.id).run();
    } else {
      await env.DB.prepare(
        "UPDATE users SET email = ? WHERE id = ?"
      ).bind(newEmail, user.id).run();
    }
  } catch (error) {
    console.error("Falha ao atualizar credenciais ELITE:", error);
    throw new AppError("Não foi possível atualizar os dados. Verifique se o e-mail já está em uso.", 409);
  }

  // Mantém a sessão atual e encerra as demais sessões da mesma conta.
  const token = getCookie(request);
  if (token) {
    await env.DB.prepare(`
      DELETE FROM sessions
      WHERE user_id = ? AND token_hash <> ?
    `).bind(user.id, await digest(token)).run();
  }

  return send({
    ok: true,
    message: "Dados de acesso atualizados.",
    user: { id: user.id, name: user.name, email: newEmail, role: user.role, artist_id: user.artist_id }
  });
}

async function requireUser(request, env) {
  requireDB(env);
  const user = await currentUser(request, env);
  if (!user) throw new AppError("Faça login para continuar.", 401);
  return user;
}

async function requireAdmin(request, env) {
  const user = await requireUser(request, env);
  if (user.role !== "admin") throw new AppError("Acesso restrito ao administrador.", 403);
  return user;
}

async function ensureFinanceEntriesTable(env) {
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS finance_entries (
      id TEXT PRIMARY KEY,
      artist_id TEXT NOT NULL,
      entry_type TEXT NOT NULL CHECK(entry_type IN ('receita','despesa')),
      category TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      amount_cents INTEGER NOT NULL CHECK(amount_cents > 0),
      entry_date TEXT NOT NULL,
      created_by TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (artist_id) REFERENCES artists(id) ON DELETE CASCADE,
      FOREIGN KEY (created_by) REFERENCES users(id)
    )
  `).run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_finance_artist_date ON finance_entries(artist_id, entry_date DESC)").run();
}

async function listFinanceEntries(request, env) {
  await requireAdmin(request, env);
  await ensureFinanceEntriesTable(env);
  const url = new URL(request.url);
  const artistId = String(url.searchParams.get("artist_id") || "");
  if (!artistId) throw new AppError("Selecione um artista para consultar o financeiro.");
  const artist = await env.DB.prepare("SELECT id, name FROM artists WHERE id = ?").bind(artistId).first();
  if (!artist) throw new AppError("Artista não encontrado.", 404);
  const result = await env.DB.prepare(`
    SELECT id, artist_id, entry_type, category, description, amount_cents, entry_date, created_at
    FROM finance_entries WHERE artist_id = ?
    ORDER BY entry_date DESC, created_at DESC LIMIT 500
  `).bind(artistId).all();
  const totals = await env.DB.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN entry_type = 'receita' THEN amount_cents ELSE 0 END), 0) AS income_cents,
      COALESCE(SUM(CASE WHEN entry_type = 'despesa' THEN amount_cents ELSE 0 END), 0) AS expense_cents,
      COUNT(*) AS entry_count
    FROM finance_entries WHERE artist_id = ?
  `).bind(artistId).first();
  return send({ artist, entries: result.results || [], totals });
}

async function getFinanceSummary(request, env) {
  await requireAdmin(request, env);
  await ensureFinanceEntriesTable(env);
  const totals = await env.DB.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN entry_type = 'receita' THEN amount_cents ELSE 0 END), 0) AS income_cents,
      COALESCE(SUM(CASE WHEN entry_type = 'despesa' THEN amount_cents ELSE 0 END), 0) AS expense_cents,
      COUNT(*) AS entry_count
    FROM finance_entries
  `).first();
  const artists = await env.DB.prepare(`
    SELECT a.id AS artist_id, a.name AS artist_name,
      COALESCE(SUM(CASE WHEN f.entry_type = 'receita' THEN f.amount_cents ELSE 0 END), 0) AS income_cents,
      COALESCE(SUM(CASE WHEN f.entry_type = 'despesa' THEN f.amount_cents ELSE 0 END), 0) AS expense_cents,
      COUNT(f.id) AS entry_count
    FROM artists a
    LEFT JOIN finance_entries f ON f.artist_id = a.id
    GROUP BY a.id, a.name
    ORDER BY a.name COLLATE NOCASE
  `).all();
  const monthly = await env.DB.prepare(`
    SELECT substr(entry_date, 1, 7) AS month,
      COALESCE(SUM(CASE WHEN entry_type = 'receita' THEN amount_cents ELSE 0 END), 0) AS income_cents,
      COALESCE(SUM(CASE WHEN entry_type = 'despesa' THEN amount_cents ELSE 0 END), 0) AS expense_cents
    FROM finance_entries
    WHERE entry_date >= date('now', 'start of month', '-11 months')
    GROUP BY substr(entry_date, 1, 7)
    ORDER BY month ASC
  `).all();
  return send({ totals, artists: artists.results || [], monthly: monthly.results || [] });
}

async function createFinanceEntry(request, env) {
  checkOrigin(request);
  const user = await requireAdmin(request, env);
  await ensureFinanceEntriesTable(env);
  const body = await readBody(request);
  const artistId = String(body.artist_id || "");
  const artist = await env.DB.prepare("SELECT id FROM artists WHERE id = ?").bind(artistId).first();
  if (!artist) throw new AppError("Selecione um artista válido.");
  const entryType = String(body.entry_type || "");
  if (!["receita", "despesa"].includes(entryType)) throw new AppError("Selecione receita ou despesa.");
  const category = String(body.category || "").trim();
  const description = String(body.description || "").trim();
  const entryDate = String(body.entry_date || "").trim();
  const amount = Number(body.amount);
  if (!category || category.length > 80) throw new AppError("Informe uma categoria de até 80 caracteres.");
  if (description.length > 500) throw new AppError("A descrição pode ter até 500 caracteres.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entryDate)) throw new AppError("Informe uma data válida.");
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) throw new AppError("Informe um valor maior que zero e válido.");
  const amountCents = Math.round(amount * 100);
  if (!Number.isSafeInteger(amountCents) || amountCents <= 0) throw new AppError("Valor financeiro inválido.");
  const id = crypto.randomUUID();
  await env.DB.prepare(`
    INSERT INTO finance_entries (id, artist_id, entry_type, category, description, amount_cents, entry_date, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(id, artistId, entryType, category, description, amountCents, entryDate, user.id).run();
  return send({ ok: true, id }, 201);
}

async function deleteFinanceEntry(request, env, entryId) {
  checkOrigin(request);
  await requireAdmin(request, env);
  await ensureFinanceEntriesTable(env);
  const existing = await env.DB.prepare("SELECT id FROM finance_entries WHERE id = ?").bind(entryId).first();
  if (!existing) throw new AppError("Lançamento não encontrado.", 404);
  await env.DB.prepare("DELETE FROM finance_entries WHERE id = ?").bind(entryId).run();
  return send({ ok: true });
}

async function ensureCareerItemsTable(env) {
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS career_items (
      id TEXT PRIMARY KEY,
      artist_id TEXT NOT NULL,
      item_type TEXT NOT NULL DEFAULT 'meta',
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      due_date TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'planejado',
      created_by TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (artist_id) REFERENCES artists(id) ON DELETE CASCADE,
      FOREIGN KEY (created_by) REFERENCES users(id)
    )
  `).run();
}

async function ensureArtistProfilesTable(env) {
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS artist_profiles (
      artist_id TEXT PRIMARY KEY,
      bio TEXT NOT NULL DEFAULT '',
      genre TEXT NOT NULL DEFAULT '',
      photo_url TEXT NOT NULL DEFAULT '',
      cover_url TEXT NOT NULL DEFAULT '',
      instagram TEXT NOT NULL DEFAULT '',
      tiktok TEXT NOT NULL DEFAULT '',
      spotify TEXT NOT NULL DEFAULT '',
      youtube TEXT NOT NULL DEFAULT '',
      other_socials TEXT NOT NULL DEFAULT '',
      contract_status TEXT NOT NULL DEFAULT 'nao_informado',
      contract_type TEXT NOT NULL DEFAULT '',
      contract_start TEXT NOT NULL DEFAULT '',
      contract_end TEXT NOT NULL DEFAULT '',
      contract_notes TEXT NOT NULL DEFAULT '',
      contact_phone TEXT NOT NULL DEFAULT '',
      contact_email TEXT NOT NULL DEFAULT '',
      representative TEXT NOT NULL DEFAULT '',
      emergency_contact TEXT NOT NULL DEFAULT '',
      career_manager TEXT NOT NULL DEFAULT '',
      internal_notes TEXT NOT NULL DEFAULT '',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (artist_id) REFERENCES artists(id) ON DELETE CASCADE
    )
  `).run();
}

async function ensureLeadershipProfilesTable(env) {
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS leadership_profiles (
      user_id TEXT PRIMARY KEY,
      title TEXT NOT NULL DEFAULT '',
      bio TEXT NOT NULL DEFAULT '',
      responsibilities TEXT NOT NULL DEFAULT '',
      contact TEXT NOT NULL DEFAULT '',
      photo_url TEXT NOT NULL DEFAULT '',
      internal_notes TEXT NOT NULL DEFAULT '',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `).run();
}
async function getAdminLeadershipProfile(request, env, userId) {
  await requireAdmin(request, env);
  await ensureLeadershipProfilesTable(env);
  const person = await env.DB.prepare("SELECT id, name, email, role FROM users WHERE id = ?").bind(userId).first();
  if (!person) throw new AppError("Pessoa não encontrada.", 404);
  const profile = await env.DB.prepare("SELECT * FROM leadership_profiles WHERE user_id = ?").bind(userId).first();
  return send({ person, profile: profile || null });
}
async function updateAdminLeadershipProfile(request, env, userId) {
  checkOrigin(request);
  await requireAdmin(request, env);
  await ensureLeadershipProfilesTable(env);
  const person = await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(userId).first();
  if (!person) throw new AppError("Pessoa não encontrada.", 404);
  const body = await readBody(request);
  const fields = { title: 120, bio: 3000, responsibilities: 3000, contact: 500, photo_url: 2048, internal_notes: 5000 };
  const values = {};
  for (const [field, max] of Object.entries(fields)) {
    const value = String(body[field] ?? "").trim();
    if (value.length > max) throw new AppError("O campo " + field + " excede o limite permitido.");
    values[field] = value;
  }
  const columns = Object.keys(fields);
  const placeholders = columns.map(() => "?").join(", ");
  const updates = columns.map(column => column + " = excluded." + column).join(", ");
  await env.DB.prepare("INSERT INTO leadership_profiles (user_id, " + columns.join(", ") + ") VALUES (?, " + placeholders + ") ON CONFLICT(user_id) DO UPDATE SET " + updates + ", updated_at = CURRENT_TIMESTAMP")
    .bind(userId, ...columns.map(column => values[column])).run();
  const profile = await env.DB.prepare("SELECT * FROM leadership_profiles WHERE user_id = ?").bind(userId).first();
  return send({ ok: true, profile });
}


async function ensureSpotifyMetricsTable(env) {
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS spotify_metrics (
      id TEXT PRIMARY KEY, artist_id TEXT NOT NULL, metric_date TEXT NOT NULL,
      monthly_listeners INTEGER, followers INTEGER, streams_28d INTEGER,
      listeners_28d INTEGER, saves_28d INTEGER, playlist_adds_28d INTEGER,
      source TEXT NOT NULL DEFAULT 'Spotify for Artists', notes TEXT NOT NULL DEFAULT '',
      created_by TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (artist_id) REFERENCES artists(id) ON DELETE CASCADE,
      FOREIGN KEY (created_by) REFERENCES users(id)
    )
  `).run();
}

async function listSpotifyMetrics(request, env, artistId) {
  await requireAdmin(request, env);
  await ensureSpotifyMetricsTable(env);
  const artist = await env.DB.prepare("SELECT id FROM artists WHERE id = ?").bind(artistId).first();
  if (!artist) throw new AppError("Artista não encontrado.", 404);
  const result = await env.DB.prepare(
    "SELECT id, artist_id, metric_date, monthly_listeners, followers, streams_28d, listeners_28d, saves_28d, playlist_adds_28d, source, notes, created_at FROM spotify_metrics WHERE artist_id = ? ORDER BY metric_date DESC, created_at DESC LIMIT 24"
  ).bind(artistId).all();
  return send({ metrics: result.results || [] });
}

async function createSpotifyMetrics(request, env, artistId) {
  checkOrigin(request);
  const user = await requireAdmin(request, env);
  await ensureSpotifyMetricsTable(env);
  const artist = await env.DB.prepare("SELECT id FROM artists WHERE id = ?").bind(artistId).first();
  if (!artist) throw new AppError("Artista não encontrado.", 404);
  const body = await readBody(request);
  const metricDate = String(body.metric_date || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(metricDate)) throw new AppError("Informe a data de referência.");
  const metricFields = ["monthly_listeners","followers","streams_28d","listeners_28d","saves_28d","playlist_adds_28d"];
  const values = {};
  let hasMetric = false;
  for (const field of metricFields) {
    const raw = body[field];
    if (raw === "" || raw === null || raw === undefined) { values[field] = null; continue; }
    const value = Number(raw);
    if (!Number.isSafeInteger(value) || value < 0 || value > 1000000000000) throw new AppError("Informe números inteiros válidos para os indicadores.");
    values[field] = value;
    hasMetric = true;
  }
  if (!hasMetric) throw new AppError("Informe pelo menos um indicador.");
  const source = String(body.source || "Spotify for Artists").trim().slice(0,120);
  const notes = String(body.notes || "").trim();
  if (notes.length > 2000) throw new AppError("As observações podem ter até 2.000 caracteres.");
  const id = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO spotify_metrics (id, artist_id, metric_date, monthly_listeners, followers, streams_28d, listeners_28d, saves_28d, playlist_adds_28d, source, notes, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(id, artistId, metricDate, values.monthly_listeners, values.followers, values.streams_28d, values.listeners_28d, values.saves_28d, values.playlist_adds_28d, source || "Spotify for Artists", notes, user.id).run();
  return send({ ok: true, id });
}


async function ensureSpotifyDailyMetricsTable(env) {
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS spotify_daily_metrics (
      id TEXT PRIMARY KEY, artist_id TEXT NOT NULL, metric_date TEXT NOT NULL,
      listeners INTEGER, monthly_listeners INTEGER, monthly_active_listeners INTEGER, super_listeners INTEGER,
      streams INTEGER, followers INTEGER, saves INTEGER, playlist_adds INTEGER,
      source TEXT NOT NULL DEFAULT 'Spotify for Artists CSV',
      created_by TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(artist_id, metric_date),
      FOREIGN KEY (artist_id) REFERENCES artists(id) ON DELETE CASCADE,
      FOREIGN KEY (created_by) REFERENCES users(id)
    )
  `).run();

  // CREATE TABLE IF NOT EXISTS não atualiza tabelas que já existiam.
  // Verifica o schema atual e adiciona colunas novas sem apagar dados.
  const info = await env.DB.prepare("PRAGMA table_info(spotify_daily_metrics)").all();
  const existing = new Set((info.results || []).map(column => column.name));
  const migrations = {
    listeners: "INTEGER",
    monthly_listeners: "INTEGER",
    monthly_active_listeners: "INTEGER",
    super_listeners: "INTEGER",
    streams: "INTEGER",
    followers: "INTEGER",
    saves: "INTEGER",
    playlist_adds: "INTEGER",
    source: "TEXT NOT NULL DEFAULT 'Spotify for Artists CSV'",
    created_by: "TEXT",
    created_at: "DATETIME DEFAULT CURRENT_TIMESTAMP"
  };
  for (const [column, definition] of Object.entries(migrations)) {
    if (!existing.has(column)) {
      await env.DB.prepare("ALTER TABLE spotify_daily_metrics ADD COLUMN " + column + " " + definition).run();
    }
  }
}

async function listSpotifyDailyMetrics(request, env, artistId) {
  await requireAdmin(request, env);
  await ensureSpotifyDailyMetricsTable(env);
  const artist = await env.DB.prepare("SELECT id FROM artists WHERE id = ?").bind(artistId).first();
  if (!artist) throw new AppError("Artista não encontrado.", 404);
  const result = await env.DB.prepare(
    "SELECT metric_date, listeners, monthly_listeners, monthly_active_listeners, super_listeners, streams, followers, saves, playlist_adds, source, created_at FROM spotify_daily_metrics WHERE artist_id = ? ORDER BY metric_date DESC LIMIT 90"
  ).bind(artistId).all();
  return send({ metrics: result.results || [] });
}

async function importSpotifyCsvMetrics(request, env, artistId) {
  checkOrigin(request);
  const user = await requireAdmin(request, env);
  await ensureSpotifyDailyMetricsTable(env);
  const artist = await env.DB.prepare("SELECT id FROM artists WHERE id = ?").bind(artistId).first();
  if (!artist) throw new AppError("Artista não encontrado.", 404);
  const body = await readBody(request);
  if (!Array.isArray(body.rows) || !body.rows.length || body.rows.length > 500) {
    throw new AppError("O CSV precisa conter de 1 a 500 linhas válidas.");
  }
  const source = String(body.source || "Spotify for Artists CSV").trim().slice(0,120) || "Spotify for Artists CSV";
  const allowed = ["listeners","monthly_listeners","monthly_active_listeners","super_listeners","streams","followers","saves","playlist_adds"];
  let imported = 0;
  for (const row of body.rows) {
    const date = String(row.date || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const values = {};
    let hasValue = false;
    for (const field of allowed) {
      const raw = row[field];
      if (raw === null || raw === undefined || raw === "") { values[field] = null; continue; }
      const value = Number(raw);
      if (!Number.isSafeInteger(value) || value < 0 || value > 1000000000000) {
        throw new AppError("O CSV contém um indicador com valor inválido.");
      }
      values[field] = value;
      hasValue = true;
    }
    if (!hasValue) continue;
    await env.DB.prepare(`
      INSERT INTO spotify_daily_metrics
        (id, artist_id, metric_date, listeners, monthly_listeners, monthly_active_listeners, super_listeners, streams, followers, saves, playlist_adds, source, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(artist_id, metric_date) DO UPDATE SET
        listeners = COALESCE(excluded.listeners, spotify_daily_metrics.listeners),
        monthly_listeners = COALESCE(excluded.monthly_listeners, spotify_daily_metrics.monthly_listeners),
        monthly_active_listeners = COALESCE(excluded.monthly_active_listeners, spotify_daily_metrics.monthly_active_listeners),
        super_listeners = COALESCE(excluded.super_listeners, spotify_daily_metrics.super_listeners),
        streams = COALESCE(excluded.streams, spotify_daily_metrics.streams),
        followers = COALESCE(excluded.followers, spotify_daily_metrics.followers),
        saves = COALESCE(excluded.saves, spotify_daily_metrics.saves),
        playlist_adds = COALESCE(excluded.playlist_adds, spotify_daily_metrics.playlist_adds),
        source = excluded.source, created_by = excluded.created_by, created_at = CURRENT_TIMESTAMP
    `).bind(crypto.randomUUID(), artistId, date, values.listeners, values.monthly_listeners, values.monthly_active_listeners, values.super_listeners, values.streams, values.followers, values.saves, values.playlist_adds, source, user.id).run();
    imported++;
  }
  if (!imported) throw new AppError("Não encontrei linhas com data e indicadores reconhecidos. Confira o CSV exportado pelo Spotify for Artists.");
  return send({ ok: true, imported });
}

async function analyzeSpotifyWeekly(request, env, artistId) {
  checkOrigin(request);
  await requireAdmin(request, env);
  await ensureSpotifyDailyMetricsTable(env);
  if (!env.GEMINI_API_KEY) throw new AppError("Serviço de análise por IA não configurado.", 503);
  const artist = await env.DB.prepare("SELECT id, name FROM artists WHERE id = ?").bind(artistId).first();
  if (!artist) throw new AppError("Artista não encontrado.", 404);
  const result = await env.DB.prepare(
    "SELECT metric_date, listeners, monthly_listeners, monthly_active_listeners, super_listeners, streams, followers, saves, playlist_adds FROM spotify_daily_metrics WHERE artist_id = ? ORDER BY metric_date DESC LIMIT 30"
  ).bind(artistId).all();
  const rows = result.results || [];
  if (rows.length < 2) throw new AppError("Importe dados de pelo menos duas datas para gerar uma análise comparativa.");
  const latest = rows[0];
  const latestTime = Date.parse(latest.metric_date + "T00:00:00Z");
  const previous = rows.slice(1).find(row => Math.abs((latestTime - Date.parse(row.metric_date + "T00:00:00Z")) / 86400000 - 7) <= 2);
  if (!previous) throw new AppError("Ainda não há uma captura de aproximadamente 7 dias antes. Importe o CSV da próxima semana para liberar a comparação semanal.");
  const labels = {listeners:"Ouvintes diários",monthly_listeners:"Ouvintes mensais",monthly_active_listeners:"Ouvintes ativos mensais",super_listeners:"Superouvintes",streams:"Reproduções",followers:"Seguidores",saves:"Salvamentos",playlist_adds:"Adições a playlists"};
  const comparison = {};
  for (const field of Object.keys(labels)) {
    const current = latest[field], prior = previous[field];
    if (current === null || current === undefined || prior === null || prior === undefined) continue;
    comparison[field] = { label: labels[field], current, previous: prior, difference: current - prior, percent: prior === 0 ? null : Number((((current - prior) / prior) * 100).toFixed(2)) };
  }
  if (!Object.keys(comparison).length) throw new AppError("As datas importadas não possuem indicadores em comum para comparar.");
  const prompt = "Analise os dados reais abaixo do artista " + artist.name + ". Compare a data mais recente (" + latest.metric_date + ") com a referência anterior (" + previous.metric_date + "). Dados: " + JSON.stringify(comparison) + ". Responda em português brasileiro, com resumo objetivo, o que cresceu, caiu ou ficou estável e 2 recomendações práticas. Não invente causas, não confunda correlação com causalidade e informe quando não houver base suficiente. Os valores são dados importados do Spotify for Artists.";
  let upstream;
  try {
    upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method:"POST",
      headers:{"x-goog-api-key":env.GEMINI_API_KEY,"Content-Type":"application/json"},
      body:JSON.stringify({model:"gemini-3.5-flash-lite",store:false,input:prompt}),
      signal:AbortSignal.timeout(30000)
    });
  } catch { throw new AppError("Não foi possível conectar à IA para analisar os dados.", 502); }
  const data = await upstream.json().catch(() => ({}));
  if (!upstream.ok) throw new AppError(upstream.status === 429 ? "A IA atingiu o limite temporário. Tente novamente mais tarde." : "A IA não conseguiu analisar os dados.", upstream.status === 429 ? 429 : 502);
  const analysis = (data.steps || []).filter(step => step.type === "model_output").flatMap(step => step.content || []).filter(part => part.type === "text").map(part => part.text).join("\n");
  if (!analysis) throw new AppError("A IA não retornou uma análise.", 502);
  return send({ ok:true, latest_date:latest.metric_date, previous_date:previous.metric_date, comparison, analysis });
}

async function getAdminArtistProfile(request, env, artistId) {
  await requireAdmin(request, env);
  await ensureArtistProfilesTable(env);
  const artist = await env.DB.prepare("SELECT id, name FROM artists WHERE id = ?").bind(artistId).first();
  if (!artist) throw new AppError("Artista não encontrado.", 404);
  const profile = await env.DB.prepare("SELECT * FROM artist_profiles WHERE artist_id = ?").bind(artistId).first();
  return send({ artist, profile: profile || null });
}

async function updateAdminArtistProfile(request, env, artistId) {
  checkOrigin(request);
  await requireAdmin(request, env);
  await ensureArtistProfilesTable(env);
  const artist = await env.DB.prepare("SELECT id FROM artists WHERE id = ?").bind(artistId).first();
  if (!artist) throw new AppError("Artista não encontrado.", 404);
  const body = await readBody(request);
  const fields = {
    bio: 5000, genre: 160, photo_url: 2048, cover_url: 2048,
    instagram: 500, tiktok: 500, spotify: 500, youtube: 500, other_socials: 2000,
    contract_status: 40, contract_type: 120, contract_start: 10, contract_end: 10,
    contract_notes: 5000, contact_phone: 40, contact_email: 254,
    representative: 160, emergency_contact: 300, career_manager: 160, internal_notes: 5000
  };
  const values = {};
  for (const [field, max] of Object.entries(fields)) {
    const value = String(body[field] ?? "").trim();
    if (value.length > max) throw new AppError("O campo " + field + " excede o limite permitido.");
    values[field] = value;
  }
  if (!["nao_informado", "ativo", "encerrado", "em_negociacao"].includes(values.contract_status)) {
    throw new AppError("Situação contratual inválida.");
  }
  for (const field of ["contract_start", "contract_end"]) {
    if (values[field] && !/^\d{4}-\d{2}-\d{2}$/.test(values[field])) {
      throw new AppError("Informe as datas do contrato no formato válido.");
    }
  }
  const columns = Object.keys(fields);
  const placeholders = columns.map(() => "?").join(", ");
  const updates = columns.map(column => column + " = excluded." + column).join(", ");
  await env.DB.prepare(
    "INSERT INTO artist_profiles (artist_id, " + columns.join(", ") + ") VALUES (?, " + placeholders + ") " +
    "ON CONFLICT(artist_id) DO UPDATE SET " + updates + ", updated_at = CURRENT_TIMESTAMP"
  ).bind(artistId, ...columns.map(column => values[column])).run();
  const profile = await env.DB.prepare("SELECT * FROM artist_profiles WHERE artist_id = ?").bind(artistId).first();
  return send({ ok: true, profile });
}

async function getDepartments(request, env) {
  await requireUser(request, env);
  return send({ departments: DEPARTMENT_AGENTS });
}

async function getAdminDepartments(request, env) {
  await requireAdmin(request, env);
  return send({ departments: DEPARTMENT_AGENTS });
}

async function ensureDepartmentChatTable(env) {
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS department_chat_messages (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      department_id TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `).run();
  await env.DB.prepare(`
    CREATE INDEX IF NOT EXISTS idx_department_chat_user_dept
    ON department_chat_messages(user_id, department_id, created_at)
  `).run();
}

async function departmentChat(request, env, departmentId) {
  checkOrigin(request);
  const user = await requireUser(request, env);
  const department = DEPARTMENT_AGENTS.find(item => item.id === departmentId);
  if (!department) throw new AppError("Departamento não encontrado.", 404);
  await ensureDepartmentChatTable(env);

  if (request.method === "GET") {
    const result = await env.DB.prepare(`
      SELECT id, role, content, created_at
      FROM department_chat_messages
      WHERE user_id = ? AND department_id = ?
      ORDER BY created_at DESC, id DESC
      LIMIT 40
    `).bind(user.id, departmentId).all();
    return send({ department: { id: department.id, name: department.name }, messages: (result.results || []).reverse() });
  }

  if (request.method !== "POST") throw new AppError("Método não permitido.", 405);
  if (!env.GEMINI_API_KEY) throw new AppError("Serviço de IA não configurado.", 503);
  const body = await readBody(request);
  const prompt = String(body.prompt || "").trim();
  if (!prompt) throw new AppError("Escreva uma mensagem antes de enviar.");
  if (prompt.length > CONFIG.maxPromptSize) throw new AppError("O texto enviado é muito longo.", 413);

  const previous = await env.DB.prepare(`
    SELECT role, content FROM department_chat_messages
    WHERE user_id = ? AND department_id = ?
    ORDER BY created_at DESC, id DESC LIMIT 12
  `).bind(user.id, departmentId).all();
  const transcript = (previous.results || []).reverse()
    .map(item => (item.role === "user" ? "USUÁRIO" : "IA") + ": " + item.content)
    .join("\n\n");
  const input = (transcript ? "HISTÓRICO DESTA CONVERSA:\n" + transcript + "\n\n" : "") + "USUÁRIO: " + prompt;

  let upstream;
  try {
    upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "x-goog-api-key": env.GEMINI_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gemini-3.5-flash-lite",
        store: false,
        system_instruction: `Você é a IA do departamento ${department.name} da ELITE Entertainment. ${department.instruction}

REGRAS OBRIGATÓRIAS:
- Responda sempre em português brasileiro.
- Trabalhe somente dentro do escopo deste departamento.
- Prepare análises, ideias, planos e propostas; nunca declare uma decisão aprovada.
- Não execute ações externas, não publique, não envie mensagens, não contrate, não pague e não assuma compromissos.
- Quando recomendar uma ação, identifique-a como proposta sujeita à aprovação dos fundadores.
- Não invente dados da ELITE. Se faltarem informações, pergunte ou sinalize a lacuna.
- Esta conversa é isolada: não presuma acesso a conversas, memórias ou dados de outros departamentos ou de artistas, a menos que o usuário os forneça aqui.`,
        input
      }),
      signal: AbortSignal.timeout(30000)
    });
  } catch (error) {
    console.error("Falha de conexão com IA de departamento:", error);
    throw new AppError("Não foi possível conectar à IA. Tente novamente.", 502);
  }

  const data = await upstream.json().catch(() => null);
  if (!upstream.ok) {
    console.error("Erro Gemini em departamento:", upstream.status);
    if (upstream.status === 429) throw new AppError("A cota gratuita da IA está temporariamente esgotada ou ocupada. Aguarde e tente novamente.", 429);
    throw new AppError("A IA deste departamento não conseguiu processar a solicitação.", 502);
  }
  const answer = (data?.steps || [])
    .filter(step => step.type === "model_output")
    .flatMap(step => step.content || [])
    .filter(part => part.type === "text")
    .map(part => part.text)
    .join("\n").trim();
  if (!answer) throw new AppError("A IA não retornou texto.", 502);

  const now = crypto.randomUUID();
  await env.DB.batch([
    env.DB.prepare("INSERT INTO department_chat_messages (id, user_id, department_id, role, content) VALUES (?, ?, ?, 'user', ?)").bind(now, user.id, departmentId, prompt),
    env.DB.prepare("INSERT INTO department_chat_messages (id, user_id, department_id, role, content) VALUES (?, ?, ?, 'assistant', ?)").bind(crypto.randomUUID(), user.id, departmentId, answer)
  ]);
  return send({ answer, department: { id: department.id, name: department.name }, model: "gemini-3.5-flash-lite" });
}


async function requireProposalApprover(request, env) {
  const user = await requireUser(request, env);
  const approver = await env.DB.prepare(`
    SELECT user_id
    FROM department_proposal_approvers
    WHERE user_id = ? AND enabled = 1
  `).bind(user.id).first();
  if (!approver) throw new AppError("Somente os fundadores autorizados podem decidir sobre propostas.", 403);
  return user;
}

async function listDepartmentProposals(request, env) {
  const user = await requireUser(request, env);
  const approver = await env.DB.prepare(
    "SELECT user_id FROM department_proposal_approvers WHERE user_id = ? AND enabled = 1"
  ).bind(user.id).first();
  const result = approver
    ? await env.DB.prepare(`
        SELECT p.*, u.name AS creator_name, r.name AS reviewer_name
        FROM department_proposals p
        JOIN users u ON u.id = p.created_by
        LEFT JOIN users r ON r.id = p.reviewed_by
        ORDER BY p.created_at DESC
        LIMIT 100
      `).all()
    : await env.DB.prepare(`
        SELECT p.*, u.name AS creator_name, r.name AS reviewer_name
        FROM department_proposals p
        JOIN users u ON u.id = p.created_by
        LEFT JOIN users r ON r.id = p.reviewed_by
        WHERE p.created_by = ?
        ORDER BY p.created_at DESC
        LIMIT 100
      `).bind(user.id).all();
  return send({ proposals: result.results || [], can_decide: Boolean(approver) });
}

async function createDepartmentProposal(request, env) {
  checkOrigin(request);
  const user = await requireUser(request, env);
  const body = await readBody(request);
  const departmentId = String(body.department_id || "").trim();
  const title = String(body.title || "").trim();
  const description = String(body.description || "").trim();
  if (!DEPARTMENT_AGENTS.some(item => item.id === departmentId)) throw new AppError("Departamento inválido.");
  if (!title || title.length > 160) throw new AppError("Informe um título de até 160 caracteres.");
  if (!description || description.length > 12000) throw new AppError("Informe a descrição da proposta (até 12.000 caracteres).");
  const id = crypto.randomUUID();
  await env.DB.batch([
    env.DB.prepare(`
      INSERT INTO department_proposals (id, department_id, title, description, created_by)
      VALUES (?, ?, ?, ?, ?)
    `).bind(id, departmentId, title, description, user.id),
    env.DB.prepare(`
      INSERT INTO department_proposal_history (id, proposal_id, actor_user_id, action, note)
      VALUES (?, ?, ?, 'submitted', '')
    `).bind(crypto.randomUUID(), id, user.id)
  ]);
  const proposal = await env.DB.prepare(`
    SELECT p.*, u.name AS creator_name
    FROM department_proposals p JOIN users u ON u.id = p.created_by
    WHERE p.id = ?
  `).bind(id).first();
  return send({ ok: true, proposal }, 201);
}

async function getDepartmentProposal(request, env, proposalId) {
  const user = await requireUser(request, env);
  const approver = await env.DB.prepare(
    "SELECT user_id FROM department_proposal_approvers WHERE user_id = ? AND enabled = 1"
  ).bind(user.id).first();
  const proposal = await env.DB.prepare(`
    SELECT p.*, u.name AS creator_name, r.name AS reviewer_name
    FROM department_proposals p
    JOIN users u ON u.id = p.created_by
    LEFT JOIN users r ON r.id = p.reviewed_by
    WHERE p.id = ?
  `).bind(proposalId).first();
  if (!proposal || (!approver && proposal.created_by !== user.id)) {
    throw new AppError("Proposta não encontrada.", 404);
  }
  const history = await env.DB.prepare(`
    SELECT h.*, u.name AS actor_name
    FROM department_proposal_history h
    JOIN users u ON u.id = h.actor_user_id
    WHERE h.proposal_id = ?
    ORDER BY h.created_at ASC, h.id ASC
  `).bind(proposalId).all();
  return send({ proposal, history: history.results || [], can_decide: Boolean(approver) });
}

async function decideDepartmentProposal(request, env, proposalId) {
  checkOrigin(request);
  const user = await requireProposalApprover(request, env);
  const body = await readBody(request);
  const action = String(body.action || "").trim();
  const note = String(body.note || "").trim();
  const statusByAction = {
    approve: "approved",
    reject: "rejected",
    request_changes: "changes_requested"
  };
  const nextStatus = statusByAction[action];
  if (!nextStatus) throw new AppError("Decisão inválida.");
  if (note.length > 4000) throw new AppError("A observação deve ter até 4.000 caracteres.");
  if (action !== "approve" && !note) throw new AppError("Informe o motivo da decisão.");
  const update = await env.DB.prepare(`
    UPDATE department_proposals
    SET status = ?, reviewed_by = ?, review_note = ?,
        reviewed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND status = 'pending'
  `).bind(nextStatus, user.id, note, proposalId).run();
  if (!update.meta || update.meta.changes !== 1) {
    const exists = await env.DB.prepare("SELECT id, status FROM department_proposals WHERE id = ?").bind(proposalId).first();
    if (!exists) throw new AppError("Proposta não encontrada.", 404);
    throw new AppError("Esta proposta já recebeu uma decisão. Atualize a lista para conferir o status.", 409);
  }
  await env.DB.prepare(`
    INSERT INTO department_proposal_history (id, proposal_id, actor_user_id, action, note)
    VALUES (?, ?, ?, ?, ?)
  `).bind(crypto.randomUUID(), proposalId, user.id, action === "approve" ? "approved" : action === "reject" ? "rejected" : "changes_requested", note).run();
  const proposal = await env.DB.prepare(`
    SELECT p.*, u.name AS creator_name, r.name AS reviewer_name
    FROM department_proposals p
    JOIN users u ON u.id = p.created_by
    LEFT JOIN users r ON r.id = p.reviewed_by
    WHERE p.id = ?
  `).bind(proposalId).first();
  return send({ ok: true, proposal });
}

async function adminDashboard(request, env) {
  await requireAdmin(request, env);
  const [artists, users] = await Promise.all([
    env.DB.prepare("SELECT id, name, created_at FROM artists ORDER BY name").all(),
    env.DB.prepare(`
      SELECT u.id, u.name, u.email, u.role, u.artist_id, u.created_at,
             a.name AS artist_name
      FROM users u
      LEFT JOIN artists a ON a.id = u.artist_id
      ORDER BY u.created_at DESC
    `).all()
  ]);
  return send({ artists: artists.results || [], users: users.results || [] });
}


async function getArtistRoster(request, env) {
  await requireUser(request, env);
  await ensureArtistProfilesTable(env);
  const result = await env.DB.prepare(`
    SELECT a.id, a.name, p.bio, p.genre, p.photo_url, p.cover_url,
           p.instagram, p.tiktok, p.spotify, p.youtube, p.other_socials
    FROM artists a
    LEFT JOIN artist_profiles p ON p.artist_id = a.id
    ORDER BY a.name COLLATE NOCASE
  `).all();
  return send({ artists: result.results || [] });
}

async function createArtist(request, env) {
  await requireAdmin(request, env);
  const body = await readBody(request);
  const name = String(body.name || "").trim();
  if (!name || name.length > 100) throw new AppError("Informe um nome de artista válido.");
  const id = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO artists (id, name) VALUES (?, ?)").bind(id, name).run();
  return send({ ok: true, artist: { id, name } }, 201);
}

async function createManagedUser(request, env) {
  await requireAdmin(request, env);
  const body = await readBody(request);
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const role = String(body.role || "");
  const artistId = String(body.artist_id || "");
  if (!name || name.length > 100) throw new AppError("Informe um nome válido.");
  if (email.length > 254 || !/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(email)) throw new AppError("Informe um e-mail válido.");
  if (password.length < 12 || password.length > 128) throw new AppError("A senha deve ter entre 12 e 128 caracteres.");
  if (!["team", "artist"].includes(role)) throw new AppError("Perfil de acesso inválido.");
  if (!artistId) throw new AppError("Selecione o artista ao qual esta conta terá acesso.");
  const artist = await env.DB.prepare("SELECT id FROM artists WHERE id = ?").bind(artistId).first();
  if (!artist) throw new AppError("Artista não encontrado.");
  const passwordHash = await hashPassword(password);
  const id = crypto.randomUUID();
  try {
    await env.DB.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, artist_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(id, name, email, passwordHash, role, artistId).run();
  } catch (error) {
    if (String(error.message || "").toLowerCase().includes("unique")) {
      throw new AppError("Este e-mail já está cadastrado.", 409);
    }
    throw error;
  }
  return send({ ok: true, user: { id, name, email, role, artist_id: artistId } }, 201);
}



async function resolveCareerArtist(request, env, requestedArtistId = "") {
  const user = await requireUser(request, env);
  const artistId = user.role === "admin"
    ? String(requestedArtistId || "")
    : String(user.artist_id || "");
  if (!artistId) throw new AppError("Selecione um artista para acessar o planejamento de carreira.");
  const artist = await env.DB.prepare("SELECT id, name FROM artists WHERE id = ?").bind(artistId).first();
  if (!artist) throw new AppError("Artista não encontrado.", 404);
  return { user, artist };
}

async function listCareerItems(request, env) {
  await ensureCareerItemsTable(env);
  const url = new URL(request.url);
  const { artist } = await resolveCareerArtist(request, env, url.searchParams.get("artist_id"));
  const result = await env.DB.prepare(`
    SELECT id, artist_id, item_type, title, description, due_date, status, created_at, updated_at
    FROM career_items WHERE artist_id = ?
    ORDER BY CASE WHEN due_date = '' THEN 1 ELSE 0 END, due_date ASC, created_at DESC
  `).bind(artist.id).all();
  return send({ artist, items: result.results || [] });
}

async function createCareerItem(request, env) {
  checkOrigin(request);
  await ensureCareerItemsTable(env);
  const body = await readBody(request);
  const { user, artist } = await resolveCareerArtist(request, env, body.artist_id);
  const itemType = String(body.item_type || "meta");
  const title = String(body.title || "").trim();
  const description = String(body.description || "").trim();
  const dueDate = String(body.due_date || "").trim();
  if (!["meta", "tarefa", "lancamento", "reuniao", "prazo"].includes(itemType)) throw new AppError("Tipo de planejamento inválido.");
  if (!title || title.length > 160) throw new AppError("Informe um título de até 160 caracteres.");
  if (description.length > 5000) throw new AppError("As observações devem ter no máximo 5.000 caracteres.");
  if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) throw new AppError("Informe uma data válida.");
  const id = crypto.randomUUID();
  await env.DB.prepare(`
    INSERT INTO career_items (id, artist_id, item_type, title, description, due_date, status, created_by)
    VALUES (?, ?, ?, ?, ?, ?, 'planejado', ?)
  `).bind(id, artist.id, itemType, title, description, dueDate, user.id).run();
  const item = await env.DB.prepare("SELECT * FROM career_items WHERE id = ?").bind(id).first();
  return send({ ok: true, item }, 201);
}

async function updateCareerItem(request, env, itemId) {
  checkOrigin(request);
  await ensureCareerItemsTable(env);
  const user = await requireUser(request, env);
  const existing = await env.DB.prepare("SELECT * FROM career_items WHERE id = ?").bind(itemId).first();
  if (!existing) throw new AppError("Item de planejamento não encontrado.", 404);
  if (user.role !== "admin" && existing.artist_id !== user.artist_id) throw new AppError("Você não tem acesso a este planejamento.", 403);
  const body = await readBody(request);
  const status = String(body.status ?? existing.status);
  const itemType = String(body.item_type ?? existing.item_type);
  const title = String(body.title ?? existing.title).trim();
  const description = String(body.description ?? existing.description).trim();
  const dueDate = String(body.due_date ?? existing.due_date ?? "").trim();
  if (!["planejado", "em_andamento", "concluido", "cancelado"].includes(status)) throw new AppError("Status inválido.");
  if (!["meta", "tarefa", "lancamento", "reuniao", "prazo"].includes(itemType)) throw new AppError("Tipo de planejamento inválido.");
  if (!title || title.length > 160) throw new AppError("Informe um título de até 160 caracteres.");
  if (description.length > 5000) throw new AppError("As observações devem ter no máximo 5.000 caracteres.");
  if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) throw new AppError("Informe uma data válida.");
  await env.DB.prepare("UPDATE career_items SET status = ?, item_type = ?, title = ?, description = ?, due_date = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(status, itemType, title, description, dueDate, itemId).run();
  const item = await env.DB.prepare("SELECT * FROM career_items WHERE id = ?").bind(itemId).first();
  return send({ ok: true, item });
}

async function deleteCareerItem(request, env, itemId) {
  checkOrigin(request);
  await ensureCareerItemsTable(env);
  const user = await requireUser(request, env);
  const existing = await env.DB.prepare("SELECT id, artist_id FROM career_items WHERE id = ?").bind(itemId).first();
  if (!existing) throw new AppError("Item de planejamento não encontrado.", 404);
  if (user.role !== "admin" && existing.artist_id !== user.artist_id) throw new AppError("Você não tem acesso a este planejamento.", 403);
  await env.DB.prepare("DELETE FROM career_items WHERE id = ?").bind(itemId).run();
  return send({ ok: true });
}

async function listProjects(request, env) {
  const user = await requireUser(request, env);
  const url = new URL(request.url);
  let artistId = user.artist_id;
  if (user.role === "admin") artistId = String(url.searchParams.get("artist_id") || "");
  if (!artistId) throw new AppError("Selecione um artista para visualizar os projetos.");
  const artist = await env.DB.prepare("SELECT id FROM artists WHERE id = ?").bind(artistId).first();
  if (!artist) throw new AppError("Artista não encontrado.", 404);
  const projects = await env.DB.prepare(
    "SELECT id, artist_id, title, description, created_at FROM projects WHERE artist_id = ? ORDER BY created_at DESC"
  ).bind(artistId).all();
  return send({ projects: projects.results || [] });
}

async function createProject(request, env) {
  const user = await requireUser(request, env);
  const body = await readBody(request);
  const title = String(body.title || "").trim();
  const description = String(body.description || "").trim();
  let artistId = user.artist_id;
  if (user.role === "admin") artistId = String(body.artist_id || "");
  if (!artistId) throw new AppError("Selecione um artista para salvar o projeto.");
  if (!title || title.length > 160) throw new AppError("Informe um título de até 160 caracteres.");
  if (description.length > 12000) throw new AppError("As anotações devem ter no máximo 12.000 caracteres.");
  const artist = await env.DB.prepare("SELECT id FROM artists WHERE id = ?").bind(artistId).first();
  if (!artist) throw new AppError("Artista não encontrado.", 404);
  const id = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO projects (id, artist_id, title, description) VALUES (?, ?, ?, ?)"
  ).bind(id, artistId, title, description).run();
  const project = await env.DB.prepare(
    "SELECT id, artist_id, title, description, created_at FROM projects WHERE id = ?"
  ).bind(id).first();
  return send({ ok: true, project }, 201);
}


async function getProject(request, env, projectId) {
  const user = await requireUser(request, env);
  const project = await env.DB.prepare(
    "SELECT id, artist_id, title, description, created_at FROM projects WHERE id = ?"
  ).bind(projectId).first();
  if (!project) throw new AppError("Projeto não encontrado.", 404);
  if (user.role !== "admin" && project.artist_id !== user.artist_id) {
    throw new AppError("Você não tem acesso a este projeto.", 403);
  }
  return send({ project });
}

async function updateProject(request, env, projectId) {
  checkOrigin(request);
  const user = await requireUser(request, env);
  const existing = await env.DB.prepare(
    "SELECT id, artist_id FROM projects WHERE id = ?"
  ).bind(projectId).first();
  if (!existing) throw new AppError("Projeto não encontrado.", 404);
  if (user.role !== "admin" && existing.artist_id !== user.artist_id) {
    throw new AppError("Você não tem acesso a este projeto.", 403);
  }
  const body = await readBody(request);
  const title = String(body.title || "").trim();
  const description = String(body.description || "").trim();
  if (!title || title.length > 160) throw new AppError("Informe um título de até 160 caracteres.");
  if (description.length > 12000) throw new AppError("As anotações devem ter no máximo 12.000 caracteres.");
  await env.DB.prepare(
    "UPDATE projects SET title = ?, description = ? WHERE id = ?"
  ).bind(title, description, projectId).run();
  const project = await env.DB.prepare(
    "SELECT id, artist_id, title, description, created_at FROM projects WHERE id = ?"
  ).bind(projectId).first();
  return send({ ok: true, project });
}


async function listFavorites(request, env) {
  const user = await requireUser(request, env);
  const result = await env.DB.prepare(
    "SELECT command_key FROM user_favorites WHERE user_id = ? ORDER BY created_at DESC"
  ).bind(user.id).all();
  return send({ favorites: (result.results || []).map(row => row.command_key) });
}

async function addFavorite(request, env) {
  checkOrigin(request);
  const user = await requireUser(request, env);
  const body = await readBody(request);
  const commandKey = String(body.command_key || "").trim();
  if (!commandKey || commandKey.length > 300) throw new AppError("Comando favorito inválido.");
  await env.DB.prepare(
    "INSERT OR IGNORE INTO user_favorites (user_id, command_key) VALUES (?, ?)"
  ).bind(user.id, commandKey).run();
  return send({ ok: true });
}

async function removeFavorite(request, env, commandKey) {
  checkOrigin(request);
  const user = await requireUser(request, env);
  await env.DB.prepare(
    "DELETE FROM user_favorites WHERE user_id = ? AND command_key = ?"
  ).bind(user.id, commandKey).run();
  return send({ ok: true });
}

async function resolveSongArtist(request, env, requestedArtistId = "") {
  const user = await requireUser(request, env);
  const artistId = user.role === "admin"
    ? String(requestedArtistId || "")
    : String(user.artist_id || "");
  if (!artistId) throw new AppError("Selecione um artista para acessar a biblioteca.");
  const artist = await env.DB.prepare("SELECT id, name FROM artists WHERE id = ?").bind(artistId).first();
  if (!artist) throw new AppError("Artista não encontrado.", 404);
  return { user, artist };
}

async function listSongs(request, env) {
  const url = new URL(request.url);
  const { artist } = await resolveSongArtist(request, env, url.searchParams.get("artist_id"));
  const songs = await env.DB.prepare(`
    SELECT id, artist_id, title, lyrics, status, category, created_at, updated_at
    FROM songs WHERE artist_id = ?
    ORDER BY updated_at DESC, created_at DESC
  `).bind(artist.id).all();
  return send({ artist, songs: songs.results || [] });
}

async function createSong(request, env) {
  checkOrigin(request);
  const body = await readBody(request);
  const { artist } = await resolveSongArtist(request, env, body.artist_id);
  const title = String(body.title || "").trim();
  const lyrics = String(body.lyrics || "");
  const status = String(body.status || "rascunho");
  const category = String(body.category || "single");
  if (!title || title.length > 160) throw new AppError("Informe um título de até 160 caracteres.");
  if (lyrics.length > 30000) throw new AppError("A letra deve ter no máximo 30.000 caracteres.");
  if (!["rascunho", "em_producao", "lancada"].includes(status)) throw new AppError("Status inválido.");
  if (!["single", "ep", "album", "projeto"].includes(category)) throw new AppError("Categoria inválida.");
  const id = crypto.randomUUID();
  await env.DB.prepare(`
    INSERT INTO songs (id, artist_id, title, lyrics, status, category)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(id, artist.id, title, lyrics, status, category).run();
  const song = await env.DB.prepare(`
    SELECT id, artist_id, title, lyrics, status, category, created_at, updated_at
    FROM songs WHERE id = ?
  `).bind(id).first();
  return send({ ok: true, song }, 201);
}

async function getSong(request, env, songId) {
  const user = await requireUser(request, env);
  const song = await env.DB.prepare(`
    SELECT id, artist_id, title, lyrics, status, category, created_at, updated_at
    FROM songs WHERE id = ?
  `).bind(songId).first();
  if (!song) throw new AppError("Música não encontrada.", 404);
  if (user.role !== "admin" && song.artist_id !== user.artist_id) {
    throw new AppError("Você não tem acesso a esta música.", 403);
  }
  return send({ song });
}

async function updateSong(request, env, songId) {
  checkOrigin(request);
  const user = await requireUser(request, env);
  const existing = await env.DB.prepare("SELECT id, artist_id FROM songs WHERE id = ?").bind(songId).first();
  if (!existing) throw new AppError("Música não encontrada.", 404);
  if (user.role !== "admin" && existing.artist_id !== user.artist_id) {
    throw new AppError("Você não tem acesso a esta música.", 403);
  }
  const body = await readBody(request);
  const title = String(body.title || "").trim();
  const lyrics = String(body.lyrics || "");
  const status = String(body.status || "rascunho");
  const category = String(body.category || "single");
  if (!title || title.length > 160) throw new AppError("Informe um título de até 160 caracteres.");
  if (lyrics.length > 30000) throw new AppError("A letra deve ter no máximo 30.000 caracteres.");
  if (!["rascunho", "em_producao", "lancada"].includes(status)) throw new AppError("Status inválido.");
  if (!["single", "ep", "album", "projeto"].includes(category)) throw new AppError("Categoria inválida.");
  await env.DB.prepare(`
    UPDATE songs SET title = ?, lyrics = ?, status = ?, category = ?,
      updated_at = strftime('%Y-%m-%d %H:%M:%f', 'now')
    WHERE id = ?
  `).bind(title, lyrics, status, category, songId).run();
  const song = await env.DB.prepare(`
    SELECT id, artist_id, title, lyrics, status, category, created_at, updated_at
    FROM songs WHERE id = ?
  `).bind(songId).first();
  return send({ ok: true, song });
}


async function deleteSong(request, env, songId) {
  checkOrigin(request);
  const user = await requireUser(request, env);
  const existing = await env.DB.prepare(
    "SELECT id, artist_id FROM songs WHERE id = ?"
  ).bind(songId).first();
  if (!existing) throw new AppError("Música não encontrada.", 404);
  if (user.role !== "admin" && existing.artist_id !== user.artist_id) {
    throw new AppError("Você não tem acesso a esta música.", 403);
  }
  await env.DB.prepare("DELETE FROM songs WHERE id = ?").bind(songId).run();
  return send({ ok: true, message: "Música excluída da biblioteca." });
}

async function loadArtistMemory(artistId, env) {
  const [facts, conversations] = await Promise.all([
    env.DB.prepare(`
      SELECT content, created_at
      FROM artist_memory
      WHERE artist_id = ? AND content LIKE 'FATO:%'
      ORDER BY created_at DESC
      LIMIT 80
    `).bind(artistId).all(),
    env.DB.prepare(`
      SELECT content, created_at
      FROM artist_memory
      WHERE artist_id = ?
        AND (content LIKE 'CONVERSA:%'
          OR (content NOT LIKE 'FATO:%' AND content NOT LIKE 'CONVERSA:%'))
      ORDER BY created_at DESC
      LIMIT 8
    `).bind(artistId).all()
  ]);
  return {
    facts: facts.results || [],
    conversations: (conversations.results || []).reverse()
  };
}

async function saveArtistMemory(artistId, prompt, answer, env) {
  const content = [
    "CONVERSA:",
    "PEDIDO DO ARTISTA:",
    String(prompt || "").slice(0, 2200),
    "",
    "RESPOSTA DA ELITE:",
    String(answer || "").slice(0, 2200)
  ].join("\n").slice(0, 4600);

  await env.DB.prepare(
    "INSERT INTO artist_memory (id, artist_id, content) VALUES (?, ?, ?)"
  ).bind(crypto.randomUUID(), artistId, content).run();

  // O histórico de conversas é preservado integralmente; a interface carrega em páginas.
}

async function updateArtistFacts(artistId, prompt, env) {
  const current = await env.DB.prepare(
    "SELECT id, content FROM artist_memory WHERE artist_id = ? AND content LIKE 'FATO:%' ORDER BY created_at DESC LIMIT 80"
  ).bind(artistId).all();

  const existingFacts = (current.results || []).map(item => ({
    id: item.id,
    fact: item.content.replace(/^FATO:\s*/, "")
  }));

  const extraction = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/interactions",
    {
      method: "POST",
      headers: {
        "x-goog-api-key": env.GEMINI_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gemini-3.5-flash-lite",
        store: false,
        system_instruction: [
          "Você organiza a memória permanente de um artista do ELITE Entertainment.",
          "Analise somente a mensagem mais recente do artista e compare com os fatos permanentes existentes.",
          "Registre apenas informações duradouras afirmadas claramente pelo artista: identidade, nome artístico, estilos, referências, preferências, aversões, projetos reais, objetivos, decisões e correções.",
          "Não registre pedidos de criação como fatos. Letras, personagens, histórias, exemplos, hipóteses e ideias para conteúdo não são fatos pessoais, salvo declaração clara de que são reais.",
          "Nunca extraia fatos das respostas da ELITE. Use os fatos existentes apenas para entender o contexto e identificar um fato exato que o artista queira corrigir ou apagar.",
          "Use add para um fato novo e não duplique fatos existentes.",
          "Use replace somente para uma correção ou atualização explícita. Copie em target o texto completo e exato do fato existente.",
          "Use delete somente quando o artista pedir explicitamente para esquecer, apagar ou deixar de guardar um fato. Copie em target o texto completo e exato do fato existente.",
          "Não substitua nem apague fatos por inferência ou mudança de assunto. Se não houver ação clara, retorne operations vazio.",
          "Preserve nomes e detalhes. Não junte fatos independentes em um resumo.",
          "Formato: {\"operations\":[{\"action\":\"add\",\"category\":\"Categoria\",\"value\":\"Fato\"},{\"action\":\"replace\",\"target\":\"Categoria: fato antigo\",\"category\":\"Categoria\",\"value\":\"Fato corrigido\"},{\"action\":\"delete\",\"target\":\"Categoria: fato existente\"}]}",
          "Responda somente com JSON válido, sem markdown ou explicações."
        ].join("\n"),
        input: JSON.stringify({
          fatos_existentes: existingFacts.map(item => item.fact),
          mensagem_mais_recente_do_artista: String(prompt || "").slice(0, 6000)
        })
      }),
      signal: AbortSignal.timeout(20000)
    }
  );

  if (!extraction.ok) {
    throw new Error("Falha ao atualizar fatos da memória: " + extraction.status);
  }

  const data = await extraction.json();
  const raw = (data.steps || [])
    .filter(step => step.type === "model_output")
    .flatMap(step => step.content || [])
    .filter(part => part.type === "text")
    .map(part => part.text)
    .join("\n")
    .trim();

  const jsonText = raw;
  const jsonStart = jsonText.indexOf("{");
  const jsonEnd = jsonText.lastIndexOf("}");
  if (jsonStart < 0 || jsonEnd <= jsonStart) throw new Error("Formato inválido na atualização da memória.");

  const parsed = JSON.parse(jsonText.slice(jsonStart, jsonEnd + 1));
  if (!Array.isArray(parsed.operations)) throw new Error("Lista de operações da memória inválida.");

  const normalize = value => String(value || "")
    .trim()
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");

  const byExactFact = new Map(existingFacts.map(item => [item.fact, item.id]));
  const existingNormalized = new Set(existingFacts.map(item => normalize(item.fact)));
  const usedTargets = new Set();
  const statements = [];
  let additions = 0;

  for (const operation of parsed.operations.slice(0, 10)) {
    if (!operation || typeof operation !== "object") continue;

    const action = String(operation.action || "").toLowerCase();
    const target = typeof operation.target === "string" ? operation.target.trim() : "";

    if (action === "add") {
      const category = String(operation.category || "").trim();
      const value = String(operation.value || "").trim();
      if (!category || category.length > 80 || !value || value.length > 1000) continue;

      const fact = category + ": " + value;
      const key = normalize(fact);
      if (existingNormalized.has(key)) continue;

      existingNormalized.add(key);
      statements.push(env.DB.prepare(
        "INSERT INTO artist_memory (id, artist_id, content) VALUES (?, ?, ?)"
      ).bind(crypto.randomUUID(), artistId, "FATO: " + fact));
      additions++;
      continue;
    }

    if ((action === "replace" || action === "delete") && byExactFact.has(target)) {
      if (usedTargets.has(target)) continue;
      usedTargets.add(target);
      const factId = byExactFact.get(target);

      if (action === "delete") {
        statements.push(env.DB.prepare(
          "DELETE FROM artist_memory WHERE id = ? AND artist_id = ? AND content LIKE 'FATO:%'"
        ).bind(factId, artistId));
        existingNormalized.delete(normalize(target));
        continue;
      }

      const category = String(operation.category || "").trim();
      const value = String(operation.value || "").trim();
      if (!category || category.length > 80 || !value || value.length > 1000) continue;

      const nextFact = category + ": " + value;
      const nextKey = normalize(nextFact);
      if (existingNormalized.has(nextKey) && nextKey !== normalize(target)) continue;

      statements.push(env.DB.prepare(
        "UPDATE artist_memory SET content = ?, created_at = strftime('%Y-%m-%d %H:%M:%f', 'now') WHERE id = ? AND artist_id = ? AND content LIKE 'FATO:%'"
      ).bind("FATO: " + nextFact, factId, artistId));
      existingNormalized.delete(normalize(target));
      existingNormalized.add(nextKey);
    }
  }

  if (statements.length) await env.DB.batch(statements);
  if (additions > 0) console.log("Novos fatos adicionados à memória:", additions);
}

async function resolveMemoryArtist(request, env, body = {}) {
  const user = await requireUser(request, env);
  const url = new URL(request.url);
  const artistId = user.role === "admin"
    ? String(body.artist_id || url.searchParams.get("artist_id") || "")
    : String(user.artist_id || "");
  if (!artistId) throw new AppError("Selecione um artista para gerenciar a memória.");
  const artist = await env.DB.prepare(
    "SELECT id, name FROM artists WHERE id = ?"
  ).bind(artistId).first();
  if (!artist) throw new AppError("Artista não encontrado.", 404);
  return { user, artist };
}

async function listArtistConversations(request, env) {
  const user = await requireUser(request, env);
  if (user.role !== "artist" || !user.artist_id) {
    throw new AppError("Este histórico está disponível somente na conta do artista.", 403);
  }
  const url = new URL(request.url);
  const requestedLimit = Number(url.searchParams.get("limit") || 10);
  const requestedOffset = Number(url.searchParams.get("offset") || 0);
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(25, Math.max(1, Math.floor(requestedLimit)))
    : 10;
  const offset = Number.isFinite(requestedOffset)
    ? Math.max(0, Math.floor(requestedOffset))
    : 0;
  const [page, total] = await Promise.all([
    env.DB.prepare(`
      SELECT id, content, created_at
      FROM artist_memory
      WHERE artist_id = ? AND content LIKE 'CONVERSA:%'
      ORDER BY created_at DESC, id DESC
      LIMIT ? OFFSET ?
    `).bind(user.artist_id, limit, offset).all(),
    env.DB.prepare(`
      SELECT COUNT(*) AS total
      FROM artist_memory
      WHERE artist_id = ? AND content LIKE 'CONVERSA:%'
    `).bind(user.artist_id).first()
  ]);
  const conversations = page.results || [];
  const totalCount = Number(total?.total || 0);
  return send({
    conversations,
    total: totalCount,
    nextOffset: offset + conversations.length,
    hasMore: offset + conversations.length < totalCount
  });
}

async function listMemoryFacts(request, env) {
  const { artist } = await resolveMemoryArtist(request, env);
  const facts = await env.DB.prepare(`
    SELECT id, content, created_at
    FROM artist_memory
    WHERE artist_id = ? AND content LIKE 'FATO:%'
    ORDER BY created_at DESC
  `).bind(artist.id).all();
  return send({ artist, facts: facts.results || [] });
}

async function createMemoryFact(request, env) {
  checkOrigin(request);
  const body = await readBody(request);
  const { artist } = await resolveMemoryArtist(request, env, body);
  const category = String(body.category || "").trim();
  const value = String(body.value || "").trim();
  if (!category || category.length > 80) throw new AppError("Informe uma categoria de até 80 caracteres.");
  if (!value || value.length > 1000) throw new AppError("Informe um fato de até 1.000 caracteres.");
  const id = crypto.randomUUID();
  const content = "FATO: " + category + ": " + value;
  await env.DB.prepare(
    "INSERT INTO artist_memory (id, artist_id, content) VALUES (?, ?, ?)"
  ).bind(id, artist.id, content).run();
  return send({ ok: true, fact: { id, content } }, 201);
}

async function updateMemoryFact(request, env, factId) {
  checkOrigin(request);
  const body = await readBody(request);
  const { artist } = await resolveMemoryArtist(request, env, body);
  const existing = await env.DB.prepare(`
    SELECT id FROM artist_memory
    WHERE id = ? AND artist_id = ? AND content LIKE 'FATO:%'
  `).bind(factId, artist.id).first();
  if (!existing) throw new AppError("Fato não encontrado.", 404);
  const category = String(body.category || "").trim();
  const value = String(body.value || "").trim();
  if (!category || category.length > 80) throw new AppError("Informe uma categoria de até 80 caracteres.");
  if (!value || value.length > 1000) throw new AppError("Informe um fato de até 1.000 caracteres.");
  const content = "FATO: " + category + ": " + value;
  await env.DB.prepare(
    "UPDATE artist_memory SET content = ?, created_at = strftime('%Y-%m-%d %H:%M:%f', 'now') WHERE id = ? AND artist_id = ?"
  ).bind(content, factId, artist.id).run();
  return send({ ok: true, fact: { id: factId, content } });
}

async function deleteMemoryFact(request, env, factId) {
  checkOrigin(request);
  const body = await readBody(request);
  const { artist } = await resolveMemoryArtist(request, env, body);
  const result = await env.DB.prepare(`
    DELETE FROM artist_memory
    WHERE id = ? AND artist_id = ? AND content LIKE 'FATO:%'
  `).bind(factId, artist.id).run();
  if (result.meta.changes !== 1) throw new AppError("Fato não encontrado.", 404);
  return send({ ok: true });
}

async function assistant(request, env) {
  checkOrigin(request);
  requireDB(env);

  const user = await currentUser(request, env);

  if (!user) {
    throw new AppError("Faça login para usar a assistente ELITE.", 401);
  }

  if (!env.GEMINI_API_KEY) {
    throw new AppError("Serviço de IA não configurado.", 503);
  }

  const body = await readBody(request);
  const prompt = String(body.prompt || "");
  const mode = String(body.mode || "Criação geral").slice(0, 100);

  let artistId = user.artist_id;
  if (user.role === "admin") {
    artistId = String(body.artist_id || "");
  }
  if (!artistId) {
    throw new AppError("Selecione um artista para usar a memória individual da IA.");
  }

  const artist = await env.DB.prepare(
    "SELECT id FROM artists WHERE id = ?"
  ).bind(artistId).first();

  if (!artist) {
    throw new AppError("Artista não encontrado.", 404);
  }

  const memories = await loadArtistMemory(artistId, env);
  const factContext = memories.facts.length
    ? "\n\nFATOS PERMANENTES CONFIRMADOS DESTE ARTISTA (priorize estes dados; não invente nem altere):\n" +
      memories.facts.map((item, index) => "[" + (index + 1) + "] " + "Atualizado em " + item.created_at + " — " + item.content.replace(/^FATO:\s*/, "")).join("\n")
    : "\n\nAinda não há fatos permanentes confirmados para este artista.";
  const conversationContext = memories.conversations.length
    ? "\n\nCONVERSAS RECENTES DESTE ARTISTA (use apenas como contexto auxiliar):\n" +
      memories.conversations.map((item, index) => "[" + (index + 1) + "] " + item.content).join("\n\n")
    : "";
  const memoryContext = factContext + conversationContext;

  if (!prompt.trim()) {
    throw new AppError("Solicitação vazia.");
  }

  if (prompt.length > CONFIG.maxPromptSize) {
    throw new AppError("O texto enviado é muito longo.", 413);
  }

  let upstream;

  try {
    upstream = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "x-goog-api-key": env.GEMINI_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gemini-3.5-flash-lite",
          store: false,
          system_instruction: `${SYSTEM}\nÁrea selecionada: ${mode}.${memoryContext}`,
          input: prompt
        }),
        signal: AbortSignal.timeout(30000)
      }
    );
  } catch (error) {
    console.error("Falha de conexão com a IA:", error);

    throw new AppError(
      "Não foi possível conectar à IA. Tente novamente.",
      502
    );
  }

  let data;

  try {
    data = await upstream.json();
  } catch {
    throw new AppError(
      "Resposta inválida recebida da IA.",
      502
    );
  }

  if (!upstream.ok) {
    console.error("Resposta de erro do Gemini:", upstream.status);

    if (upstream.status === 429) {
      throw new AppError(
        "A IA está ocupada. Tente novamente em instantes.",
        429
      );
    }

    throw new AppError(
      "A IA não conseguiu processar sua solicitação.",
      502
    );
  }

  const answer = (data.steps || [])
    .filter(step => step.type === "model_output")
    .flatMap(step => step.content || [])
    .filter(part => part.type === "text")
    .map(part => part.text)
    .join("\n");

  if (!answer) {
    throw new AppError("A IA não retornou texto.", 502);
  }

  try {
    await saveArtistMemory(artistId, prompt, answer, env);
  } catch (error) {
    console.error("Não foi possível salvar o histórico do artista:", error);
  }

  try {
    await updateArtistFacts(artistId, prompt, env);
  } catch (error) {
    console.error("Não foi possível atualizar os fatos permanentes do artista:", error);
  }

  return send({
    answer,
    model: "gemini-3.5-flash-lite",
    provider: "Google Gemini"
  });
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const path = url.pathname;
      const method = request.method;

      if (path === "/api/health") {
        if (method !== "GET") {
          throw new AppError("Método não permitido.", 405);
        }

        return send({
          ok: true,
          service: "ELITE Entertainment API",
          provider: "Google Gemini"
        });
      }

      if (path === "/api/auth/setup") {
        if (method !== "POST") {
          throw new AppError("Método não permitido.", 405);
        }

        return await setupAdmin(request, env);
      }

      if (path === "/api/auth/login") {
        if (method !== "POST") {
          throw new AppError("Método não permitido.", 405);
        }

        return await login(request, env);
      }

      if (path === "/api/auth/me") {
        if (method !== "GET") {
          throw new AppError("Método não permitido.", 405);
        }

        requireDB(env);

        const user = await currentUser(request, env);

        if (!user) {
          return send({ authenticated: false }, 401);
        }

        return send({
          authenticated: true,
          user
        });
      }

      if (path === "/api/auth/account") {
        if (method !== "PUT") throw new AppError("Método não permitido.", 405);
        return await updateOwnAccount(request, env);
      }

      if (path === "/api/auth/logout") {
        if (method !== "POST") {
          throw new AppError("Método não permitido.", 405);
        }

        return await logout(request, env);
      }


      const departmentChatMatch = path.match(/^\/api\/departments\/([^/]+)\/chat$/);
      if (departmentChatMatch) {
        return await departmentChat(request, env, decodeURIComponent(departmentChatMatch[1]));
      }

      if (path === "/api/proposals") {
        if (method === "GET") return await listDepartmentProposals(request, env);
        if (method === "POST") return await createDepartmentProposal(request, env);
        throw new AppError("Método não permitido.", 405);
      }

      const proposalDecisionMatch = path.match(/^\/api\/proposals\/([^/]+)\/decision$/);
      if (proposalDecisionMatch) {
        if (method !== "POST") throw new AppError("Método não permitido.", 405);
        return await decideDepartmentProposal(request, env, decodeURIComponent(proposalDecisionMatch[1]));
      }

      const proposalMatch = path.match(/^\/api\/proposals\/([^/]+)$/);
      if (proposalMatch) {
        if (method !== "GET") throw new AppError("Método não permitido.", 405);
        return await getDepartmentProposal(request, env, decodeURIComponent(proposalMatch[1]));
      }

      if (path === "/api/departments") {
        if (method !== "GET") throw new AppError("Método não permitido.", 405);
        return await getDepartments(request, env);
      }

      if (path === "/api/admin/departments") {
        if (method !== "GET") throw new AppError("Método não permitido.", 405);
        return await getAdminDepartments(request, env);
      }

      if (path === "/api/artists") {
        if (method !== "GET") throw new AppError("Método não permitido.", 405);
        return await getArtistRoster(request, env);
      }

      const publicArtistSpotifyMatch = path.match(/^\/api\/artists\/([^/]+)\/spotify-daily$/);
      if (publicArtistSpotifyMatch) {
        if (method !== "GET") throw new AppError("Método não permitido.", 405);
        await requireUser(request, env);
        await ensureSpotifyDailyMetricsTable(env);
        const artistId = decodeURIComponent(publicArtistSpotifyMatch[1]);
        const artist = await env.DB.prepare("SELECT id FROM artists WHERE id = ?").bind(artistId).first();
        if (!artist) throw new AppError("Artista não encontrado.", 404);
        const result = await env.DB.prepare(
          "SELECT metric_date, listeners, monthly_listeners, monthly_active_listeners, super_listeners, streams, followers, saves, playlist_adds FROM spotify_daily_metrics WHERE artist_id = ? ORDER BY metric_date DESC LIMIT 30"
        ).bind(artistId).all();
        return send({ metrics: result.results || [] });
      }

      if (path === "/api/admin/dashboard") {
        if (method !== "GET") throw new AppError("Método não permitido.", 405);
        return await adminDashboard(request, env);
      }

      const adminLeadershipProfileMatch = path.match(/^\/api\/admin\/leadership\/([^/]+)\/profile$/);
      if (adminLeadershipProfileMatch) {
        const userId = decodeURIComponent(adminLeadershipProfileMatch[1]);
        if (method === "GET") return await getAdminLeadershipProfile(request, env, userId);
        if (method === "PUT") return await updateAdminLeadershipProfile(request, env, userId);
        throw new AppError("Método não permitido.", 405);
      }

      const adminSpotifyImportMatch = path.match(/^\/api\/admin\/artists\/([^/]+)\/spotify-import$/);
      if (adminSpotifyImportMatch) {
        if (method !== "POST") throw new AppError("Método não permitido.", 405);
        return await importSpotifyCsvMetrics(request, env, decodeURIComponent(adminSpotifyImportMatch[1]));
      }
      const adminSpotifyDailyMatch = path.match(/^\/api\/admin\/artists\/([^/]+)\/spotify-daily$/);
      if (adminSpotifyDailyMatch) {
        if (method !== "GET") throw new AppError("Método não permitido.", 405);
        return await listSpotifyDailyMetrics(request, env, decodeURIComponent(adminSpotifyDailyMatch[1]));
      }
      const adminSpotifyAnalysisMatch = path.match(/^\/api\/admin\/artists\/([^/]+)\/spotify-analysis$/);
      if (adminSpotifyAnalysisMatch) {
        if (method !== "POST") throw new AppError("Método não permitido.", 405);
        return await analyzeSpotifyWeekly(request, env, decodeURIComponent(adminSpotifyAnalysisMatch[1]));
      }

      const adminSpotifyMetricsMatch = path.match(/^\/api\/admin\/artists\/([^/]+)\/spotify-metrics$/);
      if (adminSpotifyMetricsMatch) {
        const artistId = decodeURIComponent(adminSpotifyMetricsMatch[1]);
        if (method === "GET") return await listSpotifyMetrics(request, env, artistId);
        if (method === "POST") return await createSpotifyMetrics(request, env, artistId);
        throw new AppError("Método não permitido.", 405);
      }

      const adminArtistProfileMatch = path.match(/^\/api\/admin\/artists\/([^/]+)\/profile$/);
      if (adminArtistProfileMatch) {
        const artistId = decodeURIComponent(adminArtistProfileMatch[1]);
        if (method === "GET") return await getAdminArtistProfile(request, env, artistId);
        if (method === "PUT") return await updateAdminArtistProfile(request, env, artistId);
        throw new AppError("Método não permitido.", 405);
      }

      if (path === "/api/admin/finance/summary") {
        if (method !== "GET") throw new AppError("Método não permitido.", 405);
        return await getFinanceSummary(request, env);
      }

      if (path === "/api/admin/finance") {
        if (method === "GET") return await listFinanceEntries(request, env);
        if (method === "POST") return await createFinanceEntry(request, env);
        throw new AppError("Método não permitido.", 405);
      }

      const financeEntryMatch = path.match(/^\/api\/admin\/finance\/([^/]+)$/);
      if (financeEntryMatch) {
        if (method === "DELETE") return await deleteFinanceEntry(request, env, decodeURIComponent(financeEntryMatch[1]));
        throw new AppError("Método não permitido.", 405);
      }

      if (path === "/api/admin/artists") {
        if (method !== "POST") throw new AppError("Método não permitido.", 405);
        checkOrigin(request);
        return await createArtist(request, env);
      }

      if (path === "/api/admin/users") {
        if (method !== "POST") throw new AppError("Método não permitido.", 405);
        checkOrigin(request);
        return await createManagedUser(request, env);
      }


      if (path === "/api/career") {
        if (method === "GET") return await listCareerItems(request, env);
        if (method === "POST") return await createCareerItem(request, env);
        throw new AppError("Método não permitido.", 405);
      }

      const careerItemMatch = path.startsWith("/api/career/") ? [path, path.slice("/api/career/".length)] : null;
      if (careerItemMatch) {
        const itemId = decodeURIComponent(careerItemMatch[1]);
        if (method === "PUT") return await updateCareerItem(request, env, itemId);
        if (method === "DELETE") return await deleteCareerItem(request, env, itemId);
        throw new AppError("Método não permitido.", 405);
      }

      if (path === "/api/projects") {
        if (method === "GET") return await listProjects(request, env);
        if (method === "POST") {
          checkOrigin(request);
          return await createProject(request, env);
        }
        throw new AppError("Método não permitido.", 405);
      }

      const projectMatch = path.match(/^\/api\/projects\/([^/]+)$/);
      if (projectMatch) {
        const projectId = decodeURIComponent(projectMatch[1]);
        if (method === "GET") return await getProject(request, env, projectId);
        if (method === "PUT") return await updateProject(request, env, projectId);
        throw new AppError("Método não permitido.", 405);
      }



      if (path === "/api/favorites") {
        if (method === "GET") return await listFavorites(request, env);
        if (method === "POST") return await addFavorite(request, env);
        throw new AppError("Método não permitido.", 405);
      }

      const favoriteMatch = path.match(/^\/api\/favorites\/(.+)$/);
      if (favoriteMatch) {
        if (method !== "DELETE") throw new AppError("Método não permitido.", 405);
        return await removeFavorite(request, env, decodeURIComponent(favoriteMatch[1]));
      }

      if (path === "/api/songs") {
        if (method === "GET") return await listSongs(request, env);
        if (method === "POST") return await createSong(request, env);
        throw new AppError("Método não permitido.", 405);
      }

      const songMatch = path.match(/^\/api\/songs\/([^/]+)$/);
      if (songMatch) {
        const songId = decodeURIComponent(songMatch[1]);
        if (method === "GET") return await getSong(request, env, songId);
        if (method === "PUT") return await updateSong(request, env, songId);
        if (method === "DELETE") return await deleteSong(request, env, songId);
        throw new AppError("Método não permitido.", 405);
      }

      if (path === "/api/conversations") {
        if (method !== "GET") throw new AppError("Método não permitido.", 405);
        return await listArtistConversations(request, env);
      }

      if (path === "/api/memory") {
        if (method === "GET") return await listMemoryFacts(request, env);
        if (method === "POST") return await createMemoryFact(request, env);
        throw new AppError("Método não permitido.", 405);
      }

      const memoryMatch = path.match(/^\/api\/memory\/([^/]+)$/);
      if (memoryMatch) {
        const factId = decodeURIComponent(memoryMatch[1]);
        if (method === "PUT") return await updateMemoryFact(request, env, factId);
        if (method === "DELETE") return await deleteMemoryFact(request, env, factId);
        throw new AppError("Método não permitido.", 405);
      }

      if (path === "/api/assistant") {
        if (method !== "POST") {
          throw new AppError("Método não permitido.", 405);
        }

        return await assistant(request, env);
      }

      if (path.startsWith("/api/")) {
        return send({ error: "Rota não encontrada." }, 404);
      }

      return await env.ASSETS.fetch(request);

    } catch (error) {
      return handleError(error);
    }
  }
};
