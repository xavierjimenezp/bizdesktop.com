(() => {
  const SITE_DEMO = {"demo_label": "Cloud Desktop Index", "demo_preset_only": false, "demo_types": [{"id": "apps", "label": "Workspace Apps"}, {"id": "files", "label": "Cloud Files"}, {"id": "presets", "label": "Desktop Profiles"}], "demo_items": [{"name": "Scratchpad Notes · Instant Cloud Drafts", "provider": "Core OS App · Synced locally", "detail": "Distraction-free markdown notes with live word count and executive meeting templates.", "price": "Active App", "meta": "APP-01 · Dock Pin", "badge": "Notes", "types": ["apps"]}, {"name": "Cloud Files · Zero-Install Document Vault", "provider": "Core OS App · Encrypted Preview", "detail": "Instant browser preview for strategy memos, quarterly budgets, and architecture specs.", "price": "Active App", "meta": "APP-02 · Dock Pin", "badge": "Files", "types": ["apps"]}, {"name": "Quick Calc · Margin & Runway Telemetry", "provider": "Core OS App · Live Formulas", "detail": "Interactive gross margin, net burn, and cash runway modeling directly inside the desktop.", "price": "Active App", "meta": "APP-04 · Dock Pin", "badge": "Metrics", "types": ["apps"]}, {"name": "Q4-Board-Deck-Outline.md", "provider": "Strategy / Executive Folder", "detail": "ARR expansion highlights, net dollar retention chart notes, and hiring plan summary.", "price": "14 KB", "meta": "FILE-201 · Updated 2h ago", "badge": "Strategy", "types": ["files"]}, {"name": "FY26-Unit-Economics-Model.csv", "provider": "Finance / Forecasts Folder", "detail": "Gross margin scenarios across cloud hosting tiers, support ratios, and enterprise seats.", "price": "48 KB", "meta": "FILE-204 · Updated Yesterday", "badge": "Finance", "types": ["files"]}, {"name": "Zero-Trust-Browser-Spec.txt", "provider": "Product / Security Folder", "detail": "Session isolation boundaries, clipboard watermarking, and SSO token expiry policies.", "price": "22 KB", "meta": "FILE-209 · Updated 3d ago", "badge": "Product", "types": ["files"]}, {"name": "Midnight Slate · Focus Engineering Profile", "provider": "Ambient Theme · Low-Glare Dark", "detail": "Deep twilight indigo backdrop tuned for long coding, analytics, and operations sessions.", "price": "Default Theme", "meta": "THEME-01 · Active", "badge": "Midnight Slate", "types": ["presets"]}, {"name": "Nordic Mist · Cool Glass Executive Profile", "provider": "Ambient Theme · Crisp Teal-Blue", "detail": "Cool arctic glass gradient suited for daylight boardrooms and multi-window dashboards.", "price": "1-Click Toggle", "meta": "THEME-02 · Ready", "badge": "Nordic Mist", "types": ["presets"]}, {"name": "Warm Studio · Evening Writing Profile", "provider": "Ambient Theme · Amber-Slate Glow", "detail": "Subtle warm amber ambient horizon built for drafting memos and reviewing quarterly decks.", "price": "1-Click Toggle", "meta": "THEME-03 · Ready", "badge": "Warm Studio", "types": ["presets"]}]};
  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (!origFetch) return;

  function buildDemoPayload(urlString) {
    const parsed = new URL(urlString, window.location.origin);
    const validTypes = new Set(SITE_DEMO.demo_types.map((t) => t.id));
    const kind = (parsed.searchParams.get("type") || SITE_DEMO.demo_types[0].id).toLowerCase();
    if (!validTypes.has(kind)) {
      return { status: 400, body: { error: "Choose one of the available demo categories." } };
    }
    const rawQuery = SITE_DEMO.demo_preset_only
      ? ""
      : (parsed.searchParams.get("query") || "").trim().slice(0, 120);
    let items = SITE_DEMO.demo_items.filter((item) => item.types.includes(kind));
    if (rawQuery && !SITE_DEMO.demo_preset_only) {
      const needle = rawQuery.toLowerCase();
      items = [...items].sort((a, b) => {
        const aHit = Object.values(a).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        const bHit = Object.values(b).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        return aHit - bHit;
      });
      items = items.map((item) => ({ ...item, name: `${rawQuery} · ${item.name}` }));
    }
    return {
      status: 200,
      body: {
        demo: true,
        type: kind,
        query: rawQuery,
        label: SITE_DEMO.demo_label,
        results: items.slice(0, 3),
      },
    };
  }

  window.fetch = function staticDemoFetch(input, init) {
    const urlStr = typeof input === "string" ? input : (input && input.url) || "";
    if (/(^|\/)(api\/demo|api\/search)(\?|$)/.test(urlStr)) {
      const res = buildDemoPayload(urlStr);
      return Promise.resolve(
        new Response(JSON.stringify(res.body), {
          status: res.status,
          headers: { "Content-Type": "application/json" },
        })
      );
    }
    return origFetch(input, init);
  };
})();
