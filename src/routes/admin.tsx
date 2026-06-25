import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import {
  ADMIN_PIN,
  DEFAULT_CONFIG,
  generateShareUrl,
  loadConfig,
  saveConfig,
  type BdayConfig,
} from "@/lib/bday-config";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Birthday Surprise" }] }),
  component: Admin,
});

function Admin() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [cfg, setCfg] = useState<BdayConfig>(DEFAULT_CONFIG);
  const [shareUrl, setShareUrl] = useState("");
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    if (unlocked) {
      const c = loadConfig();
      setCfg(c);
      setCharCount(c.letter.length);
    }
  }, [unlocked]);

  if (!unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <Toaster theme="dark" position="top-center" />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pin === ADMIN_PIN) setUnlocked(true);
            else toast.error("Wrong PIN");
          }}
          className="w-full max-w-sm space-y-4 rounded-2xl border border-rose/30 bg-card p-8 shadow-2xl"
        >
          <h1 className="font-display text-3xl text-rose">Admin Access 🔐</h1>
          <p className="text-sm text-muted-foreground">Enter your 4-digit PIN.</p>
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-4 py-3 text-center text-2xl tracking-[1em] focus:border-rose focus:outline-none"
          />
          <button className="w-full rounded-lg bg-rose py-3 font-bold text-background hover:scale-[1.02]">
            Unlock 🔓
          </button>
        </form>
      </div>
    );
  }

  const updatePhoto = (i: number, key: "url" | "caption", v: string) => {
    const photos = cfg.photos.length
      ? [...cfg.photos]
      : Array.from({ length: 5 }, () => ({ url: "", caption: "" }));
    while (photos.length < 5) photos.push({ url: "", caption: "" });
    photos[i] = { ...photos[i], [key]: v };
    setCfg({ ...cfg, photos });
  };

  const save = () => {
    const cleaned = {
      ...cfg,
      photos: (cfg.photos || []).filter((p) => p.url.trim() || p.caption.trim()),
    };
    saveConfig(cleaned);
    toast.success("Saved on this device! 💖");
  };

  const generateLink = async () => {
    const cleaned = {
      ...cfg,
      photos: (cfg.photos || []).filter((p) => p.url.trim() || p.caption.trim()),
    };
    saveConfig(cleaned);
    const url = generateShareUrl(cleaned);
    console.log('Generated share URL:', url);
    setShareUrl(url);
    try {
      await navigator.clipboard.writeText(url);
      toast.success('✅ Share link copied! Send this to her 💌');
    } catch {
      toast.info('Copy the link from the box below 👇');
    }
  };

  const photos = (cfg.photos.length ? cfg.photos : []).concat(
    Array.from({ length: Math.max(0, 5 - cfg.photos.length) }, () => ({ url: "", caption: "" })),
  );

  const hasBase64 = photos.some((p) => p.url.startsWith("data:"));

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <Toaster theme="dark" position="top-center" />
      <div className="mx-auto max-w-3xl space-y-8">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-4xl text-rose">Birthday Admin ✨</h1>
          <Link to="/" className="rounded-lg border border-rose px-4 py-2 text-sm text-rose hover:bg-rose hover:text-background">
            Preview Site 👁️
          </Link>
        </div>

        <div className="rounded-2xl border border-rose/30 bg-card p-6 space-y-6">
          <h2 className="font-display text-2xl text-blush">✏️ Customize</h2>

          <div className="space-y-2">
            <label className="block font-display text-lg text-blush">Her Name</label>
            <input
              value={cfg.name}
              onChange={(e) => setCfg({ ...cfg, name: e.target.value })}
              placeholder="Enter her name..."
              className="input-field"
            />
          </div>

          <div className="space-y-2">
            <label className="block font-display text-lg text-blush">Love Letter 💌 ({charCount} chars)</label>
            <p className="text-xs text-muted-foreground">Write from your heart — your feelings, favourite memories, what you love about her...</p>
            <textarea
              value={cfg.letter}
              onChange={(e) => {
                setCfg({ ...cfg, letter: e.target.value });
                setCharCount(e.target.value.length);
              }}
              rows={14}
              placeholder="Write your heartfelt message here..."
              style={{
                width: '100%',
                background: 'transparent',
                border: '1px solid var(--rose)',
                borderRadius: '0.5rem',
                padding: '0.75rem 1rem',
                color: 'var(--foreground)',
                fontSize: '1rem',
                lineHeight: '1.75',
                resize: 'vertical',
                outline: 'none',
                fontFamily: 'Georgia, serif',
              }}
            />
          </div>

          <div className="space-y-2">
            <label className="block font-display text-lg text-blush">Closing Message</label>
            <input
              value={cfg.extraMessage}
              onChange={(e) => setCfg({ ...cfg, extraMessage: e.target.value })}
              placeholder="e.g. Here's to a year filled with joy and endless love."
              className="input-field"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-rose/30 bg-card p-6 space-y-4">
          <h2 className="font-display text-2xl text-blush">📸 Photos (up to 5)</h2>
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm space-y-2">
            <p className="font-bold text-amber-400">📌 Two ways to add photos:</p>
            <p className="text-muted-foreground"><span className="text-foreground font-medium">Upload from device</span> — works on YOUR device only, won't show on her device.</p>
            <p className="text-muted-foreground"><span className="text-foreground font-medium">Imgur URL ✅</span> — go to <a href="https://imgur.com" target="_blank" rel="noreferrer" className="text-rose underline">imgur.com</a>, upload photo (no account needed), right-click → Copy image address, paste below. This WORKS in share link!</p>
          </div>

          <div className="rounded-lg border border-border bg-background/40 p-3 text-xs space-y-1">
            <p className="font-bold text-blush mb-1">Slot status:</p>
            {photos.slice(0, 5).map((p, i) => (
              <p key={i} className={p.url ? "text-green-400" : "text-muted-foreground"}>
                Slot {i + 1}: {p.url ? (p.url.startsWith("data:") ? "✅ Photo added (device-only)" : "✅ Photo added") : "⬜ Empty"}
              </p>
            ))}
          </div>



          {photos.slice(0, 5).map((p, i) => (
            <div key={i} className="space-y-2 rounded-xl border border-border p-4">
              <p className="text-xs font-bold text-blush uppercase tracking-widest">Photo {i + 1}</p>
              <div className="flex items-start gap-3">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-card flex items-center justify-center">
                  {p.url ? (
                    <img src={p.url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-3xl text-rose/40">💖</span>
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <label className="block text-xs text-muted-foreground">Upload from device (local only):</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => updatePhoto(i, "url", String(reader.result));
                      reader.readAsDataURL(file);
                    }}
                    className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-rose file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-background cursor-pointer"
                  />
                  <label className="block text-xs text-muted-foreground">Or paste Imgur URL (shows in share link ✅):</label>
                  <input
                    placeholder="https://i.imgur.com/..."
                    value={p.url.startsWith("data:") ? "" : p.url}
                    onChange={(e) => updatePhoto(i, "url", e.target.value)}
                    className="input-field text-sm"
                  />
                  {p.url.startsWith("data:") && <p className="text-xs text-amber-400">⚠️ Device photo — won't appear in share link. Use Imgur URL instead.</p>}
                  {p.url && !p.url.startsWith("data:") && <p className="text-xs text-green-400">✅ External URL — will appear in share link!</p>}
                </div>
              </div>
              <input
                placeholder="Caption (e.g. Our first date 💕)"
                value={p.caption}
                onChange={(e) => updatePhoto(i, "caption", e.target.value)}
                className="input-field text-sm"
              />
              {p.url && (
                <button type="button" onClick={() => updatePhoto(i, "url", "")} className="text-xs text-rose underline">
                  Remove photo
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <button onClick={save} className="w-full rounded-xl border border-rose py-4 font-display text-lg font-bold text-rose hover:bg-rose hover:text-background transition">
            💾 Save (on this device)
          </button>

          <div className="rounded-2xl border-2 border-accent/60 bg-accent/5 p-6 space-y-4">
            <h2 className="font-display text-2xl text-accent">🔗 Generate Share Link</h2>
            <p className="text-sm text-muted-foreground">Creates a special link with her name, your letter, and all photos baked in. She opens this link → sees exactly what you set.</p>

            {hasBase64 && (
              <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-400">
                ⚠️ Some photos were uploaded from device — they won't appear in share link. Replace with Imgur URLs above.
              </div>
            )}

            <button
              onClick={generateLink}
              className="w-full rounded-xl bg-gradient-to-r from-accent to-rose py-4 font-display text-xl font-bold text-background shadow-[0_0_30px_rgba(255,215,0,0.4)] hover:scale-[1.01] transition"
            >
              ✨ Generate &amp; Copy Share Link ✨
            </button>

            {shareUrl && (
              <div className="space-y-3">
                <p className="text-xs text-green-400 font-bold">✅ Link ready (auto-copied to clipboard!):</p>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={shareUrl}
                    className="input-field text-xs font-mono"
                    onClick={(e) => (e.target as HTMLInputElement).select()}
                  />
                  <button onClick={() => { navigator.clipboard.writeText(shareUrl); toast.success("Copied! 📋"); }} className="shrink-0 rounded-lg bg-rose px-4 text-sm font-bold text-background">
                    Copy
                  </button>
                </div>
                <div className="rounded-lg bg-rose/10 border border-rose/30 p-3 text-xs space-y-1">
                  <p className="text-rose font-bold">📌 Send THIS link — not the plain URL!</p>
                  <p className="text-muted-foreground">The plain site URL shows default content. Only the generated link above has your customizations.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .input-field { width:100%; background:var(--background); color:var(--foreground); border:1px solid var(--border); border-radius:0.5rem; padding:0.65rem 0.9rem; font-family:var(--font-body); }
        .input-field:focus { outline:none; border-color:var(--rose); }
      `}</style>
    </div>
  );
}
