/* Andrew Hernandez - Personal Profile | HTML DOM + Vue 3 components */

/* ===== Plain JavaScript (HTML DOM) ===== */
document.addEventListener("DOMContentLoaded", function () {
  // 1. Back-to-top button
  var top = document.getElementById("topBtn");
  if (top) {
    window.addEventListener("scroll", function () {
      top.style.display = window.scrollY > 500 ? "block" : "none";
    });
    top.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // 2. Highlight the nav link of the section in view
  var navLinks = document.querySelectorAll("#mainNav a[href^='#']");
  var sections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          navLinks.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id);
          });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (s) { spy.observe(s); });

    // 3. Fade sections in as they scroll into view
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); reveal.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll("main .block .container").forEach(function (el) {
      el.classList.add("reveal");
      reveal.observe(el);
    });
  }
});

/* ===== Vue 3 components ===== */
if (window.Vue) {
  var createApp = Vue.createApp;

  /* ---- Picture gallery (v-for) ---- */
  var galleryEl = document.getElementById("gallery-app");
  if (galleryEl) {
    createApp({
      data: function () {
        return {
          current: 0,
          // To add a photo: put the file in images/ and add a line here.
          photos: [
            { src: "images/beach.jpg", caption: "Beach day." },
            { src: "images/profile.jpg", caption: "Me." }
          ]
        };
      },
      methods: {
        next: function () { this.current = (this.current + 1) % this.photos.length; },
        prev: function () { this.current = (this.current - 1 + this.photos.length) % this.photos.length; }
      },
      template:
        '<div>' +
        '<figure class="gal-main">' +
        '<img :src="photos[current].src" :alt="photos[current].caption">' +
        '<figcaption>{{ photos[current].caption }}</figcaption>' +
        '</figure>' +
        '<div class="gal-thumbs">' +
        '<button v-for="(p, i) in photos" :key="p.src" type="button" class="gal-thumb" :class="{ on: i === current }" :aria-label="\'Show photo: \' + p.caption" @click="current = i">' +
        '<img :src="p.src" alt="">' +
        '</button>' +
        '</div>' +
        '<div class="gal-nav">' +
        '<button type="button" class="btn-soft" @click="prev">&larr; Previous</button>' +
        '<button type="button" class="btn-soft" @click="next">Next &rarr;</button>' +
        '</div>' +
        '</div>'
    }).mount(galleryEl);
  }

  /* ---- Survey / guestbook form (v-model, v-for, v-if) ---- */
  var guestEl = document.getElementById("guestbook-app");
  if (guestEl) {
    createApp({
      data: function () {
        return { name: "", message: "", rating: "5", visitor: "Classmate", errors: [], entries: [] };
      },
      created: function () {
        try {
          var saved = JSON.parse(localStorage.getItem("ah-guestbook") || "[]");
          if (Array.isArray(saved)) this.entries = saved;
        } catch (e) { this.entries = []; }
      },
      computed: {
        average: function () {
          if (!this.entries.length) return "-";
          var sum = this.entries.reduce(function (t, e) { return t + Number(e.rating); }, 0);
          return (sum / this.entries.length).toFixed(1);
        }
      },
      methods: {
        save: function () {
          try { localStorage.setItem("ah-guestbook", JSON.stringify(this.entries)); } catch (e) { /* storage unavailable */ }
        },
        submit: function () {
          this.errors = [];
          if (this.name.trim().length < 2) this.errors.push("Please enter your name (at least 2 characters).");
          if (this.message.trim().length < 5) this.errors.push("Please write a message (at least 5 characters).");
          if (this.errors.length) return;
          this.entries.unshift({
            id: Date.now(), name: this.name.trim(), message: this.message.trim(),
            rating: this.rating, visitor: this.visitor, date: new Date().toLocaleDateString()
          });
          this.name = ""; this.message = ""; this.rating = "5";
          this.save();
        },
        remove: function (id) {
          this.entries = this.entries.filter(function (e) { return e.id !== id; });
          this.save();
        }
      },
      template:
        '<div class="row g-4">' +
        '<form class="col-lg-6" @submit.prevent="submit" novalidate>' +
        '<label class="gb-label" for="gb-name">Your name</label>' +
        '<input id="gb-name" type="text" class="gb-field" v-model="name" autocomplete="name">' +
        '<label class="gb-label" for="gb-visitor">I am a...</label>' +
        '<select id="gb-visitor" class="gb-field" v-model="visitor"><option>Classmate</option><option>Teacher</option><option>Friend</option><option>Recruiter</option><option>Other</option></select>' +
        '<label class="gb-label" for="gb-rating">How do you like my website?</label>' +
        '<select id="gb-rating" class="gb-field" v-model="rating"><option value="5">5 - Awesome</option><option value="4">4 - Great</option><option value="3">3 - Good</option><option value="2">2 - Okay</option><option value="1">1 - Needs work</option></select>' +
        '<label class="gb-label" for="gb-msg">Comment</label>' +
        '<textarea id="gb-msg" class="gb-field" rows="4" v-model="message"></textarea>' +
        '<p class="gb-error" v-for="e in errors" :key="e" role="alert">{{ e }}</p>' +
        '<div class="mt-3"><button type="submit" class="btn-soft">Sign the guestbook</button></div>' +
        '</form>' +
        '<div class="col-lg-6">' +
        '<h3 class="gb-title">Guestbook ({{ entries.length }}) &middot; Average rating: {{ average }}</h3>' +
        '<p v-if="!entries.length">No entries yet. Be the first to sign!</p>' +
        '<div class="gb-entry" v-for="e in entries" :key="e.id">' +
        '<button type="button" class="gb-del" :aria-label="\'Delete entry by \' + e.name" @click="remove(e.id)">&times;</button>' +
        '<strong>{{ e.name }}</strong> <small>({{ e.visitor }} &middot; {{ e.rating }}/5 &middot; {{ e.date }})</small>' +
        '<p>{{ e.message }}</p>' +
        '</div>' +
        '<p class="small mb-0" style="color:var(--quiet)">Entries are saved only in your own browser.</p>' +
        '</div>' +
        '</div>'
    }).mount(guestEl);
  }
}
