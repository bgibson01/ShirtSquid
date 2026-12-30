// Minimum order: 12 per ink color. Dark shirts take up to 5 colors, light up to 6.
const PER_COLOR = 12;
const MAX_COLORS = { dark: 5, light: 6 };
const INKS = ["#ffd23f", "#f26b4e", "#4fb3b3", "#f7a8b8", "#8fce7a", "#7a5ea8"];

const $ = (id) => document.getElementById(id);
const calc = $("calc");

function updateCalc() {
  const shirt = calc.elements.shirt.value;
  const max = MAX_COLORS[shirt];
  for (const r of calc.elements.n) r.disabled = Number(r.value) > max;
  if (!calc.elements.n.value || Number(calc.elements.n.value) > max) calc.elements.n.value = String(max);
  const n = Number(calc.elements.n.value);

  $("tee").classList.toggle("light", shirt === "light");
  $("min-n").textContent = n * PER_COLOR;
  // Split the printed circle into one band per ink color.
  const h = 108 / n;
  $("bands").innerHTML = INKS.slice(0, n)
    .map((c, i) => `<rect x="90" y="${96 + i * h}" width="120" height="${h - (n > 1 ? 3 : 0)}" fill="${c}"/>`)
    .join("");
}
calc.hidden = $("tee").hidden = false;
calc.addEventListener("change", updateCalc);
updateCalc();

// Facebook's own page embed. No access token needed, and it only loads when asked for.
const fbBtn = $("fb-load");
fbBtn.hidden = false;
fbBtn.addEventListener("click", () => {
  const width = Math.min(500, Math.max(180, Math.floor($("fb-feed").clientWidth)));
  const frame = document.createElement("iframe");
  frame.title = "Latest Facebook posts from Shirt Squid";
  frame.src = "https://www.facebook.com/plugins/page.php?" + new URLSearchParams({
    href: "https://www.facebook.com/shirtsquid", tabs: "timeline", width, height: 700,
    small_header: true, adapt_container_width: true, hide_cover: true,
  });
  $("fb-feed").append(frame);
  fbBtn.hidden = true;
});

// The form writes an email in the visitor's own mail app; nothing is sent from this page.
const form = $("quote-form");
form.hidden = false;
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form));
  const body = [
    `Name: ${f.name}`, `Reach me at: ${f.contact}`, `Need: ${f.item}`,
    f.qty && `How many: ${f.qty}`, f.date && `Needed by: ${f.date}`, f.details && `Design: ${f.details}`,
  ].filter(Boolean).join("\n");

  const done = $("form-done");
  done.textContent = "Your email app should open now. Press send there to finish. If nothing opened, copy this and email it to shirtsquid@gmail.com:";
  const pre = document.createElement("pre");
  pre.textContent = body;
  done.append(pre);

  location.href = `mailto:shirtsquid@gmail.com?subject=${encodeURIComponent("Quote request from " + f.name)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;
});
