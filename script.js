/* ============================================
   RANDOM GROCERY — JavaScript
   Cart, Animations, Slider, Countdown, Scroll
   ============================================ */

// ── PRODUCT DATA ──
const products = [
  {
    id: 1,
    name: "Organic Avocados",
    weight: "Pack of 4",
    price: 249,
    oldPrice: 349,
    badge: "Bestseller",
    image: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&q=80"
  },
  {
    id: 2,
    name: "Fresh Strawberries",
    weight: "500g Box",
    price: 199,
    oldPrice: 299,
    badge: "Popular",
    image: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&q=80"
  },
  {
    id: 3,
    name: "Farm Fresh Eggs",
    weight: "12 pcs",
    price: 89,
    oldPrice: null,
    badge: null,
    image: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&q=80"
  },
  {
    id: 4,
    name: "Greek Yogurt",
    weight: "400g Tub",
    price: 159,
    oldPrice: 199,
    badge: "New",
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&q=80"
  },
  {
    id: 5,
    name: "Organic Bananas",
    weight: "1 Dozen",
    price: 59,
    oldPrice: null,
    badge: null,
    image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80"
  },
  {
    id: 6,
    name: "Mixed Nuts Pack",
    weight: "250g Premium",
    price: 449,
    oldPrice: 599,
    badge: "25% Off",
    image: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=400&q=80"
  },
  {
    id: 7,
    name: "Fresh Orange Juice",
    weight: "1 Litre",
    price: 129,
    oldPrice: null,
    badge: null,
    image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&q=80"
  },
  {
    id: 8,
    name: "Baby Spinach",
    weight: "200g Pack",
    price: 79,
    oldPrice: 99,
    badge: "Organic",
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80"
  }
];

// ── CART STATE ──
let cart = [];

// ── DOM ELEMENTS ──
const productsGrid = document.getElementById("productsGrid");
const cartBtn = document.getElementById("cartBtn");
const cartCount = document.getElementById("cartCount");
const cartOverlay = document.getElementById("cartOverlay");
const cartPopup = document.getElementById("cartPopup");
const cartClose = document.getElementById("cartClose");
const cartItems = document.getElementById("cartItems");
const cartEmpty = document.getElementById("cartEmpty");
const cartFooter = document.getElementById("cartFooter");
const cartTotal = document.getElementById("cartTotal");
const cartShopBtn = document.getElementById("cartShopBtn");
const navbar = document.getElementById("navbar");
const mobileToggle = document.getElementById("mobileToggle");
const navLinks = document.getElementById("navLinks");
const toastContainer = document.getElementById("toastContainer");
const newsletterForm = document.getElementById("newsletterForm");

// ── RENDER PRODUCTS ──
function renderProducts() {
  productsGrid.innerHTML = products.map((p, i) => `
    <div class="product-card reveal" data-delay="${i * 80}" data-id="${p.id}">
      <div class="product-img">
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
      </div>
      <div class="product-info">
        <h3 class="product-name">${p.name}</h3>
        <p class="product-weight">${p.weight}</p>
        <div class="product-bottom">
          <span class="product-price">
            ₹${p.price}
            ${p.oldPrice ? `<span class="old-price">₹${p.oldPrice}</span>` : ""}
          </span>
          <button class="add-to-cart" data-id="${p.id}" aria-label="Add ${p.name} to cart">
            <i class="fas fa-plus"></i>
          </button>
        </div>
      </div>
    </div>
  `).join("");

  // Re-initialize scroll reveal for new elements
  initScrollReveal();
}

// ── ADD TO CART ──
function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  updateCartUI();
  showToast(`${product.name} added to cart!`);

  // Button animation
  const btn = document.querySelector(`.add-to-cart[data-id="${id}"]`);
  if (btn) {
    btn.classList.add("added");
    btn.innerHTML = '<i class="fas fa-check"></i>';
    setTimeout(() => {
      btn.classList.remove("added");
      btn.innerHTML = '<i class="fas fa-plus"></i>';
    }, 1200);
  }

  // Cart count bump animation
  cartCount.classList.add("bump");
  setTimeout(() => cartCount.classList.remove("bump"), 350);
}

// ── REMOVE FROM CART ──
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCartUI();
}

// ── UPDATE CART UI ──
function updateCartUI() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCount.textContent = totalItems;

  if (cart.length === 0) {
    cartEmpty.style.display = "flex";
    cartFooter.style.display = "none";
    // Remove any cart item elements
    const items = cartItems.querySelectorAll(".cart-item");
    items.forEach(el => el.remove());
  } else {
    cartEmpty.style.display = "none";
    cartFooter.style.display = "block";

    // Remove existing cart items and rebuild
    const items = cartItems.querySelectorAll(".cart-item");
    items.forEach(el => el.remove());

    cart.forEach(item => {
      const div = document.createElement("div");
      div.classList.add("cart-item");
      div.innerHTML = `
        <div class="cart-item-img">
          <img src="${item.image}" alt="${item.name}" />
        </div>
        <div class="cart-item-details">
          <h4>${item.name}</h4>
          <span class="cart-item-price">₹${item.price} × ${item.qty}</span>
        </div>
        <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove ${item.name}">
          <i class="fas fa-trash-alt"></i>
        </button>
      `;
      cartItems.appendChild(div);
    });

    cartTotal.textContent = `₹${totalPrice.toLocaleString("en-IN")}`;
  }
}

// ── TOGGLE CART ──
function openCart() {
  cartOverlay.classList.add("active");
  cartPopup.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartOverlay.classList.remove("active");
  cartPopup.classList.remove("active");
  document.body.style.overflow = "";
}

// ── TOAST NOTIFICATION ──
function showToast(message) {
  const toast = document.createElement("div");
  toast.classList.add("toast");
  toast.innerHTML = `<i class="fas fa-check-circle"></i><span>${message}</span>`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("out");
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

// ── TESTIMONIAL SLIDER ──
let currentSlide = 0;
const track = document.getElementById("testimonialTrack");
const dotsContainer = document.getElementById("sliderDots");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
let totalSlides = 0;

function initSlider() {
  const cards = track.querySelectorAll(".testimonial-card");
  totalSlides = cards.length;

  // Create dots
  dotsContainer.innerHTML = "";
  for (let i = 0; i < totalSlides; i++) {
    const dot = document.createElement("div");
    dot.classList.add("slider-dot");
    if (i === 0) dot.classList.add("active");
    dot.addEventListener("click", () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }
}

function goToSlide(index) {
  currentSlide = index;
  track.style.transform = `translateX(-${currentSlide * 100}%)`;

  // Update dots
  const dots = dotsContainer.querySelectorAll(".slider-dot");
  dots.forEach((d, i) => d.classList.toggle("active", i === currentSlide));
}

function nextSlide() {
  goToSlide((currentSlide + 1) % totalSlides);
}

function prevSlide() {
  goToSlide((currentSlide - 1 + totalSlides) % totalSlides);
}

// Auto-slide every 5 seconds
let autoSlide = setInterval(nextSlide, 5000);

function resetAutoSlide() {
  clearInterval(autoSlide);
  autoSlide = setInterval(nextSlide, 5000);
}

// ── COUNTDOWN TIMER ──
function initCountdown() {
  // Set deadline 2 days, 14 hours from now
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + 2);
  deadline.setHours(deadline.getHours() + 14);

  function update() {
    const now = new Date();
    const diff = deadline - now;

    if (diff <= 0) return;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    document.getElementById("days1").textContent = String(days).padStart(2, "0");
    document.getElementById("hours1").textContent = String(hours).padStart(2, "0");
    document.getElementById("mins1").textContent = String(mins).padStart(2, "0");
    document.getElementById("secs1").textContent = String(secs).padStart(2, "0");
  }

  update();
  setInterval(update, 1000);
}

// ── SCROLL REVEAL ──
function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal:not(.visible)");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add("visible");
        }, parseInt(delay));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });

  elements.forEach(el => observer.observe(el));
}

// ── STICKY NAVBAR ──
function handleScroll() {
  if (window.scrollY > 60) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }

  // Active nav link based on scroll
  const sections = document.querySelectorAll("section[id]");
  const scrollPos = window.scrollY + 200;

  sections.forEach(section => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.getAttribute("id");

    if (scrollPos >= top && scrollPos < top + height) {
      document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
        if (link.getAttribute("href") === `#${id}`) {
          link.classList.add("active");
        }
      });
    }
  });
}

// ── SMOOTH SCROLL ──
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      // Close mobile menu if open
      navLinks.classList.remove("active");
      mobileToggle.classList.remove("active");
    }
  });
});

// ── EVENT LISTENERS ──

// Product grid click delegation
productsGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".add-to-cart");
  if (btn) {
    const id = parseInt(btn.dataset.id);
    addToCart(id);
  }
});

// Cart interactions
cartBtn.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
cartShopBtn.addEventListener("click", () => {
  closeCart();
});

// Cart item removal (delegation)
cartItems.addEventListener("click", (e) => {
  const btn = e.target.closest(".cart-item-remove");
  if (btn) {
    removeFromCart(parseInt(btn.dataset.id));
  }
});

// Mobile toggle
mobileToggle.addEventListener("click", () => {
  mobileToggle.classList.toggle("active");
  navLinks.classList.toggle("active");
});

// Slider controls
prevBtn.addEventListener("click", () => {
  prevSlide();
  resetAutoSlide();
});

nextBtn.addEventListener("click", () => {
  nextSlide();
  resetAutoSlide();
});

// Newsletter form
newsletterForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("newsletterEmail").value;
  if (email) {
    showToast("🎉 Subscribed successfully! Check your inbox.");
    newsletterForm.reset();
  }
});

// Scroll listener
window.addEventListener("scroll", handleScroll);

// Close cart on Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeCart();
    navLinks.classList.remove("active");
    mobileToggle.classList.remove("active");
    // Close chatbot
    const chatWidget = document.getElementById("chatbotWidget");
    if (chatWidget) chatWidget.classList.remove("open");
  }
});

// ── CHATBOT WIDGET ──
(function initChatbot() {
  const widget = document.getElementById("chatbotWidget");
  const toggleBtn = document.getElementById("chatbotToggle");
  const minimizeBtn = document.getElementById("chatbotMinimize");

  if (!widget || !toggleBtn) return;

  toggleBtn.addEventListener("click", () => {
    widget.classList.toggle("open");
  });

  if (minimizeBtn) {
    minimizeBtn.addEventListener("click", () => {
      widget.classList.remove("open");
    });
  }
})();

// ── INIT ──
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  initSlider();
  initCountdown();
  initScrollReveal();
  handleScroll();
});
