"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import { gsap } from "gsap";
import { ArrowDownUp, ChartPie, Download, ShieldCheck, Sparkles, WalletCards } from "lucide-react";

import { cn } from "@/lib/utils";

type BentoCard = {
  title: string;
  description: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  stat: string;
};

export interface MagicBentoProps {
  textAutoHide?: boolean;
  enableStars?: boolean;
  enableSpotlight?: boolean;
  enableBorderGlow?: boolean;
  disableAnimations?: boolean;
  spotlightRadius?: number;
  particleCount?: number;
  enableTilt?: boolean;
  glowColor?: string;
  clickEffect?: boolean;
  enableMagnetism?: boolean;
  className?: string;
}

const DEFAULT_PARTICLE_COUNT = 10;
const DEFAULT_SPOTLIGHT_RADIUS = 280;
const DEFAULT_GLOW_COLOR = "139, 92, 246";
const MOBILE_BREAKPOINT = 768;

const cards: BentoCard[] = [
  {
    title: "Monthly control",
    description: "Compare total spending against category budgets before the month slips away.",
    label: "Budgets",
    icon: WalletCards,
    stat: "80% alerts"
  },
  {
    title: "Category map",
    description: "See where money went with a live pie chart grouped by your own categories.",
    label: "Charts",
    icon: ChartPie,
    stat: "7 defaults"
  },
  {
    title: "Private ledger",
    description: "Every query is scoped to the signed-in user, from dashboard cards to CSV exports.",
    label: "Auth",
    icon: ShieldCheck,
    stat: "User scoped"
  },
  {
    title: "Fast edits",
    description: "Add, correct, filter, and delete expenses without leaving the working surface.",
    label: "Workflow",
    icon: ArrowDownUp,
    stat: "CRUD ready"
  },
  {
    title: "Filtered export",
    description: "Download the exact rows you filtered by date, category, and amount range.",
    label: "CSV",
    icon: Download,
    stat: "Clean rows"
  },
  {
    title: "Neon backed",
    description: "Prisma and PostgreSQL keep the tracker deployable on Vercel without local state.",
    label: "Stack",
    icon: Sparkles,
    stat: "Vercel ready"
  }
];

function createParticle(x: number, y: number, color: string) {
  const particle = document.createElement("div");
  particle.className = "pointer-events-none absolute z-30 h-1 w-1 rounded-full";
  particle.style.cssText = `left:${x}px;top:${y}px;background:rgba(${color},1);box-shadow:0 0 10px rgba(${color},0.8);`;
  return particle;
}

function ParticleCard({
  children,
  className,
  disableAnimations,
  particleCount,
  glowColor,
  enableTilt,
  clickEffect,
  enableMagnetism
}: {
  children: React.ReactNode;
  className?: string;
  disableAnimations: boolean;
  particleCount: number;
  glowColor: string;
  enableTilt: boolean;
  clickEffect: boolean;
  enableMagnetism: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<HTMLDivElement[]>([]);
  const timeoutsRef = useRef<number[]>([]);
  const hoveredRef = useRef(false);
  const magnetTweenRef = useRef<gsap.core.Tween | null>(null);

  const clearParticles = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    magnetTweenRef.current?.kill();
    particlesRef.current.forEach((particle) => {
      gsap.to(particle, {
        scale: 0,
        opacity: 0,
        duration: 0.28,
        ease: "power2.in",
        onComplete: () => particle.remove()
      });
    });
    particlesRef.current = [];
  }, []);

  const animateParticles = useCallback(() => {
    const card = cardRef.current;
    if (!card || !hoveredRef.current) return;
    const { width, height } = card.getBoundingClientRect();

    for (let index = 0; index < particleCount; index += 1) {
      const timeoutId = window.setTimeout(() => {
        if (!hoveredRef.current || !cardRef.current) return;
        const particle = createParticle(Math.random() * width, Math.random() * height, glowColor);
        cardRef.current.appendChild(particle);
        particlesRef.current.push(particle);
        gsap.fromTo(particle, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: "back.out(1.8)" });
        gsap.to(particle, {
          x: (Math.random() - 0.5) * 90,
          y: (Math.random() - 0.5) * 90,
          duration: 1.6 + Math.random() * 1.5,
          ease: "none",
          repeat: -1,
          yoyo: true
        });
      }, index * 85);
      timeoutsRef.current.push(timeoutId);
    }
  }, [glowColor, particleCount]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || disableAnimations) return;

    const onEnter = () => {
      hoveredRef.current = true;
      animateParticles();
    };

    const onLeave = () => {
      hoveredRef.current = false;
      clearParticles();
      gsap.to(card, { rotateX: 0, rotateY: 0, x: 0, y: 0, duration: 0.45, ease: "power3.out" });
    };

    const onMove = (event: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      if (enableTilt) {
        gsap.to(card, {
          rotateX: ((y - centerY) / centerY) * -6,
          rotateY: ((x - centerX) / centerX) * 6,
          transformPerspective: 1000,
          duration: 0.16,
          ease: "power2.out"
        });
      }

      if (enableMagnetism) {
        magnetTweenRef.current = gsap.to(card, {
          x: (x - centerX) * 0.035,
          y: (y - centerY) * 0.035,
          duration: 0.35,
          ease: "power3.out"
        });
      }
    };

    const onClick = (event: MouseEvent) => {
      if (!clickEffect) return;
      const rect = card.getBoundingClientRect();
      const ripple = document.createElement("div");
      ripple.className = "pointer-events-none absolute z-40 h-2.5 w-2.5 rounded-full";
      ripple.style.cssText = `left:${event.clientX - rect.left}px;top:${event.clientY - rect.top}px;background:rgba(${glowColor},0.4);`;
      card.appendChild(ripple);
      gsap.fromTo(ripple, { scale: 0, opacity: 1 }, { scale: 55, opacity: 0, duration: 0.75, ease: "power2.out", onComplete: () => ripple.remove() });
    };

    card.addEventListener("mouseenter", onEnter);
    card.addEventListener("mouseleave", onLeave);
    card.addEventListener("mousemove", onMove);
    card.addEventListener("click", onClick);

    return () => {
      card.removeEventListener("mouseenter", onEnter);
      card.removeEventListener("mouseleave", onLeave);
      card.removeEventListener("mousemove", onMove);
      card.removeEventListener("click", onClick);
      clearParticles();
    };
  }, [animateParticles, clearParticles, clickEffect, disableAnimations, enableMagnetism, enableTilt, glowColor]);

  return (
    <div ref={cardRef} className={className}>
      {children}
    </div>
  );
}

export function MagicBento({
  textAutoHide = true,
  enableStars = true,
  enableSpotlight = true,
  enableBorderGlow = true,
  disableAnimations = false,
  spotlightRadius = DEFAULT_SPOTLIGHT_RADIUS,
  particleCount = DEFAULT_PARTICLE_COUNT,
  enableTilt = true,
  glowColor = DEFAULT_GLOW_COLOR,
  clickEffect = true,
  enableMagnetism = true,
  className
}: MagicBentoProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= MOBILE_BREAKPOINT);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const shouldDisableAnimations = disableAnimations || isMobile;

  useEffect(() => {
    if (!enableSpotlight || shouldDisableAnimations) return;

    const onMouseMove = (event: MouseEvent) => {
      if (!gridRef.current) return;
      gridRef.current.querySelectorAll<HTMLElement>(".synapse-bento-card").forEach((card) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
        card.style.setProperty("--spotlight-radius", `${spotlightRadius}px`);
        card.style.setProperty("--glow-color", `rgba(${glowColor},0.16)`);
      });
    };

    window.addEventListener("mousemove", onMouseMove);
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, [enableSpotlight, glowColor, shouldDisableAnimations, spotlightRadius]);

  return (
    <div ref={gridRef} className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[210px_210px]", className)}>
      {cards.map((card, index) => {
        const Icon = card.icon;
        const content = (
          <div className="relative z-10 flex h-full flex-col justify-between p-6">
            {enableSpotlight ? <div className="synapse-spotlight" /> : null}
            {enableBorderGlow ? <div className="synapse-border-glow" /> : null}
            <div>
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-violet-200 transition-transform duration-500 ease-synapse group-hover:rotate-3 group-hover:scale-110">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/70">{card.stat}</span>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-violet-300/75">{card.label}</p>
              <h3 className="mt-3 font-serif text-2xl font-normal tracking-tight text-white">{card.title}</h3>
            </div>
            <p className={cn("mt-8 text-sm leading-6 text-neutral-400", textAutoHide && "line-clamp-2")}>{card.description}</p>
          </div>
        );

        const cardClass = cn(
          "synapse-bento-card group relative min-h-[210px] overflow-hidden rounded-[28px] border border-white/5 bg-white/[0.025] transition-all duration-700 ease-synapse hover:-translate-y-3 hover:border-violet-400/40 hover:bg-white/[0.045] hover:shadow-[0_0_28px_-14px_rgba(139,92,246,0.8)]",
          index === 0 && "lg:col-span-2",
          index === 2 && "lg:row-span-2",
          index === 4 && "lg:col-span-2"
        );

        if (!enableStars) {
          return (
            <div key={card.title} className={cardClass}>
              {content}
            </div>
          );
        }

        return (
          <ParticleCard
            key={card.title}
            className={cardClass}
            particleCount={particleCount}
            glowColor={glowColor}
            enableTilt={enableTilt}
            enableMagnetism={enableMagnetism}
            clickEffect={clickEffect}
            disableAnimations={shouldDisableAnimations}
          >
            {content}
          </ParticleCard>
        );
      })}
    </div>
  );
}
