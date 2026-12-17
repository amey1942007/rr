import { calculateEndpointExpression } from "../../kinematics-engine";

// Keep both the test set and reference calculation in the server route.
function testCases() {
  const cases = [
    [1, 0, 2, 0, 3, 0],
    [2, 90, 3, 180, 2, -90],
    [3, -45, 3, 135, 1, 270],
    [1, 120, 1, 240, 1, 0],
  ];
  let seed = 2027;
  function next() {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  }
  while (cases.length < 100) {
    cases.push(Array.from({ length: 6 }, (_, i) =>
      i % 2 === 0 ? Math.ceil(next() * 80) / 10 : Math.floor(next() * 7200) / 10 - 360,
    ));
  }
  return cases.map(values => {
    let x = 0, y = 0;
    for (let i = 0; i < values.length; i += 2) {
      const radians = values[i + 1] * Math.PI / 180;
      x += values[i] * Math.cos(radians);
      y += values[i] * Math.sin(radians);
    }
    return { values, x, y };
  });
}

const cases = testCases();
const maxBytes = 4096;

export async function POST(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return Response.json({ error: "Enter both expressions." }, { status: 400 });
  let body: unknown;
  try {
    // Enforce the limit even when Content-Length is absent.
    const bytes = new Uint8Array(maxBytes);
    let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.length > maxBytes) {
        await reader.cancel();
        return Response.json({ error: "Submission exceeds 4 KiB." }, { status: 413 });
      }
      bytes.set(value, length);
      length += value.length;
    }
    body = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, length)));
  } catch {
    return Response.json({ error: "Send a valid JSON object." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Object.keys(body).length !== 2 ||
      !("x" in body) || !("y" in body) || typeof body.x !== "string" || typeof body.y !== "string") {
    return Response.json({ error: "Send x and y as expression strings." }, { status: 400 });
  }

  let passed = 0;
  try {
    for (const test of cases) {
      const [x, y] = calculateEndpointExpression(body.x, body.y, test.values);
      if (Math.abs(x - test.x) <= 1e-6 && Math.abs(y - test.y) <= 1e-6) passed++;
    }
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Invalid expression." }, { status: 400 });
  }
  return Response.json({ passed, total: cases.length });
}
