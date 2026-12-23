(() => {
  const cfg = window.DERMAQ_CONFIG || {};
  const client = window.supabase && cfg.SUPABASE_URL && cfg.SUPABASE_PUBLISHABLE_KEY
    ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_PUBLISHABLE_KEY, {
        auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
      }) : null;
  window.DERMAQ_AUTH = { client, user: null, mode: "signin" };
  const $ = id => document.getElementById(id);
  function message(kind, text) {
    $("authError").hidden = kind !== "error";
    $("authSuccess").hidden = kind !== "success";
    (kind === "error" ? $("authError") : $("authSuccess")).textContent = text;
  }
  function clearMessage(){ $("authError").hidden = true; $("authSuccess").hidden = true; }
  function setMode(mode) {
    window.DERMAQ_AUTH.mode = mode;
    const signup = mode === "signup"; clearMessage();
    $("authEyebrow").textContent = signup ? "JOIN THE LEARNING COMMUNITY" : "YOUR LEARNING ACCOUNT";
    $("authTitle").textContent = signup ? "Create your account" : "Welcome back";
    $("authDescription").textContent = signup ? "Register for free access to DERMAQ." : "Sign in to your DERMAQ account.";
    $("nameField").hidden = !signup; $("fullName").required = signup;
    $("authPassword").autocomplete = signup ? "new-password" : "current-password";
    $("authSubmit").textContent = signup ? "Create free account" : "Sign in";
    $("switchAuth").textContent = signup ? "Already have an account? Sign in" : "Create a free account";
    $("forgotPassword").hidden = signup;
  }
  function open(mode="signin") {
    if (!client) { alert("Supabase client not available. Check config.js and reload."); return; }
    setMode(mode); $("authModal").hidden = false; $("authEmail").focus();
  }
  function updateUser(user) {
    window.DERMAQ_AUTH.user = user || null;
    window.dispatchEvent(new Event("dermaq-auth-updated"));
    $("authStatus").textContent = user ? (user.email || "Signed in") : "Guest mode";
    $("authDot").style.background = user ? "#25a477" : "#9aa7b2";
    $("accountButton").textContent = user ? "Sign out" : "Sign in";
    const avatar = document.querySelector(".avatar");
    if (avatar) avatar.textContent = user ? ((user.user_metadata?.full_name || user.email || "D").trim()[0].toUpperCase()) : "D";
  }
  async function init() {
    if (!client) { $("authStatus").textContent = "Offline demo"; $("authDot").style.background = "#d29a38"; return; }
    const { data, error } = await client.auth.getSession();
    if (error) console.error(error.message);
    updateUser(data?.session?.user || null);
    client.auth.onAuthStateChange((_event, session) => updateUser(session?.user || null));
  }
  $("accountButton").addEventListener("click", async () => {
    if (!client) return;
    if (window.DERMAQ_AUTH.user) {
      const { error } = await client.auth.signOut();
      if (error) alert(error.message); else { updateUser(null); toast("Signed out."); }
    } else open("signin");
  });
  $("closeAuth").addEventListener("click", () => $("authModal").hidden = true);
  $("authModal").addEventListener("click", e => { if (e.target === $("authModal")) $("authModal").hidden = true; });
  $("switchAuth").addEventListener("click", () => setMode(window.DERMAQ_AUTH.mode === "signup" ? "signin" : "signup"));
  $("forgotPassword").addEventListener("click", async () => {
    clearMessage(); const email = $("authEmail").value.trim();
    if (!email) return message("error", "Enter your email address first.");
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: cfg.SITE_URL });
    if (error) message("error", error.message);
    else message("success", "If this email is registered, password reset instructions will be sent.");
  });
  $("authForm").addEventListener("submit", async e => {
    e.preventDefault(); clearMessage();
    const mode = window.DERMAQ_AUTH.mode, email = $("authEmail").value.trim(), password = $("authPassword").value;
    const submit = $("authSubmit"); submit.disabled = true; submit.textContent = "Please wait…";
    try {
      if (mode === "signup") {
        const full_name = $("fullName").value.trim();
        const { data, error } = await client.auth.signUp({
          email, password, options: { data: { full_name }, emailRedirectTo: cfg.SITE_URL }
        });
        if (error) throw error;
        if (data.session) { updateUser(data.user); message("success", "Account created. You are signed in."); setTimeout(() => $("authModal").hidden = true, 900); }
        else message("success", "Registration received. Check your email and click the verification link before signing in.");
      } else {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        updateUser(data.user); message("success", "Signed in successfully."); setTimeout(() => $("authModal").hidden = true, 700);
      }
    } catch (err) { message("error", err.message || "Unable to complete request."); }
    finally { submit.disabled = false; submit.textContent = mode === "signup" ? "Create free account" : "Sign in"; }
  });
  function toast(text) { const t=$("toast"); t.textContent=text; t.classList.add("show"); setTimeout(()=>t.classList.remove("show"),2200); }
  window.addEventListener("load", init);
})();