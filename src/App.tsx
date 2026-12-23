import { useEffect, useRef, useState, type CSSProperties } from "react";

// Resolve files in /public using Vite's configured base path (works on GitHub Pages).
const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

type Page = "overview" | "mission" | "spacecraft" | "crew" | "research" | "reference";

const projectName = "Technology Student Association Website Design 2026-27";

const pages: { id: Page; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "mission", label: "Mission" },
  { id: "spacecraft", label: "Spacecraft" },
  { id: "crew", label: "Crew" },
  { id: "research", label: "Research" },
  { id: "reference", label: "Reference" },
];

const meta: Record<Page, { title: string; description: string }> = {
  overview: {
    title: "AURORA | Crewed Mission to Mars",
    description:
      "AURORA is a fictional concept for a mission to Mars. Explore the imaginary mission, spacecraft, crew and the questions we want to answer.",
  },
  mission: {
    title: "Mission | AURORA",
    description: "The goals, timeline and trip-length planner for AURORA-1, a fictional crewed mission to Mars.",
  },
  spacecraft: {
    title: "Spacecraft | AURORA",
    description: "Picture of the main 6 systems in the AURORA space concept with interactive learning tools.",
  },
  crew: {
    title: "Crew | AURORA",
    description: "Meet the four fictional crew members of AURORA-1 and the roles a real, succesful Mars mission would need.",
  },
  research: {
    title: "Research | AURORA",
    description: "6 open questions about Mars that the AURORA crew could answer.",
  },
  reference: {
    title: "Reference | AURORA",
    description: "Sources, image credits, copyright notes and project documents for the AURORA website.",
  },
};

const images = {
  mars: asset("images/PIA17948.jpg"),
  surface: asset("images/PIA13185~orig.jpg"),
  planet: asset("images/PIA14832.jpg"),
  overview: asset("images/PIA24127~orig.jpg"),
  spacecraft: asset("images/aurora-spacecraft.png"),
  disciplines: {
    science: asset("images/DNA.png"),
    engineering: asset("images/Cogwheel.png"),
    medicine: asset("images/Staff.png"),
    leadership: asset("images/Compass.png"),
  },
  terrain: asset("images/PIA12194~orig.jpg"),
};

const auroraVideo = asset("videos/Aurora.mp4");

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={back ? "M19 12H5m5 5-5-5 5-5" : "M5 12h14m-5-5 5 5-5 5"} />
    </svg>
  );
}

function Logo() {
  return (
    <span className="logo" aria-hidden="true">
      <img src={asset("images/Logo.png")} alt="" />
    </span>
  );
}

function TextEditor({ page }: { page: Page }) {
  const storageKey = "aurora-site-text-edits";
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);

  const getEditableElements = () =>
    Array.from(
      document.querySelectorAll<HTMLElement>(
        "h1,h2,h3,h4,h5,h6,p,b,strong,small,a,button,span,label",
      ),
    ).filter((element) => {
      if (element.closest(".text-editor-toolbar")) return false;
      if (element.children.length > 0) return false;
      return Array.from(element.childNodes).some(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
      );
    });

  const getElementKey = (element: HTMLElement) => {
    const path: number[] = [];
    let current: HTMLElement | null = element;

    while (current && current !== document.body) {
      let index = 1;
      let sibling = current.previousElementSibling;
      while (sibling) {
        if (sibling.tagName === current.tagName) index++;
        sibling = sibling.previousElementSibling;
      }
      path.unshift(index);
      current = current.parentElement;
    }

    return `${page}:${element.tagName.toLowerCase()}:${path.join(".")}`;
  };

  useEffect(() => {
    let map: Record<string, string> = {};
    try {
      map = JSON.parse(window.localStorage.getItem(storageKey) ?? "{}");
    } catch {
      map = {};
    }

    const frame = window.requestAnimationFrame(() => {
      getEditableElements().forEach((element) => {
        const value = map[getElementKey(element)];
        if (typeof value === "string") element.textContent = value;
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [page]);

  useEffect(() => {
    getEditableElements().forEach((element) => {
      element.contentEditable = editing ? "true" : "false";
      element.spellcheck = editing;
      if (editing) element.classList.add("text-editable");
      else element.classList.remove("text-editable");
    });
  }, [editing]);

  useEffect(() => {
    if (!editing) return;
    const blockNavigation = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest(".text-editor-toolbar")) return;
      if (target.closest("[contenteditable='true']")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    document.addEventListener("click", blockNavigation, true);
    return () => document.removeEventListener("click", blockNavigation, true);
  }, [editing]);

  useEffect(() => {
    const toggleToolbar = () => setOpen((current) => !current);
    window.addEventListener("aurora-toggle-text-editor", toggleToolbar);
    return () => window.removeEventListener("aurora-toggle-text-editor", toggleToolbar);
  }, []);

  const saveEdits = () => {
    let map: Record<string, string> = {};
    try {
      map = JSON.parse(window.localStorage.getItem(storageKey) ?? "{}");
    } catch {
      map = {};
    }
    getEditableElements().forEach((element) => {
      map[getElementKey(element)] = element.innerText.trim();
    });
    window.localStorage.setItem(storageKey, JSON.stringify(map));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  const resetEdits = () => {
    const savedEdits = window.localStorage.getItem(storageKey);
    if (savedEdits) {
      window.localStorage.setItem(`${storageKey}-backup`, savedEdits);
    }
    window.localStorage.removeItem(storageKey);
    window.location.reload();
  };

  const restoreEdits = () => {
    const backup = window.localStorage.getItem(`${storageKey}-backup`);
    if (!backup) return;
    window.localStorage.setItem(storageKey, backup);
    window.location.reload();
  };

  return (
    <div
      className={`text-editor-toolbar ${open ? "open" : ""}`}
      role="toolbar"
      aria-label="Text editor"
    >
      <button type="button" onClick={() => setEditing((current) => !current)}>
        {editing ? "Finish editing" : "Edit text"}
      </button>
      {editing && (
        <>
          <button type="button" onClick={saveEdits}>Save text</button>
          <button type="button" onClick={resetEdits}>Reset text</button>
        </>
      )}
      {window.localStorage.getItem(`${storageKey}-backup`) && (
        <button type="button" onClick={restoreEdits}>Restore reset text</button>
      )}
      {saved && <span>Saved</span>}
    </div>
  );
}

function SectionTitle({ title, intro }: { title: string; intro?: string }) {
  return (
    <header className="section-title">
      <h2>{title}</h2>
      {intro && <p>{intro}</p>}
    </header>
  );
}

function PageLinks({
  go,
  previous,
  next,
}: {
  go: (page: Page) => void;
  previous: { id: Page; label: string };
  next: { id: Page; label: string };
}) {
  return (
    <div className="page-links wrap">
      <button onClick={() => go(previous.id)}>
        <b>{previous.label}</b>
      </button>
      <button onClick={() => go(next.id)}>
        <b>{next.label}</b>
      </button>
    </div>
  );
}

function Overview({ go }: { go: (page: Page) => void }) {
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const [heroVideoMuted, setHeroVideoMuted] = useState(true);
  const [heroVideoVolume, setHeroVideoVolume] = useState(100);
  const facts = [
    ["01", "One Mars day", "24 h 37 min", "Called a “sol.” Close to an Earth day."],
    ["02", "Surface gravity", "3.7 m/s²", "About 38% of what you feel on Earth."],
    ["03", "Atmosphere", "95% CO₂", "Mostly carbon dioxide, so humans cannot breathe it."],
    ["04", "Width", "6,794 km", "About half the width of Earth."],
    ["05", "One Mars year", "687 days", "A little under two Earth years."],
  ];

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;

    video.muted = true;
    video.volume = 1;
    setHeroVideoMuted(true);
    video.play().catch(() => undefined);
  }, []);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.intersectionRatio < 0.5) {
          video.muted = true;
          setHeroVideoMuted(true);
        }
      },
      { threshold: [0, 0.5, 1] },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const enableHeroAudio = () => {
    const video = heroVideoRef.current;
    if (!video) return;
    video.volume = 1;
    video.play().then(() => {
      video.muted = false;
      setHeroVideoMuted(false);
    }).catch(() => {
      video.muted = true;
      setHeroVideoMuted(true);
    });
  };

  const toggleHeroMute = () => {
    const video = heroVideoRef.current;
    if (!video) return;

    if (video.muted) {
      enableHeroAudio();
      return;
    }

    video.muted = true;
    setHeroVideoMuted(true);
  };

  const changeHeroVolume = (volume: number) => {
    const video = heroVideoRef.current;
    if (!video) return;

    setHeroVideoVolume(volume);
    video.volume = volume / 100;
    if (volume === 0) {
      video.muted = true;
      setHeroVideoMuted(true);
    } else if (video.muted) {
      video.muted = false;
      setHeroVideoMuted(false);
    }
  };

  return (
    <>
      <section className="hero wrap">
        <div className="hero-copy">
          <h1>
            Almost 1 year.
            <br />
            <span>A crewed mission of 4, hoping to land on Mars.</span>
          </h1>
          <p className="hero-body">It takes a lot of work to send a crew to and from Mars. Follow AURORA as we break boundaries.</p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => go("mission")}>
              Follow the mission <Arrow />
            </button>
          </div>
          <div className="hero-film">
            <video
              ref={heroVideoRef}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              aria-label="AURORA Mars mission video"
            >
              <source src={asset("videos/Aurora.webm")} type="video/webm" />
              <source src={auroraVideo} type="video/mp4" />
              Your browser does not support embedded video.
            </video>
            <div className="hero-video-controls">
              <div className="hero-volume-slider">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={heroVideoVolume}
                  onChange={(event) => changeHeroVolume(Number(event.target.value))}
                  aria-label="Video volume"
                />
              </div>
              <button
                className="hero-video-sound"
                type="button"
                onClick={toggleHeroMute}
                aria-label={heroVideoMuted ? "Unmute video" : "Mute video"}
                title={heroVideoMuted ? "Unmute video" : "Mute video"}
              >
                {heroVideoMuted ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                    <path d="M16 9l5 6M21 9l-5 6" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                    <path d="M15 8.5c2 2 2 5 0 7M18 6c3.5 3.5 3.5 8.5 0 12" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="expertise wrap">
        <SectionTitle
          title="Mars Space Exploration Requires Many Jobs"
          intro="Science, Engineering, Medicine, and Leadership all contribute to a successful space exploration and research mission"
        />
        <div className="discipline-row">
          {[
            { name: "Science", image: images.disciplines.science },
            { name: "Engineering", image: images.disciplines.engineering },
            { name: "Medicine", image: images.disciplines.medicine },
            { name: "Leadership", image: images.disciplines.leadership },
          ].map((item) => (
            <article key={item.name}>
              <div className="discipline-symbol">
                <img src={item.image} alt="" />
              </div>
              <h3>{item.name}</h3>
            </article>
          ))}
        </div>
      </section>

      <section className="facts-section">
        <div className="wrap">
          <SectionTitle
            title="Five things to know about the destination"
            intro="Figures from the European Space Agency's Mars fact page. See the Reference page."
          />
          <div className="facts-grid">
            {facts.map(([no, label, value, note]) => (
              <article key={no}>
                <h3>{label}</h3>
                <strong>{value}</strong>
                <p>{note}</p>
              </article>
            ))}
          </div>
          <p className="source-note">
            NASA/JPL-Caltech, PIA 24127 — Perseverance and Ingenuity on Mars. NASA image record.
          </p>
        </div>
      </section>
    </>
  );
}

const timeline = [
  {
    stage: "Stage 1 · Before launch",
    title: "Prepare and wait for the window",
    text: "Earth and Mars line up well for a trip only about once every 26 months, so missions must launch in a short window.",
  },
  {
    stage: "Stage 2 · Outbound",
    title: "The long way out",
    text: "AURORA-1 can pick a faster or slower route. A NASA planning study described a fast trajectory of about 180 days. How crews stay healthy and motivated for months in microgravity is still being studied.",
  },
  {
    stage: "Stage 3 · Arrival",
    title: "Enter orbit and descend",
    text: "A lander separates and carries the crew down. Mars’s thin atmosphere gives only some braking, which makes heavy landings hard.",
  },
  {
    stage: "Stage 4 · Surface",
    title: "Work on Mars",
    text: "Crew collect samples, test equipment and check for water ice. Messages to and from Earth take many minutes, so the crew must decide many things themselves.",
  },
  {
    stage: "Stage 5 · Return",
    title: "Wait, launch, and fly home",
    text: "The trip home also depends on where Earth and Mars are in their orbits, so crews may need to stay for a long time.",
  },
  {
    stage: "Stage 6 · After landing",
    title: "Recovery and review",
    text: "Doctors check the crew, and engineers study what worked, so the next mission can be safer.",
  },
];

function Mission({ go }: { go: (page: Page) => void }) {
  return (
    <>
      <InteriorHero
        title="AURORA-1: the plan"
        text="A fictional crewed landing on Mars, made to show how a real mission would fit together."
        image={images.planet}
        imageAlt="Artist's concept of NASA's Curiosity spacecraft approaching Mars"
      />
      <section className="content-section wrap mission-goals">
        <SectionTitle title="Goals and limits" />
        <div className="number-list">
          {[
            "Land four people on Mars, let them work there, and bring them home safely.",
            "Study Mars’s rocks and ice to learn whether the planet was ever habitable.",
            "Test how people, machines and teamwork cope with long distance.",
          ].map((text) => (
            <p key={text}>{text}</p>
          ))}
          <aside>
            <b>What this project does not cover</b>
            <p>
              This is not an engineering design. There is no budget, launch date or tested hardware.
              The route and schedule are examples, not plans for a real mission.
            </p>
          </aside>
        </div>
      </section>
      <section className="timeline-section">
        <div className="wrap">
          <SectionTitle title="From launch pad to home" />
          <div className="timeline">
            {timeline.map((item) => (
              <article key={item.stage}>
                <div>
                  <small>{item.stage}</small>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <PageLinks
        go={go}
        previous={{ id: "overview", label: "Overview" }}
        next={{ id: "spacecraft", label: "Spacecraft" }}
      />
    </>
  );
}

function InteriorHero({
  title,
  text,
  image,
  imageAlt,
  theme = "dark",
}: {
  title: string;
  text: string;
  image: string;
  imageAlt: string;
  theme?: "dark" | "light";
}) {
  return (
    <section className={`interior-hero interior-hero-${theme}`}>
      <div className="wrap">
        <div>
          <h1>{title}</h1>
          <p>{text}</p>
        </div>
        {image && <img src={image} alt={imageAlt} />}
      </div>
    </section>
  );
}

const systems = [
  {
    name: "Supply module",
    lead: "Stores essential needs like food, repair parts, and water.",
    body: "Launching spacecrafts is expensive, so the crew needs to save and recycle essential items they can’t get during their journey.",
  },
  {
    name: "Crew habitat",
    lead: "Where the four people live, eat, exercise and work on the way to Mars.",
    body: "Long exposure to a weightless environment can weaken muscles and bones. To avoid this, exercise daily is key to keeping the crew healthy.",
  },
  {
    name: "Solar arrays",
    lead: "Converts sunlight into renewable energy for equipment, lights, and vitals.",
    body: "Mars is approximately 1.5 gravitational units or 1.5 times farther from the sun than Earth. This creates large dust storms and scattered debris.",
  },
  {
    name: "Radiation shelter",
    lead: "A shelter built to withstand solar storms to keep the crew safe.",
    body: "Radiation outside Earth’s field is dangerous with high exposure. Solutions are still being researched.",
  },
  {
    name: "Landing System",
    lead: "Safely directs the crew from space orbit down to the surface",
    body: "The atmosphere on Mars is thin, mostly consisting of carbon dioxide and argon. During entry to the planet, your spaceship heats up making it one of many unsolved problems of landing a spacecraft.",
  },
  {
    name: "Propulsion System",
    lead: "Launches the spacecraft out of Earth's orbit towards Mars using powerful thrusters.",
    body: "Space exploration agencies have researched multiple engine types. AURORA does not choose one, because that needs engineering analysis and testing.",
  },
];

function SpacecraftDiagram({
  active,
  jumpTo,
  positions,
  keyframe,
}: {
  active: number;
  jumpTo: (index: number) => void;
  positions: { x: number; y: number }[];
  keyframe: { zoom: number; panX: number; panY: number };
}) {
  return (
    <div
      className="ship-diagram"
      role="group"
      aria-label="A side view of a typical Mars spacecraft with six labeled systems: supply module, crew habitat, solar arrays, radiation shelter, landing system, and propulsion system. Use the numbered buttons to jump to each component's details."
    >
      <div
        className="ship-pan-composition"
        style={{
          "--anchor-x": `${positions[active].x}%`,
          "--anchor-y": `${positions[active].y}%`,
        } as CSSProperties}
      >
        <div
          className="ship-graphic"
          style={{
            transform: `translate(${keyframe.panX}%, ${keyframe.panY}%) scale(${keyframe.zoom})`,
          }}
          aria-hidden="true"
        >
          <img src={asset("images/aurora-spacecraft.png")} alt="" />
        </div>
        {systems.map((system, i) => (
          <button
            key={system.name}
            className={`ship-pin pin-${i + 1} ${active === i ? "active" : ""}`}
            style={{ left: `${positions[i].x}%`, top: `${positions[i].y}%` }}
            onClick={() => {
              jumpTo(i);
            }}
            aria-label={`View ${system.name} details`}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}

function Spacecraft({ go }: { go: (page: Page) => void }) {
  const [active, setActive] = useState(0);
  const defaultPinPositions = [
    { x: 19, y: 46 },
    { x: 34, y: 46 },
    { x: 49, y: 18 },
    { x: 67, y: 46 },
    { x: 49, y: 46 },
    { x: 84, y: 46 },
  ];
  const [positions] = useState(() => {
    const saved = window.localStorage.getItem("aurora-spacecraft-pin-positions-v3");
    if (!saved) return defaultPinPositions;
    try {
      const parsed = JSON.parse(saved) as { x: number; y: number }[];
      return parsed.length === 6 ? parsed : defaultPinPositions;
    } catch {
      return defaultPinPositions;
    }
  });

  const defaultKeyframes = [
    { zoom: 2.35, panX: 95, panY: 0 },
    { zoom: 2.45, panX: 38, panY: 0 },
    { zoom: 2.5, panX: -7, panY: 38 },
    { zoom: 2.9, panX: -3, panY: 0 },
    { zoom: 2.1, panX: -59, panY: 0 },
    { zoom: 2.6, panX: -86, panY: 28 },
  ];
  const [keyframes, setKeyframes] = useState(() => {
    const saved = window.localStorage.getItem("aurora-spacecraft-keyframes-v1");
    if (!saved) return defaultKeyframes;
    try {
      const parsed = JSON.parse(saved) as typeof defaultKeyframes;
      return parsed.length === 6 ? parsed : defaultKeyframes;
    } catch {
      return defaultKeyframes;
    }
  });
  const [keyframeProgress, setKeyframeProgress] = useState(0);

  useEffect(() => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-system-card]"));
    if (!cards.length) return;

    let frame = 0;
    const updateActiveCard = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const activationLine = window.innerHeight * 0.45;
        const centers = cards.map((card) => {
          const rect = card.getBoundingClientRect();
          return rect.top + rect.height / 2;
        });
        let progress = 0;
        if (activationLine <= centers[0]) {
          progress = 0;
        } else if (activationLine >= centers[centers.length - 1]) {
          progress = centers.length - 1;
        } else {
          for (let index = 0; index < centers.length - 1; index += 1) {
            if (activationLine >= centers[index] && activationLine <= centers[index + 1]) {
              const span = centers[index + 1] - centers[index];
              const amount = span === 0 ? 0 : (activationLine - centers[index]) / span;
              const eased = amount * amount * (3 - 2 * amount);
              progress = index + eased;
              break;
            }
          }
        }
        const detectedIndex = Math.round(progress);
        setKeyframeProgress(progress);
        setActive((current) => (current === detectedIndex ? current : detectedIndex));
      });
    };

    window.addEventListener("scroll", updateActiveCard, { passive: true });
    window.addEventListener("resize", updateActiveCard);
    updateActiveCard();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateActiveCard);
      window.removeEventListener("resize", updateActiveCard);
    };
  }, []);

  useEffect(() => {
    const section = document.querySelector<HTMLElement>(".systems-section");
    if (!section) return;

    const updateMode = () => {
      const rect = section.getBoundingClientRect();
      const start = window.innerHeight * 0.78;
      const end = window.innerHeight * 0.18;
      const progress = Math.max(
        0,
        Math.min(1, (start - rect.top) / (start - end)),
      );
      const percent = `${Math.round(progress * 100)}%`;
      section.style.setProperty("--systems-progress", percent);

      const mainContent = document.getElementById("main-content");
      mainContent?.classList.add("spacecraft-scroll-mode");
      mainContent?.style.setProperty("--systems-progress", percent);
    };

    updateMode();
    window.addEventListener("scroll", updateMode, { passive: true });
    window.addEventListener("resize", updateMode);
    return () => {
      window.removeEventListener("scroll", updateMode);
      window.removeEventListener("resize", updateMode);
      document
        .getElementById("main-content")
        ?.classList.remove("spacecraft-scroll-mode");
    };
  }, []);

  const fromIndex = Math.floor(keyframeProgress);
  const toIndex = Math.min(keyframes.length - 1, fromIndex + 1);
  const blend = keyframeProgress - fromIndex;
  const smoothKeyframe = {
    zoom: keyframes[fromIndex].zoom + (keyframes[toIndex].zoom - keyframes[fromIndex].zoom) * blend,
    panX: keyframes[fromIndex].panX + (keyframes[toIndex].panX - keyframes[fromIndex].panX) * blend,
    panY: keyframes[fromIndex].panY + (keyframes[toIndex].panY - keyframes[fromIndex].panY) * blend,
  };

  return (
    <>
      <InteriorHero
        title="Connected systems, distinct roles"
        text="A human Mars mission would depend on reliable transportation, life support, communications, surface systems and a return capability. This concept explores those roles without specifying a real vehicle."
        image=""
        imageAlt=""
        theme="light"
      />
      <section className="systems-section">
        <SectionTitle
          title="Spacecraft Components"
          intro="A rough sketch, not to scale or an engineering design."
        />
        <div className="spacecraft-explorer">
          <SpacecraftDiagram
            active={active}
            positions={positions}
            keyframe={smoothKeyframe}
            jumpTo={(index) => {
              setActive(index);
              document
                .getElementById(`spacecraft-system-${index + 1}`)
                ?.scrollIntoView({ behavior: "smooth", block: "center" });
            }}
          />
          <div className="system-card-grid">
            {systems.map((system, i) => (
              <article
                key={system.name}
                className={`system-card${active === i ? " active" : ""}`}
                id={`spacecraft-system-${i + 1}`}
                data-system-card={i}
              >
                <h3>{system.name}</h3>
                <strong>{system.lead}</strong>
                <p>{system.body}</p>
              </article>
            ))}
          </div>
        </div>
        <p className="source-note">
          AURORA spacecraft concept illustration. Used as a visual reference for this fictional
          mission.
        </p>
      </section>
      <PageLinks
        go={go}
        previous={{ id: "mission", label: "Mission" }}
        next={{ id: "crew", label: "Crew" }}
      />
    </>
  );
}

const crew = [
  {
    name: "Njeri Mwangi",
    role: "Commander",
    origin: "Nairobi, Kenya",
    bio: "Black Female Commander. Born in Nairobi, Kenya and immigrated to the United States to teach chemistry at Princeton University. Soon went to work on the Artemis Vl mission, then helped test multiple Mars environments and probes, to later get promoted to the Aurora space exploration program.",
  },
  {
    name: "Hiroto Yamazaki",
    role: "Doctor & Scientist",
    origin: "Hiroshima, Japan",
    bio: "Japanese Male Doctor and Scientist. Born in Hiroshima Japan, he studied sports medicine at the University of Tokyo, where he also learnt English. Eventually the Aurora space exploration program recruited him.",
  },
  {
    name: "Gonzales Lacasa",
    role: "Pilot",
    origin: "Mexico City, Mexico",
    bio: "Mexican Pilot. He was Born in Mexico City, Mexico. When he turned 14, his parents immigrated to the United States for better job opportunities. He got very interested in his fathers passion about the sky, and birds. He studied aerospace piloting for years to later apply for the US Air Force. He made it in and once he got too old to fly these types of jets, he applied for AURORA and got accepted to later become a pilot for Aurora.",
  },
  {
    name: "Logan Smith",
    role: "Flight Engineer",
    origin: "Burlington, Vermont",
    bio: "Flight Engineer. Logan was born in Burlington, Vermont. He had great interest in mechanics, and generally how things work, from a very young age. When he entered the portal for a flight mechanics camp through his middle school, he discovered his strengths and was off to the races.",
  },
];

function OriginEmblem({ index }: { index: number }) {
  const flags = [
    { src: asset("images/flags/Flag_of_Kenya.svg"), label: "Kenya flag" },
    { src: asset("images/flags/Flag_of_Japan.svg"), label: "Japan flag" },
    { src: asset("images/flags/Flag_of_Mexico.svg"), label: "Mexico flag" },
    { src: asset("images/flags/Flag_of_the_United_States.svg"), label: "United States flag" },
  ];
  const flag = flags[index];

  return (
    <div
      className={`crew-avatar avatar-${index + 1}${index === 1 ? " japan-avatar" : ""}${index === 2 ? " mexico-avatar" : ""}${index === 3 ? " usa-avatar" : ""}`}
    >
      <img src={flag.src} alt={flag.label} />
    </div>
  );
}

function Crew({ go }: { go: (page: Page) => void }) {
  return (
    <>
      <InteriorHero
        title="The four who would go"
        text="Real expeditions succeed because the people and machines work together with little mistakes. These crew members are not real. However each one stands for a skill set this type of mission would need."
        image={images.terrain}
        imageAlt="Layered Martian terrain in NASA image PIA 12194"
      />
      <section className="crew-section wrap">
        <SectionTitle title="Several Skill Sets Are Required." />
        <div className="crew-grid">
          {crew.map((person, i) => (
            <article key={person.name}>
              <OriginEmblem index={i} />
              <div className="crew-id">
                <b>{person.role}</b>
              </div>
              <h3>{person.name}</h3>
              <small>{person.origin}</small>
              <p>{person.bio}</p>
            </article>
          ))}
        </div>
      </section>
      <div className="wrap">
        <p className="source-note">
          NASA image PIA 12194 — Layered Martian terrain. This is a real Mars image, not a portrait
          of AURORA’s fictional crew. See the Reference page for the image record.
        </p>
      </div>
      <PageLinks
        go={go}
        previous={{ id: "spacecraft", label: "Spacecraft" }}
        next={{ id: "research", label: "Research" }}
      />
    </>
  );
}

const researchQuestions = [
  [
    "What equipment is needed for Mars exploration?",
    "What systems and equipment would be necessary for Mars surface operations, and what measurements would they provide?",
  ],
  [
    "What life-forms have been discovered on Mars?",
    "What effect do these life forms have on the actual planet and atmosphere around it?",
  ],
  [
    "How should Martian sites be managed?",
    "What routines and procedures could countries do to make a safer trip?",
  ],
];

function Research({ go }: { go: (page: Page) => void }) {
  return (
    <>
      <InteriorHero
        title="What we still want to know"
        text="Mars still has unsolved mysteries. Here are a few questions worth investigating."
        image={images.surface}
        imageAlt="Patterned Martian terrain in NASA image PIA 13185"
      />
      <section className="research-section wrap">
        <SectionTitle title="Open questions" />
        <div className="question-list">
          {researchQuestions.map(([title, text]) => (
            <article key={title}>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="source-note">
          NASA image PIA 13185 — Patterned Martian terrain. See the Reference page for the image
          record.
        </p>
      </section>
      <section className="research-principles">
        <div className="wrap principles-grid">
          <article>
            <h3>Data Should Be Available For Review</h3>
            <p>
              Clear reporting makes it easy to access data about mission strategy, cost, limitations, and results. Public findings and international cooperation are also careful considerations.
            </p>
            <small>AURORA is a fictional educational concept. It is not an agency, active mission, or launch schedule.</small>
          </article>
          <article>
            <h3>Research Beyond Earth Has Its Limits</h3>
            <p>
              Work on science, life support, medicine, and materials may inform research on Earth. Although this does not translate into direct benefits.
            </p>
            <small>Space Exploration involves dangerous risks and heavy costs. Future goals on exploration should be decided on science goals, public opinion, crew safety, and cost.</small>
          </article>
        </div>
      </section>
      <div className="wrap source-cta">
        <button onClick={() => go("reference")}>
          Our sources <Arrow />
        </button>
      </div>
      <PageLinks
        go={go}
        previous={{ id: "crew", label: "Crew" }}
        next={{ id: "reference", label: "Reference" }}
      />
    </>
  );
}

function Reference({ go }: { go: (page: Page) => void }) {
  return (
    <>
      <InteriorHero
        title="Reference"
        text="Where our facts came from, what is original to this project, and the required TSA documents."
        image={images.mars}
        imageAlt="Curiosity's view of rows of rocks and Mount Sharp on Mars"
      />
      <section className="reference-section wrap">
        <div className="reference-block">
          <h2>Required documents</h2>
          <p>
            <a href={asset("Student-Copyright-Checklist.pdf")} target="_blank" rel="noreferrer">
              Student Copyright Checklist (PDF)
            </a>
          </p>
          <p>
            <a href={asset("Work-Log.pdf")} target="_blank" rel="noreferrer">
              Work Log (PDF)
            </a>
          </p>
        </div>
        <div className="reference-block">
          <h2>Sources for facts</h2>
          <p>
            Facts are written in our own words. No text was copied from these pages.
          </p>
          <article>
            <a
              href="https://www.esa.int/articles/about-us/directorates/science/mars-express/facts-about-mars"
              target="_blank"
              rel="noreferrer"
            >
              European Space Agency. “Facts about Mars.” Mars Express.
            </a>
            <p>
              Used for: length of a sol (24 h 37 min), surface gravity (3.711 m/s²), atmosphere
              (95.32% carbon dioxide), diameter (6,794 km) and orbital period (687 Earth days). The
              “about 38% of Earth’s gravity” figure is our calculation: 3.711 divided by 9.81. URL:
              https://www.esa.int/articles/about-us/directorates/science/mars-express/facts-about-mars.
              Accessed 18 Nov. 2026.
            </p>
          </article>
          <article>
            <a href="https://science.nasa.gov/mars/facts/" target="_blank" rel="noreferrer">
              NASA. “Mars Facts.” NASA Science.
            </a>
            <p>
              Used for: evidence of Mars’s warmer, wetter past; the search for ancient life; average
              distance from the Sun; day and year lengths; and Mars’s moons. URL:
              https://science.nasa.gov/mars/facts/. Accessed 18 Nov. 2026.
            </p>
          </article>
          <article>
            <a
              href="https://nssdc.gsfc.nasa.gov/planetary/mars/marslaun.html"
              target="_blank"
              rel="noreferrer"
            >
              NASA Space Science Data Coordinated Archive. “A Crewed Mission to Mars.”
            </a>
            <p>
              Used for historical mission-planning context, including launch opportunities about
              every 26 months. The page describes a reference concept, not a current NASA mission.
              URL: https://nssdc.gsfc.nasa.gov/planetary/mars/marslaun.html. Accessed 18 Nov. 2026.
            </p>
          </article>
        </div>
        <div className="reference-block">
          <h2>Source and rights</h2>
          <div className="credit-table">
            <div className="table-head">
              <span>Item</span>
              <span>Where used</span>
              <span>Source and rights</span>
            </div>
            {[
              [
                "Spacecraft diagram",
                "Spacecraft",
                "Charcoal Spaceship! original PNG illustration. A concept drawing, not a real design.",
              ],
              ["Crew icons", "Crew", "Country flag SVGs sourced from Wikimedia Commons."],
              [
                "Fonts",
                "All pages",
                "Michroma, Archivo Narrow and DM Sans. Licensed for use under the SIL Open Font License.",
              ],
              [
                "Martian Landscape With Rock Rows and Mount Sharp (Stereo), PIA 17948",
                "Reference",
                "NASA/JPL-Caltech. NASA image record.",
                "https://images.nasa.gov/details/PIA17948",
              ],
              [
                "Perseverance and Ingenuity on Mars, PIA 24127",
                "Overview",
                "NASA/JPL-Caltech. NASA image record.",
                "https://images.nasa.gov/details/PIA24127",
              ],
              [
                "Layered Martian Terrain, PIA 12194",
                "Crew",
                "NASA. NASA image record.",
                "https://images.nasa.gov/details/PIA12194",
              ],
              [
                "Patterned Martian Terrain, PIA 13185",
                "Research",
                "NASA. NASA image record.",
                "https://images.nasa.gov/details/PIA13185",
              ],
              [
                "Curiosity Approaching Mars, Artist’s Concept, PIA 14832",
                "Mission",
                "NASA/JPL-Caltech. NASA image record.",
                "https://images.nasa.gov/details/PIA14832",
              ],
              [
                "AURORA mission video",
                "Overview",
                "Original project MP4/WebM video with synchronized WAV audio. Media and audio rights must be confirmed and documented in the Student Copyright Checklist.",
              ],
            ].map((row) => (
              <div key={row[0]}>
                <span>{row[0]}</span>
                <span>{row[1]}</span>
                <span>
                  {row[2]}
                  {row[3] && (
                    <>
                      {" "}
                      <a href={row[3]} target="_blank" rel="noreferrer">
                        View image record
                      </a>
                    </>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="reference-block">
          <h2>Project notes</h2>
          <p>
            The site uses React, Vite, TypeScript and CSS. It does not use a prebuilt template or theme. NASA archive images and original local assets are used directly from project files. It collects no personal information.
          </p>
          <p>
            Technology Student Association Website Design 2026-27 presents AURORA as a fictional
            educational concept. It is not endorsed by NASA, ESA or any other agency.
          </p>
        </div>
      </section>
      <PageLinks
        go={go}
        previous={{ id: "research", label: "Research" }}
        next={{ id: "overview", label: "Back to Overview" }}
      />
    </>
  );
}

function App() {
  const [page, setPage] = useState<Page>(() => {
    const hash = window.location.hash.slice(1) as Page;
    return pages.some((item) => item.id === hash) ? hash : "overview";
  });
  const [menuOpen, setMenuOpen] = useState(false);

  const go = (next: Page) => {
    setPage(next);
    setMenuOpen(false);
    window.history.pushState(null, "", `#${next}`);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  useEffect(() => {
    document.title = meta[page].title;
    let description = document.querySelector('meta[name="description"]');
    if (!description) {
      description = document.createElement("meta");
      description.setAttribute("name", "description");
      document.head.appendChild(description);
    }
    description.setAttribute("content", meta[page].description);
  }, [page]);

  useEffect(() => {
    const onBack = () => {
      const hash = window.location.hash.slice(1) as Page;
      if (hash === "main-content") return;
      setPage(pages.some((item) => item.id === hash) ? hash : "overview");
      setMenuOpen(false);
    };
    window.addEventListener("popstate", onBack);
    window.addEventListener("hashchange", onBack);
    return () => {
      window.removeEventListener("popstate", onBack);
      window.removeEventListener("hashchange", onBack);
    };
  }, []);

  const content = (() => {
    switch (page) {
      case "mission":
        return <Mission go={go} />;
      case "spacecraft":
        return <Spacecraft go={go} />;
      case "crew":
        return <Crew go={go} />;
      case "research":
        return <Research go={go} />;
      case "reference":
        return <Reference go={go} />;
      default:
        return <Overview go={go} />;
    }
  })();

  return (
    <main>
      <TextEditor page={page} />
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById("main-content");
          main?.scrollIntoView();
          main?.focus();
        }}
      >
        Skip to main content
      </a>
      <header className="site-header">
        <div className="header-inner">
          <button className="brand" onClick={() => go("overview")} aria-label="AURORA overview">
            <Logo />
            <span>AURORA</span>
          </button>
          <nav
            id="primary-navigation"
            className={menuOpen ? "open" : ""}
            aria-label="Primary navigation"
          >
            {pages
              .filter((item) => item.id !== "overview")
              .map((item) => (
                <button
                  key={item.id}
                  className={page === item.id ? "active" : ""}
                  onClick={() => go(item.id)}
                >
                  {item.label}
                </button>
              ))}
          </nav>
          <button
            className="menu-button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
          >
            Menu <span>{menuOpen ? "×" : "+"}</span>
          </button>
        </div>
      </header>
      <div id="main-content" key={page} className="page-enter" tabIndex={-1}>
        {content}
      </div>
      <footer>
        <div className="wrap footer-grid">
          <div className="footer-brand">
            <Logo />
            <span>AURORA</span>
            <button
              className="secret-editor-trigger"
              type="button"
              aria-label="Open text editor"
              title=""
              onClick={() =>
                window.dispatchEvent(new CustomEvent("aurora-toggle-text-editor"))
              }
            />
          </div>
          <p>
            AURORA is a fictional (Technology Student Association) project about Mars exploration, not a real mission or spacecraft program.
          </p>
          <div>
            <span>Technology Student Association</span>
            <b>AURORA</b>
          </div>
          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            Back to top ↑
          </button>
        </div>
      </footer>
    </main>
  );
}

export default App;
