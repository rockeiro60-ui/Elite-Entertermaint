(() => {
  const list = document.getElementById("artistHistoryList");
  if (!list) return;

  const status = document.getElementById("artistHistoryStatus");
  const refresh = document.getElementById("refreshArtistHistory");

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[c]));

  async function loadHistory() {
    if (document.body.dataset.role !== "artist") return;
    refresh.disabled = true;
    status.textContent = "Carregando suas conversas...";
    list.innerHTML = '<p class="muted">Carregando histórico...</p>';
    try {
      const response = await fetch("/api/conversations", { credentials: "same-origin" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Não foi possível carregar o histórico.");
      const conversations = data.conversations || [];
      list.innerHTML = conversations.map(item => {
        const content = String(item.content || "").replace(/^CONVERSA:\s*/, "");
        const match = content.match(/^PEDIDO DO ARTISTA:\s*([\s\S]*?)\n\nRESPOSTA DA ELITE:\s*([\s\S]*)$/);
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
      }).join("") || '<p class="muted">Você ainda não tem conversas salvas com a IA.</p>';
      status.textContent = conversations.length + " conversa(s) recente(s).";
    } catch (error) {
      list.innerHTML = '<p class="muted">Não foi possível carregar suas conversas.</p>';
      status.textContent = error.message;
    } finally {
      refresh.disabled = false;
    }
  }

  refresh.addEventListener("click", loadHistory);
  window.addEventListener("elite:authenticated", event => {
    if (event.detail?.user?.role === "artist") loadHistory();
  });
})();
