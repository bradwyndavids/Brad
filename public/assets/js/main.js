/* Mtanzani Excavating Diamond Dealer (Pty) Ltd — site behavior */
(function(){
  "use strict";

  /* Arm CSS-hidden reveal state only now that JS is confirmed running —
     keeps content visible by default if JS fails/never loads. */
  document.documentElement.classList.add("js-reveal");

  /* ---------- Utility bar height sync ----------
     The utility bar sits in normal flow above the fixed header; its height varies
     (wraps to multiple lines on narrow screens), so the header's fixed "top" offset
     is measured live rather than hardcoded — otherwise the two can overlap and the
     utility bar (higher z-index) blocks clicks on the header/nav-toggle beneath it. */
  var utilityBar = document.querySelector(".utility-bar");
  function syncUtilityBarHeight(){
    if(!utilityBar) return;
    document.documentElement.style.setProperty("--utility-bar-h", utilityBar.offsetHeight + "px");
  }
  syncUtilityBarHeight();
  window.addEventListener("resize", syncUtilityBarHeight);

  /* ---------- Sticky header ---------- */
  var header = document.querySelector(".site-header");
  function onScroll(){
    if(!header) return;
    if(window.scrollY > 40){ header.classList.add("is-scrolled"); }
    else{ header.classList.remove("is-scrolled"); }
    var btt = document.querySelector(".back-to-top");
    if(btt){ btt.classList.toggle("is-visible", window.scrollY > 600); }
  }
  document.addEventListener("scroll", onScroll, {passive:true});
  onScroll();

  /* ---------- Mobile drawer ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var drawer = document.querySelector(".mobile-drawer");
  if(toggle && drawer){
    toggle.addEventListener("click", function(){
      var open = toggle.classList.toggle("is-active");
      drawer.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    drawer.querySelectorAll(".mob-toggle").forEach(function(btn){
      btn.addEventListener("click", function(){
        var sub = btn.parentElement.querySelector(".sub");
        if(sub) sub.classList.toggle("is-open");
      });
    });
  }

  /* ---------- Back to top ---------- */
  var btt = document.querySelector(".back-to-top");
  if(btt){
    btt.addEventListener("click", function(){
      window.scrollTo({top:0, behavior:"smooth"});
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if("IntersectionObserver" in window && revealEls.length){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, {threshold:0.15, rootMargin:"0px 0px -60px 0px"});
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add("is-visible"); });
  }

  /* ---------- Animated counters ---------- */
  var counters = document.querySelectorAll("[data-counter]");
  function animateCounter(el){
    var target = parseFloat(el.getAttribute("data-counter"));
    var suffix = el.getAttribute("data-suffix") || "";
    var decimals = el.getAttribute("data-decimals") ? parseInt(el.getAttribute("data-decimals"),10) : 0;
    var duration = 1800;
    var start = null;
    function step(ts){
      if(!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var val = target * eased;
      el.textContent = val.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g,",") + suffix;
      if(progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if("IntersectionObserver" in window && counters.length){
    var cio = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){
          animateCounter(e.target);
          cio.unobserve(e.target);
        }
      });
    }, {threshold:0.4});
    counters.forEach(function(el){ cio.observe(el); });
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------- ESG progress bars ---------- */
  var esgBars = document.querySelectorAll("[data-esg]");
  if("IntersectionObserver" in window && esgBars.length){
    var eio = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){
          e.target.style.width = e.target.getAttribute("data-esg") + "%";
          eio.unobserve(e.target);
        }
      });
    }, {threshold:0.4});
    esgBars.forEach(function(el){ eio.observe(el); });
  }

  /* ---------- Forms: client validation + mailto fallback + honeypot ---------- */
  var forms = document.querySelectorAll("form[data-form]");
  forms.forEach(function(form){
    form.addEventListener("submit", function(ev){
      ev.preventDefault();
      var honeypot = form.querySelector('input[name="company_website"]');
      if(honeypot && honeypot.value){ return; }
      if(!form.checkValidity()){ form.reportValidity(); return; }

      var successBox = form.parentElement.querySelector(".form-success") || form.querySelector(".form-success");
      var data = new FormData(form);
      var formName = form.getAttribute("data-form");
      var lines = [];
      data.forEach(function(value, key){
        if(key === "company_website") return;
        lines.push(key.replace(/_/g," ") + ": " + value);
      });

      var recipient = form.getAttribute("data-recipient") || "info@mtanzaniedd.co.za";
      var subject = encodeURIComponent("[Website] " + formName + " submission");
      var body = encodeURIComponent(lines.join("\n"));
      var mailLink = "mailto:" + recipient + "?subject=" + subject + "&body=" + body;

      if(successBox){
        successBox.classList.add("is-visible");
        successBox.innerHTML = "Thank you — your " + formName.toLowerCase() + " has been prepared. " +
          "<a href=\"" + mailLink + "\" style=\"text-decoration:underline\">Click here if your email client did not open</a> to send it to our team.";
      }
      form.reset();
      window.location.href = mailLink;
    });
  });

  /* ---------- Hero particle canvas (mineral dust / ambient motion) ---------- */
  var canvas = document.querySelector("[data-hero-canvas]");
  if(canvas && canvas.getContext){
    var ctx = canvas.getContext("2d");
    var w, h, particles = [];
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function resize(){
      w = canvas.width = canvas.offsetWidth * devicePixelRatio;
      h = canvas.height = canvas.offsetHeight * devicePixelRatio;
    }
    function makeParticles(){
      particles = [];
      var count = Math.min(90, Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 18000));
      for(var i=0;i<count;i++){
        particles.push({
          x: Math.random()*w, y: Math.random()*h,
          r: (Math.random()*1.6+0.4) * devicePixelRatio,
          vy: (Math.random()*0.18+0.04) * devicePixelRatio,
          vx: (Math.random()-0.5)*0.06*devicePixelRatio,
          o: Math.random()*0.5+0.15
        });
      }
    }
    function draw(){
      ctx.clearRect(0,0,w,h);
      var grad = ctx.createLinearGradient(0,0,w,h);
      grad.addColorStop(0,"#2e2e33");
      grad.addColorStop(1,"#131417");
      ctx.fillStyle = grad;
      ctx.fillRect(0,0,w,h);

      ctx.save();
      var radial = ctx.createRadialGradient(w*0.75,h*0.25,0,w*0.75,h*0.25,w*0.6);
      radial.addColorStop(0,"rgba(184,134,11,0.18)");
      radial.addColorStop(1,"rgba(184,134,11,0)");
      ctx.fillStyle = radial;
      ctx.fillRect(0,0,w,h);
      ctx.restore();

      particles.forEach(function(p){
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle = "rgba(184,134,11," + p.o + ")";
        ctx.fill();
        p.y -= p.vy; p.x += p.vx;
        if(p.y < -10){ p.y = h+10; p.x = Math.random()*w; }
      });
    }
    function loop(){
      draw();
      if(!reduceMotion) requestAnimationFrame(loop);
    }
    resize(); makeParticles(); draw();
    if(!reduceMotion) requestAnimationFrame(loop);
    window.addEventListener("resize", function(){ resize(); makeParticles(); });
  }

  /* ---------- Current year ---------- */
  document.querySelectorAll("[data-year]").forEach(function(el){
    el.textContent = new Date().getFullYear();
  });
})();
