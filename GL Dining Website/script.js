"use strict";

const pages = [
  ["index", "Home"],
  ["library", "The Library"],
  ["blu", "Blu"],
  ["menu", "Menu"],
  ["happy-hour", "Happy Hour"],
  ["contact", "Visit"],
  ["apply", "Jobs"],
  ["search", "Search"]
];

const currentPage = document.body.dataset.page;
const header = document.getElementById("site-header");
const footer = document.getElementById("site-footer");

const links = pages.map(([file, name]) => {
  const current = file === currentPage ? ' aria-current="page"' : "";
  return `<a href="${file}.html"${current}>${name}</a>`;
}).join("");

header.innerHTML = `
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="wrap site-bar">
    <a class="wordmark" href="index.html" aria-label="GL Dining home"><span>GL</span> Dining</a>
    <button class="button secondary nav-toggle" type="button"
      aria-expanded="false" aria-controls="primary-navigation">Menu</button>
    <nav class="site-nav" id="primary-navigation" aria-label="Main navigation">${links}</nav>
  </div>
`;

footer.innerHTML = `
  <div class="wrap footer-grid">
    <div><strong>Good Life Dining</strong><p>Norman, Oklahoma</p></div>
    <div>
      <strong>The Library Bar &amp; Grill</strong>
      <address>607 W. Boyd St.<br>Norman, OK 73069</address>
      <a href="tel:+14053667465">(405) 366-7465</a>
    </div>
    <div>
      <strong>Explore</strong>
      <ul>
        <li><a href="about.html">About GL Dining</a></li>
        <li><a href="blu.html">Blu’s history</a></li>
        <li><a href="contact.html">Hours &amp; contact</a></li>
        <li><a href="apply.html">Jobs</a></li>
      </ul>
    </div>
  </div>
`;

const toggle = header.querySelector(".nav-toggle");
const navigation = document.getElementById("primary-navigation");

function setNavigationOpen(open) {
  toggle.setAttribute("aria-expanded", String(open));
  navigation.classList.toggle("is-open", open);
}

toggle.addEventListener("click", () => {
  setNavigationOpen(toggle.getAttribute("aria-expanded") === "false");
});

header.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    setNavigationOpen(false);
    toggle.focus();
  }
});

const gallery = document.getElementById("site-gallery");
const photos = [
  {
    url: "https://d1pk12b7bb81je.cloudfront.net/images/photos/55/55374_library3.jpg",
    alt: "The bar and tap wall inside The Library",
    caption: "Inside The Library",
    credit: "Travel Oklahoma",
    source: "https://www.travelok.com/listings/view.profile/id.4518"
  },
  {
    url: "https://d1pk12b7bb81je.cloudfront.net/images/photos/55/55376_library5.jpg",
    alt: "A row of draft taps at The Library",
    caption: "The Library’s draft taps",
    credit: "Travel Oklahoma",
    source: "https://www.travelok.com/listings/view.profile/id.4518"
  },
  {
    url: "https://assets.simpleviewinc.com/simpleview/image/upload/c_fill%2Cf_jpg%2Ch_400%2Cq_65%2Cw_640/v1/crm/normanok/472558785_9746499455364483_4500721664787133641_n_DD156A1E-9532-3FCF-EC2C0E596936FF19-dd156940cbb67f5_dd156f39-9bcc-2138-d825398ad201e261.jpg",
    alt: "The blue neon sign on Blu’s former storefront",
    caption: "Blu’s former downtown storefront",
    credit: "View photo from Visit Norman"
  }
];

if (gallery) {
  gallery.setAttribute("aria-labelledby", "gallery-title");
  gallery.innerHTML = `
    <h2 id="gallery-title">GL Dining in photos</h2>
    <div class="gallery">
      <figure>
        <img width="720" height="480" loading="lazy" alt="">
        <figcaption aria-live="polite">
          <span class="photo-caption"></span>
          <a class="photo-credit meta"></a>
        </figcaption>
      </figure>
      <div class="actions">
        <button class="button secondary" type="button" data-photo="previous">Previous</button>
        <button class="button secondary" type="button" data-photo="next">Next</button>
        <button class="button secondary" type="button" data-photo="play">Play slideshow</button>
      </div>
    </div>
  `;

  const image = gallery.querySelector("img");
  const caption = gallery.querySelector(".photo-caption");
  const credit = gallery.querySelector(".photo-credit");
  const figureCaption = gallery.querySelector("figcaption");
  const play = gallery.querySelector('[data-photo="play"]');
  let photoIndex = 0;
  let slideshow = null;

  function showPhoto(index) {
    photoIndex = (index + photos.length) % photos.length;
    const photo = photos[photoIndex];
    image.alt = photo.alt;
    image.src = photo.url;
    caption.textContent = photo.caption + " · ";
    credit.href = photo.source ?? photo.url;
    credit.textContent = photo.credit;
  }

  function pauseSlideshow() {
    window.clearInterval(slideshow);
    slideshow = null;
    play.textContent = "Play slideshow";
    figureCaption.setAttribute("aria-live", "polite");
  }

  for (const [direction, offset] of [["previous", -1], ["next", 1]]) {
    gallery.querySelector(`[data-photo="${direction}"]`).addEventListener("click", () => {
      pauseSlideshow();
      showPhoto(photoIndex + offset);
    });
  }

  play.addEventListener("click", () => {
    if (slideshow !== null) {
      pauseSlideshow();
      return;
    }

    play.textContent = "Pause slideshow";
    figureCaption.setAttribute("aria-live", "off");
    slideshow = window.setInterval(() => showPhoto(photoIndex + 1), 5500);
  });

  showPhoto(0);
  gallery.hidden = false;
}

function includesWords(content, query) {
  const source = content.toLowerCase();
  return query.toLowerCase().trim().split(/\s+/).every((word) => source.includes(word));
}

const filters = document.getElementById("menu-filters");

if (filters) {
  const category = document.getElementById("menu-category");
  const query = document.getElementById("menu-query");
  const priceLimit = document.getElementById("under-ten");
  const status = document.getElementById("menu-status");
  const sections = document.querySelectorAll(".menu-group");

  function filterMenu() {
    let count = 0;

    for (const section of sections) {
      const matchesCategory = category.value === "all" || category.value === section.dataset.category;
      let sectionCount = 0;

      for (const item of section.querySelectorAll("li")) {
        const price = Number(item.querySelector("data").value);
        const matchesPrice = !priceLimit.checked || price <= 10;
        item.hidden = !(matchesCategory && matchesPrice && includesWords(item.textContent, query.value));

        if (!item.hidden) {
          sectionCount += 1;
        }
      }

      section.hidden = sectionCount === 0;
      count += sectionCount;
    }

    status.textContent = count === 0
      ? "No items match. Try a different search or reset your filters."
      : `${count} menu ${count === 1 ? "item" : "items"}`;
  }

  filters.addEventListener("input", filterMenu);

  document.getElementById("reset-menu").addEventListener("click", () => {
    category.value = "all";
    query.value = "";
    priceLimit.checked = false;
    filterMenu();
    query.focus();
  });

  filterMenu();
  filters.hidden = false;
}

const searchForm = document.getElementById("site-search");

if (searchForm) {
  const query = document.getElementById("site-query");
  const status = document.getElementById("search-status");
  const results = document.querySelectorAll("#search-results li");
  query.value = new URLSearchParams(window.location.search).get("q") || "";

  function searchPages() {
    let count = 0;

    for (const result of results) {
      const content = result.textContent + " " + result.dataset.keywords;
      result.hidden = !includesWords(content, query.value);

      if (!result.hidden) {
        count += 1;
      }
    }

    status.textContent = count === 0
      ? "No pages match. Try menu, hours or Blu."
      : `${count} ${count === 1 ? "page" : "pages"}`;
  }

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    searchPages();
  });

  query.addEventListener("input", searchPages);
  searchPages();
  searchForm.hidden = false;
}

const groupForm = document.getElementById("group-form");

if (groupForm) {
  const draft = document.getElementById("email-draft");
  const status = document.getElementById("group-status");

  groupForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = new FormData(groupForm);
    const subject = encodeURIComponent("Group visit inquiry for The Library");
    const message = [
      "Hello, I’d like to ask about bringing a group to The Library.",
      "",
      `Name: ${data.get("name").trim()}`,
      `Preferred date: ${data.get("date")}`,
      `Number of guests: ${data.get("guests")}`,
      `Notes: ${data.get("notes").trim() || "None"}`
    ].join("\n");

    draft.href = `mailto:librarybarandgrill@gmail.com?subject=${subject}&body=${encodeURIComponent(message)}`;
    draft.hidden = false;
    status.textContent = "Your draft is ready to open in your email app.";
  });

  groupForm.addEventListener("input", () => {
    draft.hidden = true;
    status.textContent = "";
  });

  groupForm.hidden = false;
}