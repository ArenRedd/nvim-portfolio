// Mirror of src/data/portfolios.ts in ArenRedd/anandfolio -- keep both in sync.
export const portfolios = [
  { id: "main", name: "Main", desc: "Clean, polished", url: "https://anandram.me", accent: "#3b82f6", key: "1", shot: "/portfolio-shots/main.png" },
  { id: "space", name: "Space", desc: "Immersive 3D tunnel", url: "https://space.anandram.me", accent: "#ff5a14", key: "2", shot: "/portfolio-shots/space.png" },
  { id: "craft", name: "Craft", desc: "Light, editorial", url: "https://craft.anandram.me", accent: "#ff5a14", key: "3", shot: "/portfolio-shots/craft.png" },
  { id: "studio", name: "Studio", desc: "Cinematic portrait", url: "https://studio.anandram.me", accent: "#d9480f", key: "4", shot: "/portfolio-shots/studio.png" },
  { id: "dossier", name: "Dossier", desc: "Agent-file HUD", url: "https://dossier.anandram.me", accent: "#2fa4b5", key: "5", shot: "/portfolio-shots/dossier.png" },
  { id: "nvim", name: "Neovim", desc: "Terminal editor", url: "https://nvim.anandram.me", accent: "#d9b36c", key: "6", shot: "/portfolio-shots/nvim.png", transition: "terminal" },
  { id: "ink", name: "Ink", desc: "Fountain-pen script", url: "https://ink.anandram.me", accent: "#2343c4", key: "7", shot: "/portfolio-shots/ink.png" },
  { id: "village", name: "Village", desc: "3D cloud village", url: "https://village.anandram.me", accent: "#4f6b2e", key: "8", shot: "/portfolio-shots/village.png" },
  { id: "3d", name: "3D", desc: "3D bust & timeline", url: "https://3d.anandram.me", accent: "#6f906f", key: "9", shot: "/portfolio-shots/3d.png" },
];

const LAST_VERSION_KEY = "portfolio-last-version";

const normalizeHost = (host) => String(host || "").trim().toLowerCase().replace(/^www\./, "");

export const hostOf = (url) => {
  try {
    return normalizeHost(new URL(url).hostname);
  } catch {
    return "";
  }
};

export function getCurrentPortfolio(hostname = typeof window !== "undefined" ? window.location.hostname : "") {
  const normalized = normalizeHost(hostname);
  if (!normalized) return portfolios.find((p) => p.id === "nvim");
  return portfolios.find((p) => hostOf(p.url) === normalized) || portfolios.find((p) => p.id === "nvim");
}

function prefersReducedMotion() {
  try {
    if (localStorage.getItem("portfolio-motion-preference") === "reduced") return true;
  } catch {}
  return typeof window !== "undefined" && (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function goToPortfolio(target) {
  const portfolio = typeof target === "string" ? portfolios.find((p) => p.id === target || p.url === target) : target;
  if (!portfolio) return;
  try {
    localStorage.setItem(LAST_VERSION_KEY, portfolio.id);
  } catch {}

  if (prefersReducedMotion()) {
    window.location.href = portfolio.url;
    return;
  }

  const overlay = el("div", "nvim-ver-transition");
  overlay.setAttribute("role", "status");
  overlay.setAttribute("aria-live", "polite");
  const cmd = `:e ${hostOf(portfolio.url)}`;
  const box = el("div", "nvim-ver-transition-box");
  const line = el("p", "nvim-ver-transition-cmd", cmd[0]);
  const cursor = el("span", "nvim-ver-cursor");
  cursor.setAttribute("aria-hidden", "true");
  line.append(cursor);
  const hint = el("p", "nvim-ver-transition-skip", "press any key or click to skip");
  box.append(line, hint);
  overlay.append(box);
  document.body.append(overlay);

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    clearInterval(charTimer);
    clearTimeout(navTimer);
    window.removeEventListener("keydown", finish);
    window.location.href = portfolio.url;
  };

  let step = 1;
  const charTimer = setInterval(() => {
    if (done) return;
    step = Math.min(cmd.length, step + 1);
    line.firstChild.textContent = cmd.slice(0, step);
    if (step >= cmd.length) clearInterval(charTimer);
  }, 16);
  const navTimer = setTimeout(finish, Math.min(520, cmd.length * 16 + 180));
  overlay.addEventListener("click", finish);
  window.addEventListener("keydown", finish, { once: true });
}

export function initVersionSwitcher({ switchNav, bufferBar, isCommandActive } = {}) {
  const current = getCurrentPortfolio();
  let menuOpen = false;
  let overlayOpen = false;
  let opener = null;

  // Header :versions button next to github
  const wrap = el("div", "nvim-ver-wrap");
  const trigger = el("button", "nvim-ver-trigger", ":versions");
  trigger.type = "button";
  trigger.setAttribute("aria-haspopup", "menu");
  trigger.setAttribute("aria-expanded", "false");

  const panel = el("div", "nvim-ver-menu");
  panel.setAttribute("role", "menu");
  panel.setAttribute("aria-label", "Switch portfolio version");
  panel.hidden = true;

  const head = el("div", "nvim-ver-menu-head", "BUFFERS // VERSIONS");
  const list = el("ul", "nvim-ver-list");
  list.setAttribute("role", "none");

  const buildRows = () => {
    list.replaceChildren(
      ...portfolios.map((p) => {
        const li = el("li");
        li.setAttribute("role", "none");
        const isCurrent = current?.id === p.id;
        const a = el("a", `nvim-ver-item${isCurrent ? " is-current" : ""}`);
        a.href = p.url;
        a.setAttribute("role", "menuitem");
        if (isCurrent) a.setAttribute("aria-current", "page");

        const keySpan = el("span", "nvim-ver-key", `[${p.key}]`);
        const nameSpan = el("span", "nvim-ver-name", p.name);
        const descSpan = el("span", "nvim-ver-desc", p.desc);
        const markSpan = el("span", "nvim-ver-mark", isCurrent ? "* here" : "");
        a.append(keySpan, nameSpan, descSpan, markSpan);
        a.addEventListener("click", (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          closeMenu(false);
          goToPortfolio(p);
        });
        li.append(a);
        return li;
      }),
    );
  };
  buildRows();
  panel.append(head, list);

  let seeAllBtn = null;
  if (portfolios.length >= 4) {
    seeAllBtn = el("button", "nvim-ver-all", ":ls  see all (grid)");
    seeAllBtn.type = "button";
    seeAllBtn.setAttribute("role", "menuitem");
    seeAllBtn.addEventListener("click", () => {
      opener = seeAllBtn;
      closeMenu(false);
      openOverlay();
    });
    panel.append(seeAllBtn);
  }

  const footer = el("div", "nvim-ver-footer", "keys 1-9 switch · esc close");
  panel.append(footer);
  wrap.append(trigger, panel);

  if (switchNav) {
    switchNav.classList.remove("is-solo");
    switchNav.prepend(wrap);
  }

  // Status-line buffer strip on the right: [6] nvim  [1] main ...
  if (bufferBar) {
    const ordered = current
      ? [current, ...portfolios.filter((p) => p.id !== current.id)]
      : portfolios;
    bufferBar.replaceChildren(
      ...ordered.map((p) => {
        const isCurrent = current?.id === p.id;
        const a = el("a", `nvim-buf${isCurrent ? " is-active" : ""}`, `[${p.key}] ${p.id}`);
        a.href = p.url;
        if (isCurrent) a.setAttribute("aria-current", "page");
        a.title = `${p.name} — ${p.desc}`;
        a.addEventListener("click", (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          goToPortfolio(p);
        });
        return a;
      }),
    );
  }

  // Plain monospace grid overlay
  const overlay = el("div", "nvim-ver-overlay");
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "All portfolio versions");
  overlay.hidden = true;

  const overlayTop = el("div", "nvim-ver-overlay-top");
  const overlayWhere = el("span", "nvim-ver-overlay-where", `you are on: ${current?.name || "Neovim"}`);
  const closeOverlayBtn = el("button", "nvim-ver-overlay-close", "[esc] close");
  closeOverlayBtn.type = "button";
  closeOverlayBtn.setAttribute("aria-label", "Close versions overlay");
  overlayTop.append(overlayWhere, closeOverlayBtn);

  const grid = el("div", "nvim-ver-grid");
  for (const p of portfolios) {
    const isCurrent = current?.id === p.id;
    const card = el("a", `nvim-ver-card${isCurrent ? " is-current" : ""}`);
    card.href = p.url;
    if (isCurrent) card.setAttribute("aria-current", "page");

    const shotWrap = el("div", "nvim-ver-card-shot");
    const img = el("img");
    img.src = p.shot;
    img.alt = `${p.name} portfolio preview`;
    img.loading = "lazy";
    img.addEventListener("error", () => {
      shotWrap.replaceChildren(el("span", "nvim-ver-card-missing", p.name));
    });
    shotWrap.append(img);

    const body = el("div", "nvim-ver-card-body");
    const title = el("div", "nvim-ver-card-title");
    title.append(el("span", "nvim-ver-key", `[${p.key}]`), el("span", "", p.name));
    if (isCurrent) title.append(el("span", "nvim-ver-mark", "* here"));
    const desc = el("p", "nvim-ver-card-desc", p.desc);
    body.append(title, desc);
    card.append(shotWrap, body);

    card.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      closeOverlay();
      goToPortfolio(p);
    });
    grid.append(card);
  }
  overlay.append(overlayTop, grid);
  document.body.append(overlay);

  function openMenu(focusFirst = false) {
    menuOpen = true;
    panel.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    if (focusFirst) {
      requestAnimationFrame(() => {
        (panel.querySelector('[role="menuitem"][aria-current="page"]') || panel.querySelector('[role="menuitem"]'))?.focus();
      });
    }
  }

  function closeMenu(restoreFocus = false) {
    if (!menuOpen) return;
    menuOpen = false;
    panel.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    if (restoreFocus) trigger.focus();
  }

  function openOverlay() {
    overlayOpen = true;
    overlay.hidden = false;
    requestAnimationFrame(() => closeOverlayBtn.focus());
  }

  function closeOverlay() {
    if (!overlayOpen) return;
    overlayOpen = false;
    overlay.hidden = true;
    if (opener && opener.isConnected) opener.focus();
    else trigger.focus();
    opener = null;
  }

  trigger.addEventListener("click", () => {
    if (menuOpen) closeMenu(false);
    else openMenu(false);
  });

  trigger.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openMenu(true);
    }
  });

  panel.addEventListener("keydown", (e) => {
    const items = [...panel.querySelectorAll('[role="menuitem"]')];
    const idx = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(idx + 1) % items.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length]?.focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeMenu(true);
    }
  });

  closeOverlayBtn.addEventListener("click", closeOverlay);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeOverlay();
  });

  document.addEventListener("pointerdown", (e) => {
    if (menuOpen && !wrap.contains(e.target)) closeMenu(false);
  });

  document.addEventListener("keydown", (e) => {
    if (overlayOpen) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeOverlay();
        return;
      }
      if (e.key === "Tab") {
        const focusables = [...overlay.querySelectorAll("a[href], button:not([disabled])")];
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || isCommandActive?.()) return;
    if (e.key === "Escape" && menuOpen) {
      e.preventDefault();
      closeMenu(true);
      return;
    }
    if (e.key >= "1" && e.key <= "9") {
      const target = e.target instanceof Element ? e.target : null;
      if (target && (target.matches("input, textarea, select") || target.isContentEditable)) return;
      const match = portfolios.find((p) => p.key === e.key);
      if (match) {
        e.preventDefault();
        goToPortfolio(match);
      }
    }
  });

  return {
    openMenu: () => openMenu(true),
    openOverlay,
    findByName: (name) => portfolios.find((p) => p.id === name || p.name.toLowerCase() === String(name).toLowerCase()),
  };
}
