// --- CẤU HÌNH CHUNG & KHỞI TẠO ---
document.addEventListener("DOMContentLoaded", () => {
  updateCartUI();

  // Menu Mobile
  const menuBtn = document.getElementById("mobile-menu-button");
  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      document.getElementById("mobile-menu").classList.toggle("hidden");
    });
  }

  // Tự động nhận diện trang để chạy hàm khởi tạo
  if (document.querySelector(".btn-add-to-cart")) initProductPage();
  if (document.getElementById("cart-items-list")) initCartPage();
  if (document.getElementById("order-form")) initOrderPage();
  if (document.getElementById("login-form")) initLoginPage();
  if (document.getElementById("feedback-form")) initFeedbackPage();
});

// Hàm định dạng tiền tệ VNĐ
function formatCurrency(amount) {
  return amount.toLocaleString("vi-VN") + "đ";
}

// Cập nhật con số trên icon giỏ hàng (Header)
function updateCartUI() {
  const cartCountElement = document.getElementById("cart-count");
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (cartCountElement) {
    cartCountElement.textContent = totalCount;
  }

  // Xử lý Hiển thị Đăng nhập/Đăng xuất
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const authBtn =
    document.querySelector('a[href="dangky.html"]') ||
    document.querySelector('a[href="register.html"]');

  if (isLoggedIn && authBtn) {
    const userName = localStorage.getItem("userName") || "User";
    authBtn.textContent = `THOÁT (${userName})`;
    authBtn.href = "#";
    authBtn.classList.add("bg-red-900");
    authBtn.onclick = (e) => {
      e.preventDefault();
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("userName");
      window.location.reload();
    };
  }
}

// --- HÀM THÔNG BÁO (NOTIFICATION) ---
function showNotification(message) {
  let container =
    document.getElementById("notification-container") ||
    (() => {
      const c = document.createElement("div");
      c.id = "notification-container";
      c.className = "fixed bottom-5 right-5 z-[9999] space-y-3";
      document.body.appendChild(c);
      return c;
    })();

  const note = document.createElement("div");
  note.className =
    "p-4 bg-[#1a1a1a] text-white border-l-4 border-brand-gold rounded-xl shadow-2xl transform transition-all duration-500 translate-x-full flex items-center";
  note.innerHTML = `<i class="fas fa-check-circle text-brand-gold mr-3"></i> <span class="text-sm font-bold">${message}</span>`;

  container.appendChild(note);
  setTimeout(() => note.classList.remove("translate-x-full"), 10);
  setTimeout(() => {
    note.classList.add("opacity-0");
    setTimeout(() => note.remove(), 500);
  }, 2500);
}

// --- XỬ LÝ TRANG SẢN PHẨM ---
function initProductPage() {
  document.querySelectorAll(".btn-add-to-cart").forEach((button) => {
    button.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-add-to-cart");
      const id = btn.dataset.id;
      const name = btn.dataset.name;
      const price = parseInt(btn.dataset.price);

      let cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const idx = cart.findIndex((item) => item.id === id);

      if (idx > -1) {
        cart[idx].quantity += 1;
      } else {
        cart.push({ id, name, price, quantity: 1 });
      }

      localStorage.setItem("cart", JSON.stringify(cart));
      updateCartUI();
      showNotification(`Đã thêm ${name} vào giỏ!`);
    });
  });
}

// --- XỬ LÝ TRANG PHẢN HỒI ---
function initFeedbackPage() {
  const feedbackForm = document.getElementById("feedback-form");
  if (feedbackForm) {
    feedbackForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const customerName = document.getElementById("name").value;
      showNotification(
        `Cảm ơn ${customerName}! Chúng tôi đã nhận được phản hồi của bạn.`,
      );
      feedbackForm.reset();
    });
  }
}

// --- XỬ LÝ TRANG GIỎ HÀNG ---
function initCartPage() {
  renderCart();
}

function renderCart() {
  const listContainer = document.getElementById("cart-items-list");
  if (!listContainer) return;

  let cart = JSON.parse(localStorage.getItem("cart") || "[]");
  let total = 0;

  if (cart.length === 0) {
    listContainer.innerHTML =
      '<p class="text-gray-500 text-center py-20 italic">Giỏ hàng đang trống...</p>';
    if (document.getElementById("total-amount"))
      document.getElementById("total-amount").textContent = "0đ";
    return;
  }

  listContainer.innerHTML = cart
    .map((item, index) => {
      total += item.price * item.quantity;
      return `
        <div class="cart-item flex items-center justify-between border-b border-white/5 py-6">
            <div>
                <h3 class="font-bold uppercase text-white tracking-wide">${item.name}</h3>
                <p class="text-brand-gold text-sm font-bold">${formatCurrency(item.price)}</p>
            </div>
            <div class="flex items-center space-x-8">
                <div class="flex items-center bg-brand-soft border border-white/10 rounded-xl p-1">
                    <button onclick="changeQty(${index}, -1)" class="w-8 h-8 flex items-center justify-center hover:text-brand-gold">-</button>
                    <span class="w-10 text-center text-sm font-bold">${item.quantity}</span>
                    <button onclick="changeQty(${index}, 1)" class="w-8 h-8 flex items-center justify-center hover:text-brand-gold">+</button>
                </div>
                <button onclick="removeItem(${index})" class="text-gray-600 hover:text-red-500 transition px-2">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </div>
        </div>`;
    })
    .join("");

  if (document.getElementById("total-amount")) {
    document.getElementById("total-amount").textContent = formatCurrency(total);
  }
}

// --- XỬ LÝ TRANG ĐẶT HÀNG ---
function initOrderPage() {
  let cart = JSON.parse(localStorage.getItem("cart") || "[]");
  const summary = document.getElementById("order-summary-list");
  const orderForm = document.getElementById("order-form");
  const totalElem = document.getElementById("total-amount");

  if (summary) {
    if (cart.length === 0) {
      summary.innerHTML = `<p class="text-white font-bold text-center py-4">GIỎ HÀNG TRỐNG KHÔNG THỂ ĐẶT HÀNG</p>`;
      if (totalElem) totalElem.textContent = "0đ";

      // Khóa nút đặt hàng
      const submitBtn = orderForm?.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add("opacity-50", "cursor-not-allowed");
        submitBtn.textContent = "GIỎ HÀNG ĐANG TRỐNG";
      }
    } else {
      let total = 0;
      summary.innerHTML = cart
        .map((item) => {
          total += item.price * item.quantity;
          return `<div class="flex justify-between mb-2">
                    <span class="text-gray-400">${item.name} x${item.quantity}</span>
                    <span class="text-white font-bold">${formatCurrency(item.price * item.quantity)}</span>
                </div>`;
        })
        .join("");
      if (totalElem) totalElem.textContent = formatCurrency(total);
    }
  }

  orderForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    let checkCart = JSON.parse(localStorage.getItem("cart") || "[]");
    if (checkCart.length === 0) {
      alert(
        "Giỏ hàng của bạn đang trống. Vui lòng thêm sản phẩm trước khi đặt hàng!",
      );
      return;
    }
    alert("Cảm ơn bạn! Đơn hàng đã được ghi nhận.");
    localStorage.removeItem("cart");
    window.location.href = "index.html";
  });
}

// --- CÁC HÀM TOÀN CỤC ---
window.changeQty = (index, delta) => {
  let cart = JSON.parse(localStorage.getItem("cart") || "[]");
  cart[index].quantity += delta;
  if (cart[index].quantity < 1) cart[index].quantity = 1;
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
  updateCartUI();
};

window.removeItem = (index) => {
  let cart = JSON.parse(localStorage.getItem("cart") || "[]");
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
  updateCartUI();
};

function initLoginPage() {
  document.getElementById("login-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = document.getElementById("username")?.value || "Khách";
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("userName", user);
    window.location.href = "index.html";
  });
}
