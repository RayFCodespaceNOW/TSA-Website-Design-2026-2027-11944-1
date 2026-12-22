import { useEffect, useState } from "react";

type Page = "overview" | "mission" | "spacecraft" | "crew" | "research" | "community" | "reference";

const projectName = "Technology Student Association Website Design 2026-27";

const pages: { id: Page; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "mission", label: "Mission" },
  { id: "spacecraft", label: "Spacecraft" },
  { id: "crew", label: "Crew" },
  { id: "research", label: "Research" },
  { id: "community", label: "Community" },
  { id: "reference", label: "Reference" },
];

const meta: Record<Page, { title: string; description: string }> = {
  overview: {
    title: projectName,
    description:
      "AURORA is a fictional concept for a mission to Mars. Explore the imaginary mission, spacecraft, crew and the questions we want to answer.",
  },
  mission: {
    title: `Mission | ${projectName}`,
    description: "The goals and timeline for AURORA-1, a fictional crewed mission to Mars.",
  },
  spacecraft: {
    title: `Spacecraft | ${projectName}`,
    description:
      "Explore the six main systems of the AURORA spacecraft concept through interactive tools.",
  },
  crew: {
    title: `Crew | ${projectName}`,
    description:
      "Meet the four fictional AURORA-1 crew members and the roles a successful Mars mission would need.",
  },
  research: {
    title: `Research | ${projectName}`,
    description: "Explore six open questions about Mars that the AURORA crew could investigate.",
  },
  community: {
    title: `Community | ${projectName}`,
    description:
      "Sample classroom projects that bring Mars exploration to school communities and encourage younger generations to take part.",
  },
  reference: {
    title: `Reference | ${projectName}`,
    description:
      "Fact sources, image credits and project information for Technology Student Association Website Design 2026-27.",
  },
};

const images = {
  mars: "/images/PIA17948.jpg",
  surface: "/images/PIA13185~orig.jpg",
  planet: "/images/PIA14832.jpg",
  overview: "/images/PIA24127~orig.jpg",
  spacecraft: "/images/aurora-spacecraft.png",
  disciplines: {
    science: "/images/DNA.png",
    engineering: "/images/Cogwheel.png",
    medicine: "/images/Staff.png",
    leadership: "/images/Compass.png",
  },
  terrain: "/images/PIA12194~orig.jpg",
  community: "/images/PIA20602.jpg",
};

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
      <img src="/images/Logo.png" alt="" />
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
    window.localStorage.removeItem(storageKey);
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
  const facts = [
    ["01", "One Mars day", "24 h 37 min", "Called a “sol.” Close to an Earth day."],
    ["02", "Surface gravity", "3.7 m/s²", "About 38% of what you feel on Earth."],
    ["03", "Atmosphere", "95% CO₂", "Mostly carbon dioxide, so humans cannot breathe it."],
    ["04", "Width", "6,794 km", "About half the width of Earth."],
    ["05", "One Mars year", "687 days", "A little under two Earth years."],
  ];

  return (
    <>
      <section className="hero wrap">
        <div className="hero-copy">
          <h1>
            Four people, one planet,
            <br />
            <span>hundreds of days from home.</span>
          </h1>
          <p className="hero-body">A fictional crewed mission to Mars.</p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => go("mission")}>
              Explore the mission <Arrow />
            </button>
          </div>
        </div>
        <div className="hero-visual">
          <img
            src={images.overview}
            alt="NASA's Perseverance rover and Ingenuity helicopter on Mars"
          />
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
        <SectionTitle title="What we try to do" />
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
    body: "Mars is approximately 1.5 times farther from the Sun than Earth. This creates large dust storms and scattered debris.",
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
}: {
  active: number;
  jumpTo: (index: number) => void;
  positions: { x: number; y: number }[];
}) {
  const rise = [
    "ship-rise-0",
    "ship-rise-1",
    "ship-rise-2",
    "ship-rise-3",
    "ship-rise-4",
    "ship-rise-5",
  ][active];

  return (
    <div
      className="ship-diagram"
      role="group"
      aria-label="A side view of a typical Mars spacecraft with six labeled systems: supply module, crew habitat, solar arrays, radiation shelter, landing system, and propulsion system. Use the numbered buttons to jump to each component's details."
    >
      <div className={`ship-pan-composition ${rise}`}>
        <div className="ship-graphic" aria-hidden="true">
          <img src="/images/aurora-spacecraft.png" alt="" />
        </div>
        {systems.map((system, i) => (
          <button
            key={system.name}
            className={`ship-pin pin-${i + 1} ${active === i ? "active" : ""}`}
            style={{ left: `${positions[i].x}%`, top: `${positions[i].y}%` }}
            onClick={() => jumpTo(i)}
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
    { x: 12, y: 20 },
    { x: 28, y: 28 },
    { x: 48, y: 20 },
    { x: 66, y: 42 },
    { x: 34, y: 68 },
    { x: 58, y: 72 },
  ];
  const [positions, setPositions] = useState(() => {
    const saved = window.localStorage.getItem("aurora-spacecraft-pin-positions");
    if (!saved) return defaultPinPositions;
    try {
      const parsed = JSON.parse(saved) as { x: number; y: number }[];
      return parsed.length === 6 ? parsed : defaultPinPositions;
    } catch {
      return defaultPinPositions;
    }
  });

  useEffect(() => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-system-card]"));
    if (!cards.length) return;

    let frame = 0;
    let heldIndex = 0;
    let holdStarted = 0;
    const updateActiveCard = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const activationLine = window.innerHeight * 0.45;
        const cardAtActivationLine = cards.find((card) => {
          const { top, bottom } = card.getBoundingClientRect();
          return top <= activationLine && bottom > activationLine;
        });
        const passed = cards.filter((card) => card.getBoundingClientRect().top <= activationLine);
        const activeCard = cardAtActivationLine ?? passed[passed.length - 1] ?? cards[0];
        const detectedIndex = Number(activeCard.dataset.systemCard);
        const now = performance.now();

        if (detectedIndex !== heldIndex) {
          holdStarted = now;
          heldIndex = detectedIndex;
          return;
        }

        if (now - holdStarted < 220) return;
        const nextIndex = heldIndex;

        setActive((current) => (current === nextIndex ? current : nextIndex));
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
          title="Six systems. One mission."
          intro="A rough sketch, not to scale or an engineering design."
        />
        <div className="spacecraft-explorer">
          <SpacecraftDiagram
            active={active}
            positions={positions}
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
    { src: "/images/flags/Flag_of_Kenya.svg", label: "Kenya flag" },
    { src: "/images/flags/Flag_of_Japan.svg", label: "Japan flag" },
    { src: "/images/flags/Flag_of_Mexico.svg", label: "Mexico flag" },
    { src: "/images/flags/Flag_of_the_United_States.svg", label: "United States flag" },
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
        text="Real expeditions succeed when people and machines work together. These crew members are fictional, and each represents a skill set a Mars mission would need."
        image={images.terrain}
        imageAlt="Layered Martian terrain in NASA image PIA 12194"
      />
      <section className="crew-section wrap">
        <SectionTitle title="One team. Four disciplines." />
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
            <h3>Make evidence traceable</h3>
            <p>
              Clear methods, accessible data and careful citations help readers assess scientific
              findings and understand their limits.
            </p>
            <small>
              AURORA is an independent educational concept. It is not an agency, active mission or
              launch schedule.
            </small>
          </article>
          <article>
            <h3>Exploration has real trade-offs</h3>
            <p>
              Human spaceflight involves significant technical, financial and health risks.
              Scientific goals, planetary protection and public priorities all matter.
            </p>
            <small>
              This site describes open questions; it does not claim that a crewed mission is
              currently planned.
            </small>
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

const gallery = [
  {
    type: "Sample post · Spacecraft sketch",
    title: "A ship with room for a garden",
    caption:
      "A sample caption: “I added a plant room so the crew can grow some of their food on the trip.”",
    className: "sketch-ship",
    alt: "A playful hand-drawn spacecraft with round windows, fins and stars.",
  },
  {
    type: "Sample post · School activity",
    title: "Space ideas on the lunch table",
    caption:
      "A sample community display could collect drawings and questions from a classroom event without showing student faces.",
    className: "sketch-school",
    alt: "A school building, trees and a table with colorful spacecraft drawings, with no people shown.",
  },
  {
    type: "Sample post · Rover idea",
    title: "Big wheels for a bumpy world",
    caption:
      "A sample caption: “My rover has wide wheels so it can get over rocks and carry tools.”",
    className: "sketch-rover",
    alt: "A simple rover with large wheels, a camera mast and a red rocky landscape.",
  },
];

function Community({ go }: { go: (page: Page) => void }) {
  return (
    <>
      <InteriorHero
        title="Mars ideas start close to home."
        text="Community and school projects invite younger students to think about Mars through classroom activities."
        image={images.community}
        imageAlt="NASA's Curiosity rover taking a self-portrait at the Okoruso drill hole on Mars"
      />
      <section className="gallery-section wrap">
        <SectionTitle
          title="Ideas from the next generation"
          intro="These are made-up example posts to show how a future school or community showcase could look. The artwork is illustrative, not submitted by real students."
        />
        <div className="gallery-grid">
          {gallery.map((item) => (
            <article key={item.title}>
              <div className={`sketch ${item.className}`} role="img" aria-label={item.alt}>
                <i />
              </div>
              <small>{item.type}</small>
              <h3>{item.title}</h3>
              <p>{item.caption}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="classroom-section">
        <div className="wrap">
          <SectionTitle title="How a school project could work" />
          <div className="classroom-steps">
            <article>
              <h3>Start small</h3>
              <p>
                Ask a teacher whether one class would like to try a short drawing or design
                activity. Share a simple prompt, give students time to create, and invite them to
                write a sentence about their idea.
              </p>
            </article>
            <article>
              <h3>Make a classroom gallery</h3>
              <p>
                Display the work at school first. If the school and families approve sharing it,
                choose a few pieces for a community post and explain what the students designed.
              </p>
            </article>
          </div>
          <aside className="safety-note">
            <b>Keep students safe</b>
            <p>
              Get school and parent or guardian permission before sharing student work. Leave out
              children's full names, faces, schedules and identifying details. These sample posts
              are fictional; no school event or partnership is being claimed.
            </p>
          </aside>
          <p className="source-note">
            From the NASA archive — NASA/JPL-Caltech/MSSS, PIA 20602 — Curiosity self-portrait at
            the Okoruso drill hole. This NASA archive image is separate from the fictional sample
            posts above. NASA image record.
          </p>
        </div>
      </section>
      <PageLinks
        go={go}
        previous={{ id: "research", label: "Research" }}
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
        text="Explore the sources behind the Mars facts and the credits for images and original work."
        image={images.mars}
        imageAlt="Curiosity's view of rows of rocks and Mount Sharp on Mars"
      />
      <section className="reference-section wrap">
        <div className="reference-block">
          <h2>Fact-checkable sources</h2>
          <p>
            Facts are summarized in our own words. The mission concept and schedule are fictional.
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
                "Solar system path illustration",
                "Overview",
                "Original SVG and CSS in src/App.tsx. Not to scale.",
              ],
              [
                "Spacecraft diagram",
                "Spacecraft",
                "Original CSS illustration in src/App.tsx. A concept drawing, not a real design.",
              ],
              ["Crew icons", "Crew", "CSS circles with initials. No photos of real people."],
              ["Fonts", "All pages", "Explorer 1-inspired system font stack."],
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
                "Curiosity Self-Portrait at Okoruso Drill Hole, PIA 20602",
                "Community",
                "NASA/JPL-Caltech/MSSS. NASA image record.",
                "https://images.nasa.gov/details/PIA20602",
              ],
              ["Audio and video", "None", "None used."],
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
          <p>
            Archive images load directly from NASA’s image servers and require an internet
            connection. Captions identify the image credit and link to each NASA record.
          </p>
        </div>
        <div className="reference-block">
          <h2>Project notes</h2>
          <p>
            The site uses React, TypeScript, CSS and JavaScript. NASA archive images load directly
            from NASA’s image servers, and the interface uses Explorer 1-inspired typography and
            color tokens. The site collects no personal information.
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
    window.scrollTo({ top: 0, behavior: "smooth" });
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
      case "community":
        return <Community go={go} />;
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
            Technology Student Association Website Design 2026-27 presents AURORA, a fictional Mars
            exploration concept. AURORA is not a real mission or spacecraft program.
          </p>
          <div>
            <span>Educational concept</span>
            <b>Not a real mission</b>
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
