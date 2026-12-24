/* Theme, mobile menu, filters, copy, scroll reveal, counters, light parallax.
   No dependencies. Everything motion-related respects prefers-reduced-motion. */
(function () {
  "use strict";

  window.__mp = true;
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var narrow = window.matchMedia("(max-width: 760px)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* ---------- theme ---------- */
  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch (e) {}
    });
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = document.getElementById("menu-btn");
  var menu = document.getElementById("mobile-menu");

  function setMenu(open) {
    if (!menuBtn || !menu) return;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menu.hidden = !open;
    document.documentElement.classList.toggle("menu-open", open);
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      setMenu(menu.hidden);
    });

    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !menu.hidden) {
        setMenu(false);
        menuBtn.focus();
      }
    });

    var onChange = function (event) {
      if (event.matches) setMenu(false);
    };
    if (narrow.addEventListener) narrow.addEventListener("change", onChange);
    else if (narrow.addListener) narrow.addListener(onChange);
  }

  /* ---------- project filters ---------- */
  var filterGroup = document.querySelector(".filters");
  var items = Array.prototype.slice.call(document.querySelectorAll(".work__item"));

  if (filterGroup && items.length) {
    filterGroup.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-filter]");
      if (!btn) return;
      var key = btn.getAttribute("data-filter");

      Array.prototype.forEach.call(filterGroup.querySelectorAll("[data-filter]"), function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });

      items.forEach(function (item) {
        var cats = (item.getAttribute("data-cats") || "").split(" ");
        item.hidden = key !== "all" && cats.indexOf(key) === -1;
      });
    });
  }

  /* ---------- copy buttons ---------- */
  document.addEventListener("click", function (event) {
    var btn = event.target.closest(".copy-btn");
    if (!btn) return;
    var value = btn.getAttribute("data-copy") || "";
    var doneLabel = btn.getAttribute("data-done") || "Copied";
    var baseLabel = btn.getAttribute("data-label") || btn.textContent;

    function done() {
      btn.textContent = doneLabel;
      btn.classList.add("is-done");
      window.setTimeout(function () {
        btn.textContent = baseLabel;
        btn.classList.remove("is-done");
      }, 1600);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done, function () {});
    } else {
      var area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        done();
      } catch (e) {}
      document.body.removeChild(area);
    }
  });

  /* ---------- scroll reveal ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  var artEls = Array.prototype.slice.call(document.querySelectorAll(".art"));

  function showAll() {
    revealEls.forEach(function (el) {
      el.classList.add("in");
    });
    artEls.forEach(function (el) {
      el.classList.add("in");
    });
  }

  if (!("IntersectionObserver" in window) || reduce.matches) {
    showAll();
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });

    var artObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          artObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.05 }
    );
    artEls.forEach(function (el) {
      artObserver.observe(el);
    });
  }

  /* ---------- counters ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll(".count[data-count]"));

  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduce.matches || isNaN(target)) {
      el.textContent = String(target) + suffix;
      return;
    }
    var duration = 1400;
    var start = null;
    function step(now) {
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased)) + suffix;
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  if (counters.length) {
    if (!("IntersectionObserver" in window) || reduce.matches) {
      counters.forEach(runCounter);
    } else {
      var countObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            runCounter(entry.target);
            countObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach(function (el) {
        countObserver.observe(el);
      });
    }
  }

  /* ---------- card pointer glow ---------- */
  if (finePointer.matches && !reduce.matches) {
    Array.prototype.forEach.call(document.querySelectorAll(".card"), function (card) {
      card.addEventListener(
        "pointermove",
        function (event) {
          var rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", ((event.clientX - rect.left) / rect.width) * 100 + "%");
          card.style.setProperty("--my", ((event.clientY - rect.top) / rect.height) * 100 + "%");
        },
        { passive: true }
      );
    });
  }

  /* ---------- hero parallax ---------- */
  var heroArt = document.querySelector(".hero__art");
  if (heroArt && finePointer.matches && !reduce.matches) {
    var pending = false;
    document.addEventListener(
      "pointermove",
      function (event) {
        if (pending) return;
        pending = true;
        window.requestAnimationFrame(function () {
          pending = false;
          var x = (event.clientX / window.innerWidth - 0.5) * 2;
          var y = (event.clientY / window.innerHeight - 0.5) * 2;
          heroArt.style.setProperty("--px", (-x * 16).toFixed(1));
          heroArt.style.setProperty("--py", (-y * 12).toFixed(1));
        });
      },
      { passive: true }
    );
  }

  /* ---------- scroll float on small shapes ---------- */
  var floats = Array.prototype.slice.call(document.querySelectorAll("[data-float]"));
  if (floats.length && !reduce.matches && !narrow.matches) {
    var ticking = false;
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        var mid = window.innerHeight / 2;
        floats.forEach(function (el) {
          var factor = parseFloat(el.getAttribute("data-float")) || 0.05;
          var rect = el.getBoundingClientRect();
          var offset = rect.top + rect.height / 2 - mid;
          var shift = Math.max(-12, Math.min(12, offset * factor));
          el.style.setProperty("--sy", shift.toFixed(1));
        });
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- code terminal typing ---------- */
  var term = document.querySelector("[data-term]");
  if (term && !reduce.matches) {
    var termCode = term.querySelector("[data-term-code]");
    var termFile = term.querySelector("[data-term-file]");
    var termDataEl = term.querySelector("[data-term-data]");
    var snippets = null;
    try {
      snippets = JSON.parse(termDataEl.textContent);
    } catch (e) {
      snippets = null;
    }

    if (snippets && snippets.length && termCode) {
      // reuse the static caret rendered in the markup (it also serves the no-JS and reduced-motion view)
      var caret = term.querySelector(".term__body > .term__caret");
      if (!caret) {
        caret = document.createElement("span");
        caret.className = "term__caret";
        caret.setAttribute("aria-hidden", "true");
      }

      var build = function (snippet) {
        termCode.textContent = "";
        return snippet.lines.map(function (tokens) {
          var line = document.createElement("span");
          line.className = "term__line";
          tokens.forEach(function (token) {
            var span = document.createElement("span");
            span.className = "tk tk--" + token.c;
            span.setAttribute("data-full", token.t);
            span.textContent = "";
            line.appendChild(span);
          });
          termCode.appendChild(line);
          return line;
        });
      };

      var index = 0;
      var timer = null;

      var run = function () {
        var snippet = snippets[index % snippets.length];
        if (termFile) termFile.textContent = snippet.file;
        var lines = build(snippet);
        var li = 0;
        var ti = 0;
        var ci = 0;
        var current = null;

        var step = function () {
          if (li >= lines.length) {
            timer = window.setTimeout(function () {
              index++;
              run();
            }, 3400);
            return;
          }
          var line = lines[li];
          if (!current) {
            if (ti >= line.children.length) {
              li++;
              ti = 0;
              line.appendChild(caret);
              timer = window.setTimeout(step, 190);
              return;
            }
            current = line.children[ti];
            ci = 0;
            line.appendChild(caret);
          }
          var full = current.getAttribute("data-full") || "";
          if (ci < full.length) {
            ci++;
            current.textContent = full.slice(0, ci);
            timer = window.setTimeout(step, 16 + Math.random() * 26);
          } else {
            current = null;
            ti++;
            timer = window.setTimeout(step, 12);
          }
        };

        step();
      };

      // start when the panel first comes into view, so the loop is fresh when it is read
      if ("IntersectionObserver" in window) {
        var termObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            termObserver.disconnect();
            run();
          });
        }, { threshold: 0.35 });
        termObserver.observe(term);
      } else {
        run();
      }

      // a visitor who flips reduced-motion on mid-visit gets the finished snippet instead
      var stopTyping = function () {
        if (!reduce.matches) return;
        window.clearTimeout(timer);
        termCode.innerHTML = snippets[0].lines
          .map(function (tokens) {
            return (
              '<span class="term__line">' +
              tokens
                .map(function (token) {
                  return '<span class="tk tk--' + token.c + '">' + token.t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") + "</span>";
                })
                .join("") +
              "</span>"
            );
          })
          .join("");
      };
      if (reduce.addEventListener) reduce.addEventListener("change", stopTyping);
      else if (reduce.addListener) reduce.addListener(stopTyping);
    }
  }

  /* ---------- current section in nav ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var sections = links
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.charAt(0) === "#" ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (link) {
            if (link.getAttribute("href") === "#" + entry.target.id) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }
})();
