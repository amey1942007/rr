export const EXPRESSION_HELP =
  "Use l1, a1, l2, a2, l3, a3, decimals, pi, + - * / and parentheses. Use sind/cosd for degrees or sin/cos for radians. Limit 256 characters per coordinate.";

const variables = ["l1", "a1", "l2", "a2", "l3", "a3"];

function finite(value: number) {
  if (!Number.isFinite(value)) throw new Error("Check for division by zero or a number too large to calculate.");
  return value;
}

// Interpret only numeric terms. No JavaScript identifiers or property access.
function coordinate(source: string, values: readonly number[]): number {
  if (source.length > 256) throw new Error("Use at most 256 characters per coordinate.");
  const tokens = source.match(/\d+(?:\.\d*)?|\.\d+|[a-zA-Z]+\d*|\S/g) ?? [];
  if (tokens.length > 128) throw new Error("Simplify the expression to 128 tokens or fewer.");
  let cursor = 0;

  function primary(depth: number): number {
    if (depth > 24) throw new Error("Use at most 24 nested operations.");
    const token = tokens[cursor++];
    if (!token) throw new Error("Expected a number, variable or function.");
    if (token === "-" || token === "+") {
      const operand = primary(depth + 1);
      return token === "-" ? -operand : operand;
    }
    if (/^(?:\d|\.\d)/.test(token)) return finite(Number(token));
    if (token === "pi") return Math.PI;
    const index = variables.indexOf(token);
    if (index >= 0) return values[index];
    if (token !== "(") {
      if (!["sin", "cos", "sind", "cosd"].includes(token)) throw new Error("Unknown symbol or function.");
      if (tokens[cursor++] !== "(") throw new Error("Put the function argument in parentheses.");
    }
    const argument = sum(depth + 1);
    if (tokens[cursor++] !== ")") throw new Error("Expected a closing parenthesis.");
    if (token === "(") return argument;
    const radians = token.endsWith("d") ? argument * (Math.PI / 180) : argument;
    return token.startsWith("sin") ? Math.sin(radians) : Math.cos(radians);
  }

  function product(depth: number): number {
    let result = primary(depth);
    while (tokens[cursor] === "*" || tokens[cursor] === "/") {
      const op = tokens[cursor++];
      const right = primary(depth);
      result = finite(op === "*" ? result * right : result / right);
    }
    return result;
  }

  function sum(depth: number): number {
    let result = product(depth);
    while (tokens[cursor] === "+" || tokens[cursor] === "-") {
      const op = tokens[cursor++];
      const right = product(depth);
      result = finite(op === "+" ? result + right : result - right);
    }
    return result;
  }

  const result = sum(0);
  if (cursor !== tokens.length) throw new Error("Expected an operator. Use * for multiplication.");
  return result;
}

export function calculateEndpointExpression(
  x: string, y: string, values: readonly number[],
): [number, number] {
  if (values.length !== 6 || !variables.every((_, i) => Number.isFinite(values[i]))) {
    throw new Error("Expected six finite arm values.");
  }
  return [coordinate(x, values), coordinate(y, values)];
}
