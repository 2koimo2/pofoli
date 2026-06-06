"use client";

import { ArrowUpRight, Moon, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const EMAIL = "hello@jeonghan.design";

const cases = {
  finance: {
    category: "research" as const,
    kicker: "Fintech Onboarding",
    title: "신규 사용자의 첫 송금 여정 리디자인",
    year: "2025",
    role_short: "Lead Product Designer",
    summary:
      "복잡한 인증과 계좌 연결 단계를 사용자 의도 중심으로 재배치해 첫 송금까지의 심리적 부담을 줄인 프로젝트입니다.",
    metrics: ["가입 완료율 +28%", "문의 전환 -17%", "8주"],
    problem:
      "약관 동의, 본인 인증, 계좌 연결이 서로 다른 맥락으로 분리되어 신규 사용자가 현재 단계의 이유를 이해하기 어려웠습니다.",
    role: "사용자 인터뷰 12건과 퍼널 로그를 바탕으로 핵심 이탈 지점을 정의하고, IA 재정리, 프로토타입 테스트, 최종 UI를 리드했습니다.",
    result:
      "4단계 온보딩 구조와 단계별 안심 문구를 적용해 가입 완료율을 높이고 고객센터 문의를 줄였습니다.",
    visual: "visual-finance",
  },
  health: {
    category: "product" as const,
    kicker: "Healthcare Dashboard",
    title: "진료 운영팀을 위한 업무 대시보드",
    year: "2024",
    role_short: "Product Designer",
    summary:
      "운영자가 예약 상태, 문진 누락, 후속 안내 대상을 빠르게 판단할 수 있도록 업무 화면을 재구성했습니다.",
    metrics: ["처리시간 -34%", "오류 리포트 -22%", "10주"],
    problem:
      "진료 전후 업무가 여러 탭과 스프레드시트에 흩어져 있어 담당자가 같은 환자 상태를 반복 확인해야 했습니다.",
    role: "현장 관찰과 이해관계자 워크숍을 진행하고, 상태 모델, 대시보드 우선순위, 예외 케이스 UI를 설계했습니다.",
    result:
      "당일 처리 대상과 위험 상태가 한 화면에서 드러나도록 바꾸어 반복 확인 시간을 줄이고 인수인계를 단순화했습니다.",
    visual: "visual-health",
  },
  commerce: {
    category: "system" as const,
    kicker: "Commerce Search",
    title: "검색 결과와 필터 컴포넌트 시스템",
    year: "2024",
    role_short: "Design System Lead",
    summary:
      "모바일 검색 경험의 핵심 패턴을 디자인 토큰과 컴포넌트 상태로 정리해 여러 카테고리 화면에 재사용했습니다.",
    metrics: ["검색 전환율 +19%", "UI 제작시간 -31%", "6주"],
    problem:
      "카테고리마다 필터, 정렬, 품절 상태가 다르게 구현되어 사용자는 일관성을 잃고 팀은 매번 화면을 새로 만들었습니다.",
    role: "검색 여정 맵을 기준으로 필터 구조를 통합하고, 토큰, 컴포넌트 상태, QA 체크리스트를 디자인 시스템에 반영했습니다.",
    result:
      "탐색 패턴이 일관되어 전환율이 상승했고, 신규 카테고리 화면 제작 속도가 빨라졌습니다.",
    visual: "visual-commerce",
  },
} as const;

type CaseId = keyof typeof cases;
type Filter = "all" | "research" | "product" | "system";
type Theme = "light" | "dark";

const filterList: { label: string; value: Filter }[] = [
  { label: "All Types", value: "all" },
  { label: "UX Research", value: "research" },
  { label: "Product", value: "product" },
  { label: "UI System", value: "system" },
];

const tagLabel: Record<string, string> = {
  research: "Research",
  product: "Product",
  system: "System",
};

const projects = Object.entries(cases) as [CaseId, (typeof cases)[CaseId]][];

/* ---- Custom morphing cursor with rolling motion ---- */

type CursorShape = "square" | "circle" | "triangle";
const SHAPES: CursorShape[] = ["square", "circle", "triangle"];
const MORPH_DIST = 160;
const CURSOR_SIZE = 26;
const ROLL_DEG_PER_PX = 1.8; // rotation speed (degrees per pixel moved)
const LERP_POS = 0.14;        // position lag (lower = more lag)
const LERP_ROT = 0.10;        // rotation lag (lower = smoother easing)

function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  // Lerped position
  const targetPos = useRef({ x: -100, y: -100 });
  const currentPos = useRef({ x: -100, y: -100 });

  // Continuously accumulated rotation (never normalized, so no wrap issues)
  const targetRot = useRef(0);
  const currentRot = useRef(0);

  // Shape morphing
  const shapeIdx = useRef(0);
  const distAcc = useRef(0);
  const prevMouse = useRef({ x: 0, y: 0 });

  const [shape, setShape] = useState<CursorShape>("square");
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [isHover, setIsHover] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      const dx = e.clientX - prevMouse.current.x;
      const dy = e.clientY - prevMouse.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      targetPos.current = {
        x: e.clientX - CURSOR_SIZE / 2,
        y: e.clientY - CURSOR_SIZE / 2,
      };

      // Roll clockwise when moving right, counter-clockwise when moving left
      const dir = dx >= 0 ? 1 : -1;
      targetRot.current += dist * dir * ROLL_DEG_PER_PX;

      distAcc.current += dist;
      if (distAcc.current >= MORPH_DIST) {
        distAcc.current = 0;
        shapeIdx.current = (shapeIdx.current + 1) % SHAPES.length;
        setShape(SHAPES[shapeIdx.current]);
      }

      prevMouse.current = { x: e.clientX, y: e.clientY };
      setVisible(true);
    };

    // RAF loop: lerp position + rotation every frame
    const tick = () => {
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * LERP_POS;
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * LERP_POS;
      currentRot.current += (targetRot.current - currentRot.current) * LERP_ROT;

      if (ref.current) {
        ref.current.style.transform =
          `translate(${currentPos.current.x}px, ${currentPos.current.y}px) ` +
          `rotate(${currentRot.current}deg)`;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);
    const onOver = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      setIsHover(
        Boolean(el.closest("a, button, input, textarea, select, label, [role='button'], [tabindex]"))
      );
    };

    document.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);
    document.addEventListener("mouseover", onOver);

    return () => {
      cancelAnimationFrame(rafRef.current);
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
      document.removeEventListener("mouseover", onOver);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={ref}
      className={`cursor cursor-${shape}${visible ? " is-visible" : ""}${isHover ? " is-hover" : ""}`}
      aria-hidden="true"
    />
  );
}

export default function Home() {
  const [activeFilter, setActiveFilter] = useState<Filter>("all");
  const [selectedCase, setSelectedCase] = useState<CaseId | null>(null);
  const [theme, setTheme] = useState<Theme>("dark");
  const [form, setForm] = useState({
    title: "",
    content: "",
    name: "",
    email: "",
    company: "",
  });

  const selected = selectedCase ? cases[selectedCase] : null;
  const visible = projects.filter(
    ([, p]) => activeFilter === "all" || p.category === activeFilter
  );

  useEffect(() => {
    const stored = localStorage.getItem("theme") as Theme | null;
    const initial: Theme = stored === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("has-modal", Boolean(selectedCase));
    return () => document.body.classList.remove("has-modal");
  }, [selectedCase]);

  useEffect(() => {
    if (!selectedCase) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedCase(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedCase]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch {}
      return next;
    });
  };

  const setField = (field: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  return (
    <div className="page-layout">
      <CustomCursor />

      {/* Top bar */}
      <header className="top-bar">
        <span className="top-name">
          진정한<span className="top-name-latin"> Jeong Han</span>
        </span>
        <nav className="top-nav" aria-label="주요 메뉴">
          <a href="#work">Work</a>
          <a href={`mailto:${EMAIL}`}>Contact</a>
          <a href="https://linkedin.com" target="_blank" rel="noreferrer">
            LinkedIn <ArrowUpRight size={11} strokeWidth={2.4} aria-hidden="true" />
          </a>
        </nav>
        <div className="top-right">
          <a className="top-email" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <button
            className="theme-btn"
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "라이트 모드" : "다크 모드"}
          >
            {theme === "dark" ? (
              <Sun size={14} strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Moon size={14} strokeWidth={2.2} aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Filter row */}
      <div className="filter-row" role="group" aria-label="작업 유형 필터">
        <div className="filter-chips">
          {filterList.map((f) => (
            <button
              key={f.value}
              className={`filter-chip ${activeFilter === f.value ? "is-active" : ""}`}
              type="button"
              onClick={() => setActiveFilter(f.value)}
              aria-pressed={activeFilter === f.value}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="result-count mono" aria-live="polite">
          {visible.length} projects
        </span>
      </div>

      {/* Split layout */}
      <div className="split-layout">
        {/* Left: project grid */}
        <main className="project-area" id="work">
          <div className="project-grid">
            {visible.map(([id, project]) => (
              <button
                key={id}
                className="project-card"
                type="button"
                onClick={() => setSelectedCase(id)}
                aria-label={`${project.title} 보기`}
              >
                <div
                  className={`card-thumb visual ${project.visual}`}
                  aria-hidden="true"
                >
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className="card-body">
                  <div className="card-row">
                    <p className="card-title">{project.title}</p>
                    <span className={`card-tag tag-${project.category}`}>
                      {tagLabel[project.category]}
                    </span>
                  </div>
                  <p className="card-meta mono">
                    {project.kicker} · {project.year}
                  </p>
                  <p className="card-desc">{project.summary}</p>
                  <div className="card-metrics">
                    {project.metrics.map((m) => (
                      <span key={m}>{m}</span>
                    ))}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </main>

        {/* Right panel */}
        <aside className="right-panel">
          <div className="panel-bio">
            <p>
              진정한은 B2C 금융, 헬스케어 운영툴, 커머스 탐색 경험을 설계해 온
              UI/UX 디자이너입니다. 리서치에서 찾은 불편을 화면 구조, 문장,
              상태 설계, 디자인 시스템으로 연결하는 일을 합니다.
            </p>
          </div>

          <dl className="panel-info">
            <div>
              <dt>email.</dt>
              <dd>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </dd>
            </div>
            <div>
              <dt>location.</dt>
              <dd>Seoul, KR</dd>
            </div>
            <div>
              <dt>경력.</dt>
              <dd>6년 · 제품 디자인</dd>
            </div>
            <div>
              <dt>도메인.</dt>
              <dd>금융 · 헬스케어 · 커머스</dd>
            </div>
          </dl>

          <div className="panel-divider" />

          <div className="panel-inquiry">
            <h3>프로젝트 문의</h3>
            <form
              className="inquiry-form"
              onSubmit={(e) => {
                e.preventDefault();
                window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(form.title)}&body=${encodeURIComponent(`이름: ${form.name}\n소속: ${form.company}\n이메일: ${form.email}\n\n${form.content}`)}`;
              }}
            >
              <div className="form-field">
                <label htmlFor="f-title">프로젝트 제목</label>
                <input
                  id="f-title"
                  type="text"
                  value={form.title}
                  onChange={setField("title")}
                />
              </div>
              <div className="form-field">
                <label htmlFor="f-content">프로젝트 내용</label>
                <textarea
                  id="f-content"
                  rows={4}
                  value={form.content}
                  onChange={setField("content")}
                  placeholder="프로젝트에 대해 최대한 상세한 설명을 작성해주세요."
                />
              </div>
              <div className="form-field">
                <label htmlFor="f-name">담당자 이름</label>
                <input
                  id="f-name"
                  type="text"
                  value={form.name}
                  onChange={setField("name")}
                />
              </div>
              <div className="form-field">
                <label htmlFor="f-email">이메일</label>
                <input
                  id="f-email"
                  type="email"
                  value={form.email}
                  onChange={setField("email")}
                />
              </div>
              <div className="form-field">
                <label htmlFor="f-company">소속</label>
                <input
                  id="f-company"
                  type="text"
                  value={form.company}
                  onChange={setField("company")}
                />
              </div>
              <button type="submit" className="submit-btn">
                보내기{" "}
                <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </form>
          </div>
        </aside>
      </div>

      {/* Case dialog */}
      {selected ? (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={() => setSelectedCase(null)}
        >
          <section
            className="case-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button
              className="dialog-close"
              type="button"
              onClick={() => setSelectedCase(null)}
              aria-label="닫기"
            >
              <X size={20} strokeWidth={2.4} aria-hidden="true" />
            </button>
            <div
              className={`dialog-visual visual ${selected.visual}`}
              aria-hidden="true"
            >
              <span />
              <span />
              <span />
              <span />
            </div>
            <p className="dialog-kicker mono">
              {selected.kicker} · {selected.year} · {selected.role_short}
            </p>
            <h2 id="dialog-title">{selected.title}</h2>
            <p className="dialog-summary">{selected.summary}</p>
            <div className="dialog-metrics">
              {selected.metrics.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
            <div className="dialog-content">
              <div>
                <h3>Problem</h3>
                <p>{selected.problem}</p>
              </div>
              <div>
                <h3>Role</h3>
                <p>{selected.role}</p>
              </div>
              <div>
                <h3>Result</h3>
                <p>{selected.result}</p>
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
