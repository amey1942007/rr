import "./planet-surface.css";

const surfaces = [
  {
    name: "Earth",
    vertical: "Simulation and Coding",
    challenges: ["Forward Kinematics", "Drone Farm"],
    difficulty: ["Easy", "Hard"],
  },
  {
    name: "Mars",
    vertical: "Mechanical and Design",
    challenges: ["Three-Roller Launcher", "CAD Design"],
  },
  {
    name: "Neptune",
    vertical: "Electrical and Electronics",
    challenges: ["Tinkercad PDB", "Filter Blocks"],
  },
];

type PlanetSurfaceProps = {
  planet: number;
  onBack: () => void;
  onChallenge: (index: number) => void;
};

export default function PlanetSurface({planet, onBack, onChallenge}: PlanetSurfaceProps) {
  const surface = surfaces[planet];

  return (
    <section className={`station planet-surface planet-surface-${surface.name.toLowerCase()}`} aria-labelledby="surface-title">
      <figure className="planet-surface-art" aria-hidden="true" />
      <header className="planet-surface-controls">
        <h1 id="surface-title" className="planet-surface-title">{surface.vertical}</h1>
        <button className="planet-surface-back" onClick={onBack}>
          <span aria-hidden="true">←</span> All planets
        </button>
      </header>
      <ul className="planet-beacons" aria-label={`${surface.name} challenges`}>
        {surface.challenges.map((name, index) => (
          <li key={name}>
            <button
              className="planet-beacon"
              type="button"
              aria-label={name}
              onClick={() => onChallenge(index)}
            >
              <span className="planet-beacon-signal" aria-hidden="true" />
              <span className="planet-beacon-label">
                {surface.difficulty && <small>{surface.difficulty[index]}</small>}
                <strong>{name}</strong>
                <b aria-hidden="true">›</b>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
