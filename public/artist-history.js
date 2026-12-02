(() => {
  const list = document.getElementById("artistHistoryList");
  if (!list) return;

  const status = document.getElementById("artistHistoryStatus");
  const refresh = document.getElementById("refreshArtistHistory");
  const loadMore = document.getElementById("loadMoreArtistHistory");
  const pageSize = 10;
  let offset = 0;
  let loading = false;

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[c]));

  function renderConversation(item) {
    const content = String(item.content || "").replace(/^CONVERSA:\\s*/, "");
    const match = content.match(/^PEDIDO DO ARTISTA:\\s*([\\s\\S]*?)\\n\\nRESPOSTA DA ELITE:\\s*([\\s\\S]*)$/);
    const prompt = match ? match[1] : content;
    const answer = match ? match[2] : "";
    const date = item.created_at ? new Date(String(item.created_at).replace(" ", "T") + "Z") : null;
    const dateLabel = date && !Number.isNaN(date.getTime())
      ? date.toLocaleString("pt-BR")
      : String(item.created_at || "Data não informada");
    return '<article class="artist-history-entry"><div class="artist-history-meta">' +
      escapeHtml(dateLabel) + '</div><div class="artist-history-label">VOCÊ</div><p class="artist-history-content">' +
      escapeHtml(prompt) + '</p>' + (answer ? '<div class="artist-history-label">ELITE IA</div><p class="artist-history-content">' +
      escapeHtml(answer) + '</p>' : '') + '</article>';
  }

  async function loadHistory(reset = true) {
    if (document.body.dataset.role !== "artist" || loading) return;
    loading = true;
    if (reset) {
      offset = 0;
      list.innerHTML = '<p class="muted">Carregando histórico...</p>';
    }
    refresh.disabled = true;
    loadMore.hidden = true;
    status.textContent = "Carregando suas conversas...";
    try {
      const response = await fetch("/api/conversations?limit=" + pageSize + "&offset=" + offset, {
        credentials: "same-origin",
        cache: "no-store"
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Não foi possível carregar o histórico.");
      const conversations = data.conversations || [];
      if (reset) list.innerHTML = "";
      list.insertAdjacentHTML("beforeend", conversations.map(renderConversation).join(""));
      offset = Number(data.nextOffset ?? (offset + conversations.length));
      status.textContent = data.total + " conversa(s) no histórico. Exibindo " + offset + ".";
      if (!offset) list.innerHTML = '<p class="muted">Você ainda não tem conversas salvas com a IA.</p>';
      loadMore.hidden = !data.hasMore;
    } catch (error) {
      if (reset) list.innerHTML = '<p class="muted">Não foi possível carregar suas conversas.</p>';
      status.textContent = error.message;
    } finally {
      loading = false;
      refresh.disabled = false;
      loadMore.disabled = false;
    }
  }

  refresh.addEventListener("click", () => loadHistory(true));
  loadMore.addEventListener("click", () => loadHistory(false));
  window.addEventListener("elite:authenticated", event => {
    if (event.detail?.user?.role === "artist") loadHistory(true);
  });
})();