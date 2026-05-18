"use strict";

/*
  Calculadora Científica Educativa
  --------------------------------
  - Equacions lineals i quadràtiques.
  - Geometria plana i geometria de volum.
  - Teorema de Pitàgores.
  - Procediments pas a pas per facilitar l'aprenentatge autònom.
*/

const tabs = document.querySelectorAll(".tab");
const forms = document.querySelectorAll(".calculator-form");
const resultBox = document.getElementById("result-box");
const statusPill = document.getElementById("status-pill");

const geometryType = document.getElementById("geometry-type");
const geometryInputs = document.getElementById("geometry-inputs");
const functionType = document.getElementById("function-type");
const functionInputs = document.getElementById("function-inputs");
const pythagorasTarget = document.getElementById("pythagoras-target");
const pythagorasInputs = document.getElementById("pythagoras-inputs");

const formatter = new Intl.NumberFormat("ca-ES", {
  maximumFractionDigits: 4
});

function formatNumber(value) {
  if (!Number.isFinite(value)) return "No definit";
  return formatter.format(value);
}

function getNumber(id) {
  const element = document.getElementById(id);
  const value = Number(element.value);

  if (!Number.isFinite(value)) {
    throw new Error("Introdueix valors numèrics vàlids.");
  }

  return value;
}

function ensurePositive(value, name) {
  if (value <= 0) {
    throw new Error(`${name} ha de ser més gran que 0 perquè la mesura tingui sentit geomètric.`);
  }
}

function setStatus(text, type = "") {
  statusPill.textContent = text;
  statusPill.className = `status-pill ${type}`;
}

function renderResult({ title, summary, steps, type = "ok" }) {
  const stepItems = steps.map(step => `<li>${step}</li>`).join("");

  resultBox.innerHTML = `
    <article class="result-card ${type === "error" ? "error-message" : ""} ${type === "warning" ? "warning-message" : ""} ${type === "ok" ? "success-message" : ""}">
      <h3>${title}</h3>
      <p>${summary}</p>
      <h4>Procediment</h4>
      <ol class="steps">${stepItems}</ol>
    </article>
  `;

  if (type === "error") {
    setStatus("Revisa les dades", "error");
  } else if (type === "warning") {
    setStatus("Atenció", "warning");
  } else {
    setStatus("Resultat obtingut", "ok");
  }
}

function renderError(message, explanation) {
  renderResult({
    title: "No es pot completar el càlcul",
    summary: message,
    type: "error",
    steps: [
      explanation,
      "Corregeix les dades d'entrada i torna-ho a intentar.",
      "Recorda: comprovar les condicions inicials també forma part del procediment matemàtic."
    ]
  });
}

function resetResult() {
  setStatus("Esperant dades");
  resultBox.innerHTML = `
    <p>
      Introdueix les dades d’un mòdul i prem el botó de càlcul.
      Aquí apareixeran el resultat i l’explicació raonada.
    </p>
  `;
}

/* Navegació entre mòduls */

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    const selectedModule = tab.dataset.module;

    tabs.forEach(item => {
      item.classList.remove("active");
      item.setAttribute("aria-selected", "false");
    });

    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");

    forms.forEach(form => {
      form.classList.toggle("active", form.dataset.form === selectedModule);
    });

    resetResult();
  });
});

/* Equació lineal: ax + b = 0 */

document.getElementById("linear-form").addEventListener("submit", event => {
  event.preventDefault();

  try {
    const a = getNumber("linear-a");
    const b = getNumber("linear-b");

    if (a === 0 && b === 0) {
      renderResult({
        title: "Identitat: infinites solucions",
        type: "warning",
        summary: "L'expressió queda 0x + 0 = 0, que és certa per a qualsevol valor de x.",
        steps: [
          `Substituïm els valors: <span class="math">0x + 0 = 0</span>.`,
          "Com que la igualtat sempre és certa, qualsevol nombre real compleix l'equació.",
          "Per això no hi ha una solució única, sinó infinites solucions."
        ]
      });
      return;
    }

    if (a === 0 && b !== 0) {
      renderResult({
        title: "Equació incompatible",
        type: "error",
        summary: "No existeix cap valor de x que faci certa la igualtat.",
        steps: [
          `Substituïm els valors: <span class="math">0x + ${formatNumber(b)} = 0</span>.`,
          `Com que <span class="math">0x</span> sempre val 0, queda <span class="math">${formatNumber(b)} = 0</span>.`,
          "Aquesta igualtat és falsa, per tant l'equació no té solució."
        ]
      });
      return;
    }

    const x = -b / a;

    renderResult({
      title: "Solució de l'equació lineal",
      summary: `La solució és <strong>x = ${formatNumber(x)}</strong>.`,
      steps: [
        `Partim de l'equació <span class="math">${formatNumber(a)}x + ${formatNumber(b)} = 0</span>.`,
        `Restem <span class="math">${formatNumber(b)}</span> als dos costats: <span class="math">${formatNumber(a)}x = ${formatNumber(-b)}</span>.`,
        `Dividim entre <span class="math">${formatNumber(a)}</span>: <span class="math">x = ${formatNumber(-b)} / ${formatNumber(a)}</span>.`,
        `Calculem: <span class="math">x = ${formatNumber(x)}</span>.`,
        "Comprovació recomanada: substitueix x a l'equació inicial i verifica que el resultat sigui 0."
      ]
    });
  } catch (error) {
    renderError("Hi ha alguna dada que no és vàlida.", error.message);
  }
});

/* Equació quadràtica: ax² + bx + c = 0 */

document.getElementById("quadratic-form").addEventListener("submit", event => {
  event.preventDefault();

  try {
    const a = getNumber("quad-a");
    const b = getNumber("quad-b");
    const c = getNumber("quad-c");

    if (a === 0) {
      renderResult({
        title: "No és una equació quadràtica",
        type: "warning",
        summary: "Si a = 0, el terme ax² desapareix i l'equació passa a ser lineal.",
        steps: [
          `Amb <span class="math">a = 0</span>, queda <span class="math">${formatNumber(b)}x + ${formatNumber(c)} = 0</span>.`,
          "Per resoldre-la correctament, utilitza el mòdul d'equacions lineals.",
          "Una equació quadràtica necessita que el coeficient de x² sigui diferent de 0."
        ]
      });
      return;
    }

    const discriminant = b ** 2 - 4 * a * c;

    if (discriminant < 0) {
      renderResult({
        title: "No hi ha solucions reals",
        type: "warning",
        summary: `El discriminant és negatiu: Δ = ${formatNumber(discriminant)}.`,
        steps: [
          "Calculem el discriminant: <span class='math'>Δ = b² - 4ac</span>.",
          `Substituïm: <span class='math'>Δ = (${formatNumber(b)})² - 4 · ${formatNumber(a)} · ${formatNumber(c)}</span>.`,
          `Resultat: <span class='math'>Δ = ${formatNumber(discriminant)}</span>.`,
          "Com que Δ és menor que 0, apareixeria l'arrel quadrada d'un nombre negatiu.",
          "Dins dels nombres reals no hi ha solució. En cursos posteriors es poden estudiar les solucions complexes."
        ]
      });
      return;
    }

    const sqrtDiscriminant = Math.sqrt(discriminant);
    const denominator = 2 * a;
    const x1 = (-b + sqrtDiscriminant) / denominator;
    const x2 = (-b - sqrtDiscriminant) / denominator;

    if (discriminant === 0) {
      renderResult({
        title: "Una solució real doble",
        summary: `La solució és <strong>x = ${formatNumber(x1)}</strong>.`,
        steps: [
          `Calculem el discriminant: <span class="math">Δ = (${formatNumber(b)})² - 4 · ${formatNumber(a)} · ${formatNumber(c)}</span>.`,
          "El resultat és <span class='math'>Δ = 0</span>.",
          "Quan el discriminant és 0, l'arrel quadrada també és 0.",
          "Apliquem la fórmula: <span class='math'>x = (-b ± √Δ) / 2a</span>.",
          `Substituïm: <span class='math'>x = (${formatNumber(-b)} ± 0) / ${formatNumber(denominator)}</span>.`,
          `Resultat: <span class='math'>x = ${formatNumber(x1)}</span>.`
        ]
      });
      return;
    }

    renderResult({
      title: "Dues solucions reals",
      summary: `Les solucions són <strong>x₁ = ${formatNumber(x1)}</strong> i <strong>x₂ = ${formatNumber(x2)}</strong>.`,
      steps: [
        "Calculem el discriminant: <span class='math'>Δ = b² - 4ac</span>.",
        `Substituïm: <span class='math'>Δ = (${formatNumber(b)})² - 4 · ${formatNumber(a)} · ${formatNumber(c)}</span>.`,
        `Resultat: <span class='math'>Δ = ${formatNumber(discriminant)}</span>.`,
        "Com que Δ és més gran que 0, hi ha dues solucions reals.",
        `Calculem l'arrel: <span class='math'>√Δ = ${formatNumber(sqrtDiscriminant)}</span>.`,
        `Primera solució: <span class='math'>x₁ = (${formatNumber(-b)} + ${formatNumber(sqrtDiscriminant)}) / ${formatNumber(denominator)} = ${formatNumber(x1)}</span>.`,
        `Segona solució: <span class='math'>x₂ = (${formatNumber(-b)} - ${formatNumber(sqrtDiscriminant)}) / ${formatNumber(denominator)} = ${formatNumber(x2)}</span>.`
      ]
    });
  } catch (error) {
    renderError("Hi ha alguna dada que no és vàlida.", error.message);
  }
});


/* Funcions: gràfica i estudi */

const functionTemplates = {
  "linear-function": `
    <div class="formula-card"><strong>Format:</strong> f(x) = mx + n</div>
    <label>Pendent m<input type="number" id="func-m" step="any" placeholder="Exemple: 2" required /></label>
    <label>Ordenada a l'origen n<input type="number" id="func-n" step="any" placeholder="Exemple: -1" required /></label>
  `,
  "quadratic-function": `
    <div class="formula-card"><strong>Format:</strong> f(x) = ax² + bx + c</div>
    <label>Coeficient a<input type="number" id="func-a" step="any" placeholder="Exemple: 1" required /></label>
    <label>Coeficient b<input type="number" id="func-b" step="any" placeholder="Exemple: -4" required /></label>
    <label>Coeficient c<input type="number" id="func-c" step="any" placeholder="Exemple: 3" required /></label>
  `
};

function updateFunctionInputs() {
  functionInputs.innerHTML = functionTemplates[functionType.value];
}

function formatSigned(value) {
  if (value < 0) return ` - ${formatNumber(Math.abs(value))}`;
  return ` + ${formatNumber(value)}`;
}

function functionExpressionLinear(m, n) {
  if (m === 0) return `f(x) = ${formatNumber(n)}`;
  return `f(x) = ${formatNumber(m)}x${formatSigned(n)}`;
}

function functionExpressionQuadratic(a, b, c) {
  return `f(x) = ${formatNumber(a)}x²${formatSigned(b)}x${formatSigned(c)}`;
}

function renderFunctionStudy({ title, summary, properties, steps, drawConfig }) {
  const propertyItems = properties.map(item => `
    <div class="property-item">
      <dt>${item.label}</dt>
      <dd>${item.value}</dd>
    </div>
  `).join("");

  const stepItems = steps.map(step => `<li>${step}</li>`).join("");

  resultBox.innerHTML = `
    <article class="result-card success-message">
      <h3>${title}</h3>
      <p>${summary}</p>

      <div class="graph-wrapper">
        <canvas id="function-canvas" class="function-canvas" width="720" height="720" aria-label="Gràfica de la funció"></canvas>
      </div>

      <h4>Propietats de la funció</h4>
      <dl class="properties-grid">${propertyItems}</dl>

      <h4>Procediment</h4>
      <ol class="steps">${stepItems}</ol>
    </article>
  `;

  setStatus("Funció estudiada", "ok");
  drawFunctionGraph(drawConfig);
}

function drawFunctionGraph(config) {
  const canvas = document.getElementById("function-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const padding = 48;

  const xMin = config.xMin ?? -10;
  const xMax = config.xMax ?? 10;
  const yMin = config.yMin ?? -10;
  const yMax = config.yMax ?? 10;

  function toCanvasX(x) {
    return padding + ((x - xMin) / (xMax - xMin)) * (width - 2 * padding);
  }

  function toCanvasY(y) {
    return height - padding - ((y - yMin) / (yMax - yMin)) * (height - 2 * padding);
  }

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  // Quadrícula
  ctx.strokeStyle = "#e5e7eb";
  ctx.lineWidth = 1;

  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
    const cx = toCanvasX(x);
    ctx.beginPath();
    ctx.moveTo(cx, padding);
    ctx.lineTo(cx, height - padding);
    ctx.stroke();
  }

  for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
    const cy = toCanvasY(y);
    ctx.beginPath();
    ctx.moveTo(padding, cy);
    ctx.lineTo(width - padding, cy);
    ctx.stroke();
  }

  // Eixos
  ctx.strokeStyle = "#374151";
  ctx.lineWidth = 2;

  if (xMin <= 0 && xMax >= 0) {
    const x0 = toCanvasX(0);
    ctx.beginPath();
    ctx.moveTo(x0, padding);
    ctx.lineTo(x0, height - padding);
    ctx.stroke();
  }

  if (yMin <= 0 && yMax >= 0) {
    const y0 = toCanvasY(0);
    ctx.beginPath();
    ctx.moveTo(padding, y0);
    ctx.lineTo(width - padding, y0);
    ctx.stroke();
  }

  // Etiquetes bàsiques
  ctx.fillStyle = "#374151";
  ctx.font = "18px system-ui, sans-serif";
  ctx.fillText("x", width - padding + 14, yMin <= 0 && yMax >= 0 ? toCanvasY(0) + 6 : height - padding);
  ctx.fillText("y", xMin <= 0 && xMax >= 0 ? toCanvasX(0) + 8 : padding, padding - 16);

  // Gràfica
  ctx.strokeStyle = "#1d4ed8";
  ctx.lineWidth = 4;
  ctx.beginPath();

  let started = false;
  const samples = 700;

  for (let i = 0; i <= samples; i++) {
    const x = xMin + (i / samples) * (xMax - xMin);
    const y = config.fn(x);

    if (!Number.isFinite(y)) {
      started = false;
      continue;
    }

    const cx = toCanvasX(x);
    const cy = toCanvasY(y);

    if (!started) {
      ctx.moveTo(cx, cy);
      started = true;
    } else {
      ctx.lineTo(cx, cy);
    }
  }

  ctx.stroke();

  // Punts destacats
  if (config.points) {
    ctx.fillStyle = "#b91c1c";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;

    config.points.forEach(point => {
      if (
        point.x >= xMin && point.x <= xMax &&
        point.y >= yMin && point.y <= yMax
      ) {
        const cx = toCanvasX(point.x);
        const cy = toCanvasY(point.y);

        ctx.beginPath();
        ctx.arc(cx, cy, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#111827";
        ctx.font = "16px system-ui, sans-serif";
        ctx.fillText(point.label, cx + 10, cy - 10);
        ctx.fillStyle = "#b91c1c";
      }
    });
  }
}

function calculateNiceWindow(points, fn) {
  const xs = [-10, -5, 0, 5, 10, ...points.map(point => point.x).filter(Number.isFinite)];
  const ys = xs.map(fn).filter(Number.isFinite).concat(points.map(point => point.y).filter(Number.isFinite));

  let xMin = Math.min(...xs);
  let xMax = Math.max(...xs);
  let yMin = Math.min(-10, ...ys);
  let yMax = Math.max(10, ...ys);

  const xMargin = Math.max(2, (xMax - xMin) * 0.15);
  const yMargin = Math.max(2, (yMax - yMin) * 0.15);

  return {
    xMin: Math.floor(xMin - xMargin),
    xMax: Math.ceil(xMax + xMargin),
    yMin: Math.floor(yMin - yMargin),
    yMax: Math.ceil(yMax + yMargin)
  };
}

functionType.addEventListener("change", () => {
  updateFunctionInputs();
  resetResult();
});

document.getElementById("functions-form").addEventListener("submit", event => {
  event.preventDefault();

  try {
    const selected = functionType.value;

    if (selected === "linear-function") {
      const m = getNumber("func-m");
      const n = getNumber("func-n");
      const fn = x => m * x + n;

      const points = [
        { x: 0, y: n, label: "Tall Y" }
      ];

      let xCutText = "No talla l'eix X";
      if (m !== 0) {
        const xCut = -n / m;
        xCutText = `x = ${formatNumber(xCut)}, punt (${formatNumber(xCut)}, 0)`;
        points.push({ x: xCut, y: 0, label: "Tall X" });
      } else if (n === 0) {
        xCutText = "Tots els punts de la recta són sobre l'eix X";
      }

      const range = m === 0
        ? `{${formatNumber(n)}}`
        : "ℝ, perquè la recta no és horitzontal";

      const monotony = m > 0
        ? "Creixent en tot ℝ"
        : m < 0
          ? "Decreixent en tot ℝ"
          : "Constant en tot ℝ";

      const extremum = m === 0
        ? `Té el mateix valor ${formatNumber(n)} per a qualsevol x, però no té màxim ni mínim absolut únic.`
        : "No té màxim ni mínim absolut, perquè la recta continua indefinidament.";

      const window = calculateNiceWindow(points, fn);

      renderFunctionStudy({
        title: "Estudi de funció lineal o afí",
        summary: `Funció estudiada: <strong>${functionExpressionLinear(m, n)}</strong>.`,
        properties: [
          { label: "Domini", value: "ℝ, tots els nombres reals" },
          { label: "Recorregut", value: range },
          { label: "Pendent", value: `m = ${formatNumber(m)}` },
          { label: "Tall amb l'eix Y", value: `(0, ${formatNumber(n)})` },
          { label: "Tall amb l'eix X", value: xCutText },
          { label: "Creixement", value: monotony },
          { label: "Màxim o mínim", value: extremum }
        ],
        steps: [
          "Una funció lineal o afí té forma <span class='math'>f(x) = mx + n</span>.",
          `El pendent és <span class='math'>m = ${formatNumber(m)}</span>. Indica si la recta puja, baixa o és constant.`,
          `L'ordenada a l'origen és <span class='math'>n = ${formatNumber(n)}</span>, per això talla l'eix Y en <span class='math'>(0, ${formatNumber(n)})</span>.`,
          m !== 0
            ? `Per trobar el tall amb l'eix X fem <span class='math'>f(x)=0</span>: <span class='math'>${formatNumber(m)}x ${formatSigned(n)} = 0</span>, i obtenim <span class='math'>x = ${formatNumber(-n / m)}</span>.`
            : "Com que el pendent és 0, la funció és horitzontal.",
          "La gràfica es dibuixa unint punts de la recta dins del sistema d'eixos."
        ],
        drawConfig: {
          type: "linear",
          fn,
          points,
          ...window
        }
      });
    }

    if (selected === "quadratic-function") {
      const a = getNumber("func-a");
      const b = getNumber("func-b");
      const c = getNumber("func-c");

      if (a === 0) {
        renderResult({
          title: "No és una funció quadràtica",
          summary: "Si a = 0, desapareix el terme x² i la funció passa a ser lineal.",
          type: "warning",
          steps: [
            "Una funció quadràtica necessita tenir la forma <span class='math'>f(x) = ax² + bx + c</span> amb <span class='math'>a ≠ 0</span>.",
            "Canvia el valor de a o fes servir la funció lineal."
          ]
        });
        return;
      }

      const fn = x => a * x ** 2 + b * x + c;
      const xv = -b / (2 * a);
      const yv = fn(xv);
      const axis = `x = ${formatNumber(xv)}`;
      const discriminant = b ** 2 - 4 * a * c;

      const points = [
        { x: xv, y: yv, label: "Vèrtex" },
        { x: 0, y: c, label: "Tall Y" }
      ];

      let xCutsText = "";
      if (discriminant > 0) {
        const x1 = (-b + Math.sqrt(discriminant)) / (2 * a);
        const x2 = (-b - Math.sqrt(discriminant)) / (2 * a);
        xCutsText = `Dos talls: (${formatNumber(x1)}, 0) i (${formatNumber(x2)}, 0)`;
        points.push({ x: x1, y: 0, label: "X₁" }, { x: x2, y: 0, label: "X₂" });
      } else if (discriminant === 0) {
        const x0 = -b / (2 * a);
        xCutsText = `Un tall doble: (${formatNumber(x0)}, 0)`;
        points.push({ x: x0, y: 0, label: "X" });
      } else {
        xCutsText = "No talla l'eix X dins dels nombres reals";
      }

      const opens = a > 0 ? "Cap amunt" : "Cap avall";
      const extremum = a > 0
        ? `Mínim absolut al vèrtex: ${formatNumber(yv)}`
        : `Màxim absolut al vèrtex: ${formatNumber(yv)}`;

      const range = a > 0
        ? `[${formatNumber(yv)}, +∞)`
        : `(-∞, ${formatNumber(yv)}]`;

      const monotony = a > 0
        ? `Decreix a (-∞, ${formatNumber(xv)}) i creix a (${formatNumber(xv)}, +∞)`
        : `Creix a (-∞, ${formatNumber(xv)}) i decreix a (${formatNumber(xv)}, +∞)`;

      const window = calculateNiceWindow(points, fn);

      renderFunctionStudy({
        title: "Estudi de funció quadràtica",
        summary: `Funció estudiada: <strong>${functionExpressionQuadratic(a, b, c)}</strong>.`,
        properties: [
          { label: "Domini", value: "ℝ, tots els nombres reals" },
          { label: "Recorregut", value: range },
          { label: "Vèrtex", value: `V(${formatNumber(xv)}, ${formatNumber(yv)})` },
          { label: "Eix de simetria", value: axis },
          { label: "Obertura", value: opens },
          { label: "Màxim o mínim", value: extremum },
          { label: "Tall amb l'eix Y", value: `(0, ${formatNumber(c)})` },
          { label: "Talls amb l'eix X", value: xCutsText },
          { label: "Creixement", value: monotony }
        ],
        steps: [
          "Una funció quadràtica té forma <span class='math'>f(x) = ax² + bx + c</span> i la seva gràfica és una paràbola.",
          `Com que <span class='math'>a = ${formatNumber(a)}</span>, la paràbola s'obre ${a > 0 ? "cap amunt" : "cap avall"}.`,
          `Calculem la coordenada x del vèrtex amb <span class='math'>xᵥ = -b / 2a</span>: <span class='math'>xᵥ = ${formatNumber(xv)}</span>.`,
          `Substituïm el valor a la funció: <span class='math'>yᵥ = f(${formatNumber(xv)}) = ${formatNumber(yv)}</span>.`,
          `Per estudiar els talls amb l'eix X calculem el discriminant: <span class='math'>Δ = b² - 4ac = ${formatNumber(discriminant)}</span>.`,
          discriminant < 0
            ? "Com que el discriminant és negatiu, no hi ha talls reals amb l'eix X."
            : "Com que el discriminant no és negatiu, podem obtenir els talls amb l'eix X amb la fórmula de segon grau.",
          `El recorregut surt del valor del vèrtex: <span class='math'>${range}</span>.`
        ],
        drawConfig: {
          type: "quadratic",
          fn,
          points,
          ...window
        }
      });
    }
  } catch (error) {
    renderError("No es pot estudiar correctament la funció.", error.message);
  }
});


/* Geometria */

const geometryTemplates = {
  "square-area": `
    <div class="formula-card"><strong>Fórmules:</strong> A = costat² · P = 4 · costat</div>
    <label>Costat<input type="number" id="square-side" min="0" step="any" placeholder="Exemple: 5" required /></label>
  `,
  "rectangle-area": `
    <div class="formula-card"><strong>Fórmules:</strong> A = base · altura · P = 2(base + altura)</div>
    <label>Base<input type="number" id="rectangle-base" min="0" step="any" placeholder="Exemple: 8" required /></label>
    <label>Altura<input type="number" id="rectangle-height" min="0" step="any" placeholder="Exemple: 3" required /></label>
  `,
  "triangle-area": `
    <div class="formula-card"><strong>Fórmula:</strong> A = (base · altura) / 2</div>
    <label>Base<input type="number" id="triangle-base" min="0" step="any" placeholder="Exemple: 10" required /></label>
    <label>Altura<input type="number" id="triangle-height" min="0" step="any" placeholder="Exemple: 6" required /></label>
  `,
  "parallelogram-area": `
    <div class="formula-card"><strong>Fórmula:</strong> A = base · altura</div>
    <label>Base<input type="number" id="parallelogram-base" min="0" step="any" placeholder="Exemple: 7" required /></label>
    <label>Altura<input type="number" id="parallelogram-height" min="0" step="any" placeholder="Exemple: 4" required /></label>
  `,
  "trapezoid-area": `
    <div class="formula-card"><strong>Fórmula:</strong> A = ((base major + base menor) · altura) / 2</div>
    <label>Base major<input type="number" id="trapezoid-big-base" min="0" step="any" placeholder="Exemple: 10" required /></label>
    <label>Base menor<input type="number" id="trapezoid-small-base" min="0" step="any" placeholder="Exemple: 6" required /></label>
    <label>Altura<input type="number" id="trapezoid-height" min="0" step="any" placeholder="Exemple: 4" required /></label>
  `,
  "rhombus-area": `
    <div class="formula-card"><strong>Fórmula:</strong> A = (diagonal major · diagonal menor) / 2</div>
    <label>Diagonal major<input type="number" id="rhombus-big-diagonal" min="0" step="any" placeholder="Exemple: 12" required /></label>
    <label>Diagonal menor<input type="number" id="rhombus-small-diagonal" min="0" step="any" placeholder="Exemple: 8" required /></label>
  `,
  "regular-polygon-area": `
    <div class="formula-card"><strong>Fórmula:</strong> A = (perímetre · apotema) / 2</div>
    <label>Nombre de costats<input type="number" id="polygon-sides" min="3" step="1" placeholder="Exemple: 6" required /></label>
    <label>Longitud de cada costat<input type="number" id="polygon-side-length" min="0" step="any" placeholder="Exemple: 4" required /></label>
    <label>Apotema<input type="number" id="polygon-apothem" min="0" step="any" placeholder="Exemple: 3.46" required /></label>
  `,
  "circle-area": `
    <div class="formula-card"><strong>Fórmules:</strong> A = πr² · C = 2πr</div>
    <label>Radi<input type="number" id="circle-radius" min="0" step="any" placeholder="Exemple: 5" required /></label>
  `,
  "cube-volume": `
    <div class="formula-card"><strong>Fórmules:</strong> V = costat³ · Superfície = 6 · costat²</div>
    <label>Costat<input type="number" id="cube-side" min="0" step="any" placeholder="Exemple: 4" required /></label>
  `,
  "rectangular-prism-volume": `
    <div class="formula-card"><strong>Fórmula:</strong> V = llargada · amplada · altura</div>
    <label>Llargada<input type="number" id="rect-prism-length" min="0" step="any" placeholder="Exemple: 8" required /></label>
    <label>Amplada<input type="number" id="rect-prism-width" min="0" step="any" placeholder="Exemple: 5" required /></label>
    <label>Altura<input type="number" id="rect-prism-height" min="0" step="any" placeholder="Exemple: 3" required /></label>
  `,
  "prism-volume": `
    <div class="formula-card"><strong>Fórmula:</strong> V = àrea de la base · altura</div>
    <label>Àrea de la base<input type="number" id="prism-base-area" min="0" step="any" placeholder="Exemple: 20" required /></label>
    <label>Altura<input type="number" id="prism-height" min="0" step="any" placeholder="Exemple: 8" required /></label>
  `,
  "pyramid-volume": `
    <div class="formula-card"><strong>Fórmula:</strong> V = (àrea de la base · altura) / 3</div>
    <label>Àrea de la base<input type="number" id="pyramid-base-area" min="0" step="any" placeholder="Exemple: 36" required /></label>
    <label>Altura<input type="number" id="pyramid-height" min="0" step="any" placeholder="Exemple: 10" required /></label>
  `,
  "cylinder-volume": `
    <div class="formula-card"><strong>Fórmula:</strong> V = πr²h</div>
    <label>Radi<input type="number" id="cylinder-radius" min="0" step="any" placeholder="Exemple: 3" required /></label>
    <label>Altura<input type="number" id="cylinder-height" min="0" step="any" placeholder="Exemple: 7" required /></label>
  `,
  "cone-volume": `
    <div class="formula-card"><strong>Fórmula:</strong> V = (πr²h) / 3</div>
    <label>Radi<input type="number" id="cone-radius" min="0" step="any" placeholder="Exemple: 3" required /></label>
    <label>Altura<input type="number" id="cone-height" min="0" step="any" placeholder="Exemple: 7" required /></label>
  `,
  "sphere-volume": `
    <div class="formula-card"><strong>Fórmula:</strong> V = (4/3)πr³</div>
    <label>Radi<input type="number" id="sphere-radius" min="0" step="any" placeholder="Exemple: 6" required /></label>
  `
};

function updateGeometryInputs() {
  geometryInputs.innerHTML = geometryTemplates[geometryType.value];
}

geometryType.addEventListener("change", () => {
  updateGeometryInputs();
  resetResult();
});

document.getElementById("geometry-form").addEventListener("submit", event => {
  event.preventDefault();

  try {
    const type = geometryType.value;

    if (type === "square-area") {
      const side = getNumber("square-side");
      ensurePositive(side, "El costat");
      const area = side ** 2;
      const perimeter = 4 * side;
      renderResult({
        title: "Quadrat: àrea i perímetre",
        summary: `Àrea: <strong>${formatNumber(area)}</strong> u² · Perímetre: <strong>${formatNumber(perimeter)}</strong> u.`,
        steps: [
          "En un quadrat tots els costats són iguals.",
          `Àrea: <span class='math'>A = costat² = ${formatNumber(side)}² = ${formatNumber(area)}</span>.`,
          `Perímetre: <span class='math'>P = 4 · costat = 4 · ${formatNumber(side)} = ${formatNumber(perimeter)}</span>.`
        ]
      });
    }

    if (type === "rectangle-area") {
      const base = getNumber("rectangle-base");
      const height = getNumber("rectangle-height");
      ensurePositive(base, "La base");
      ensurePositive(height, "L'altura");
      const area = base * height;
      const perimeter = 2 * (base + height);
      renderResult({
        title: "Rectangle: àrea i perímetre",
        summary: `Àrea: <strong>${formatNumber(area)}</strong> u² · Perímetre: <strong>${formatNumber(perimeter)}</strong> u.`,
        steps: [
          `Àrea: <span class='math'>A = base · altura = ${formatNumber(base)} · ${formatNumber(height)} = ${formatNumber(area)}</span>.`,
          `Perímetre: <span class='math'>P = 2(base + altura) = 2(${formatNumber(base)} + ${formatNumber(height)}) = ${formatNumber(perimeter)}</span>.`
        ]
      });
    }

    if (type === "triangle-area") {
      const base = getNumber("triangle-base");
      const height = getNumber("triangle-height");
      ensurePositive(base, "La base");
      ensurePositive(height, "L'altura");
      const area = (base * height) / 2;
      renderResult({
        title: "Triangle: àrea",
        summary: `L'àrea és <strong>${formatNumber(area)}</strong> unitats quadrades.`,
        steps: [
          "Un triangle ocupa la meitat d'un rectangle amb la mateixa base i altura.",
          `Apliquem <span class='math'>A = (base · altura) / 2</span>.`,
          `Substituïm: <span class='math'>A = (${formatNumber(base)} · ${formatNumber(height)}) / 2 = ${formatNumber(area)}</span>.`
        ]
      });
    }

    if (type === "parallelogram-area") {
      const base = getNumber("parallelogram-base");
      const height = getNumber("parallelogram-height");
      ensurePositive(base, "La base");
      ensurePositive(height, "L'altura");
      const area = base * height;
      renderResult({
        title: "Paral·lelogram: àrea",
        summary: `L'àrea és <strong>${formatNumber(area)}</strong> unitats quadrades.`,
        steps: [
          "Un paral·lelogram es pot transformar en un rectangle amb la mateixa base i altura.",
          `Apliquem <span class='math'>A = base · altura</span>.`,
          `Substituïm: <span class='math'>A = ${formatNumber(base)} · ${formatNumber(height)} = ${formatNumber(area)}</span>.`
        ]
      });
    }

    if (type === "trapezoid-area") {
      const bigBase = getNumber("trapezoid-big-base");
      const smallBase = getNumber("trapezoid-small-base");
      const height = getNumber("trapezoid-height");
      ensurePositive(bigBase, "La base major");
      ensurePositive(smallBase, "La base menor");
      ensurePositive(height, "L'altura");
      const area = ((bigBase + smallBase) * height) / 2;
      renderResult({
        title: "Trapezi: àrea",
        summary: `L'àrea és <strong>${formatNumber(area)}</strong> unitats quadrades.`,
        steps: [
          "Fem la mitjana de les dues bases i la multipliquem per l'altura.",
          `Apliquem <span class='math'>A = ((B + b) · h) / 2</span>.`,
          `Substituïm: <span class='math'>A = ((${formatNumber(bigBase)} + ${formatNumber(smallBase)}) · ${formatNumber(height)}) / 2</span>.`,
          `Resultat: <span class='math'>A = ${formatNumber(area)}</span>.`
        ]
      });
    }

    if (type === "rhombus-area") {
      const d1 = getNumber("rhombus-big-diagonal");
      const d2 = getNumber("rhombus-small-diagonal");
      ensurePositive(d1, "La diagonal major");
      ensurePositive(d2, "La diagonal menor");
      const area = (d1 * d2) / 2;
      renderResult({
        title: "Rombe: àrea",
        summary: `L'àrea és <strong>${formatNumber(area)}</strong> unitats quadrades.`,
        steps: [
          "En un rombe, les diagonals permeten dividir la figura en triangles.",
          `Apliquem <span class='math'>A = (D · d) / 2</span>.`,
          `Substituïm: <span class='math'>A = (${formatNumber(d1)} · ${formatNumber(d2)}) / 2 = ${formatNumber(area)}</span>.`
        ]
      });
    }

    if (type === "regular-polygon-area") {
      const sides = getNumber("polygon-sides");
      const sideLength = getNumber("polygon-side-length");
      const apothem = getNumber("polygon-apothem");
      if (!Number.isInteger(sides)) throw new Error("El nombre de costats ha de ser un nombre enter.");
      if (sides < 3) throw new Error("Un polígon necessita almenys 3 costats.");
      ensurePositive(sideLength, "La longitud del costat");
      ensurePositive(apothem, "L'apotema");
      const perimeter = sides * sideLength;
      const area = (perimeter * apothem) / 2;
      renderResult({
        title: "Polígon regular: àrea i perímetre",
        summary: `Àrea: <strong>${formatNumber(area)}</strong> u² · Perímetre: <strong>${formatNumber(perimeter)}</strong> u.`,
        steps: [
          `Perímetre: <span class='math'>P = ${formatNumber(sides)} · ${formatNumber(sideLength)} = ${formatNumber(perimeter)}</span>.`,
          "Apliquem <span class='math'>A = (P · apotema) / 2</span>.",
          `Substituïm: <span class='math'>A = (${formatNumber(perimeter)} · ${formatNumber(apothem)}) / 2 = ${formatNumber(area)}</span>.`
        ]
      });
    }

    if (type === "circle-area") {
      const radius = getNumber("circle-radius");
      ensurePositive(radius, "El radi");
      const area = Math.PI * radius ** 2;
      const circumference = 2 * Math.PI * radius;
      renderResult({
        title: "Cercle: àrea i circumferència",
        summary: `Àrea: <strong>${formatNumber(area)}</strong> u² · Circumferència: <strong>${formatNumber(circumference)}</strong> u.`,
        steps: [
          `Àrea: <span class='math'>A = πr² = π · ${formatNumber(radius)}² = ${formatNumber(area)}</span>.`,
          `Circumferència: <span class='math'>C = 2πr = 2π · ${formatNumber(radius)} = ${formatNumber(circumference)}</span>.`
        ]
      });
    }

    if (type === "cube-volume") {
      const side = getNumber("cube-side");
      ensurePositive(side, "El costat");
      const volume = side ** 3;
      const surface = 6 * side ** 2;
      renderResult({
        title: "Cub: volum i superfície",
        summary: `Volum: <strong>${formatNumber(volume)}</strong> u³ · Superfície: <strong>${formatNumber(surface)}</strong> u².`,
        steps: [
          `Volum: <span class='math'>V = costat³ = ${formatNumber(side)}³ = ${formatNumber(volume)}</span>.`,
          `Superfície: <span class='math'>S = 6 · costat² = 6 · ${formatNumber(side)}² = ${formatNumber(surface)}</span>.`
        ]
      });
    }

    if (type === "rectangular-prism-volume") {
      const length = getNumber("rect-prism-length");
      const width = getNumber("rect-prism-width");
      const height = getNumber("rect-prism-height");
      ensurePositive(length, "La llargada");
      ensurePositive(width, "L'amplada");
      ensurePositive(height, "L'altura");
      const volume = length * width * height;
      renderResult({
        title: "Prisma rectangular: volum",
        summary: `El volum és <strong>${formatNumber(volume)}</strong> unitats cúbiques.`,
        steps: [
          "Un prisma rectangular té tres dimensions: llargada, amplada i altura.",
          `Apliquem <span class='math'>V = llargada · amplada · altura</span>.`,
          `Substituïm: <span class='math'>V = ${formatNumber(length)} · ${formatNumber(width)} · ${formatNumber(height)} = ${formatNumber(volume)}</span>.`
        ]
      });
    }

    if (type === "prism-volume") {
      const baseArea = getNumber("prism-base-area");
      const height = getNumber("prism-height");
      ensurePositive(baseArea, "L'àrea de la base");
      ensurePositive(height, "L'altura");
      const volume = baseArea * height;
      renderResult({
        title: "Prisma: volum",
        summary: `El volum és <strong>${formatNumber(volume)}</strong> unitats cúbiques.`,
        steps: [
          "En un prisma, el volum es calcula multiplicant l'àrea de la base per l'altura.",
          `Substituïm: <span class='math'>V = ${formatNumber(baseArea)} · ${formatNumber(height)} = ${formatNumber(volume)}</span>.`
        ]
      });
    }

    if (type === "pyramid-volume") {
      const baseArea = getNumber("pyramid-base-area");
      const height = getNumber("pyramid-height");
      ensurePositive(baseArea, "L'àrea de la base");
      ensurePositive(height, "L'altura");
      const volume = (baseArea * height) / 3;
      renderResult({
        title: "Piràmide: volum",
        summary: `El volum és <strong>${formatNumber(volume)}</strong> unitats cúbiques.`,
        steps: [
          "Una piràmide ocupa la tercera part del prisma amb la mateixa base i altura.",
          `Apliquem <span class='math'>V = (àrea base · altura) / 3</span>.`,
          `Substituïm: <span class='math'>V = (${formatNumber(baseArea)} · ${formatNumber(height)}) / 3 = ${formatNumber(volume)}</span>.`
        ]
      });
    }

    if (type === "cylinder-volume") {
      const radius = getNumber("cylinder-radius");
      const height = getNumber("cylinder-height");
      ensurePositive(radius, "El radi");
      ensurePositive(height, "L'altura");
      const baseArea = Math.PI * radius ** 2;
      const volume = baseArea * height;
      renderResult({
        title: "Cilindre: volum",
        summary: `El volum és <strong>${formatNumber(volume)}</strong> unitats cúbiques.`,
        steps: [
          `Primer calculem l'àrea de la base circular: <span class='math'>A = πr² = ${formatNumber(baseArea)}</span>.`,
          `Després multipliquem per l'altura: <span class='math'>V = ${formatNumber(baseArea)} · ${formatNumber(height)} = ${formatNumber(volume)}</span>.`
        ]
      });
    }

    if (type === "cone-volume") {
      const radius = getNumber("cone-radius");
      const height = getNumber("cone-height");
      ensurePositive(radius, "El radi");
      ensurePositive(height, "L'altura");
      const baseArea = Math.PI * radius ** 2;
      const volume = (baseArea * height) / 3;
      renderResult({
        title: "Con: volum",
        summary: `El volum és <strong>${formatNumber(volume)}</strong> unitats cúbiques.`,
        steps: [
          "Un con ocupa la tercera part d'un cilindre amb la mateixa base i altura.",
          `Àrea de la base: <span class='math'>A = πr² = ${formatNumber(baseArea)}</span>.`,
          `Volum: <span class='math'>V = (${formatNumber(baseArea)} · ${formatNumber(height)}) / 3 = ${formatNumber(volume)}</span>.`
        ]
      });
    }

    if (type === "sphere-volume") {
      const radius = getNumber("sphere-radius");
      ensurePositive(radius, "El radi");
      const volume = (4 / 3) * Math.PI * radius ** 3;
      renderResult({
        title: "Esfera: volum",
        summary: `El volum és <strong>${formatNumber(volume)}</strong> unitats cúbiques.`,
        steps: [
          "Per calcular el volum d'una esfera fem servir la fórmula <span class='math'>V = (4/3)πr³</span>.",
          `Elevem el radi al cub: <span class='math'>r³ = ${formatNumber(radius)}³ = ${formatNumber(radius ** 3)}</span>.`,
          `Substituïm: <span class='math'>V = (4/3)π · ${formatNumber(radius ** 3)} = ${formatNumber(volume)}</span>.`
        ]
      });
    }
  } catch (error) {
    renderError("Hi ha alguna dada geomètrica que no és vàlida.", error.message);
  }
});

/* Teorema de Pitàgores */

const pythagorasTemplates = {
  "hypotenuse": `
    <label>Catet a<input type="number" id="py-a" min="0" step="any" placeholder="Exemple: 3" required /></label>
    <label>Catet b<input type="number" id="py-b" min="0" step="any" placeholder="Exemple: 4" required /></label>
  `,
  "leg-a": `
    <label>Hipotenusa c<input type="number" id="py-c" min="0" step="any" placeholder="Exemple: 5" required /></label>
    <label>Catet b<input type="number" id="py-b" min="0" step="any" placeholder="Exemple: 4" required /></label>
  `,
  "leg-b": `
    <label>Hipotenusa c<input type="number" id="py-c" min="0" step="any" placeholder="Exemple: 5" required /></label>
    <label>Catet a<input type="number" id="py-a" min="0" step="any" placeholder="Exemple: 3" required /></label>
  `
};

function updatePythagorasInputs() {
  pythagorasInputs.innerHTML = pythagorasTemplates[pythagorasTarget.value];
}

pythagorasTarget.addEventListener("change", () => {
  updatePythagorasInputs();
  resetResult();
});

document.getElementById("pythagoras-form").addEventListener("submit", event => {
  event.preventDefault();

  try {
    const target = pythagorasTarget.value;

    if (target === "hypotenuse") {
      const a = getNumber("py-a");
      const b = getNumber("py-b");
      ensurePositive(a, "El catet a");
      ensurePositive(b, "El catet b");

      const cSquared = a ** 2 + b ** 2;
      const c = Math.sqrt(cSquared);

      renderResult({
        title: "Pitàgores: càlcul de la hipotenusa",
        summary: `La hipotenusa és <strong>c = ${formatNumber(c)}</strong>.`,
        steps: [
          "En un triangle rectangle, la hipotenusa és el costat més llarg i està davant de l'angle recte.",
          "Apliquem el teorema: <span class='math'>a² + b² = c²</span>.",
          `Substituïm: <span class='math'>${formatNumber(a)}² + ${formatNumber(b)}² = c²</span>.`,
          `Calculem els quadrats: <span class='math'>${formatNumber(a ** 2)} + ${formatNumber(b ** 2)} = ${formatNumber(cSquared)}</span>.`,
          `Fem l'arrel quadrada: <span class='math'>c = √${formatNumber(cSquared)} = ${formatNumber(c)}</span>.`
        ]
      });
    }

    if (target === "leg-a") {
      const c = getNumber("py-c");
      const b = getNumber("py-b");
      ensurePositive(c, "La hipotenusa c");
      ensurePositive(b, "El catet b");

      if (c <= b) {
        throw new Error("La hipotenusa ha de ser més gran que qualsevol catet. Revisa les dades.");
      }

      const aSquared = c ** 2 - b ** 2;
      const a = Math.sqrt(aSquared);

      renderResult({
        title: "Pitàgores: càlcul del catet a",
        summary: `El catet a és <strong>a = ${formatNumber(a)}</strong>.`,
        steps: [
          "Partim de <span class='math'>a² + b² = c²</span>.",
          "Aïllem el catet desconegut: <span class='math'>a² = c² - b²</span>.",
          `Substituïm: <span class='math'>a² = ${formatNumber(c)}² - ${formatNumber(b)}²</span>.`,
          `Calculem: <span class='math'>a² = ${formatNumber(c ** 2)} - ${formatNumber(b ** 2)} = ${formatNumber(aSquared)}</span>.`,
          `Fem l'arrel quadrada: <span class='math'>a = √${formatNumber(aSquared)} = ${formatNumber(a)}</span>.`
        ]
      });
    }

    if (target === "leg-b") {
      const c = getNumber("py-c");
      const a = getNumber("py-a");
      ensurePositive(c, "La hipotenusa c");
      ensurePositive(a, "El catet a");

      if (c <= a) {
        throw new Error("La hipotenusa ha de ser més gran que qualsevol catet. Revisa les dades.");
      }

      const bSquared = c ** 2 - a ** 2;
      const b = Math.sqrt(bSquared);

      renderResult({
        title: "Pitàgores: càlcul del catet b",
        summary: `El catet b és <strong>b = ${formatNumber(b)}</strong>.`,
        steps: [
          "Partim de <span class='math'>a² + b² = c²</span>.",
          "Aïllem el catet desconegut: <span class='math'>b² = c² - a²</span>.",
          `Substituïm: <span class='math'>b² = ${formatNumber(c)}² - ${formatNumber(a)}²</span>.`,
          `Calculem: <span class='math'>b² = ${formatNumber(c ** 2)} - ${formatNumber(a ** 2)} = ${formatNumber(bSquared)}</span>.`,
          `Fem l'arrel quadrada: <span class='math'>b = √${formatNumber(bSquared)} = ${formatNumber(b)}</span>.`
        ]
      });
    }
  } catch (error) {
    renderError("No es pot aplicar correctament el teorema de Pitàgores.", error.message);
  }
});

/* Service Worker */

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./sw.js");
      console.info("Service Worker registrat correctament.");
    } catch (error) {
      console.warn("No s'ha pogut registrar el Service Worker:", error);
    }
  });
}

updateFunctionInputs();
updateGeometryInputs();
updatePythagorasInputs();
