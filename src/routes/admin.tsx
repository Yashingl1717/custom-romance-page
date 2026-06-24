import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { ADMIN_PIN, DEFAULT_CONFIG, loadConfig, saveConfig, type BdayConfig } from "@/lib/bday-config";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Birthday Surprise" }] }),
  component: Admin,
});

function Admin() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [cfg, setCfg] = useState<BdayConfig>(DEFAULT_CONFIG);

  useEffect(() => {
    if (unlocked) setCfg(loadConfig());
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
          <h1 className="font-display text-3xl text-rose">Admin Access</h1>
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
            Unlock
          </button>
        </form>
      </div>
    );
  }

  const updatePhoto = (i: number, key: "url" | "caption", v: string) => {
    const photos = [...(cfg.photos.length ? cfg.photos : Array.from({ length: 5 }, () => ({ url: "", caption: "" })))];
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
    toast.success("Saved! 💖");
  };

  const share = async () => {
    const url = window.location.origin + "/";
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Share link copied!");
    } catch {
      toast.error("Couldn't copy");
    }
  };

  const photos = (cfg.photos.length ? cfg.photos : []).concat(
    Array.from({ length: Math.max(0, 5 - cfg.photos.length) }, () => ({ url: "", caption: "" })),
  );

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <Toaster theme="dark" position="top-center" />
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-4xl text-rose">Birthday Admin</h1>
          <div className="flex gap-2">
            <Link
              to="/"
              className="rounded-lg border border-rose px-4 py-2 text-sm text-rose hover:bg-rose hover:text-background"
            >
              Preview Site
            </Link>
            <button
              onClick={share}
              className="rounded-lg border border-accent px-4 py-2 text-sm text-accent hover:bg-accent hover:text-background"
            >
              Copy Share Link
            </button>
          </div>
        </div>

        <Field label="Girlfriend's Name">
          <input
            value={cfg.name}
            onChange={(e) => setCfg({ ...cfg, name: e.target.value })}
            className="input-field"
          />
        </Field>

        <Field label="Love Letter">
          <textarea
            value={cfg.letter}
            onChange={(e) => setCfg({ ...cfg, letter: e.target.value })}
            rows={8}
            className="input-field resize-y"
          />
        </Field>

        <div className="space-y-3">
          <h2 className="font-display text-2xl text-accent">Photos</h2>
          <p className="text-xs text-muted-foreground">Upload from device or paste a URL. Up to 5 photos.</p>
          {photos.slice(0, 5).map((p, i) => (
            <div key={i} className="space-y-2 rounded-xl border border-border p-3">
              <div className="flex items-center gap-3">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-background">
                  {p.url ? (
                    <img src={p.url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-2xl text-rose/60">💖</div>
                  )}
                </div>
                <div className="flex-1 space-y-2">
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
                    className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-rose file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-background"
                  />
                  <input
                    placeholder={`Or paste image URL`}
                    value={p.url.startsWith("data:") ? "" : p.url}
                    onChange={(e) => updatePhoto(i, "url", e.target.value)}
                    className="input-field text-sm"
                  />
                </div>
              </div>
              <input
                placeholder="Caption"
                value={p.caption}
                onChange={(e) => updatePhoto(i, "caption", e.target.value)}
                className="input-field"
              />
              {p.url && (
                <button
                  type="button"
                  onClick={() => updatePhoto(i, "url", "")}
                  className="text-xs text-rose underline"
                >
                  Remove image
                </button>
              )}
            </div>
          ))}
        </div>

        <Field label="Extra Message (Section 6)">
          <input
            value={cfg.extraMessage}
            onChange={(e) => setCfg({ ...cfg, extraMessage: e.target.value })}
            className="input-field"
          />
        </Field>

        <button
          onClick={save}
          className="w-full rounded-xl bg-gradient-to-r from-rose to-accent py-4 font-display text-lg font-bold text-background shadow-lg hover:scale-[1.01]"
        >
          Save Changes 💖
        </button>
      </div>

      <style>{`
        .input-field {
          width: 100%;
          background: var(--card);
          color: var(--foreground);
          border: 1px solid var(--border);
          border-radius: 0.5rem;
          padding: 0.65rem 0.9rem;
          font-family: var(--font-body);
        }
        .input-field:focus { outline: none; border-color: var(--rose); }
      `}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="block font-display text-lg text-blush">{label}</span>
      {children}
    </label>
  );
}
