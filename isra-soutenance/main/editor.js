/* ============================================================
   editor.js — types a tiny syntax-highlighted program, then
   calls a callback so the page can reveal the surprise.
   Exposes window.runEditor(done).
   ============================================================ */
(function () {
  // program as [text, tokenClass] segments (newlines kept inline)
  const segs = [
    ["// graduation.js\n", "tok-com"],
    ["\n", null],
    ["const ", "tok-kw"], ["isra ", "tok-prop"], ["= ", "tok-punct"],
    ["new ", "tok-kw"], ["Graduate", "tok-fn"], ["({\n", "tok-punct"],
    ["  name", "tok-prop"], [": ", "tok-punct"], ["\"Isra Mejri\"", "tok-str"], [",\n", "tok-punct"],
    ["  field", "tok-prop"], [": ", "tok-punct"], ["\"Génie Logiciel & SI\"", "tok-str"], [",\n", "tok-punct"],
    ["});\n", "tok-punct"],
    ["\n", null],
    ["isra", "tok-prop"], [".", "tok-punct"], ["defendThesis", "tok-fn"], ["();", "tok-punct"],
    ["   ", null], ["// done \uD83C\uDFA4\n", "tok-com"],
    ["isra", "tok-prop"], [".", "tok-punct"], ["status ", "tok-prop"], ["= ", "tok-punct"],
    ["\"GRADUATED\"", "tok-str"], [";", "tok-punct"], ["  ", null], ["// \uD83C\uDF93\n", "tok-com"],
    ["\n", null],
    ["console", "tok-prop"], [".", "tok-punct"], ["log", "tok-fn"], ["(", "tok-punct"],
    ["`Congratulations, Isra!`", "tok-str"], [");", "tok-punct"],
  ];

  // flatten to chars carrying a class
  const chars = [];
  for (const [text, cls] of segs) {
    for (const ch of text) chars.push([ch, cls]);
  }

  window.runEditor = function (done) {
    const code = document.getElementById("code");
    const runLabel = document.getElementById("runLabel");
    if (!code) { if (done) done(); return; }

    const cursor = document.createElement("span");
    cursor.className = "cursor";

    let i = 0, lastCls = "__init__", span = null;
    code.appendChild(cursor);

    function tick() {
      if (i >= chars.length) return finish();
      const [ch, cls] = chars[i++];
      if (ch === "\n") {
        code.insertBefore(document.createTextNode("\n"), cursor);
        lastCls = "__nl__";
      } else {
        if (cls !== lastCls || !span) {
          span = document.createElement("span");
          if (cls) span.className = cls;
          code.insertBefore(span, cursor);
          lastCls = cls;
        }
        span.textContent += ch;
      }
      // small natural variance in typing speed
      const delay = ch === "\n" ? 120 : 26 + Math.random() * 34;
      setTimeout(tick, delay);
    }

    function finish() {
      // print the program output
      const out = document.createElement("span");
      out.className = "tok-out";
      out.textContent = "\n\n> Congratulations, Isra! \uD83C\uDF89";
      code.insertBefore(out, cursor);
      if (runLabel) { runLabel.textContent = "exited 0 ✓"; runLabel.classList.add("done"); }
      setTimeout(() => { cursor.remove(); if (done) done(); }, 850);
    }

    setTimeout(tick, 500);
  };
})();
