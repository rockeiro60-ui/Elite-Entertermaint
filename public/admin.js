(() => {
  const nav = document.querySelector('[data-view="admin"]');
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
  async function load() {
    if (document.body.dataset.role !== "admin") return;
    try {
      const data = await request("/api/admin/dashboard");
      const select = document.getElementById("managedArtist");
      const selected = select.value;
      select.innerHTML = '<option value="">Selecione o artista</option>' + data.artists.map(a => '<option value="'+escapeHtml(a.id)+'">'+escapeHtml(a.name)+'</option>').join("");
      if (data.artists.some(a => a.id === selected)) select.value = selected;
      document.getElementById("adminArtists").innerHTML = data.artists.length
        ? data.artists.map(a => '<div class="admin-row"><b>'+escapeHtml(a.name)+'</b><small>'+escapeHtml(a.created_at || "")+'</small></div>').join("")
        : '<p class="muted">Nenhum artista cadastrado ainda.</p>';
      document.getElementById("adminUsers").innerHTML = data.users.map(u => '<div class="admin-row"><div><b>'+escapeHtml(u.name)+'</b><small>'+escapeHtml(u.email)+'</small></div><span class="admin-role">'+escapeHtml(u.role === "admin" ? "Administrador" : u.role === "team" ? "Equipe" : "Artista")+'</span><small>'+escapeHtml(u.artist_name || "Acesso geral")+'</small></div>').join("") || '<p class="muted">Nenhuma conta encontrada.</p>';
      status.textContent = "Dados atualizados.";
    } catch (error) { status.textContent = error.message; }
  }
  nav.addEventListener("click", load);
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
})();