import { type CSSProperties, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useBdayConfig } from "@/lib/use-bday-config";
import { playHappyBirthday } from "@/lib/happy-birthday-audio";
import { FloatingPetals } from "@/components/FloatingPetals";

const PAGE_COUNT = 8;

export function BirthdayExperience() {
  const cfg = useBdayConfig();
  const [page, setPage] = useState(0);
  const [unlocked, setUnlocked] = useState(1); // how many sections user has unlocked

  const goTo = (i: number) => {
    setUnlocked((u) => Math.max(u, i + 1));
    setPage(i);
  };

  const pages = [
    <SectionTap key="tap" onNext={() => goTo(1)} />,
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

      {/* dot nav — only show unlocked */}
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

/* ============ 1 — Tap to start ============ */
function SectionTap({ onNext }: { onNext: () => void }) {
  return (
    <section
      className="page-section flex items-center justify-center px-4"
      style={{ background: "radial-gradient(ellipse at center, #2a0a35 0%, #0d020f 100%)" }}
    >
      <button
        onClick={onNext}
        className="group relative z-10 flex flex-col items-center gap-6 text-center"
      >
        <span className="heartbeat text-6xl">💝</span>
        <h1 className="font-display text-4xl font-bold text-rose md:text-6xl drop-shadow-[0_0_18px_var(--rose)]">
          Tap Here
        </h1>
        <p className="font-script text-2xl text-blush md:text-3xl">There is a surprise for you ✨</p>
        <span className="mt-4 rounded-full border border-rose px-6 py-2 text-sm uppercase tracking-widest text-rose transition group-hover:bg-rose group-hover:text-background">
          Tap anywhere
        </span>
      </button>
    </section>
  );
}

/* ============ 2 & 3 — Ask "are you ready?" ============ */
function SectionAsk({
  question,
  onYes,
}: { question: string; onYes: () => void }) {
  const [noClicked, setNoClicked] = useState(false);
  const rejectNo = () => {
    setNoClicked(true);
    toast("No option cancelled 😄 Try YES.");
  };
  return (
    <section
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
          onClick={rejectNo}
          className="rounded-full border border-rose px-6 py-3 text-sm text-rose transition hover:bg-rose/10"
        >
          {noClicked ? "No cancelled" : "No"}
        </button>
      </div>
      <p className="z-10 mt-10 text-center text-sm text-muted-foreground">
        {noClicked ? "Bachna nahi hai… YES hi karna padega 💕" : "(psst… there's only one right answer)"}
      </p>
    </section>
  );
}

/* ============ 4 — Banner "Happy Birthday" + Cake ============ */
function SectionBirthday({
  active,
  name,
  onNext,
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
    () =>
      Array.from({ length: 30 }, (_, i) => ({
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
      className="page-section flex flex-col items-center justify-center px-4 py-4 sm:py-6"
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
          {/* strings attaching to top corners */}
          <path d="M10 10 Q 150 80 300 70 Q 450 80 590 10" stroke="#ffd700" strokeWidth="2" fill="none" />
          {/* banner cloth with drooping ends */}
          <path
            d="M40 30 Q 300 130 560 30 L 560 110 Q 300 200 40 110 Z"
            fill="url(#bannerGrad)"
            stroke="#ffd700"
            strokeWidth="3"
          />
          {/* drooping triangle ends */}
          <path d="M40 30 L 20 70 L 40 80 Z" fill="#b81d6f" />
          <path d="M560 30 L 580 70 L 560 80 Z" fill="#b81d6f" />
          {/* text along curve */}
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

      {/* BIG cake */}
      <svg viewBox="0 0 300 300" className="z-10 mt-1 h-[42vh] min-h-72 w-auto max-w-[92vw] md:h-[48vh]">
        {/* candles */}
        {!blown && (
          <g>
            {[115, 150, 185].map((x, i) => (
              <g key={i}>
                <rect x={x - 5} y={36} width="10" height="42" fill="#fff" stroke="#ff69b4" />
                <ellipse className="flame" cx={x} cy={30} rx="7" ry="14" fill="#ffd700" />
                <ellipse className="flame" cx={x} cy={27} rx="4" ry="8" fill="#ff6a00" />
              </g>
            ))}
          </g>
        )}
        {blown &&
          [115, 150, 185].map((x, i) => (
            <circle key={i} className="smoke" cx={x} cy={40} r="10" fill="#aaa" opacity="0.7" />
          ))}
        {/* top tier */}
        <rect x="90" y="80" width="120" height="52" rx="4" fill="#ffb7d5" />
        <path d="M90 87 Q108 101 126 87 T162 87 T196 87 T210 87 V80 H90 Z" fill="#fff" />
        {/* middle tier */}
        <rect x="55" y="138" width="190" height="62" rx="4" fill="#ff69b4" />
        <path d="M55 145 Q76 160 98 145 T150 145 T202 145 T245 145 V138 H55 Z" fill="#fff8b0" />
        {/* bottom tier */}
        <rect x="18" y="208" width="264" height="74" rx="4" fill="#ffb7d5" />
        <path d="M18 216 Q48 232 78 216 T132 216 T186 216 T238 216 T282 216 V208 H18 Z" fill="#fff" />
        {/* sprinkles */}
        {[45, 95, 150, 205, 255, 75, 130, 180, 230].map((x, i) => (
          <circle key={i} cx={x} cy={238 + (i % 2) * 15} r="4" fill={["#ffd700", "#fff", "#ff69b4"][i % 3]} />
        ))}
      </svg>

      {!blown ? (
        <button
          onClick={() => {
            setBlown(true);
            playHappyBirthday();
          }}
          className="z-10 rounded-full bg-rose px-8 py-3 font-display text-lg font-bold text-background shadow-[0_0_25px_var(--rose)] transition hover:scale-105"
        >
          Blow for your present 🎂
        </button>
      ) : (
        <div className="z-10 flex flex-col items-center gap-4">
          <p className="gold-sparkle font-display text-3xl font-bold">Wish granted ✨</p>
          <button
            onClick={onNext}
            className="rounded-full bg-gradient-to-r from-rose to-accent px-8 py-3 font-display text-lg font-bold text-background shadow-[0_0_28px_var(--rose)] transition hover:scale-105"
          >
            Open bouquet →
          </button>
        </div>
      )}
    </section>
  );
}

/* ============ 5 — Bouquet whole page ============ */
function SectionBouquet({ onNext }: { onNext: () => void }) {
  return (
    <section
      className="page-section flex flex-col items-center justify-center px-4"
      style={{ background: "radial-gradient(ellipse at bottom, #3a0b4a 0%, #1a0520 70%)" }}
    >
      <h2 className="z-10 mb-4 font-script text-4xl text-rose md:text-6xl">For You, My Love 🌹</h2>

      <svg viewBox="0 0 360 420" className="z-10 h-[60vh] max-h-[520px] w-auto">
        {/* stems */}
        <path d="M180 400 Q120 280 80 180" stroke="#2d5a2d" strokeWidth="6" fill="none" />
        <path d="M180 400 Q150 280 130 150" stroke="#2d5a2d" strokeWidth="6" fill="none" />
        <path d="M180 400 Q180 280 180 130" stroke="#2d5a2d" strokeWidth="6" fill="none" />
        <path d="M180 400 Q210 280 230 150" stroke="#2d5a2d" strokeWidth="6" fill="none" />
        <path d="M180 400 Q240 280 280 180" stroke="#2d5a2d" strokeWidth="6" fill="none" />
        {/* leaves */}
        <ellipse cx="110" cy="260" rx="22" ry="9" fill="#3a7a3a" transform="rotate(-30 110 260)" />
        <ellipse cx="250" cy="260" rx="22" ry="9" fill="#3a7a3a" transform="rotate(30 250 260)" />
        <ellipse cx="150" cy="320" rx="20" ry="8" fill="#4a8a4a" transform="rotate(-20 150 320)" />
        <ellipse cx="210" cy="320" rx="20" ry="8" fill="#4a8a4a" transform="rotate(20 210 320)" />
        {/* roses */}
        <BigRose cx={80} cy={170} color="#ffb7d5" />
        <BigRose cx={130} cy={140} color="#e11d48" />
        <BigRose cx={180} cy={120} color="#ff1f7a" />
        <BigRose cx={230} cy={140} color="#ff69b4" />
        <BigRose cx={280} cy={170} color="#ffb7d5" />
        <BigRose cx={150} cy={210} color="#e11d48" />
        <BigRose cx={210} cy={210} color="#ff69b4" />
        {/* ribbon */}
        <path d="M130 370 Q180 355 230 370 L 245 410 Q 180 388 115 410 Z" fill="#ffd700" />
        <circle cx="180" cy="370" r="14" fill="#e6c200" />
        <path d="M180 370 L 150 415" stroke="#ffd700" strokeWidth="10" fill="none" />
        <path d="M180 370 L 210 415" stroke="#ffd700" strokeWidth="10" fill="none" />
      </svg>

      <p className="z-10 mt-4 max-w-xl text-center font-script text-2xl text-blush">
        A whole bouquet, because flowers fade but my love for you never will 💕
      </p>

      <PageNextButton onClick={onNext} label="Photos surprise →" />
    </section>
  );
}

function BigRose({ cx, cy, color }: { cx: number; cy: number; color: string }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="30" fill={color} />
      <circle cx={cx - 8} cy={cy - 5} r="16" fill="rgba(0,0,0,0.18)" />
      <circle cx={cx + 5} cy={cy + 3} r="12" fill="rgba(255,255,255,0.3)" />
      <circle cx={cx} cy={cy} r="8" fill="rgba(0,0,0,0.3)" />
      <circle cx={cx - 3} cy={cy - 2} r="3" fill="#fff" opacity="0.6" />
    </g>
  );
}

/* ============ 6 — Photos / Memories ============ */
function SectionPhotos({
  photos,
  onNext,
}: { photos: { url: string; caption: string }[]; onNext: () => void }) {
  const [lightbox, setLightbox] = useState<string | null>(null);
  const items = photos.length
    ? photos
    : Array.from({ length: 5 }, (_, i) => ({ url: "", caption: `Our Memory ${i + 1}` }));
  return (
    <section
      className="page-section flex flex-col items-center justify-center px-4 py-10"
      style={{ background: "linear-gradient(180deg, #1a0520 0%, #2a0a35 100%)" }}
    >
      <h2 className="z-10 mb-2 text-center font-display text-3xl text-rose md:text-5xl">
        Here is your next surprise 🎁
      </h2>
      <p className="z-10 mb-8 text-center font-script text-2xl text-blush">Our moments, frozen in time</p>

      <div className="z-10 grid max-w-5xl grid-cols-2 gap-4 sm:gap-6 md:grid-cols-5">
        {items.slice(0, 5).map((p, i) => {
          const rot = [-5, 4, -2, 5, -4][i] ?? 0;
          return (
            <button
              key={i}
              onClick={() => p.url && setLightbox(p.url)}
              className={`polaroid photo-pop-${i + 1} block`}
              style={{ "--polaroid-rotate": `${rot}deg` } as CSSProperties}
            >
              <div className="h-32 w-32 overflow-hidden bg-secondary sm:h-36 sm:w-36 md:h-40 md:w-40">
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

      <PageNextButton onClick={onNext} label="Next surprise →" />
    </section>
  );
}

/* ============ 7 — Teaser: coming up next ============ */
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

/* ============ 8 — Letter scroll: tap or scroll to unroll ============ */
function SectionLetter({
  letter,
  extra,
  name,
}: { letter: string; extra: string; name: string }) {
  const [open, setOpen] = useState(false);

  // open on wheel/scroll/touch within the section while still closed
  useEffect(() => {
    if (open) return;
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 4) {
        setOpen(true);
      }
    };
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
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied! Share the surprise 🎁");
    } catch {
      toast.error("Couldn't copy link");
    }
  };

  return (
    <section
      className="page-section flex flex-col items-center justify-center px-4 py-10"
      style={{ background: "linear-gradient(180deg, #2a0a35 0%, #1a0520 100%)" }}
    >
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-10">
        <span className="text-[24rem]">💖</span>
      </div>

      <h2 className="z-10 mb-6 font-script text-4xl text-rose md:text-6xl">A Letter for {name} 💌</h2>

      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="z-10 flex flex-col items-center gap-4"
        >
          <div className="burning-scroll px-10 py-12 text-center">
            <p className="burn-in-text font-script text-3xl text-[#3a2410]">Tap or scroll</p>
            <p className="burn-in-text font-script text-2xl text-[#5a3418]" style={{ animationDelay: "0.3s" }}>
              to open the letter ↓
            </p>
          </div>
        </button>
      ) : (
        <>
          <div className="parchment relative z-10 max-h-[60vh] w-full max-w-2xl overflow-y-auto rounded-lg px-8 py-10 animate-[fade-in_0.6s_ease-out]">
            <span className="absolute right-4 top-3 text-3xl">🪶</span>
            <p className="whitespace-pre-line font-script text-xl leading-relaxed md:text-2xl">{letter}</p>
            {extra && (
              <p className="mt-6 border-t border-[#8b6f47]/40 pt-4 font-script text-lg italic text-[#5a3418]">
                {extra}
              </p>
            )}
            <p className="mt-8 text-right font-script text-2xl text-rose">— Forever yours 💕</p>
          </div>

          <button
            onClick={share}
            className="z-10 mt-8 rounded-full bg-gradient-to-r from-rose to-accent px-8 py-3 font-display font-bold text-background shadow-lg transition hover:scale-105"
          >
            Share This Surprise 🎁
          </button>
        </>
      )}
    </section>
  );
}

function PageNextButton({ onClick, label = "Next →" }: { onClick: () => void; label?: string }) {
  return (
    <button
      onClick={onClick}
      className="z-20 mt-8 rounded-full border border-rose bg-background/60 px-6 py-3 text-sm text-rose backdrop-blur transition hover:bg-rose hover:text-background"
    >
      {label}
    </button>
  );
}
