(() => {
  const nav = document.querySelector('[data-view="admin"]');
  const departmentsNav = document.querySelector('[data-view="departments"]');
  const status = document.getElementById("adminStatus");
  if (!nav || !status) return;
  const request = async (url, options = {}) => {
    const response = await fetch(url, { credentials: "same-origin", ...options,
      headers: { ...(options.headers || {}), ...(options.body ? { "Content-Type": "application/json" } : {}) } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Não foi possível concluir.");
    return data;
  };
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  const departmentGrid = document.getElementById("departmentAgentGrid");
  const departmentStatus = document.getElementById("departmentAgentStatus");
  async function loadDepartmentAgents() {
    if (!departmentGrid || !document.body.dataset.role) return;
    try {
      const result = await request("/api/departments");
      departmentGrid.innerHTML = result.departments.map(dept => '<article class="department-agent-card"><div class="department-agent-top"><span class="department-agent-mark">✦</span><span class="department-agent-state">IA especializada</span></div><h4>' + escapeHtml(dept.name) + '</h4><b>' + escapeHtml(dept.role) + '</b><p>' + escapeHtml(dept.description) + '</p><small><strong>Limite de atuação:</strong> ' + escapeHtml(dept.scope) + '</small><button type="button" class="department-open-button" data-open-department="' + escapeHtml(dept.id) + '">Abrir departamento →</button></article>').join("");
      departmentStatus.textContent = result.departments.length + " departamentos disponíveis. Cada um tem conversa e histórico próprios.";
    } catch (error) {
      departmentStatus.textContent = error.message;
      departmentGrid.innerHTML = '<p class="muted">Não foi possível carregar os departamentos.</p>';
    }
  }


  const departmentChatPanel = document.getElementById("departmentChatPanel");
  const departmentChatMessages = document.getElementById("departmentChatMessages");
  const departmentChatTitle = document.getElementById("departmentChatTitle");
  const departmentChatForm = document.getElementById("departmentChatForm");
  const departmentChatInput = document.getElementById("departmentChatInput");
  const departmentChatStatus = document.getElementById("departmentChatStatus");
  const departmentChatSend = document.getElementById("departmentChatSend");
  let activeDepartmentId = "";

  function renderDepartmentMessages(messages) {
    if (!messages.length) {
      departmentChatMessages.innerHTML = '<p class="muted">Esta conversa ainda está vazia. Envie a primeira mensagem para começar.</p>';
      return;
    }
    departmentChatMessages.innerHTML = messages.map(message =>
      '<article class="department-chat-message ' + (message.role === "user" ? "from-user" : "from-ai") + '"><b>' +
      (message.role === "user" ? "Você" : "IA do departamento") +
      '</b><p>' + escapeHtml(message.content).replace(/\n/g, "<br>") + '</p></article>'
    ).join("");
    departmentChatMessages.scrollTop = departmentChatMessages.scrollHeight;
  }

  async function openDepartmentChat(departmentId, departmentName) {
    activeDepartmentId = departmentId;
    departmentChatTitle.textContent = departmentName;
    departmentChatPanel.hidden = false;
    departmentGrid.hidden = true;
    departmentStatus.hidden = true;
    departmentChatMessages.innerHTML = '<p class="muted">Carregando conversa...</p>';
    departmentChatStatus.textContent = "Histórico individual deste departamento.";
    try {
      const data = await request("/api/departments/" + encodeURIComponent(departmentId) + "/chat");
      renderDepartmentMessages(data.messages || []);
      departmentChatInput.focus();
    } catch (error) {
      departmentChatMessages.innerHTML = '<p class="muted">' + escapeHtml(error.message) + '</p>';
    }
  }

  if (departmentGrid) departmentGrid.addEventListener("click", event => {
    const button = event.target.closest("[data-open-department]");
    if (!button) return;
    const card = button.closest(".department-agent-card");
    const name = card?.querySelector("h4")?.textContent || "Departamento";
    openDepartmentChat(button.dataset.openDepartment, name);
  });

  document.getElementById("departmentChatClose")?.addEventListener("click", () => {
    activeDepartmentId = "";
    departmentChatPanel.hidden = true;
    departmentGrid.hidden = false;
    departmentStatus.hidden = false;
  });

  departmentChatForm?.addEventListener("submit", async event => {
    event.preventDefault();
    const prompt = departmentChatInput.value.trim();
    if (!prompt || !activeDepartmentId) return;
    departmentChatSend.disabled = true;
    departmentChatStatus.textContent = "A IA está preparando uma resposta...";
    try {
      await request("/api/departments/" + encodeURIComponent(activeDepartmentId) + "/chat", {
        method: "POST", body: JSON.stringify({ prompt })
      });
      departmentChatInput.value = "";
      const history = await request("/api/departments/" + encodeURIComponent(activeDepartmentId) + "/chat");
      renderDepartmentMessages(history.messages || []);
      departmentChatStatus.textContent = "Resposta recebida. Revise qualquer recomendação antes de tomar uma decisão.";
    } catch (error) {
      departmentChatStatus.textContent = error.message;
    } finally {
      departmentChatSend.disabled = false;
      departmentChatInput.focus();
    }
  });


  const proposalsNav = document.querySelector('[data-view="proposals"]');
  const proposalForm = document.getElementById("proposalForm");
  const proposalList = document.getElementById("proposalList");
  const proposalFormStatus = document.getElementById("proposalFormStatus");
  const proposalListStatus = document.getElementById("proposalListStatus");
  const proposalStatuses = {
    pending: "Aguardando aprovação",
    approved: "Aprovada",
    rejected: "Rejeitada",
    changes_requested: "Alterações solicitadas"
  };

  async function loadProposals() {
    if (!proposalList) return;
    proposalListStatus.textContent = "Carregando propostas...";
    try {
      const data = await request("/api/proposals");
      const proposals = data.proposals || [];
      proposalListStatus.textContent = data.can_decide
        ? proposals.length + " propostas registradas. Você tem permissão para decidir."
        : proposals.length + " propostas enviadas por você.";
      if (!proposals.length) {
        proposalList.innerHTML = '<div class="panel"><p class="muted">Nenhuma proposta registrada ainda.</p></div>';
        return;
      }
      proposalList.innerHTML = proposals.map(item => {
        const dept = document.querySelector('#proposalDepartment option[value="' + item.department_id + '"]')?.textContent || item.department_id;
        const actions = data.can_decide && item.status === "pending"
          ? '<div class="proposal-actions"><button type="button" data-proposal-action="approve" data-proposal-id="' + escapeHtml(item.id) + '">Aprovar</button><button type="button" data-proposal-action="request_changes" data-proposal-id="' + escapeHtml(item.id) + '">Solicitar alterações</button><button type="button" data-proposal-action="reject" data-proposal-id="' + escapeHtml(item.id) + '">Rejeitar</button></div>'
          : "";
        return '<article class="proposal-card"><div class="proposal-card-head"><span class="proposal-department">' + escapeHtml(dept) + '</span><span class="proposal-status status-' + escapeHtml(item.status) + '">' + escapeHtml(proposalStatuses[item.status] || item.status) + '</span></div><h3>' + escapeHtml(item.title) + '</h3><p class="proposal-description">' + escapeHtml(item.description).replace(/\n/g, "<br>") + '</p><div class="proposal-meta">Enviada por ' + escapeHtml(item.creator_name || "Usuário") + ' · ' + escapeHtml(item.created_at || "") + '</div>' + (item.review_note ? '<p class="proposal-review-note"><b>Observação:</b> ' + escapeHtml(item.review_note) + '</p>' : '') + actions + '</article>';
      }).join("");
    } catch (error) {
      proposalListStatus.textContent = error.message;
      proposalList.innerHTML = "";
    }
  }

  if (proposalsNav) proposalsNav.addEventListener("click", loadProposals);

  proposalForm?.addEventListener("submit", async event => {
    event.preventDefault();
    const button = proposalForm.querySelector('button[type="submit"]');
    button.disabled = true;
    proposalFormStatus.textContent = "Enviando proposta...";
    try {
      await request("/api/proposals", {
        method: "POST",
        body: JSON.stringify({
          department_id: document.getElementById("proposalDepartment").value,
          title: document.getElementById("proposalTitle").value.trim(),
          description: document.getElementById("proposalDescription").value.trim()
        })
      });
      proposalForm.reset();
      proposalFormStatus.textContent = "Proposta enviada e registrada para avaliação dos fundadores.";
      await loadProposals();
    } catch (error) {
      proposalFormStatus.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });

  proposalList?.addEventListener("click", async event => {
    const button = event.target.closest("[data-proposal-action]");
    if (!button) return;
    const action = button.dataset.proposalAction;
    const note = action === "approve" ? "" : window.prompt(
      action === "reject" ? "Informe o motivo da rejeição:" : "Informe quais alterações devem ser feitas:"
    );
    if (action !== "approve" && (note === null || !note.trim())) return;
    const labels = { approve: "Aprovando...", reject: "Rejeitando...", request_changes: "Registrando solicitação..." };
    button.disabled = true;
    proposalListStatus.textContent = labels[action];
    try {
      await request("/api/proposals/" + encodeURIComponent(button.dataset.proposalId) + "/decision", {
        method: "POST",
        body: JSON.stringify({ action, note: note || "" })
      });
      proposalListStatus.textContent = "Decisão registrada. A proposta não será executada automaticamente.";
      await loadProposals();
    } catch (error) {
      proposalListStatus.textContent = error.message;
      button.disabled = false;
    }
  });

  async function load() {
    if (document.body.dataset.role !== "admin") return;
    try {
      const data = await request("/api/admin/dashboard");
      leadershipSelect.innerHTML = '<option value="">Selecione uma pessoa cadastrada</option>' + data.users.map(u => '<option value="' + escapeHtml(u.id) + '">' + escapeHtml(u.name) + ' · ' + escapeHtml(u.role === "admin" ? "Administrador" : u.role === "team" ? "Equipe" : "Artista") + '</option>').join("");
      const select = document.getElementById("managedArtist");
      const selected = select.value;
      select.innerHTML = '<option value="">Selecione o artista</option>' + data.artists.map(a => '<option value="'+escapeHtml(a.id)+'">'+escapeHtml(a.name)+'</option>').join("");
      if (data.artists.some(a => a.id === selected)) select.value = selected;
      const profileSelect = document.getElementById("profileArtist");
      const profileSelected = profileSelect.value;
      profileSelect.innerHTML = '<option value="">Selecione o artista</option>' + data.artists.map(a => '<option value="' + escapeHtml(a.id) + '">' + escapeHtml(a.name) + '</option>').join("");
      if (data.artists.some(a => a.id === profileSelected)) profileSelect.value = profileSelected;
      const financeArtist = document.getElementById("financeArtist");
      const financeSelected = financeArtist.value;
      financeArtist.innerHTML = '<option value="">Selecione o artista</option>' + data.artists.map(a => '<option value="' + escapeHtml(a.id) + '">' + escapeHtml(a.name) + '</option>').join("");
      if (data.artists.some(a => a.id === financeSelected)) financeArtist.value = financeSelected;
      loadFinanceSummary();
      const memorySelected = memoryArtist.value;
      memoryArtist.innerHTML = '<option value="">Selecione o artista</option>' + data.artists.map(a => '<option value="' + escapeHtml(a.id) + '">' + escapeHtml(a.name) + '</option>').join("");
      if (data.artists.some(a => a.id === memorySelected)) memoryArtist.value = memorySelected;
      document.getElementById("adminArtists").innerHTML = data.artists.length
        ? data.artists.map(a => '<div class="admin-row"><b>'+escapeHtml(a.name)+'</b><small>'+escapeHtml(a.created_at || "")+'</small></div>').join("")
        : '<p class="muted">Nenhum artista cadastrado ainda.</p>';
      document.getElementById("adminUsers").innerHTML = data.users.map(u => '<div class="admin-row"><div><b>'+escapeHtml(u.name)+'</b><small>'+escapeHtml(u.email)+'</small></div><span class="admin-role">'+escapeHtml(u.role === "admin" ? "Administrador" : u.role === "team" ? "Equipe" : "Artista")+'</span><small>'+escapeHtml(u.artist_name || "Acesso geral")+'</small></div>').join("") || '<p class="muted">Nenhuma conta encontrada.</p>';
      status.textContent = "Dados atualizados.";
    } catch (error) { status.textContent = error.message; }
  }

  const memoryArtist = document.getElementById("memoryArtist");
  const memoryForm = document.getElementById("memoryFactForm");
  const memoryCategory = document.getElementById("memoryCategory");
  const memoryValue = document.getElementById("memoryValue");
  const memoryFacts = document.getElementById("memoryFacts");
  const memoryStatus = document.getElementById("memoryStatus");
  const cancelMemoryEdit = document.getElementById("cancelMemoryEdit");
  let editingMemoryFactId = null;
  let memoryArtistName = "";
  function resetMemoryForm() {
    editingMemoryFactId = null;
    memoryForm.reset();
    memoryForm.querySelector("button[type=submit]").textContent = "Adicionar fato";
    cancelMemoryEdit.hidden = true;
  }
  function parseMemoryFact(content) {
    const cleaned = String(content || "").replace(/^FATO:\s*/, "");
    const split = cleaned.indexOf(":");
    return split < 0 ? { category: "Geral", value: cleaned } :
      { category: cleaned.slice(0, split).trim(), value: cleaned.slice(split + 1).trim() };
  }
  async function loadMemoryFacts() {
    const artistId = memoryArtist.value;
    resetMemoryForm();
    if (!artistId) {
      memoryFacts.innerHTML = '<p class="muted">Selecione um artista para visualizar a memória.</p>';
      memoryStatus.textContent = "";
      return;
    }
    memoryStatus.textContent = "Carregando memória...";
    try {
      const data = await request("/api/memory?artist_id=" + encodeURIComponent(artistId));
      memoryArtistName = data.artist.name;
      memoryFacts.innerHTML = data.facts.length ? data.facts.map(fact => {
        const parsed = parseMemoryFact(fact.content);
        return '<div class="memory-fact" data-fact-id="' + escapeHtml(fact.id) + '">' +
          '<div class="memory-fact-copy"><b>' + escapeHtml(parsed.category) + '</b><p>' + escapeHtml(parsed.value) + '</p></div>' +
          '<div class="memory-fact-actions"><button type="button" data-memory-edit="' + escapeHtml(fact.id) + '">Editar</button>' +
          '<button type="button" class="memory-delete" data-memory-delete="' + escapeHtml(fact.id) + '">Excluir</button></div></div>';
      }).join("") : '<p class="muted">Este artista ainda não tem fatos permanentes salvos.</p>';
      memoryStatus.textContent = data.facts.length + " fato(s) salvo(s) para " + memoryArtistName + ".";
      memoryFacts.querySelectorAll("[data-memory-edit]").forEach(button => button.addEventListener("click", () => {
        const fact = data.facts.find(item => item.id === button.dataset.memoryEdit);
        if (!fact) return;
        const parsed = parseMemoryFact(fact.content);
        editingMemoryFactId = fact.id;
        memoryCategory.value = parsed.category;
        memoryValue.value = parsed.value;
        memoryForm.querySelector("button[type=submit]").textContent = "Salvar alterações";
        cancelMemoryEdit.hidden = false;
        memoryCategory.focus();
        memoryStatus.textContent = "Editando fato da memória.";
      }));
      memoryFacts.querySelectorAll("[data-memory-delete]").forEach(button => button.addEventListener("click", async () => {
        if (!confirm("Excluir este fato da memória de " + memoryArtistName + "? As conversas serão preservadas.")) return;
        button.disabled = true;
        try {
          await request("/api/memory/" + encodeURIComponent(button.dataset.memoryDelete), {
            method: "DELETE", body: JSON.stringify({ artist_id: artistId })
          });
          memoryStatus.textContent = "Fato excluído. As conversas foram preservadas.";
          await loadMemoryFacts();
        } catch (error) { memoryStatus.textContent = error.message; button.disabled = false; }
      }));
    } catch (error) {
      memoryFacts.innerHTML = '<p class="muted">Não foi possível carregar os fatos.</p>';
      memoryStatus.textContent = error.message;
    }
  }
  memoryArtist.addEventListener("change", loadMemoryFacts);
  cancelMemoryEdit.addEventListener("click", () => { resetMemoryForm(); memoryStatus.textContent = "Edição cancelada."; });
  memoryForm.addEventListener("submit", async event => {
    event.preventDefault();
    const artistId = memoryArtist.value;
    if (!artistId) { memoryStatus.textContent = "Selecione um artista."; return; }
    const button = memoryForm.querySelector("button[type=submit]");
    button.disabled = true;
    memoryStatus.textContent = editingMemoryFactId ? "Salvando alterações..." : "Adicionando fato...";
    try {
      const body = JSON.stringify({ artist_id: artistId, category: memoryCategory.value.trim(), value: memoryValue.value.trim() });
      const url = editingMemoryFactId ? "/api/memory/" + encodeURIComponent(editingMemoryFactId) : "/api/memory";
      await request(url, { method: editingMemoryFactId ? "PUT" : "POST", body });
      resetMemoryForm();
      memoryStatus.textContent = "Memória atualizada com sucesso.";
      await loadMemoryFacts();
    } catch (error) { memoryStatus.textContent = error.message; }
    finally { button.disabled = false; }
  });

  const leadershipSelect = document.getElementById("leadershipPerson");
  const leadershipForm = document.getElementById("leadershipProfileForm");
  const leadershipStatus = document.getElementById("leadershipStatus");
  const leadershipFields = ["title","bio","responsibilities","contact","photo_url","internal_notes"];
  async function loadLeadershipProfile() {
    const userId = leadershipSelect.value;
    leadershipForm.reset();
    leadershipForm.querySelectorAll("input,textarea,button").forEach(field => field.disabled = !userId);
    if (!userId) { leadershipStatus.textContent = "Selecione uma pessoa para abrir o perfil."; return; }
    leadershipStatus.textContent = "Carregando perfil administrativo...";
    try {
      const data = await request("/api/admin/leadership/" + encodeURIComponent(userId) + "/profile");
      if (data.profile) leadershipFields.forEach(field => { const control = leadershipForm.elements.namedItem(field); if (control) control.value = data.profile[field] || ""; });
      leadershipStatus.textContent = "Perfil de " + data.person.name + " carregado.";
    } catch (error) { leadershipStatus.textContent = error.message; }
  }
  leadershipSelect.addEventListener("change", loadLeadershipProfile);
  leadershipForm.querySelectorAll("input,textarea,button").forEach(field => field.disabled = true);
  leadershipForm.addEventListener("submit", async event => {
    event.preventDefault();
    const userId = leadershipSelect.value;
    if (!userId) return;
    const button = leadershipForm.querySelector('button[type="submit"]');
    button.disabled = true; leadershipStatus.textContent = "Salvando perfil...";
    try {
      const payload = {};
      leadershipFields.forEach(field => { payload[field] = leadershipForm.elements.namedItem(field).value; });
      await request("/api/admin/leadership/" + encodeURIComponent(userId) + "/profile", { method:"PUT", body:JSON.stringify(payload) });
      leadershipStatus.textContent = "Perfil administrativo salvo com sucesso.";
    } catch (error) { leadershipStatus.textContent = error.message; }
    finally { button.disabled = false; }
  });

  const profileSelect = document.getElementById("profileArtist");
  const profileForm = document.getElementById("artistProfileForm");
  const profileStatus = document.getElementById("artistProfileStatus");
  const profileFields = ["bio","genre","photo_url","cover_url","instagram","tiktok","spotify","youtube","other_socials","contract_status","contract_type","contract_start","contract_end","contract_notes","contact_phone","contact_email","representative","emergency_contact","career_manager","internal_notes"];
  async function loadArtistProfile() {
    const artistId = profileSelect.value;
    profileForm.reset();
    profileForm.querySelectorAll("input,textarea,select,button").forEach(field => field.disabled = !artistId);
    if (!artistId) { profileStatus.textContent = "Selecione um artista para abrir a ficha."; return; }
    profileStatus.textContent = "Carregando ficha confidencial...";
    try {
      const data = await request("/api/admin/artists/" + encodeURIComponent(artistId) + "/profile");
      if (data.profile) profileFields.forEach(field => {
        const control = profileForm.elements.namedItem(field);
        if (control) control.value = data.profile[field] || (field === "contract_status" ? "nao_informado" : "");
      });
      profileStatus.textContent = "Ficha de " + data.artist.name + " carregada. Informações internas visíveis somente ao administrador.";
    } catch (error) { profileStatus.textContent = error.message; }
  }
  profileSelect.addEventListener("change", loadArtistProfile);
  profileForm.querySelectorAll("input,textarea,select,button").forEach(field => field.disabled = true);
  profileForm.addEventListener("submit", async event => {
    event.preventDefault();
    const artistId = profileSelect.value;
    if (!artistId) return;
    const button = profileForm.querySelector('button[type="submit"]');
    button.disabled = true;
    profileStatus.textContent = "Salvando ficha...";
    try {
      const payload = {};
      profileFields.forEach(field => { payload[field] = profileForm.elements.namedItem(field).value; });
      await request("/api/admin/artists/" + encodeURIComponent(artistId) + "/profile", { method:"PUT", body:JSON.stringify(payload) });
      profileStatus.textContent = "Ficha salva com sucesso.";
    } catch (error) { profileStatus.textContent = error.message; }
    finally { button.disabled = false; }
  });

  const spotifyCsvFile = document.getElementById("spotifyCsvFile");
  const spotifyImportButton = document.getElementById("spotifyImportButton");
  const spotifyMetricsStatus = document.getElementById("spotifyMetricsStatus");
  const spotifyMetricsHistory = document.getElementById("spotifyMetricsHistory");
  const spotifyAnalyzeButton = document.getElementById("spotifyAnalyzeButton");
  const spotifyAiAnalysis = document.getElementById("spotifyAiAnalysis");
  function parseSpotifyCsvRows(csvText) {
    const firstLine = String(csvText).replace(/^\uFEFF/, "").split(/\r?\n/, 1)[0] || "";
    const delimiter = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ";" : ",";
    const matrix = [];
    let row = [], cell = "", quoted = false;
    const source = String(csvText).replace(/^\uFEFF/, "");
    for (let i = 0; i < source.length; i++) {
      const char = source[i];
      if (char === '"' && quoted && source[i+1] === '"') { cell += '"'; i++; }
      else if (char === '"') quoted = !quoted;
      else if (char === delimiter && !quoted) { row.push(cell); cell = ""; }
      else if ((char === "\n" || char === "\r") && !quoted) {
        if (char === "\r" && source[i+1] === "\n") i++;
        row.push(cell); if (row.some(value => String(value).trim())) matrix.push(row);
        row = []; cell = "";
      } else cell += char;
    }
    row.push(cell); if (row.some(value => String(value).trim())) matrix.push(row);
    if (matrix.length < 2) throw new Error("O CSV não possui linhas de dados.");
    const normalize = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
    const headers = matrix[0].map(normalize);
    const aliases = {
      date:["date","data","day","dia"],
      listeners:["listeners","listener","ouvintes","ouvinte","uniquelisteners"],
      monthly_listeners:["monthlylisteners","ouvintesmensais"],
      monthly_active_listeners:["monthlyactivelisteners","ouvintesativosmensais","ouvintesativos"],
      super_listeners:["superlisteners","superouvintes"],
      streams:["streams","stream","reproductions","reproducao","reproducoes","reproducoesdiarias"],
      followers:["followers","follower","seguidores","seguidor"],
      saves:["saves","save","salvamentos","salvamento"],
      playlist_adds:["playlistadds","playlistadd","adicoesaplaylists","adicoesdeplaylists"]
    };
    const indexes = {};
    for (const [field,names] of Object.entries(aliases)) indexes[field] = headers.findIndex(header => names.includes(header));
    if (indexes.date < 0) throw new Error("Não encontrei a coluna de data. O arquivo precisa ser uma exportação de linha do tempo do Público.");
    if (!Object.entries(indexes).some(([field,index]) => field !== "date" && index >= 0)) throw new Error("Não reconheci as colunas de indicadores deste CSV.");
    const parseDate = value => {
      const raw = String(value || "").trim();
      let match = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (match) return match[1]+"-"+match[2].padStart(2,"0")+"-"+match[3].padStart(2,"0");
      match = raw.match(/^(\d{1,2})[/. -](\d{1,2})[/. -](\d{4})$/);
      if (match) return match[3]+"-"+match[2].padStart(2,"0")+"-"+match[1].padStart(2,"0");
      return "";
    };
    const parseNumber = value => {
      const raw = String(value ?? "").trim();
      if (!raw) return null;
      const cleaned = raw.replace(/[^0-9-]/g,"");
      if (!cleaned || cleaned === "-") return null;
      const number = Number(cleaned);
      return Number.isSafeInteger(number) && number >= 0 ? number : null;
    };
    return matrix.slice(1).map(values => {
      const result = {date:parseDate(values[indexes.date])};
      for (const field of ["listeners","monthly_listeners","monthly_active_listeners","super_listeners","streams","followers","saves","playlist_adds"]) {
        result[field] = indexes[field] >= 0 ? parseNumber(values[indexes[field]]) : null;
      }
      return result;
    }).filter(item => item.date && ["listeners","monthly_listeners","monthly_active_listeners","super_listeners","streams","followers","saves","playlist_adds"].some(field => item[field] !== null)).slice(-730);
  }
  function renderSpotifyDaily(records) {
    if (!records.length) {
      spotifyMetricsHistory.innerHTML = '<p class="muted">Nenhum CSV importado ainda para este artista.</p>';
      return;
    }
    const latest = records[0];
    const previous = records.slice(1).find(item => Math.abs((Date.parse(latest.metric_date+"T00:00:00Z")-Date.parse(item.metric_date+"T00:00:00Z"))/86400000-7)<=2);
    const fields = [["listeners","Ouvintes diários"],["monthly_listeners","Ouvintes mensais"],["monthly_active_listeners","Ouvintes ativos mensais"],["super_listeners","Superouvintes"],["streams","Reproduções"],["followers","Seguidores"],["saves","Salvamentos"],["playlist_adds","Adições a playlists"]];
    const cards = fields.filter(([key])=>latest[key]!==null&&latest[key]!==undefined).map(([key,label])=>{
      let change = "";
      if (previous && previous[key]!==null && previous[key]!==undefined) {
        const diff = latest[key]-previous[key];
        const pct = previous[key]===0 ? null : diff/previous[key]*100;
        const direction = diff>0?"up":diff<0?"down":"flat";
        change = '<small class="spotify-change '+direction+'">'+(diff>0?"+":"")+diff.toLocaleString("pt-BR")+(pct===null?"":" ("+(pct>0?"+":"")+pct.toFixed(1).replace(".",",")+"%)")+'</small>';
      }
      return '<div><small>'+label+'</small><strong>'+Number(latest[key]).toLocaleString("pt-BR")+'</strong>'+change+'</div>';
    }).join("");
    spotifyMetricsHistory.innerHTML = '<article class="spotify-metric-record"><header><strong>Última atualização: '+escapeHtml(latest.metric_date.split("-").reverse().join("/"))+'</strong><small>Dados importados do Spotify for Artists</small></header><div class="spotify-metric-values">'+cards+'</div></article>' +
      (previous?'<p class="muted">Comparação automática com '+escapeHtml(previous.metric_date.split("-").reverse().join("/"))+' (aproximadamente 7 dias antes).</p>':'<p class="muted">Importe outro CSV daqui a 7 dias para liberar a primeira comparação semanal.</p>');
  }
  async function loadSpotifyDaily() {
    const artistId = profileSelect.value;
    spotifyMetricsHistory.innerHTML = "";
    spotifyAiAnalysis.innerHTML = "";
    spotifyImportButton.disabled = !artistId;
    spotifyAnalyzeButton.disabled = !artistId;
    if (!artistId) { spotifyMetricsStatus.textContent = "Selecione um artista na ficha acima."; return; }
    spotifyMetricsStatus.textContent = "Carregando dados importados...";
    try {
      const data = await request("/api/admin/artists/"+encodeURIComponent(artistId)+"/spotify-daily");
      renderSpotifyDaily(data.metrics || []);
      spotifyMetricsStatus.textContent = (data.metrics || []).length+" dia(s) com dados importados.";
    } catch(error) { spotifyMetricsStatus.textContent = error.message; }
  }
  profileSelect.addEventListener("change", loadSpotifyDaily);
  spotifyImportButton.addEventListener("click", async () => {
    const artistId = profileSelect.value;
    const file = spotifyCsvFile.files && spotifyCsvFile.files[0];
    if (!artistId) { spotifyMetricsStatus.textContent = "Selecione um artista na ficha acima."; return; }
    if (!file) { spotifyMetricsStatus.textContent = "Escolha o arquivo CSV exportado pelo Spotify for Artists."; return; }
    spotifyImportButton.disabled = true;
    spotifyMetricsStatus.textContent = "Lendo e importando o CSV...";
    try {
      const rows = parseSpotifyCsvRows(await file.text());
      if (!rows.length) throw new Error("Não encontrei linhas válidas com data e indicadores.");
      let imported = 0;
      for (let offset = 0; offset < rows.length; offset += 100) {
        const batch = rows.slice(offset, offset + 100);
        const result = await request("/api/admin/artists/"+encodeURIComponent(artistId)+"/spotify-import", {method:"POST",body:JSON.stringify({source:file.name,rows:batch})});
        imported += result.imported || 0;
        spotifyMetricsStatus.textContent = "Importando... "+Math.min(offset+batch.length,rows.length)+" de "+rows.length+" linhas.";
      }
      spotifyMetricsStatus.textContent = imported+" linha(s) importada(s) ou atualizada(s).";
      spotifyCsvFile.value = "";
      await loadSpotifyDaily();
      await runSpotifyAiAnalysis();
    } catch(error) { spotifyMetricsStatus.textContent = error.message; }
    finally { spotifyImportButton.disabled = false; }
  });
  async function runSpotifyAiAnalysis() {
    const artistId = profileSelect.value;
    if (!artistId) { spotifyMetricsStatus.textContent = "Selecione um artista na ficha acima."; return; }
    spotifyAnalyzeButton.disabled = true;
    spotifyAiAnalysis.textContent = "A IA está comparando os dados disponíveis...";
    try {
      const result = await request("/api/admin/artists/"+encodeURIComponent(artistId)+"/spotify-analysis", {method:"POST",body:"{}"});
      spotifyAiAnalysis.textContent = "Comparação: "+result.previous_date.split("-").reverse().join("/")+" → "+result.latest_date.split("-").reverse().join("/")+"\\n\\n"+result.analysis;
    } catch(error) { spotifyAiAnalysis.textContent = error.message; }
    finally { spotifyAnalyzeButton.disabled = false; }
  }
  spotifyAnalyzeButton.addEventListener("click", runSpotifyAiAnalysis);
  spotifyImportButton.disabled = true;
  spotifyAnalyzeButton.disabled = true;
  const artistsNav = document.querySelector('[data-view="artists"]');
  const artistRosterGrid = document.getElementById("artistRosterGrid");
  const artistsStatus = document.getElementById("artistsStatus");
  const artistRosterSearch = document.getElementById("artistRosterSearch");
  const artistDetail = document.getElementById("artistDetail");
  const artistDetailContent = document.getElementById("artistDetailContent");
  let artistRoster = [];
  const safeWebUrl = value => /^https?:\/\//i.test(String(value || "").trim()) ? String(value).trim() : "";
  function socialLink(label, value) {
    const url = safeWebUrl(value);
    return url ? '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer">' + label + ' ↗</a>' : "";
  }
  function renderArtistRoster() {
    const query = String(artistRosterSearch?.value || "").trim().toLocaleLowerCase("pt-BR");
    const visible = artistRoster.filter(artist => (artist.name + " " + (artist.genre || "")).toLocaleLowerCase("pt-BR").includes(query));
    if (!visible.length) {
      artistRosterGrid.innerHTML = '<div class="panel artist-empty"><h3>Nenhum artista encontrado</h3><p class="muted">Cadastre artistas na Administração ou ajuste sua busca.</p></div>';
      return;
    }
    artistRosterGrid.innerHTML = visible.map(artist => {
      const photo = safeWebUrl(artist.photo_url);
      return '<button type="button" class="artist-roster-card" data-artist-open="' + escapeHtml(artist.id) + '">' +
        '<span class="artist-card-image">' +
        (photo ? '<img src="' + escapeHtml(photo) + '" alt="Foto de ' + escapeHtml(artist.name) + '" loading="lazy">' : '<span class="artist-card-placeholder">ELITE</span>') +
        '</span><span class="artist-card-copy"><span class="eyebrow">ELITE ARTIST</span><strong>' + escapeHtml(artist.name) + '</strong>' +
        '<small>' + escapeHtml(artist.genre || "Estilo musical não informado") + '</small><span class="artist-card-link">Ver perfil →</span></span></button>';
    }).join("");
  }
  async function loadArtistRoster() {
    if (!artistRosterGrid) return;
    artistsStatus.textContent = "Carregando roster...";
    artistRosterGrid.innerHTML = "";
    artistDetail.hidden = true;
    artistRosterGrid.hidden = false;
    try {
      const data = await request("/api/artists");
      artistRoster = data.artists || [];
      renderArtistRoster();
      artistsStatus.textContent = artistRoster.length + " artista(s) no roster da ELITE.";
    } catch (error) {
      artistsStatus.textContent = error.message;
      artistRosterGrid.innerHTML = '<p class="muted">Não foi possível carregar os artistas.</p>';
    }
  }
  async function openArtistDetail(artistId) {
    const artist = artistRoster.find(item => item.id === artistId);
    if (!artist) return;
    artistRosterGrid.hidden = true;
    artistDetail.hidden = false;
    artistDetailContent.innerHTML = '<p class="muted">Carregando perfil...</p>';
    try {
      let profile = artist;
      if (document.body.dataset.role === "admin") {
        const privateData = await request("/api/admin/artists/" + encodeURIComponent(artistId) + "/profile");
        profile = { ...artist, ...(privateData.profile || {}) };
      }
      const cover = safeWebUrl(profile.cover_url);
      const photo = safeWebUrl(profile.photo_url);
      const links = [
        socialLink("Instagram", profile.instagram), socialLink("TikTok", profile.tiktok),
        socialLink("Spotify", profile.spotify), socialLink("YouTube", profile.youtube)
      ].filter(Boolean).join("");
      const otherSocials = escapeHtml(profile.other_socials || "");
      const adminSection = document.body.dataset.role === "admin" ? '<section class="artist-private-panel"><div class="eyebrow orange">ACESSO RESTRITO · ADMINISTRAÇÃO</div><h3>Informações internas</h3><div class="artist-info-grid">' +
        [['Telefone',profile.contact_phone],['E-mail',profile.contact_email],['Representante',profile.representative],['Responsável pela carreira',profile.career_manager],['Contato de emergência',profile.emergency_contact],['Situação contratual',profile.contract_status],['Tipo de contrato',profile.contract_type],['Início do contrato',profile.contract_start],['Término do contrato',profile.contract_end]].filter(row=>row[1]).map(row=>'<div><small>'+row[0]+'</small><b>'+escapeHtml(row[1])+'</b></div>').join("") +
        '</div>' + (profile.contract_notes ? '<h4>Observações do contrato</h4><p>'+escapeHtml(profile.contract_notes)+'</p>' : '') +
        (profile.internal_notes ? '<h4>Observações internas</h4><p>'+escapeHtml(profile.internal_notes)+'</p>' : '') +
        '<p class="muted">Para editar essas informações, utilize a ficha confidencial em Administração.</p></section>' : "";
      artistDetailContent.innerHTML = '<div class="artist-detail-cover">' +
        (cover ? '<img class="artist-cover-image" src="'+escapeHtml(cover)+'" alt="" aria-hidden="true">' : '') +
        (photo ? '<img class="artist-profile-image" src="'+escapeHtml(photo)+'" alt="Foto de '+escapeHtml(artist.name)+'">' : '<div class="artist-detail-placeholder">ELITE</div>') +
        '<div><div class="eyebrow orange">ELITE ENTERTAINMENT · ARTIST PROFILE</div><h2>'+escapeHtml(artist.name)+'</h2><p>'+escapeHtml(profile.genre || "Artista ELITE")+'</p></div></div>' +
        '<div class="artist-detail-body"><section><div class="eyebrow orange">BIOGRAFIA</div><h3>Sobre o artista</h3><p class="artist-bio">'+escapeHtml(profile.bio || "Biografia ainda não cadastrada.")+'</p></section>' +
        '<section><div class="eyebrow orange">PRESENÇA DIGITAL</div><h3>Redes e plataformas</h3><div class="artist-social-links">'+(links || '<span class="muted">Redes sociais ainda não cadastradas.</span>')+'</div>' +
        (otherSocials ? '<p>'+otherSocials+'</p>' : '')+'</section></div>' + adminSection;
      artistDetailContent.insertAdjacentHTML("beforeend",
        '<section class="spotify-profile-panel">' +
          '<div class="spotify-showcase">' +
            (cover ? '<img class="spotify-showcase-cover" src="'+escapeHtml(cover)+'" alt="" aria-hidden="true">' : '<div class="spotify-showcase-cover spotify-showcase-cover-empty"></div>') +
            '<div class="spotify-showcase-shade"></div><div class="spotify-showcase-content">' +
              (photo ? '<img class="spotify-showcase-avatar" src="'+escapeHtml(photo)+'" alt="">' : '<div class="spotify-showcase-avatar spotify-avatar-empty">E</div>') +
              '<div><div class="eyebrow">ELITE ENTERTAINMENT · ARTIST DATA</div><h3><svg class="spotify-brand-mark" viewBox="0 0 24 24" role="img" aria-label="Spotify"><circle cx="12" cy="12" r="11" fill="#1DB954"/><path d="M6.4 9.2c3.8-1.1 8.4-.6 11.4 1.3" fill="none" stroke="#07130b" stroke-width="1.8" stroke-linecap="round"/><path d="M7.2 12.1c3.1-.8 6.9-.4 9.5 1.1" fill="none" stroke="#07130b" stroke-width="1.6" stroke-linecap="round"/><path d="M8 14.8c2.4-.6 5.3-.2 7.3.9" fill="none" stroke="#07130b" stroke-width="1.5" stroke-linecap="round"/></svg> Spotify Analytics</h3><p>O som está acontecendo. Veja os números por trás do crescimento.</p></div><div class="spotify-vinyl" aria-hidden="true"><span></span></div>' +
            '</div></div>' +
          '<div class="spotify-panel-intro"><div><span class="spotify-live-dot"></span><span class="eyebrow orange">DESEMPENHO DO ARTISTA</span></div><p class="muted">Dados oficiais registrados a partir dos relatórios Spotify for Artists importados pela equipe.</p></div>' +
          '<div id="artistSpotifyStats" class="spotify-metric-grid"><p class="muted">Carregando estatísticas...</p></div>' +
          '<div class="spotify-chart-card"><div class="spotify-chart-heading"><div><div class="eyebrow orange">MOVIMENTO RECENTE</div><h4>Reproduções ao longo do tempo</h4></div><span class="spotify-chart-tag">HISTÓRICO</span></div><div id="artistSpotifyChart" class="spotify-bars"><p class="muted">Aguardando dados...</p></div><div class="spotify-chart-foot"><span>Registros importados</span><span id="artistSpotifyChartCount">—</span></div></div>' +
          '<p id="artistSpotifyDate" class="muted spotify-updated" role="status"></p></section>'
      );
      try {
        const spotifyData = await request("/api/artists/" + encodeURIComponent(artistId) + "/spotify-daily");
        const records = spotifyData.metrics || [];
        const latest = records[0];
        const metricLabels = [
          ["monthly_listeners","Ouvintes mensais","◉","spotify-metric-featured"],
          ["streams","Reproduções","♫",""],["listeners","Ouvintes diários","◌",""],
          ["monthly_active_listeners","Ativos mensais","↗",""],["super_listeners","Superouvintes","✦",""],
          ["followers","Seguidores","＋",""],["playlist_adds","Adições a playlists","▤",""],["saves","Salvamentos","♡",""]
        ];
        const statsEl = document.getElementById("artistSpotifyStats");
        const dateEl = document.getElementById("artistSpotifyDate");
        const chartEl = document.getElementById("artistSpotifyChart");
        const chartCountEl = document.getElementById("artistSpotifyChartCount");
        if (!latest) {
          statsEl.innerHTML = '<p class="muted">Ainda não há estatísticas importadas para este artista.</p>';
          chartEl.innerHTML = '<p class="muted">O gráfico aparecerá assim que a equipe importar o histórico.</p>';
          dateEl.textContent = document.body.dataset.role === "admin" ? "Importe o CSV em Administração → Spotify Analytics." : "As estatísticas serão exibidas quando forem importadas pela equipe.";
          chartCountEl.textContent = "0";
        } else {
          statsEl.innerHTML = metricLabels.map(([field,label,symbol,extra]) =>
            '<article class="spotify-metric-card '+extra+'"><span class="spotify-metric-symbol">'+symbol+'</span><small>'+label+'</small><strong>'+ (latest[field] == null ? "—" : Number(latest[field]).toLocaleString("pt-BR")) +'</strong></article>'
          ).join("");
          const chartRecords = records.slice(0,14).reverse();
          const maxStreams = Math.max(1,...chartRecords.map(item => Number(item.streams)||0));
          chartEl.innerHTML = chartRecords.length ? chartRecords.map(item => {
            const value = Number(item.streams)||0;
            const height = Math.max(5,Math.round(value/maxStreams*100));
            const dateLabel = item.metric_date ? item.metric_date.split("-").reverse().slice(0,2).join("/") : "";
            return '<div class="spotify-bar-column" title="'+escapeHtml(dateLabel)+' · '+value.toLocaleString("pt-BR")+' reproduções"><div class="spotify-bar-track"><span class="spotify-bar-fill" style="height:'+height+'%"></span></div><small>'+escapeHtml(dateLabel)+'</small></div>';
          }).join("") : '<p class="muted">Ainda não há dados suficientes para montar o gráfico.</p>';
          chartCountEl.textContent = records.length + " registro(s)";
          dateEl.textContent = "Última atualização: " + latest.metric_date.split("-").reverse().join("/") + " · " + records.length + " registro(s) disponíveis nesta visualização.";
        }
      } catch (spotifyError) {
        const statsEl = document.getElementById("artistSpotifyStats");
        const chartEl = document.getElementById("artistSpotifyChart");
        if (statsEl) statsEl.innerHTML = '<p class="muted">Não foi possível carregar as estatísticas do Spotify.</p>';
        if (chartEl) chartEl.innerHTML = '<p class="muted">O gráfico não pôde ser carregado.</p>';
      }
      const careerQuery = document.body.dataset.role === "admin" ? "?artist_id=" + encodeURIComponent(artistId) : "";
      artistDetailContent.insertAdjacentHTML("beforeend",
        '<section class="career-workspace"><div class="eyebrow orange">DESENVOLVIMENTO ARTÍSTICO</div><h3>Planejamento de carreira</h3><p class="muted">Metas, tarefas, lançamentos e compromissos organizados por artista.</p>' +
        '<form class="career-form" id="careerItemForm"><div class="career-form-grid"><div><label for="careerItemType">Categoria</label><select id="careerItemType" name="item_type"><option value="meta">Meta</option><option value="tarefa">Tarefa</option><option value="lancamento">Lançamento</option><option value="reuniao">Reunião</option><option value="prazo">Prazo</option></select></div><div><label for="careerItemDate">Data prevista</label><input id="careerItemDate" name="due_date" type="date"></div></div><label for="careerItemTitle">Título</label><input id="careerItemTitle" name="title" maxlength="160" required placeholder="Ex.: Lançar novo single"><label for="careerItemDescription">Detalhes e observações</label><textarea id="careerItemDescription" name="description" rows="3" maxlength="5000" placeholder="Descreva o objetivo, próximos passos ou informações importantes"></textarea><button class="primary" type="submit">Adicionar ao planejamento</button></form>' +
        '<div id="careerDashboard" class="career-dashboard" aria-live="polite"></div><p id="careerStatus" class="muted" role="status" aria-live="polite">Carregando planejamento...</p><div id="careerItemList" class="career-item-list"></div></section>'
      );
      const careerForm = document.getElementById("careerItemForm");
      const careerStatus = document.getElementById("careerStatus");
      const careerItemList = document.getElementById("careerItemList");
      const careerRequest = async (url, options = {}) => {
        const response = await fetch(url, { credentials:"same-origin", headers:{"Content-Type":"application/json"}, ...options });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Não foi possível acessar o planejamento.");
        return data;
      };
      const careerDashboard = document.getElementById("careerDashboard");
      const renderCareerItems = items => {
        const today = new Date();
        today.setHours(0,0,0,0);
        const dateValue = value => {
          if (!value) return null;
          const parts = value.split("-").map(Number);
          return new Date(parts[0], parts[1]-1, parts[2]);
        };
        const active = items.filter(item => !["concluido","cancelado"].includes(item.status));
        const overdue = active.filter(item => {
          const date = dateValue(item.due_date);
          return date && date < today;
        });
        const upcoming = active.filter(item => {
          const date = dateValue(item.due_date);
          if (!date) return false;
          const days = Math.round((date-today)/86400000);
          return days >= 0 && days <= 7;
        }).sort((a,b) => a.due_date.localeCompare(b.due_date));
        const stats = [
          ["Total",items.length],
          ["Planejados",items.filter(item=>item.status==="planejado").length],
          ["Em andamento",items.filter(item=>item.status==="em_andamento").length],
          ["Concluídos",items.filter(item=>item.status==="concluido").length],
          ["Atrasados",overdue.length],
          ["Próximos 7 dias",upcoming.length]
        ];
        careerDashboard.innerHTML = '<div class="career-stats">' + stats.map(stat=>'<div class="career-stat"><small>'+stat[0]+'</small><strong>'+stat[1]+'</strong></div>').join("") + '</div>' +
          '<div class="career-dashboard-lists"><section><h4>Próximos prazos</h4>' + (upcoming.length ? '<ul>'+upcoming.slice(0,5).map(item=>'<li><span>'+escapeHtml(item.title)+'</span><small>'+escapeHtml(item.due_date.split("-").reverse().join("/"))+'</small></li>').join("")+'</ul>' : '<p class="muted">Nenhum prazo nos próximos 7 dias.</p>') + '</section>' +
          '<section><h4>Itens atrasados</h4>' + (overdue.length ? '<ul>'+overdue.slice(0,5).map(item=>'<li><span>'+escapeHtml(item.title)+'</span><small>'+escapeHtml(item.due_date.split("-").reverse().join("/"))+'</small></li>').join("")+'</ul>' : '<p class="muted">Nenhum item atrasado.</p>') + '</section></div>';
        careerItemList.innerHTML = items.length ? items.map(item =>
          '<article class="career-item" data-career-id="' + escapeHtml(item.id) + '"><div class="career-item-main"><span class="career-item-type">' + escapeHtml(({meta:"META",tarefa:"TAREFA",lancamento:"LANÇAMENTO",reuniao:"REUNIÃO",prazo:"PRAZO"})[item.item_type] || "PLANEJAMENTO") + '</span><h4>' + escapeHtml(item.title) + '</h4>' +
          (item.description ? '<p>' + escapeHtml(item.description) + '</p>' : '') + '<small>' + (item.due_date ? 'Data prevista: ' + escapeHtml(item.due_date.split("-").reverse().join("/")) : 'Sem data definida') + '</small></div><div class="career-item-actions"><select aria-label="Status do item" data-career-status><option value="planejado" ' + (item.status==="planejado"?"selected":"") + '>Planejado</option><option value="em_andamento" ' + (item.status==="em_andamento"?"selected":"") + '>Em andamento</option><option value="concluido" ' + (item.status==="concluido"?"selected":"") + '>Concluído</option><option value="cancelado" ' + (item.status==="cancelado"?"selected":"") + '>Cancelado</option></select><button type="button" data-career-edit>Editar</button><button type="button" data-career-delete>Excluir</button></div><form class="career-edit-form" data-career-edit-form hidden><label>Categoria<select name="item_type"><option value="meta" '+(item.item_type==="meta"?"selected":"")+'>Meta</option><option value="tarefa" '+(item.item_type==="tarefa"?"selected":"")+'>Tarefa</option><option value="lancamento" '+(item.item_type==="lancamento"?"selected":"")+'>Lançamento</option><option value="reuniao" '+(item.item_type==="reuniao"?"selected":"")+'>Reunião</option><option value="prazo" '+(item.item_type==="prazo"?"selected":"")+'>Prazo</option></select></label><label>Título<input name="title" maxlength="160" required value="'+escapeHtml(item.title)+'"></label><label>Data prevista<input name="due_date" type="date" value="'+escapeHtml(item.due_date||"")+'"></label><label>Detalhes<textarea name="description" maxlength="5000" rows="3">'+escapeHtml(item.description||"")+'</textarea></label><div class="career-item-actions"><button class="primary" type="submit">Salvar alterações</button><button type="button" data-career-cancel>Cancelar</button></div></form></article>'
        ).join("") : '<p class="muted">Nenhum item cadastrado. Adicione a primeira meta, tarefa ou lançamento.</p>';
      };
      async function refreshCareerItems() {
        try {
          const data = await careerRequest("/api/career" + careerQuery);
          renderCareerItems(data.items || []);
          careerStatus.textContent = "Planejamento de " + data.artist.name + " · " + (data.items || []).length + " item(ns).";
          careerForm.hidden = false;
        } catch (error) {
          careerForm.hidden = true;
          careerItemList.innerHTML = "";
          careerStatus.textContent = error.message;
        }
      }
      careerForm.addEventListener("submit", async event => {
        event.preventDefault();
        const button = careerForm.querySelector("button[type=submit]");
        button.disabled = true;
        careerStatus.textContent = "Salvando item...";
        const payload = Object.fromEntries(new FormData(careerForm).entries());
        if (document.body.dataset.role === "admin") payload.artist_id = artistId;
        try {
          await careerRequest("/api/career", {method:"POST", body:JSON.stringify(payload)});
          careerForm.reset();
          await refreshCareerItems();
        } catch (error) { careerStatus.textContent = error.message; }
        finally { button.disabled = false; }
      });
      careerItemList.addEventListener("change", async event => {
        if (!event.target.matches("[data-career-status]")) return;
        const item = event.target.closest("[data-career-id]");
        try {
          await careerRequest("/api/career/" + encodeURIComponent(item.dataset.careerId), {method:"PUT", body:JSON.stringify({status:event.target.value})});
          careerStatus.textContent = "Status atualizado.";
        } catch (error) { careerStatus.textContent = error.message; }
      });
      careerItemList.addEventListener("click", async event => {
        const item = event.target.closest("[data-career-id]");
        if (!item) return;
        if (event.target.matches("[data-career-edit]")) {
          item.querySelector("[data-career-edit-form]").hidden = false;
          return;
        }
        if (event.target.matches("[data-career-cancel]")) {
          item.querySelector("[data-career-edit-form]").hidden = true;
          return;
        }
        if (event.target.matches("[data-career-delete]")) {
          if (!confirm("Excluir este item do planejamento?")) return;
          try {
            await careerRequest("/api/career/" + encodeURIComponent(item.dataset.careerId), {method:"DELETE"});
            await refreshCareerItems();
          } catch (error) { careerStatus.textContent = error.message; }
        }
      });
      careerItemList.addEventListener("submit", async event => {
        const form = event.target.closest("[data-career-edit-form]");
        if (!form) return;
        event.preventDefault();
        const item = form.closest("[data-career-id]");
        const payload = Object.fromEntries(new FormData(form).entries());
        payload.status = item.querySelector("[data-career-status]").value;
        const button = form.querySelector('button[type="submit"]');
        button.disabled = true;
        try {
          await careerRequest("/api/career/" + encodeURIComponent(item.dataset.careerId), {method:"PUT", body:JSON.stringify(payload)});
          careerStatus.textContent = "Item atualizado.";
          await refreshCareerItems();
        } catch (error) { careerStatus.textContent = error.message; }
        finally { button.disabled = false; }
      });
      refreshCareerItems();
    } catch (error) {
      artistDetailContent.innerHTML = '<p class="muted">'+escapeHtml(error.message)+'</p>';
    }
  }
  if (artistsNav) artistsNav.addEventListener("click", loadArtistRoster);
  if (artistRosterGrid) artistRosterGrid.addEventListener("click", event => {
    const card = event.target.closest("[data-artist-open]");
    if (card) openArtistDetail(card.dataset.artistOpen);
  });
  artistRosterSearch?.addEventListener("input", renderArtistRoster);
  document.getElementById("artistDetailBack")?.addEventListener("click", () => {
    artistDetail.hidden = true;
    artistRosterGrid.hidden = false;
  });

  nav.addEventListener("click", load);
  if (departmentsNav) departmentsNav.addEventListener("click", loadDepartmentAgents);
  window.addEventListener("elite:authenticated", load);
  document.getElementById("artistForm").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector("button");
    button.disabled = true; status.textContent = "Cadastrando artista...";
    try {
      await request("/api/admin/artists", { method:"POST", body:JSON.stringify({ name:form.elements.name.value }) });
      form.reset(); status.textContent = "Artista cadastrado."; await load();
    } catch (error) { status.textContent = error.message; }
    finally { button.disabled = false; }
  });
  document.getElementById("managedUserForm").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector("button");
    button.disabled = true; status.textContent = "Criando conta...";
    try {
      await request("/api/admin/users", { method:"POST", body:JSON.stringify({
        name:form.elements.name.value, email:form.elements.email.value,
        password:form.elements.password.value, role:form.elements.role.value,
        artist_id:form.elements.artist_id.value
      }) });
      form.reset(); status.textContent = "Conta criada com sucesso."; await load();
    } catch (error) { status.textContent = error.message; }
    finally { button.disabled = false; }
  });

  const financeArtist = document.getElementById("financeArtist");
  const financeForm = document.getElementById("financeEntryForm");
  const financeEntries = document.getElementById("financeEntries");
  const financeSummary = document.getElementById("financeSummary");
  const financeGlobalSummary = document.getElementById("financeGlobalSummary");
  const financeArtistTotals = document.getElementById("financeArtistTotals");
  const financeMonthlyTotals = document.getElementById("financeMonthlyTotals");

  const financeStatus = document.getElementById("financeStatus");
  const financeSaveButton = document.getElementById("financeSaveButton");
  const money = cents => (Number(cents || 0) / 100).toLocaleString("pt-BR", {style:"currency",currency:"BRL"});
  async function loadFinanceSummary() {
    if (!financeGlobalSummary) return;
    try {
      const data = await request("/api/admin/finance/summary");
      const income = Number(data.totals?.income_cents || 0);
      const expense = Number(data.totals?.expense_cents || 0);
      financeGlobalSummary.innerHTML = '<div><small>Receitas totais</small><strong>' + money(income) + '</strong></div><div><small>Despesas totais</small><strong>' + money(expense) + '</strong></div><div><small>Saldo geral</small><strong class="' + (income-expense < 0 ? 'negative' : '') + '">' + money(income-expense) + '</strong></div>';
      const artists = data.artists || [];
      financeArtistTotals.innerHTML = artists.length ? artists.map(artist => {
        const balance = Number(artist.income_cents || 0) - Number(artist.expense_cents || 0);
        return '<article class="finance-artist-total"><div><strong>' + escapeHtml(artist.artist_name) + '</strong><small>' + Number(artist.entry_count || 0) + ' lançamento(s)</small></div><div><b>' + money(balance) + '</b><small>Receitas ' + money(artist.income_cents) + ' · Despesas ' + money(artist.expense_cents) + '</small></div></article>';
      }).join("") : '<p class="muted">Nenhum artista cadastrado.</p>';
      const months = data.monthly || [];
      financeMonthlyTotals.innerHTML = months.length ? months.map(item => {
        const parts = item.month.split("-");
        const label = new Date(Number(parts[0]), Number(parts[1])-1, 1).toLocaleDateString("pt-BR", {month:"short",year:"numeric"});
        const net = Number(item.income_cents || 0) - Number(item.expense_cents || 0);
        return '<article class="finance-month-total"><strong>' + escapeHtml(label) + '</strong><span>Entradas ' + money(item.income_cents) + '</span><span>Saídas ' + money(item.expense_cents) + '</span><b class="' + (net < 0 ? 'negative' : '') + '">' + money(net) + '</b></article>';
      }).join("") : '<p class="muted">Ainda não há movimentações nos últimos 12 meses.</p>';
    } catch (error) {
      financeArtistTotals.innerHTML = '<p class="muted">' + escapeHtml(error.message) + '</p>';
      financeMonthlyTotals.innerHTML = '<p class="muted">Não foi possível carregar o histórico mensal.</p>';
    }
  }
  async function loadFinance() {
    if (!financeArtist || !financeArtist.value) {
      financeStatus.textContent = "Selecione um artista para consultar o financeiro.";
      financeEntries.innerHTML = '<p class="muted">Nenhum lançamento carregado.</p>';
      financeSummary.innerHTML = '<div><small>Receitas</small><strong>R$ 0,00</strong></div><div><small>Despesas</small><strong>R$ 0,00</strong></div><div><small>Saldo</small><strong>R$ 0,00</strong></div>';
      return;
    }
    financeStatus.textContent = "Carregando lançamentos...";
    try {
      const data = await request("/api/admin/finance?artist_id=" + encodeURIComponent(financeArtist.value));
      const income = Number(data.totals?.income_cents || 0);
      const expense = Number(data.totals?.expense_cents || 0);
      financeSummary.innerHTML = '<div><small>Receitas</small><strong>' + money(income) + '</strong></div><div><small>Despesas</small><strong>' + money(expense) + '</strong></div><div><small>Saldo acumulado</small><strong class="' + (income-expense < 0 ? 'negative' : '') + '">' + money(income-expense) + '</strong></div>';
      if (!data.entries?.length) {
        financeEntries.innerHTML = '<p class="muted">Nenhum lançamento registrado para este artista.</p>';
      } else {
        financeEntries.innerHTML = data.entries.map(entry => '<article class="finance-entry" data-finance-id="' + escapeHtml(entry.id) + '"><div class="finance-entry-main"><strong>' + escapeHtml(entry.category) + '</strong><small>' + escapeHtml(entry.entry_date.split("-").reverse().join("/")) + (entry.description ? ' · ' + escapeHtml(entry.description) : '') + '</small></div><strong class="finance-amount ' + (entry.entry_type === "receita" ? "income" : "expense") + '">' + (entry.entry_type === "receita" ? "+" : "−") + money(entry.amount_cents) + '</strong><button type="button" data-finance-delete aria-label="Excluir lançamento">Excluir</button></article>').join("");
      }
      financeStatus.textContent = data.entries.length + " lançamento(s) de " + data.artist.name + ". Acesso restrito à administração.";
    } catch (error) {
      financeStatus.textContent = error.message;
      financeEntries.innerHTML = '<p class="muted">Não foi possível carregar os lançamentos.</p>';
    }
  }
  financeArtist?.addEventListener("change", loadFinance);
  if (financeForm) {
    const dateField = financeForm.elements.entry_date;
    if (dateField && !dateField.value) dateField.value = new Date().toLocaleDateString("en-CA");
    financeForm.addEventListener("submit", async event => {
      event.preventDefault();
      if (!financeArtist.value) { financeStatus.textContent = "Selecione um artista antes de registrar."; return; }
      const payload = Object.fromEntries(new FormData(financeForm).entries());
      payload.artist_id = financeArtist.value;
      financeSaveButton.disabled = true;
      financeStatus.textContent = "Registrando lançamento...";
      try {
        await request("/api/admin/finance", {method:"POST",body:JSON.stringify(payload)});
        const keepType = financeForm.elements.entry_type.value;
        financeForm.reset();
        financeForm.elements.entry_type.value = keepType;
        financeForm.elements.entry_date.value = new Date().toLocaleDateString("en-CA");
        financeStatus.textContent = "Lançamento registrado.";
        await loadFinance();
      } catch (error) { financeStatus.textContent = error.message; }
      finally { financeSaveButton.disabled = false; }
    });
  }
  financeEntries?.addEventListener("click", async event => {
    const button = event.target.closest("[data-finance-delete]");
    if (!button) return;
    const entry = button.closest("[data-finance-id]");
    if (!confirm("Excluir este lançamento financeiro?")) return;
    button.disabled = true;
    try {
      await request("/api/admin/finance/" + encodeURIComponent(entry.dataset.financeId), {method:"DELETE"});
      await loadFinance();
      financeStatus.textContent = "Lançamento excluído.";
    } catch (error) { financeStatus.textContent = error.message; button.disabled = false; }
  });
})();