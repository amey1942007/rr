export const farmLevels = [
  ["Dcc", "..."],
  ["D.c", "..c", "c.."],
  ["D#c", ".#.", "c.."],
  ["Dcg", ".#.", "g.c"],
  ["D..c", "###.", "c..g", ".#.."],
  ["D.gc", ".##.", "g..c", ".g.."],
  ["D#..c", ".#.#.", ".g.#g", "##.#.", "c...."],
  ["D.g.g", ".#.#.", "c#c#c", ".#.#.", "g...g"],
  ["D..#gc", "##.#..", "cg.#c.", ".#.#.#", ".g....", "c.#g.c"],
  ["D.c#gc", ".#.#.#", "g..#c.", "##g#.#", "cg...g", "c#.c#c"],
];

export type FarmFrame = { x: number; y: number; worked: string[]; harvested: string[] };
export const initialFarm: FarmFrame = { x: 0, y: 0, worked: [], harvested: [] };

export function runFarm(map: string[], source: string) {
  const frames = [initialFarm];
  let error = "";
  for (const [index, line] of source.trim().toLowerCase().split("\n").entries()) {
    const command = line.trim();
    if (!command) continue;
    const match = /^(north|south|west|east|water|harvest)(?:\s+([1-9]|1[0-9]|20))?$/.exec(command);
    if (!match) { error = `Line ${index + 1} has an unknown command or repeat count.`; break; }
    const [, action, repeat] = match;
    for (let step = 0; step < Number(repeat ?? 1); step++) {
      if (frames.length >= 201) { error = "The program is limited to 200 actions."; break; }
      const current = frames[frames.length - 1];
      const x = current.x + (action === "east" ? 1 : action === "west" ? -1 : 0);
      const y = current.y + (action === "south" ? 1 : action === "north" ? -1 : 0);
      const cell = map[y]?.[x];
      const key = `${x},${y}`;
      if (!cell || cell === "#") { error = `Line ${index + 1} hits the field boundary or a rock.`; break; }
      if (action === "water" && cell !== "g") { error = `Line ${index + 1} needs a seed tile to water.`; break; }
      if (action === "harvest" && !(cell === "c" || current.worked.includes(key))) {
        error = `Line ${index + 1} needs a ripe crop. Water seeds first.`;
        break;
      }
      frames.push({
        x, y,
        worked: action === "water" ? [...current.worked, key] : current.worked,
        harvested: action === "harvest" && !current.harvested.includes(key) ? [...current.harvested, key] : current.harvested,
      });
    }
    if (error) break;
  }
  const target = map.join("").match(/[cg]/g)?.length ?? 0;
  return { frames, error, target, solved: !error && frames[frames.length - 1].harvested.length === target };
}

const size = 128;
const wave = (frequency: number, sample: number) => Math.sin(2 * Math.PI * frequency * sample / size);
export const filterNames = ["Low-pass", "High-pass", "Gain ×2", "Attenuate ×½"] as const;
export type Filter = typeof filterNames[number];
export const filterLevels: { input: [number, number][]; expected: Filter[]; slots: number }[] = [
  { input: [[2, .7], [16, .4]], expected: ["Low-pass"], slots: 1 },
  { input: [[3, .6], [18, .45]], expected: ["High-pass"], slots: 1 },
  { input: [[2, .4], [17, .45]], expected: ["Low-pass", "Gain ×2"], slots: 2 },
  { input: [[2, .7], [23, .8]], expected: ["High-pass", "Attenuate ×½"], slots: 2 },
  { input: [[2, .65], [10, .22], [22, .5]], expected: ["High-pass", "Low-pass", "Gain ×2"], slots: 3 },
];

export function signal(input: [number, number][], filters: (Filter | "")[]) {
  const components = filters.reduce((parts, filter) => parts.map(([frequency, amplitude]): [number, number] => {
    if (filter === "Low-pass") return [frequency, frequency <= 12 ? amplitude : 0];
    if (filter === "High-pass") return [frequency, frequency >= 8 ? amplitude : 0];
    if (filter === "Gain ×2") return [frequency, amplitude * 2];
    if (filter === "Attenuate ×½") return [frequency, amplitude / 2];
    return [frequency, amplitude];
  }), input);
  return Array.from({ length: size }, (_, sample) => components.reduce((sum, [frequency, amplitude]) => sum + amplitude * wave(frequency, sample), 0));
}
