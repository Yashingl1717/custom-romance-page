import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useBdayConfig } from "@/lib/use-bday-config";
import { playHappyBirthday } from "@/lib/happy-birthday-audio";
import { FloatingPetals } from "@/components/FloatingPetals";

const SECTION_COUNT = 6;

export function BirthdayExperience() {
  const cfg = useBdayConfig();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);

  const scrollTo = (i: number) => {
    sectionRefs.current[i]?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const idx = Number((e.target as HTMLElement).dataset.index);
            setActive(idx);
          }
        });
      },
      { root: containerRef.current, threshold: 0.55 },
    );
    sectionRefs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="snap-container relative">
      <FloatingPetals />

      {/* dot nav */}
      <nav className="fixed right-4 top-1/2 z-40 -translate-y-1/2 space-y-3">
        {Array.from({ length: SECTION_COUNT }, (_, i) => (
          <button
            key={i}
            aria-label={`Go to section ${i + 1}`}
            onClick={() => scrollTo(i)}
            className={`block h-3 w-3 rounded-full border border-rose transition-all ${
              active === i ? "scale-125 bg-rose shadow-[0_0_12px_var(--rose)]" : "bg-transparent"
            }`}
          />
        ))}
      </nav>

      <Section1 idx={0} setRef={(el) => (sectionRefs.current[0] = el)} onOpen={() => scrollTo(1)} />
      <Section2 idx={1} setRef={(el) => (sectionRefs.current[1] = el)} name={cfg.name} onNext={() => scrollTo(2)} />
      <Section3 idx={2} setRef={(el) => (sectionRefs.current[2] = el)} active={active === 2} onNext={() => scrollTo(3)} />
      <Section4 idx={3} setRef={(el) => (sectionRefs.current[3] = el)} photos={cfg.photos} onNext={() => scrollTo(4)} />
      <Section5 idx={4} setRef={(el) => (sectionRefs.current[4] = el)} letter={cfg.letter} onNext={() => scrollTo(5)} />
      <Section6 idx={5} setRef={(el) => (sectionRefs.current[5] = el)} name={cfg.name} extra={cfg.extraMessage} />
    </div>
  );
}

type SectionProps = { idx: number; setRef: (el: HTMLElement | null) => void };

/* ============ SECTION 1 — Burning Scroll ============ */
function Section1({ idx, setRef, onOpen }: SectionProps & { onOpen: () => void }) {
  const [opening, setOpening] = useState(false);
  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    setTimeout(onOpen, 750);
  };
  return (
    <section
      ref={setRef}
      data-index={idx}
      className="snap-section flex items-center justify-center px-4"
      style={{ background: "radial-gradient(ellipse at center, #2a0a35 0%, #0d020f 100%)" }}
    >
      <button
        onClick={handleOpen}
        aria-label="Open the scroll"
        className={`group relative z-10 w-full max-w-md cursor-pointer ${opening ? "unrolling" : ""}`}
      >
        <div className="burning-scroll px-8 py-14 text-center">
          <h1 className="burn-in-text mb-6 font-display text-3xl font-bold leading-tight text-[#3a2410] md:text-4xl">
            A Surprise Just For You 💝
          </h1>
          <p className="burn-in-text font-script text-2xl text-[#5a3418]" style={{ animationDelay: "0.4s" }}>
            Tap to Open →
          </p>
        </div>
      </button>
    </section>
  );
}

/* ============ SECTION 2 — Happy Birthday ============ */
function Section2({ idx, setRef, name, onNext }: SectionProps & { name: string; onNext: () => void }) {
  const confetti = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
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
      ref={setRef}
      data-index={idx}
      className="snap-section flex flex-col items-center justify-center px-4"
      style={{ background: "linear-gradient(180deg, #1a0520 0%, #3a0b4a 100%)" }}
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

      <svg viewBox="0 0 600 200" className="z-10 w-full max-w-2xl">
        <defs>
          <path id="arc" d="M 50 180 Q 300 -40 550 180" fill="transparent" />
          <linearGradient id="goldText" x1="0" x2="1">
            <stop offset="0%" stopColor="#ffd700" />
            <stop offset="50%" stopColor="#fff8b0" />
            <stop offset="100%" stopColor="#ffd700" />
          </linearGradient>
        </defs>
        <text fontSize="58" fontFamily="Playfair Display, serif" fontWeight="900" fill="url(#goldText)">
          <textPath href="#arc" startOffset="50%" textAnchor="middle">
            Happy Birthday
          </textPath>
        </text>
      </svg>

      <h2 className="gold-sparkle z-10 mt-4 text-center font-display text-6xl font-black md:text-8xl">
        {name}
      </h2>
      <p className="z-10 mt-8 text-center text-2xl">🌹 💕 🌹 💕 🌹</p>

      <NextButton onClick={onNext} />
    </section>
  );
}

/* ============ SECTION 3 — Cake ============ */
function Section3({
  idx,
  setRef,
  active,
  onNext,
}: SectionProps & { active: boolean; onNext: () => void }) {
  const [blown, setBlown] = useState(false);
  const [played, setPlayed] = useState(false);

  useEffect(() => {
    if (active && !played) {
      playHappyBirthday();
      setPlayed(true);
    }
  }, [active, played]);

  return (
    <section
      ref={setRef}
      data-index={idx}
      className="snap-section flex flex-col items-center justify-center px-4"
      style={{ background: "linear-gradient(180deg, #2a0a35 0%, #1a0520 100%)" }}
    >
      <h2 className="z-10 mb-4 font-display text-4xl text-rose md:text-5xl">Make a Wish 🎂</h2>

      <svg viewBox="0 0 240 260" className="z-10 h-72 w-72">
        {/* candles */}
        {!blown && (
          <g>
            {[100, 120, 140].map((x, i) => (
              <g key={i}>
                <rect x={x - 3} y={40} width="6" height="30" fill="#fff" stroke="#ff69b4" />
                <ellipse className="flame" cx={x} cy={36} rx="5" ry="10" fill="#ffd700" />
                <ellipse className="flame" cx={x} cy={34} rx="2.5" ry="6" fill="#ff6a00" />
              </g>
            ))}
          </g>
        )}
        {blown &&
          [100, 120, 140].map((x, i) => (
            <circle key={i} className="smoke" cx={x} cy={40} r="8" fill="#aaa" opacity="0.7" />
          ))}
        {/* top tier */}
        <rect x="80" y="70" width="80" height="40" rx="4" fill="#ffb7d5" />
        <path d="M80 75 Q90 85 100 75 T120 75 T140 75 T160 75 V70 H80 Z" fill="#fff" />
        {/* middle tier */}
        <rect x="55" y="115" width="130" height="50" rx="4" fill="#ff69b4" />
        <path d="M55 120 Q70 132 85 120 T115 120 T145 120 T175 120 T185 120 V115 H55 Z" fill="#fff8b0" />
        {/* bottom tier */}
        <rect x="30" y="170" width="180" height="60" rx="4" fill="#ffb7d5" />
        <path d="M30 175 Q50 188 70 175 T110 175 T150 175 T190 175 T210 175 V170 H30 Z" fill="#fff" />
        {/* sprinkles */}
        {[40, 90, 140, 195, 75, 120, 170].map((x, i) => (
          <circle key={i} cx={x} cy={200 + (i % 2) * 12} r="2.5" fill={["#ffd700", "#fff", "#ff69b4"][i % 3]} />
        ))}
      </svg>

      {!blown ? (
        <button
          onClick={() => setBlown(true)}
          className="z-10 mt-6 rounded-full bg-rose px-8 py-3 font-display text-lg font-bold text-background shadow-[0_0_25px_var(--rose)] transition hover:scale-105"
        >
          Blow the Candle 🎂
        </button>
      ) : (
        <div className="z-10 mt-6 text-center">
          <p className="gold-sparkle font-display text-4xl font-bold">Make a Wish! ✨</p>
          <p className="mt-3 text-blush">Your wish is on its way 💖</p>
        </div>
      )}

      <NextButton onClick={onNext} />
    </section>
  );
}

/* ============ SECTION 4 — Photos ============ */
function Section4({
  idx,
  setRef,
  photos,
  onNext,
}: SectionProps & { photos: { url: string; caption: string }[]; onNext: () => void }) {
  const [lightbox, setLightbox] = useState<string | null>(null);
  const items = photos.length
    ? photos
    : Array.from({ length: 4 }, (_, i) => ({ url: "", caption: `Memory ${i + 1}` }));
  return (
    <section
      ref={setRef}
      data-index={idx}
      className="snap-section flex flex-col items-center justify-center px-4 py-16"
      style={{ background: "linear-gradient(180deg, #1a0520 0%, #2a0a35 100%)" }}
    >
      <h2 className="z-10 mb-8 text-center font-display text-4xl text-rose md:text-5xl">
        Our Beautiful Memories 📸
      </h2>
      <div className="z-10 grid max-w-5xl grid-cols-2 gap-6 md:grid-cols-3">
        {items.slice(0, 5).map((p, i) => {
          const rot = [-4, 3, -2, 5, -3][i] ?? 0;
          return (
            <button
              key={i}
              onClick={() => p.url && setLightbox(p.url)}
              className="polaroid block"
              style={{ transform: `rotate(${rot}deg)` }}
            >
              <div className="h-40 w-40 overflow-hidden bg-secondary md:h-48 md:w-48">
                {p.url ? (
                  <img src={p.url} alt={p.caption} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-4xl text-rose">💖</div>
                )}
              </div>
              <p className="mt-2 text-center font-script text-lg text-[#3a2410]">{p.caption}</p>
            </button>
          );
        })}
      </div>

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-black/80 p-4 backdrop-blur"
        >
          <img src={lightbox} alt="memory" className="max-h-[90vh] max-w-full rounded-lg shadow-2xl" />
        </div>
      )}

      <NextButton onClick={onNext} />
    </section>
  );
}

/* ============ SECTION 5 — Love Letter ============ */
function Section5({ idx, setRef, letter, onNext }: SectionProps & { letter: string; onNext: () => void }) {
  return (
    <section
      ref={setRef}
      data-index={idx}
      className="snap-section flex flex-col items-center justify-center px-4 py-16"
      style={{ background: "linear-gradient(180deg, #2a0a35 0%, #1a0520 100%)" }}
    >
      {/* heart watermark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-10">
        <span className="text-[28rem]">💖</span>
      </div>

      <h2 className="z-10 mb-6 font-script text-5xl text-rose md:text-6xl">A Letter For You 💌</h2>

      <div className="parchment relative z-10 max-h-[55vh] w-full max-w-2xl overflow-y-auto rounded-lg px-8 py-10">
        <span className="absolute right-4 top-3 text-3xl">🪶</span>
        <p className="whitespace-pre-line font-script text-xl leading-relaxed md:text-2xl">{letter}</p>
      </div>

      <NextButton onClick={onNext} />
    </section>
  );
}

/* ============ SECTION 6 — Bouquet & Gifts ============ */
function Section6({
  idx,
  setRef,
  name,
  extra,
}: SectionProps & { name: string; extra: string }) {
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied! Share the surprise 🎁");
    } catch {
      toast.error("Couldn't copy link");
    }
  };
  return (
    <section
      ref={setRef}
      data-index={idx}
      className="snap-section flex flex-col items-center justify-center px-4 py-16"
      style={{ background: "radial-gradient(ellipse at bottom, #3a0b4a 0%, #1a0520 70%)" }}
    >
      {/* Bouquet */}
      <svg viewBox="0 0 240 260" className="z-10 h-56 w-56">
        {/* stems */}
        <path d="M120 250 Q90 180 70 130" stroke="#2d5a2d" strokeWidth="4" fill="none" />
        <path d="M120 250 Q120 180 120 120" stroke="#2d5a2d" strokeWidth="4" fill="none" />
        <path d="M120 250 Q150 180 170 130" stroke="#2d5a2d" strokeWidth="4" fill="none" />
        {/* leaves */}
        <ellipse cx="95" cy="180" rx="14" ry="6" fill="#3a7a3a" transform="rotate(-30 95 180)" />
        <ellipse cx="145" cy="180" rx="14" ry="6" fill="#3a7a3a" transform="rotate(30 145 180)" />
        {/* roses */}
        <Rose cx={70} cy={120} color="#ffb7d5" />
        <Rose cx={120} cy={105} color="#e11d48" />
        <Rose cx={170} cy={120} color="#ff69b4" />
        {/* ribbon */}
        <path d="M95 230 Q120 220 145 230 L150 250 Q120 240 90 250 Z" fill="#ffd700" />
        <circle cx="120" cy="230" r="8" fill="#e6c200" />
      </svg>

      <h2 className="gold-sparkle z-10 mt-2 text-center font-display text-4xl font-bold md:text-5xl">
        Happy Birthday {name}! 🎂
      </h2>

      {/* gifts */}
      <div className="z-10 mt-8 flex gap-6">
        {[
          { c: "#ff69b4", b: "#ffd700" },
          { c: "#ffd700", b: "#ff69b4" },
          { c: "#ffb7d5", b: "#e11d48" },
        ].map((g, i) => (
          <svg key={i} viewBox="0 0 80 80" className="gift-shake h-20 w-20 cursor-pointer">
            <rect x="8" y="30" width="64" height="44" rx="4" fill={g.c} />
            <rect x="36" y="30" width="8" height="44" fill={g.b} />
            <rect x="8" y="22" width="64" height="14" rx="2" fill={g.c} stroke={g.b} strokeWidth="2" />
            <rect x="36" y="22" width="8" height="14" fill={g.b} />
            <path d={`M40 22 Q28 8 22 18 Q30 22 40 22 Q50 22 58 18 Q52 8 40 22 Z`} fill={g.b} />
          </svg>
        ))}
      </div>

      <p className="z-10 mt-8 max-w-xl text-center font-script text-2xl text-blush">
        You deserve all the love in the world 💖
      </p>
      {extra && <p className="z-10 mt-3 max-w-xl text-center text-muted-foreground">{extra}</p>}

      <button
        onClick={share}
        className="z-10 mt-8 rounded-full bg-gradient-to-r from-rose to-accent px-8 py-3 font-display font-bold text-background shadow-lg transition hover:scale-105"
      >
        Share This Surprise 🎁
      </button>
    </section>
  );
}

function Rose({ cx, cy, color }: { cx: number; cy: number; color: string }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="20" fill={color} />
      <circle cx={cx - 5} cy={cy - 3} r="10" fill="rgba(0,0,0,0.15)" />
      <circle cx={cx + 3} cy={cy + 2} r="8" fill="rgba(255,255,255,0.3)" />
      <circle cx={cx} cy={cy} r="5" fill="rgba(0,0,0,0.25)" />
    </g>
  );
}

function NextButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-full border border-rose bg-background/60 px-5 py-2 text-sm text-rose backdrop-blur transition hover:bg-rose hover:text-background"
    >
      Next →
    </button>
  );
}
