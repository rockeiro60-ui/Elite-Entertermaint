(() => {
  const form = document.getElementById("accountForm");
  if (!form) return;
  const email = document.getElementById("accountEmail");
  const newPassword = document.getElementById("accountNewPassword");
  const currentPassword = document.getElementById("accountCurrentPassword");
  const status = document.getElementById("accountStatus");
  const button = document.getElementById("saveAccount");

  async function loadAccount(user) {
    if (user?.email) email.value = user.email;
  }
  window.addEventListener("elite:authenticated", event => loadAccount(event.detail?.user));

  form.addEventListener("submit", async event => {
    event.preventDefault();
    button.disabled = true;
    status.textContent = "Atualizando dados de acesso...";
    try {
      const response = await fetch("/api/auth/account", {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.value.trim(),
          new_password: newPassword.value,
          current_password: currentPassword.value
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Não foi possível atualizar sua conta.");
      const label = document.getElementById("signedInUser");
      if (label && data.user) label.textContent = data.user.name + " · " + data.user.role;
      newPassword.value = "";
      currentPassword.value = "";
      status.textContent = "E-mail e/ou senha atualizados com sucesso. Sua sessão atual continua ativa; as outras sessões foram encerradas.";
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
})();
