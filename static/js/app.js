(() => {
  "use strict";

  const APP_TITLES = {
    notes: "Scratchpad Notes",
    files: "Cloud Files",
    tasks: "Focus Checklist",
    calc: "Quick Calc · Metrics"
  };

  const NOTE_TEMPLATES = {
    standup: [
      "Daily Standup — Platform Squad",
      "Yesterday: Completed browser session isolation QA for EMEA pilot.",
      "Today: Finalize SSO role mapping & publish Q4 cloud workspace notes.",
      "Blockers: Waiting on security sign-off for clipboard watermark policy."
    ].join("\n"),
    client: [
      "Enterprise Client Discovery Brief",
      "Account: Meridian Financial Group (320 remote analysts)",
      "Priority: Zero-install browser workspace with encrypted file previews",
      "Next Step: Deliver 14-day sandbox link before Friday 15:00 UTC."
    ].join("\n"),
    launch: [
      "Workspace v2.4 Launch Checklist",
      "[x] Verify multi-region failover telemetry",
      "[x] Publish customer onboarding guide",
      "[ ] Confirm executive launch announcement email"
    ].join("\n")
  };

  const CLOUD_FILES = [
    {
      id: "file-1",
      name: "Q4-Board-Deck-Outline.md",
      folder: "Strategy",
      size: "14 KB",
      updated: "Updated 2h ago · Elena R.",
      content: "EXECUTIVE SUMMARY\n• Net dollar retention reached 118% across enterprise cloud seats.\n• Browser workspace daily active usage grew 34% quarter-over-quarter.\n• Key Q4 goal: expand zero-trust workspace deployments into DACH and UK financial services."
    },
    {
      id: "file-2",
      name: "FY26-Unit-Economics-Model.csv",
      folder: "Finance",
      size: "48 KB",
      updated: "Updated Yesterday · Priya N.",
      content: "COHORT METRICS SNAPSHOT\nTier          | Seats | Gross Margin | Payback\nMid-Market    |  120  |    79.4%     |  8.2 mo\nEnterprise    |  450  |    83.8%     |  6.5 mo\nGlobal Custom | 1200  |    86.1%     |  5.4 mo"
    },
    {
      id: "file-3",
      name: "Zero-Trust-Browser-Spec.txt",
      folder: "Product",
      size: "22 KB",
      updated: "Updated 3d ago · Henrik L.",
      content: "SECURITY ARCHITECTURE\n1. Isolated ephemeral containers spin up per user session in <600ms.\n2. Sensitive spreadsheets stream read-only rendered frames without local downloads.\n3. Idle sessions lock automatically after 15 minutes with hardware-key re-auth."
    },
    {
      id: "file-4",
      name: "Remote-Onboarding-Runbook.md",
      folder: "Strategy",
      size: "11 KB",
      updated: "Updated 4d ago · Clara C.",
      content: "DAY-1 PROVISIONING\n• Issue bizdesktop.com SSO workspace invite.\n• Pin Notes, Cloud Files, Checklist, and Metrics apps to default dock.\n• No laptop shipping delays—contractors launch safely in any modern browser."
    }
  ];

  const TASKS = [
    { id: "t-1", text: "Verify Okta SSO handoff for EMEA cloud desktop pilot", tag: "Security", done: true },
    { id: "t-2", text: "Review Q4 gross margin & runway scenario in Quick Calc", tag: "Finance", done: false },
    { id: "t-3", text: "Approve browser file-preview permissions for external auditors", tag: "Compliance", done: false },
    { id: "t-4", text: "Share interactive workspace demo link with leadership", tag: "Ops", done: false }
  ];

  const state = {
    activeApp: "notes",
    activeFolder: "All",
    selectedFileId: CLOUD_FILES[0].id
  };

  const els = {
    viewport: document.getElementById("os-viewport"),
    windowTitle: document.getElementById("os-window-title"),
    statusApp: document.getElementById("os-status-app"),
    clock: document.getElementById("os-clock"),
    notesArea: document.getElementById("os-notes-area"),
    wordCount: document.getElementById("os-word-count"),
    fileList: document.getElementById("os-file-list"),
    filePreview: document.getElementById("os-file-preview"),
    taskForm: document.getElementById("os-task-form"),
    taskInput: document.getElementById("os-task-input"),
    taskList: document.getElementById("os-task-list"),
    taskProgress: document.getElementById("os-task-progress"),
    calcRev: document.getElementById("calc-rev"),
    calcCogs: document.getElementById("calc-cogs"),
    calcOpex: document.getElementById("calc-opex"),
    calcCash: document.getElementById("calc-cash"),
    outMargin: document.getElementById("out-margin"),
    outGp: document.getElementById("out-gp"),
    outBurn: document.getElementById("out-burn"),
    outRunway: document.getElementById("out-runway"),
    toast: document.getElementById("os-toast"),
    menuBtn: document.querySelector(".os-menu-btn"),
    nav: document.getElementById("os-nav")
  };

  let toastTimer = null;
  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => els.toast.classList.remove("is-visible"), 2400);
  }

  function setupMenu() {
    if (!els.menuBtn || !els.nav) return;
    els.menuBtn.addEventListener("click", () => {
      const open = els.nav.classList.toggle("is-open");
      els.menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  function updateClock() {
    if (!els.clock) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    els.clock.textContent = `Local ${hh}:${mm}`;
  }

  function switchApp(appId) {
    state.activeApp = appId;
    document.querySelectorAll("[data-os-app]").forEach((panel) => {
      const active = panel.getAttribute("data-os-app") === appId;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });
    document.querySelectorAll("[data-dock-app]").forEach((btn) => {
      const active = btn.getAttribute("data-dock-app") === appId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    const title = APP_TITLES[appId] || "Workspace";
    if (els.windowTitle) els.windowTitle.textContent = `${title} — bizdesktop OS`;
    if (els.statusApp) els.statusApp.textContent = `Active: ${title}`;
  }

  function updateWordCount() {
    if (!els.notesArea || !els.wordCount) return;
    const text = els.notesArea.value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    const chars = els.notesArea.value.length;
    els.wordCount.textContent = `${words} word${words === 1 ? "" : "s"} · ${chars} characters`;
  }

  function renderFiles() {
    if (!els.fileList || !els.filePreview) return;
    const visible = state.activeFolder === "All"
      ? CLOUD_FILES
      : CLOUD_FILES.filter((f) => f.folder === state.activeFolder);

    if (visible.length && !visible.some((f) => f.id === state.selectedFileId)) {
      state.selectedFileId = visible[0].id;
    }

    els.fileList.textContent = "";
    visible.forEach((file) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `os-file-item${file.id === state.selectedFileId ? " is-selected" : ""}`;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", String(file.id === state.selectedFileId));

      const name = document.createElement("strong");
      name.textContent = file.name;
      const meta = document.createElement("span");
      meta.textContent = `${file.folder} · ${file.size}`;
      btn.append(name, meta);

      btn.addEventListener("click", () => {
        state.selectedFileId = file.id;
        renderFiles();
      });
      els.fileList.appendChild(btn);
    });

    const active = visible.find((f) => f.id === state.selectedFileId) || visible[0];
    els.filePreview.textContent = "";
    if (!active) return;

    const h4 = document.createElement("h4");
    h4.textContent = active.name;
    const meta = document.createElement("div");
    meta.className = "os-file-preview__meta";
    meta.textContent = `${active.folder} Folder · ${active.size} · ${active.updated}`;
    const pre = document.createElement("pre");
    pre.textContent = active.content;
    els.filePreview.append(h4, meta, pre);
  }

  function renderTasks() {
    if (!els.taskList) return;
    const completed = TASKS.filter((t) => t.done).length;
    if (els.taskProgress) {
      els.taskProgress.textContent = `${completed} of ${TASKS.length} complete`;
    }

    els.taskList.textContent = "";
    TASKS.forEach((task) => {
      const li = document.createElement("li");
      li.className = `os-task-item${task.done ? " is-done" : ""}`;

      const label = document.createElement("label");
      label.className = "os-task-label";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = task.done;
      checkbox.addEventListener("change", () => {
        task.done = checkbox.checked;
        renderTasks();
      });

      const span = document.createElement("span");
      span.className = "os-task-text";
      span.textContent = task.text;
      label.append(checkbox, span);

      const tag = document.createElement("span");
      tag.className = "os-task-tag";
      tag.textContent = task.tag;

      li.append(label, tag);
      els.taskList.appendChild(li);
    });
  }

  function formatUsd(amount) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(amount);
  }

  function updateCalc() {
    if (!els.calcRev || !els.outMargin) return;
    const rev = Math.max(0, Number(els.calcRev.value) || 0);
    const cogs = Math.max(0, Number(els.calcCogs.value) || 0);
    const opex = Math.max(0, Number(els.calcOpex.value) || 0);
    const cash = Math.max(0, Number(els.calcCash.value) || 0);

    const gp = rev - cogs;
    const margin = rev > 0 ? (gp / rev) * 100 : 0;
    const netFlow = gp - opex;

    els.outMargin.textContent = `${margin.toFixed(1)}%`;
    els.outGp.textContent = formatUsd(gp);

    if (netFlow >= 0) {
      els.outBurn.textContent = `+${formatUsd(netFlow)} / mo`;
      els.outRunway.textContent = "Cash-Flow Positive";
    } else {
      const burn = Math.abs(netFlow);
      const months = burn > 0 ? cash / burn : 0;
      els.outBurn.textContent = `-${formatUsd(burn)} / mo`;
      els.outRunway.textContent = `${months.toFixed(1)} months`;
    }
  }

  function init() {
    setupMenu();
    updateClock();
    window.setInterval(updateClock, 30000);

    if (!els.viewport) return;

    // Dock app switcher
    document.querySelectorAll("[data-dock-app]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const appId = btn.getAttribute("data-dock-app") || "notes";
        switchApp(appId);
      });
    });

    // Wallpaper mood toggle
    document.querySelectorAll("[data-os-theme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const theme = btn.getAttribute("data-os-theme") || "midnight";
        els.viewport.classList.remove("theme-midnight", "theme-nordic", "theme-studio");
        els.viewport.classList.add(`theme-${theme}`);
        document.querySelectorAll("[data-os-theme]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        showToast(`Wallpaper switched to ${btn.textContent}`);
      });
    });

    // Notes
    if (els.notesArea) {
      els.notesArea.addEventListener("input", updateWordCount);
      updateWordCount();
    }
    document.querySelectorAll("[data-note-tpl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-note-tpl");
        if (key && NOTE_TEMPLATES[key] && els.notesArea) {
          els.notesArea.value = NOTE_TEMPLATES[key];
          updateWordCount();
          showToast(`Loaded ${btn.textContent} template`);
        }
      });
    });

    // Cloud Files folders
    document.querySelectorAll("[data-os-folder]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeFolder = btn.getAttribute("data-os-folder") || "All";
        document.querySelectorAll("[data-os-folder]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        renderFiles();
      });
    });

    // Focus Checklist form
    if (els.taskForm) {
      els.taskForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const value = (els.taskInput?.value || "").trim();
        if (!value) return;
        TASKS.unshift({
          id: `t-${Date.now()}`,
          text: value,
          tag: "Today",
          done: false
        });
        if (els.taskInput) els.taskInput.value = "";
        showToast("Added focus task to workspace");
        renderTasks();
      });
    }

    // Quick Calc inputs
    [els.calcRev, els.calcCogs, els.calcOpex, els.calcCash].forEach((input) => {
      if (input) input.addEventListener("input", updateCalc);
    });

    renderFiles();
    renderTasks();
    updateCalc();
    switchApp("notes");
  }

  init();
})();
