(() => {
  const root = document.getElementById("authScreen");
  if (!root) return;

  const loginPanel = document.getElementById("loginPanel");
  const setupPanel = document.getElementById("setupPanel");
  const status = document.getElementById("authStatus");
  const loginForm = document.getElementById("loginForm");
  const setupForm = document.getElementById("setupForm");
  const loginEmail = document.getElementById("loginEmail");
  const loginPassword = document.getElementById("loginPassword");

  const showStatus = (message, error = false) => {
    status.textContent = message;
    status.classList.toggle("error", error);
  };

  const showLogin = () => {
    loginPanel.hidden = false;
    setupPanel.hidden = true;
    showStatus("");
  };

  const showSetup = () => {
    loginPanel.hidden = true;
    setupPanel.hidden = false;
    showStatus("Crie o primeiro administrador da plataforma.");
  };

  const enterApp = user => {
    document.documentElement.classList.remove("auth-required");
    root.hidden = true;
    const label = document.getElementById("signedInUser");
    const logout = document.getElementById("logoutButton");
    if (label) label.textContent = user.name + " · " + user.role;
    if (logout) logout.hidden = false;
    document.querySelectorAll(".admin-only").forEach(item => item.hidden = user.role !== "admin");
    document.querySelectorAll(".artist-only").forEach(item => item.hidden = user.role !== "artist");
    document.body.dataset.role = user.role;
    window.dispatchEvent(new CustomEvent("elite:authenticated", { detail: { user } }));
  };

  async function request(url, options = {}) {
    const response = await fetch(url, {
      credentials: "same-origin",
      ...options,
      headers: {
        ...(options.headers || {}),
        ...(options.body ? { "Content-Type": "application/json" } : {})
      }
    });

    let data = {};
    try { data = await response.json(); } catch {}
    if (!response.ok) throw new Error(data.error || "Não foi possível concluir a solicitação.");
    return data;
  }

  async function checkSession() {
    document.documentElement.classList.add("auth-required");
    root.hidden = false;
    try {
      const data = await request("/api/auth/me");
      if (data.authenticated && data.user) {
        enterApp(data.user);
      } else {
        showLogin();
      }
    } catch (error) {
      showLogin();
      if (!String(error.message).includes("401")) {
        showStatus("Não foi possível verificar o acesso. Atualize a página em instantes.", true);
      }
    }
  }

  loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    const button = loginForm.querySelector("button[type='submit']");
    button.disabled = true;
    showStatus("Verificando acesso...");
    try {
      const data = await request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: loginEmail.value.trim(),
          password: loginPassword.value
        })
      });
      enterApp(data.user);
    } catch (error) {
      showStatus(error.message, true);
    } finally {
      button.disabled = false;
    }
  });

  setupForm.addEventListener("submit", async event => {
    event.preventDefault();
    const button = setupForm.querySelector("button[type='submit']");
    const values = new FormData(setupForm);
    button.disabled = true;
    showStatus("Criando administrador...");
    try {
      const data = await request("/api/auth/setup", {
        method: "POST",
        body: JSON.stringify({
          name: values.get("name"),
          email: values.get("email"),
          password: values.get("password"),
          setupKey: values.get("setupKey")
        })
      });
      loginEmail.value = String(values.get("email") || "");
      loginPassword.value = "";
      showLogin();
      showStatus(data.message || "Administrador criado. Entre com seu e-mail e senha.");
    } catch (error) {
      showStatus(error.message, true);
    } finally {
      button.disabled = false;
    }
  });

  document.getElementById("showSetup").addEventListener("click", showSetup);
  document.getElementById("backToLogin").addEventListener("click", showLogin);

  const logout = document.getElementById("logoutButton");
  if (logout) {
    logout.addEventListener("click", async () => {
      logout.disabled = true;
      try {
        await request("/api/auth/logout", { method: "POST", body: "{}" });
      } catch (error) {
        console.error("Falha ao encerrar sessão:", error);
      }
      document.documentElement.classList.add("auth-required");
      root.hidden = false;
      logout.hidden = true;
      document.querySelectorAll(".admin-only").forEach(item => item.hidden = true);
      document.querySelectorAll(".artist-only").forEach(item => item.hidden = true);
      delete document.body.dataset.role;
      loginPassword.value = "";
      showLogin();
      logout.disabled = false;
    });
  }

  checkSession();
})();
