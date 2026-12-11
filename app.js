const products = {
  "ultimate-spider-man": { name: "Ultimate Spider-Man — Tome 1", price: 18 },
  "absolute-batman-1": { name: "Absolute Batman — N° 1", price: 4.9 },
  "ultimate-x-men": { name: "Ultimate X-Men — Tome 1", price: 18 },
  "superman-last-days": { name: "Superman — Les derniers jours", price: 22 },
  "absolute-wonder-woman": { name: "Absolute Wonder Woman — N° 1", price: 4.9 },
  "ultimate-black-panther": { name: "Ultimate Black Panther — Tome 1", price: 18 },
};

const cart = new Map();
const cartCount = document.querySelector("#cart-count");
const drawerCount = document.querySelector("#drawer-count");
const cartTotal = document.querySelector("#cart-total");
const cartItems = document.querySelector("#cart-items");
const cartOverlay = document.querySelector("#cart-overlay");
const toast = document.querySelector("#toast");
const cards = [...document.querySelectorAll(".product-card")];
let activeFilter = "all";
let toastTimeout;

const formatPrice = (price) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(price);

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

function renderCart() {
  const quantity = [...cart.values()].reduce((sum, item) => sum + item.quantity, 0);
  const total = [...cart.values()].reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartCount.textContent = quantity;
  drawerCount.textContent = `(${quantity})`;
  cartTotal.textContent = formatPrice(total);

  if (cart.size === 0) {
    cartItems.innerHTML = '<p class="cart-empty">Ton panier est encore dans une autre timeline.</p>';
    return;
  }

  cartItems.innerHTML = [...cart.entries()]
    .map(
      ([id, item]) => `
        <article class="cart-line">
          <div class="cart-line__swatch" aria-hidden="true">${item.name.split(" ")[0]}</div>
          <div>
            <h3>${item.name}</h3>
            <p>${formatPrice(item.price)} · Quantité ${item.quantity}</p>
            <button class="cart-line__remove" type="button" data-remove="${id}">Retirer</button>
          </div>
          <span class="cart-line__price">${formatPrice(item.price * item.quantity)}</span>
        </article>`,
    )
    .join("");
}

function addToCart(id) {
  const product = products[id];
  if (!product) return;
  const current = cart.get(id);
  cart.set(id, { ...product, quantity: (current?.quantity ?? 0) + 1 });
  renderCart();
  showToast(`${product.name} ajouté au panier`);
}

function updateCatalog() {
  const query = document.querySelector("#search-input").value.trim().toLocaleLowerCase("fr");
  let visibleCount = 0;

  cards.forEach((card) => {
    const matchesUniverse = activeFilter === "all" || card.dataset.universe === activeFilter;
    const matchesSearch = !query || card.dataset.name.includes(query);
    card.hidden = !(matchesUniverse && matchesSearch);
    if (!card.hidden) visibleCount += 1;
  });

  document.querySelector("#catalog-result").textContent =
    `${visibleCount} comic${visibleCount === 1 ? "" : "s"} à découvrir`;
  document.querySelector("#empty-state").hidden = visibleCount > 0;
}

function setFilter(filter) {
  activeFilter = filter;
  document.querySelectorAll("[data-filter]").forEach((button) => {
    const selected = button.dataset.filter === filter;
    button.classList.toggle("is-active", selected);
    if (button.classList.contains("filter-chip")) button.setAttribute("aria-pressed", selected);
  });
  updateCatalog();
  if (filter !== "all") document.querySelector("#selection").scrollIntoView({ behavior: "smooth" });
}

document.querySelectorAll("[data-add]").forEach((button) => {
  button.addEventListener("click", () => addToCart(button.dataset.add));
});

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

document.querySelector("#search-input").addEventListener("input", updateCatalog);

document.querySelector("#product-grid").addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    cart.delete(removeButton.dataset.remove);
    renderCart();
  }

  const saveButton = event.target.closest(".save-button");
  if (saveButton) {
    const saved = saveButton.classList.toggle("is-saved");
    saveButton.textContent = saved ? "♥" : "♡";
    saveButton.setAttribute("aria-pressed", saved);
    showToast(saved ? "Ajouté à ta liste de lecture" : "Retiré de ta liste de lecture");
  }
});

cartItems.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove]");
  if (!removeButton) return;
  cart.delete(removeButton.dataset.remove);
  renderCart();
});

const closeCart = () => {
  cartOverlay.hidden = true;
  document.body.style.overflow = "";
};
document.querySelector("#open-cart").addEventListener("click", () => {
  cartOverlay.hidden = false;
  document.body.style.overflow = "hidden";
  document.querySelector("#close-cart").focus();
});
document.querySelector("#close-cart").addEventListener("click", closeCart);
document.querySelector("#close-cart-backdrop").addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !cartOverlay.hidden) closeCart();
});

document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const emailInput = document.querySelector("#email-input");
  document.querySelector("#newsletter-message").textContent = "Bienvenue dans le club !";
  emailInput.value = "";
});

document.querySelector(".checkout-button").addEventListener("click", () => {
  showToast(cart.size ? "La commande en ligne sera bientôt disponible." : "Ajoute un comic avant de commander.");
});

renderCart();
setFilter("all");
