import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useBdayConfig } from "@/lib/use-bday-config";
import { saveConfig, loadConfig, generateShareUrl, isSharedView } from "@/lib/bday-config";
import { playHappyBirthday } from "@/lib/happy-birthday-audio";
import { FloatingPetals } from "@/components/FloatingPetals";
import cakeImg from "@/assets/cake.png";
import bouquetImg from "@/assets/bouquet.png";
import parchmentImg from "@/assets/parchment.png";

const SHARED = typeof window !== "undefined" && isSharedView();
const MYSTERY_NEXT = "✨ Ready for Your Next Surprise? ✨";
const PAGE_COUNT = 8;

export function BirthdayExperience() {
  const cfg = useBdayConfig();
  const [page, setPage] = useState(0);
  const [unlocked, setUnlocked] = useState(1);

  const goTo = (i: number) => {
    setUnlocked((u) => Math.max(u, i + 1));
    setPage(i);
  };

  const pages = [
    <SectionTap key="tap" name={cfg.name} onNext={() => goTo(1)} />,
    <SectionAsk key="ready" question="Are you ready for your surprise?" onYes={() => goTo(2)} />,
    <SectionAsk key="sure" question="Wait… are you REALLY sure you're ready? 💖" onYes={() => goTo(3)} />,
    <SectionBirthday key="birthday" active={page === 3} name={cfg.name} onNext={() => goTo(4)} />,
    <SectionBouquet key="bouquet" onNext={() => goTo(5)} />,
    <SectionPhotos key="photos" photos={cfg.photos} onNext={() => goTo(6)} />,
    <SectionTeaser key="teaser" onNext={() => goTo(7)} />,
    <SectionLetter key="letter" letter={cfg.letter} extra={cfg.extraMessage} name={cfg.name} />,
  ];

  return (
    <main className="relative min-h-[100svh] overflow-hidden bg-background">
      <FloatingPetals />

      <nav className="fixed right-4 top-1/2 z-40 -translate-y-1/2 space-y-3">
        {Array.from({ length: PAGE_COUNT }, (_, i) => (
          <button
            key={i}
            aria-label={`Go to surprise page ${i + 1}`}
            disabled={i >= unlocked}
            onClick={() => i < unlocked && goTo(i)}
            className={`block h-3 w-3 rounded-full border border-rose transition-all ${
              page === i ? "scale-125 bg-rose shadow-[0_0_12px_var(--rose)]" : "bg-transparent"
            } ${i >= unlocked ? "opacity-20" : ""}`}
          />
        ))}
      </nav>

      <div className="page-enter relative z-10 min-h-[100svh]" key={page}>
        {pages[page]}
      </div>
    </main>
  );
}

/* ============ 1 — Tap to start (with editable name) ============ */
function SectionTap({ name, onNext }: { name: string; onNext: () => void }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  useEffect(() => setValue(name), [name]);

  const saveName = () => {
    const next = value.trim() || "My Love";
    const current = loadConfig();
    saveConfig({ ...current, name: next });
    window.dispatchEvent(new Event("storage"));
    setEditing(false);
    toast.success("Name saved 💕");
  };

  return (
    <section
      className="page-section flex items-center justify-center px-4"
      style={{ background: "radial-gradient(ellipse at center, #2a0a35 0%, #0d020f 100%)" }}
    >
      <div className="relative z-10 flex flex-col items-center gap-6 text-center">
        <span className="heartbeat text-6xl">💝</span>
        <h1 className="font-display text-4xl font-bold text-rose md:text-6xl drop-shadow-[0_0_18px_var(--rose)]">
          Tap Here
        </h1>
        <p className="font-script text-2xl text-blush md:text-3xl">There is a surprise for you ✨</p>

        {/* editable name */}
        <div className="mt-2 flex flex-col items-center gap-2">
          <span className="text-xs uppercase tracking-widest text-muted-foreground">For…</span>
          {editing ? (
            <div className="flex items-center gap-2">
              <input
                autoFocus
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && saveName()}
                className="rounded-md border border-rose bg-background/60 px-3 py-2 text-center font-script text-2xl text-rose outline-none"
              />
              <button onClick={saveName} className="rounded-full bg-rose px-3 py-2 text-sm text-background">Save</button>
            </div>
          ) : (
            <button
              onClick={() => !SHARED && setEditing(true)}
              className={`font-script text-3xl text-blush ${!SHARED ? "underline decoration-rose/50 underline-offset-4" : ""}`}
              title={!SHARED ? "Tap to edit name" : undefined}
            >
              {name}{!SHARED && " ✎"}
            </button>
          )}
        </div>

        <button
          onClick={onNext}
          className="mt-4 rounded-full bg-rose px-8 py-3 font-display text-lg font-bold text-background shadow-[0_0_25px_var(--rose)] transition hover:scale-105"
        >
          Tap to begin →
        </button>
      </div>
    </section>
  );
}

/* ============ 2 & 3 — Ask "are you ready?" with roaming NO ============ */
function SectionAsk({ question, onYes }: { question: string; onYes: () => void }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const dodge = () => {
    const el = containerRef.current;
    if (!el) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const x = (Math.random() - 0.5) * Math.min(w * 0.7, 500);
    const y = (Math.random() - 0.5) * Math.min(h * 0.5, 350);
    setPos({ x, y });
  };

  return (
    <section
      ref={containerRef}
      className="page-section flex flex-col items-center justify-center px-4"
      style={{ background: "linear-gradient(180deg, #1a0520 0%, #3a0b4a 100%)" }}
    >
      <h2 className="z-10 max-w-xl text-center font-display text-3xl text-blush md:text-5xl">
        {question}
      </h2>
      <div className="relative z-10 mt-12 flex w-full max-w-md items-center justify-center gap-6">
        <button
          onClick={onYes}
          className="rounded-full bg-rose px-10 py-4 font-display text-xl font-bold text-background shadow-[0_0_30px_var(--rose)] transition hover:scale-110"
        >
          YES 💖
        </button>
        <button
          onMouseEnter={dodge}
          onFocus={dodge}
          onTouchStart={(e) => { e.preventDefault(); dodge(); }}
          onClick={dodge}
          style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
          className="rounded-full border border-rose px-6 py-3 text-sm text-rose transition-transform duration-300 hover:bg-rose/10"
        >
          No
        </button>
      </div>
      <p className="z-10 mt-10 text-center text-sm text-muted-foreground">
        (psst… No bhaag raha hai 😄)
      </p>
    </section>
  );
}

/* ============ 4 — Banner "Happy Birthday" + REAL Cake image ============ */
function SectionBirthday({
  active, name, onNext,
}: { active: boolean; name: string; onNext: () => void }) {
  const [blown, setBlown] = useState(false);
  const [played, setPlayed] = useState(false);

  useEffect(() => {
    if (active && !played) {
      playHappyBirthday();
      setPlayed(true);
    }
  }, [active, played]);

  const confetti = useMemo(
    () => Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      duration: 4 + Math.random() * 6,
      delay: Math.random() * 5,
      color: ["#ff69b4", "#ffd700", "#ffb7d5", "#fff"][i % 4],
    })),
    [],
  );

  return (
    <section
      className="page-section flex flex-col items-center justify-start px-4 py-4 sm:py-6"
      style={{ background: "linear-gradient(180deg, #2a0a35 0%, #1a0520 100%)" }}
    >
      {confetti.map((c) => (
        <span
          key={c.id}
          className="confetti"
          style={{
            left: `${c.left}%`,
            background: c.color,
            animationDuration: `${c.duration}s`,
            animationDelay: `${c.delay}s`,
          }}
        />
      ))}

      {/* Banner with both ends drooping */}
      <div className="z-10 w-full max-w-3xl shrink-0">
        <svg viewBox="0 0 600 180" className="w-full">
          <defs>
            <linearGradient id="bannerGrad" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#ff69b4" />
              <stop offset="100%" stopColor="#b81d6f" />
            </linearGradient>
            <linearGradient id="goldText" x1="0" x2="1">
              <stop offset="0%" stopColor="#ffd700" />
              <stop offset="50%" stopColor="#fff8b0" />
              <stop offset="100%" stopColor="#ffd700" />
            </linearGradient>
          </defs>
          <path d="M10 10 Q 150 80 300 70 Q 450 80 590 10" stroke="#ffd700" strokeWidth="2" fill="none" />
          <path d="M40 30 Q 300 130 560 30 L 560 110 Q 300 200 40 110 Z"
                fill="url(#bannerGrad)" stroke="#ffd700" strokeWidth="3" />
          <path d="M40 30 L 20 70 L 40 80 Z" fill="#b81d6f" />
          <path d="M560 30 L 580 70 L 560 80 Z" fill="#b81d6f" />
          <path id="bannerArc" d="M 60 70 Q 300 150 540 70" fill="transparent" />
          <text fontSize="44" fontFamily="Playfair Display, serif" fontWeight="900" fill="url(#goldText)">
            <textPath href="#bannerArc" startOffset="50%" textAnchor="middle">
              Happy Birthday
            </textPath>
          </text>
        </svg>
        <h3 className="gold-sparkle -mt-2 text-center font-display text-3xl font-black md:text-4xl">
          {name}
        </h3>
      </div>

      {/* BIG real cake with overlaid candles */}
      <div className="relative z-10 mt-2 flex items-end justify-center" style={{ height: "min(58vh, 560px)" }}>
        <img
          src={cakeImg}
          alt="Birthday cake"
          loading="lazy"
          className="cake-sway h-full w-auto object-contain drop-shadow-[0_18px_30px_rgba(255,105,180,0.35)]"
        />
        {/* candle overlay */}
        <div className="pointer-events-none absolute left-1/2 top-0 flex -translate-x-1/2 items-end gap-3 sm:gap-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="relative flex flex-col items-center">
              {!blown && (
                <>
                  <span className="flame block h-6 w-3 rounded-full" style={{
                    background: "radial-gradient(circle at 50% 70%, #fff8b0 0%, #ffd700 35%, #ff6a00 75%, transparent 100%)",
                    boxShadow: "0 0 18px #ff8a00, 0 0 30px #ffd700",
                  }} />
                  <span className="-mt-1 block h-1.5 w-px bg-[#3a2410]" />
                </>
              )}
              {blown && (
                <span className="smoke block h-6 w-6 rounded-full bg-white/40" />
              )}
              <span className="block h-10 w-2 rounded-sm" style={{
                background: i === 1 ? "#ff69b4" : i === 0 ? "#ffd700" : "#fff",
              }} />
            </div>
          ))}
        </div>
      </div>

      {!blown ? (
        <button
          onClick={() => { setBlown(true); playHappyBirthday(); }}
          className="z-10 mt-4 rounded-full bg-rose px-8 py-3 font-display text-lg font-bold text-background shadow-[0_0_25px_var(--rose)] transition hover:scale-105"
        >
          Blow for your present 🎂
        </button>
      ) : (
        <div className="z-10 mt-4 flex flex-col items-center gap-3">
          <p className="gold-sparkle font-display text-2xl font-bold">Wish granted ✨</p>
          <button
            onClick={onNext}
            className="rounded-full bg-gradient-to-r from-rose to-accent px-8 py-3 font-display text-lg font-bold text-background shadow-[0_0_28px_var(--rose)] transition hover:scale-105 animate-pulse"
          >
            {MYSTERY_NEXT}
          </button>
        </div>
      )}
    </section>
  );
}

/* ============ 5 — Bouquet (real image with mixed flowers) ============ */
function SectionBouquet({ onNext }: { onNext: () => void }) {
  return (
    <section
      className="page-section flex flex-col items-center justify-center px-4 py-6"
      style={{ background: "radial-gradient(ellipse at bottom, #3a0b4a 0%, #1a0520 70%)" }}
    >
      <h2 className="z-10 mb-4 font-script text-4xl text-rose md:text-6xl">For You, My Love 🌹</h2>

      <img
        src={bouquetImg}
        alt="Bouquet"
        loading="lazy"
        className="z-10 h-[58vh] max-h-[560px] w-auto bouquet-float drop-shadow-[0_18px_40px_rgba(255,105,180,0.4)]"
      />

      <p className="z-10 mt-4 max-w-xl text-center font-script text-2xl text-blush">
        Roses, lilies, tulips, peonies & sunshine — every flower says "I love you" 💕
      </p>

      <PageNextButton onClick={onNext} label={MYSTERY_NEXT} />
    </section>
  );
}

/* ============ 6 — Photos / Memories album swipe stack ============ */
function SectionPhotos({
  photos: initial, onNext,
}: { photos: { url: string; caption: string }[]; onNext: () => void }) {
  const [items, setItems] = useState<{ url: string; caption: string }[]>(
    initial.length ? initial : Array.from({ length: 5 }, (_, i) => ({ url: "", caption: `Our Memory ${i + 1}` })),
  );
  const [order, setOrder] = useState(items.map((_, i) => i));
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [editing, setEditing] = useState(false);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingIdx, setPendingIdx] = useState<number | null>(null);

  const persist = (next: { url: string; caption: string }[]) => {
    const current = loadConfig();
    saveConfig({ ...current, photos: next.filter((p) => p.url || p.caption.trim()) });
    window.dispatchEvent(new Event("storage"));
  };

  useEffect(() => { setOrder(items.map((_, i) => i)); }, [items.length]);

  const swipe = () => {
    setOrder((o) => [...o.slice(1), o[0]]);
    setDrag(null);
    startRef.current = null;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (editing) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    startRef.current = { x: e.clientX, y: e.clientY };
    setDrag({ x: 0, y: 0 });
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!startRef.current) return;
    setDrag({ x: e.clientX - startRef.current.x, y: e.clientY - startRef.current.y });
  };
  const onPointerUp = () => {
    if (!drag) return;
    if (Math.abs(drag.x) > 110) swipe();
    else { setDrag(null); startRef.current = null; }
  };

  const handleFile = (file: File, idx: number) => {
    if (!file.type.startsWith("image/")) { toast.error("Pick an image file"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const next = [...items];
      next[idx] = { ...next[idx], url: String(reader.result) };
      setItems(next);
      persist(next);
      toast.success("Photo added 💕");
    };
    reader.readAsDataURL(file);
  };

  const triggerUpload = (idx: number) => {
    setPendingIdx(idx);
    fileInputRef.current?.click();
  };

  const removePhoto = (idx: number) => {
    const next = [...items];
    next[idx] = { ...next[idx], url: "" };
    setItems(next);
    persist(next);
  };

  const updateCaption = (idx: number, caption: string) => {
    const next = [...items];
    next[idx] = { ...next[idx], caption };
    setItems(next);
    persist(next);
  };

  const addSlot = () => {
    if (items.length >= 10) { toast.error("Max 10 photos"); return; }
    const next = [...items, { url: "", caption: `Our Memory ${items.length + 1}` }];
    setItems(next);
    persist(next);
  };

  return (
    <section
      className="page-section flex flex-col items-center justify-center px-4 py-8"
      style={{ background: "linear-gradient(180deg, #1a0520 0%, #2a0a35 100%)" }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && pendingIdx !== null) handleFile(file, pendingIdx);
          e.target.value = "";
        }}
      />

      <h2 className="z-10 mb-1 text-center font-display text-3xl text-rose md:text-5xl">
        Here is your next surprise 🎁
      </h2>
      <p className="z-10 mb-4 text-center font-script text-2xl text-blush">Swipe through our moments</p>

      {!SHARED && (
        <div className="z-10 mb-3 flex flex-wrap items-center justify-center gap-2">
          <button
            onClick={() => setEditing((v) => !v)}
            className={`rounded-full border border-rose px-4 py-1.5 text-xs transition ${editing ? "bg-rose text-background" : "text-rose hover:bg-rose/10"}`}
          >
            {editing ? "Done editing" : "✎ Edit photos"}
          </button>
          {editing && (
            <button
              onClick={addSlot}
              className="rounded-full border border-accent px-4 py-1.5 text-xs text-accent hover:bg-accent/10"
            >
              + Add slot
            </button>
          )}
        </div>
      )}

      <div className="relative z-10 h-[380px] w-[280px] sm:h-[440px] sm:w-[320px]">
        {order.map((idx, stackPos) => {
          const total = order.length;
          const isTop = stackPos === 0;
          const depth = stackPos;
          const baseTransform = `translate(0px, ${depth * 8}px) scale(${1 - depth * 0.04}) rotate(${depth % 2 === 0 ? -2 : 2}deg)`;
          const dragTransform = isTop && drag
            ? `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 18}deg)`
            : baseTransform;
          const p = items[idx];
          return (
            <div
              key={idx}
              onPointerDown={isTop ? onPointerDown : undefined}
              onPointerMove={isTop ? onPointerMove : undefined}
              onPointerUp={isTop ? onPointerUp : undefined}
              onPointerCancel={isTop ? onPointerUp : undefined}
              className="polaroid absolute inset-0 select-none"
              style={{
                transform: dragTransform,
                transition: drag && isTop ? "none" : "transform 0.45s cubic-bezier(.2,.8,.2,1)",
                zIndex: total - depth,
                cursor: isTop && !editing ? "grab" : "default",
                touchAction: "none",
              } as CSSProperties}
            >
              <div className="relative h-[260px] w-full overflow-hidden bg-secondary sm:h-[320px]">
                {p.url ? (
                  <img src={p.url} alt={p.caption} className="h-full w-full object-cover" draggable={false} />
                ) : (
                  <button
                    type="button"
                    onClick={() => isTop && triggerUpload(idx)}
                    className="flex h-full w-full flex-col items-center justify-center gap-2 text-rose"
                  >
                    <span className="text-6xl">📷</span>
                    {isTop && <span className="text-xs">Tap to add photo</span>}
                  </button>
                )}
                {isTop && editing && p.url && (
                  <div className="absolute right-2 top-2 flex gap-1">
                    <button
                      onClick={() => triggerUpload(idx)}
                      className="rounded-full bg-background/80 px-2 py-1 text-[10px] text-rose backdrop-blur"
                    >Replace</button>
                    <button
                      onClick={() => removePhoto(idx)}
                      className="rounded-full bg-background/80 px-2 py-1 text-[10px] text-rose backdrop-blur"
                    >Remove</button>
                  </div>
                )}
              </div>
              {isTop && editing ? (
                <input
                  value={p.caption}
                  onChange={(e) => updateCaption(idx, e.target.value)}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="mt-3 w-full bg-transparent text-center font-script text-xl text-[#3a2410] outline-none"
                />
              ) : (
                <p className="mt-3 text-center font-script text-xl text-[#3a2410]">{p.caption}</p>
              )}
            </div>
          );
        })}
      </div>

      <div className="z-10 mt-6 flex items-center gap-4">
        <button
          onClick={swipe}
          className="rounded-full border border-rose px-5 py-2 text-sm text-rose transition hover:bg-rose hover:text-background"
        >
          Next photo →
        </button>
        <span className="text-xs text-muted-foreground">Swipe or tap</span>
      </div>

      <PageNextButton onClick={onNext} label={MYSTERY_NEXT} />
    </section>
  );
}

/* ============ 7 — Teaser ============ */
function SectionTeaser({ onNext }: { onNext: () => void }) {
  return (
    <section
      className="page-section flex flex-col items-center justify-center px-4 text-center"
      style={{ background: "radial-gradient(ellipse at center, #2a0a35 0%, #0d020f 100%)" }}
    >
      <p className="z-10 font-script text-3xl text-blush md:text-4xl">Coming up next…</p>
      <h2 className="z-10 mt-4 max-w-xl font-display text-4xl text-rose md:text-6xl drop-shadow-[0_0_18px_var(--rose)]">
        One last surprise 💌
      </h2>
      <p className="z-10 mt-6 text-muted-foreground">Click below to reveal it</p>
      <button
        onClick={onNext}
        className="z-10 mt-8 rounded-full bg-gradient-to-r from-rose to-accent px-10 py-4 font-display text-xl font-bold text-background shadow-[0_0_30px_var(--rose)] transition hover:scale-110"
      >
        <span className="heartbeat inline-block">Reveal ↓</span>
      </button>
    </section>
  );
}

/* ============ 8 — Letter with burning edges, tall & narrow ============ */
function SectionLetter({
  letter, extra, name,
}: { letter: string; extra: string; name: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) return;
    const onWheel = (e: WheelEvent) => { if (e.deltaY > 4) setOpen(true); };
    let touchStartY = 0;
    const onTouchStart = (e: TouchEvent) => (touchStartY = e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (touchStartY - e.touches[0].clientY > 20) setOpen(true);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [open]);

  const share = async () => {
    try {
      const cfg = loadConfig();
      const url = generateShareUrl(cfg);
      await navigator.clipboard.writeText(url);
      toast.success("Share link copied! Send it to her 🎁");
    } catch {
      toast.error("Couldn't copy — try from Admin page");
    }
  };

  return (
    <section
      className="page-section flex flex-col items-center justify-center px-4 py-8"
      style={{ background: "linear-gradient(180deg, #2a0a35 0%, #1a0520 100%)" }}
    >
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-10">
        <span className="text-[20rem]">💖</span>
      </div>

      <h2 className="z-10 mb-4 font-script text-4xl text-rose md:text-5xl">A Letter for {name} 💌</h2>

      {!open ? (
        <button onClick={() => setOpen(true)} className="z-10 flex flex-col items-center gap-4">
          <div className="burning-scroll px-8 py-10 text-center">
            <p className="burn-in-text font-script text-3xl text-[#3a2410]">Tap or scroll</p>
            <p className="burn-in-text font-script text-2xl text-[#5a3418]" style={{ animationDelay: "0.3s" }}>
              to open the letter ↓
            </p>
          </div>
        </button>
      ) : (
        <>
          <div
            className="relative z-10 w-full max-w-[440px] animate-[fade-in_0.6s_ease-out]"
            style={{ aspectRatio: "896/1216", transform: "rotate(-4deg)" }}
          >
            <img
              src={parchmentImg}
              alt=""
              aria-hidden
              className="pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow-[0_25px_50px_rgba(0,0,0,0.7)]"
            />
            {/* rose petal pin */}
            <div
              aria-hidden
              className="absolute z-10"
              style={{
                left: "22%",
                top: "4%",
                width: "22%",
                height: "14%",
                background: "radial-gradient(ellipse at 35% 30%, #ff8a8a 0%, #d8222a 45%, #7a0a10 100%)",
                borderRadius: "60% 40% 55% 45% / 70% 60% 40% 30%",
                transform: "rotate(-18deg)",
                boxShadow: "inset -6px -8px 14px rgba(0,0,0,0.45), 0 6px 14px rgba(0,0,0,0.5)",
              }}
            />
            <div className="absolute left-[12%] right-[12%] top-[10%] bottom-[8%] flex flex-col overflow-y-auto">
              <h3
                className="mb-2 text-center font-script text-6xl text-[#1a0f06]"
                style={{ fontStyle: "italic", letterSpacing: "0.02em" }}
              >
                Love
              </h3>
              <p className="whitespace-pre-line font-script text-lg leading-snug text-[#3a2410] md:text-xl">
                {letter}
              </p>
              {extra && (
                <p className="mt-3 font-script text-base italic text-[#5a3418]">
                  {extra}
                </p>
              )}
              <div className="mt-auto pt-6 text-center">
                <p className="font-script text-3xl italic text-[#2a1a08]" style={{ letterSpacing: "0.05em" }}>
                  {name}
                </p>
                <p className="mt-1 text-2xl text-[#7a1a1a]">♡</p>
              </div>
            </div>
          </div>

          <button
            onClick={share}
            className="z-10 mt-6 rounded-full bg-gradient-to-r from-rose to-accent px-8 py-3 font-display font-bold text-background shadow-lg transition hover:scale-105"
          >
            Share This Surprise 🎁
          </button>
        </>
      )}
    </section>
  );
}

function PageNextButton({ onClick, label = MYSTERY_NEXT }: { onClick: () => void; label?: string }) {
  return (
    <button
      onClick={onClick}
      className="z-20 mt-6 rounded-full border border-rose bg-background/60 px-7 py-3 text-sm font-display text-rose backdrop-blur transition hover:bg-rose hover:text-background hover:shadow-[0_0_20px_var(--rose)] animate-pulse"
    >
      {label}
    </button>
  );
}
