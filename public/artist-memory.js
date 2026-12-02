(() => {
  const form = document.getElementById("artistMemoryFactForm");
  if (!form) return;

  const categoryInput = document.getElementById("artistMemoryCategory");
  const valueInput = document.getElementById("artistMemoryValue");
  const factsList = document.getElementById("artistMemoryFacts");
  const status = document.getElementById("artistMemoryStatus");
  const cancelButton = document.getElementById("artistMemoryCancelEdit");
  let facts = [];
  let editingId = null;

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[c]));

  async function request(url, options = {}) {
    const response = await fetch(url, {
      credentials: "same-origin",
      ...options,
      headers: {
        ...(options.headers || {}),
        ...(options.body ? { "Content-Type": "application/json" } : {})
      }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Não foi possível concluir.");
    return data;
  }

  function parseFact(content) {
    const cleaned = String(content || "").replace(/^FATO:\\s*/, "");
    const split = cleaned.indexOf(":");
    return split < 0
      ? { category: "Geral", value: cleaned }
      : { category: cleaned.slice(0, split).trim(), value: cleaned.slice(split + 1).trim() };
  }

  function resetForm() {
    editingId = null;
    form.reset();
    form.querySelector('button[type="submit"]').textContent = "Adicionar informação";
    cancelButton.hidden = true;
  }

  function renderFacts() {
    factsList.innerHTML = facts.length ? facts.map(fact => {
      const parsed = parseFact(fact.content);
      return '<div class="memory-fact"><div class="memory-fact-copy"><b>' +
        escapeHtml(parsed.category) + '</b><p>' + escapeHtml(parsed.value) +
        '</p></div><div class="memory-fact-actions"><button type="button" data-edit="' +
        escapeHtml(fact.id) + '">Editar</button><button type="button" class="memory-delete" data-delete="' +
        escapeHtml(fact.id) + '">Excluir</button></div></div>';
    }).join("") : '<p class="muted">Sua memória ainda não tem informações permanentes. Adicione as principais características do seu trabalho.</p>';

    factsList.querySelectorAll("[data-edit]").forEach(button => {
      button.addEventListener("click", () => {
        const fact = facts.find(item => item.id === button.dataset.edit);
        if (!fact) return;
        const parsed = parseFact(fact.content);
        editingId = fact.id;
        categoryInput.value = parsed.category;
        valueInput.value = parsed.value;
        form.querySelector('button[type="submit"]').textContent = "Salvar alterações";
        cancelButton.hidden = false;
        categoryInput.focus();
        status.textContent = "Editando informação.";
      });
    });

    factsList.querySelectorAll("[data-delete]").forEach(button => {
      button.addEventListener("click", async () => {
        if (!confirm("Excluir esta informação da sua memória artística? As conversas da IA serão preservadas.")) return;
        button.disabled = true;
        try {
          await request("/api/memory/" + encodeURIComponent(button.dataset.delete), {
            method: "DELETE",
            body: JSON.stringify({})
          });
          status.textContent = "Informação excluída. O histórico de conversas foi preservado.";
          await load();
        } catch (error) {
          status.textContent = error.message;
          button.disabled = false;
        }
      });
    });
  }

  async function load() {
    if (document.body.dataset.role !== "artist") return;
    status.textContent = "Carregando sua memória...";
    try {
      const data = await request("/api/memory");
      facts = data.facts || [];
      renderFacts();
      status.textContent = facts.length + " informação(ões) permanente(s) salva(s).";
    } catch (error) {
      factsList.innerHTML = '<p class="muted">Não foi possível carregar sua memória.</p>';
      status.textContent = error.message;
    }
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const category = categoryInput.value.trim();
    const value = valueInput.value.trim();
    if (!category || !value) {
      status.textContent = "Preencha a categoria e a informação.";
      return;
    }
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    status.textContent = editingId ? "Salvando alterações..." : "Salvando informação...";
    try {
      const body = JSON.stringify({ category, value });
      const url = editingId ? "/api/memory/" + encodeURIComponent(editingId) : "/api/memory";
      await request(url, { method: editingId ? "PUT" : "POST", body });
      resetForm();
      status.textContent = "Memória atualizada com sucesso.";
      await load();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });

  cancelButton.addEventListener("click", () => {
    resetForm();
    status.textContent = "Edição cancelada.";
  });

  window.addEventListener("elite:authenticated", event => {
    if (event.detail?.user?.role === "artist") load();
  });
})();