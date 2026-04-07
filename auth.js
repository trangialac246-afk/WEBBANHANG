// Auth Service - Xử lý đăng nhập, đăng ký, quản lý session
window.AuthService = {
  // Keys cho localStorage
  USERS_KEY: "tea_coffee_users",
  CURRENT_USER_KEY: "tea_coffee_current_user",

  // Lấy danh sách users
  getUsers() {
    const users = localStorage.getItem(this.USERS_KEY);
    return users ? JSON.parse(users) : [];
  },

  // Lưu danh sách users
  saveUsers(users) {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  },

  // Đăng ký tài khoản mới
  register(name, email, password, phone = "") {
    const users = this.getUsers();

    // Kiểm tra email đã tồn tại chưa
    if (users.find((u) => u.email === email)) {
      return {
        success: false,
        message: "Email đã được đăng ký. Vui lòng sử dụng email khác!",
      };
    }

    // Kiểm tra độ dài mật khẩu
    if (password.length < 6) {
      return { success: false, message: "Mật khẩu phải có ít nhất 6 ký tự!" };
    }

    // Kiểm tra tên không được để trống
    if (!name || name.trim() === "") {
      return { success: false, message: "Vui lòng nhập họ và tên!" };
    }

    // Tạo user mới
    const newUser = {
      id: Date.now(),
      name: name.trim(),
      email: email,
      password: password,
      phone: phone || "",
      createdAt: new Date().toISOString(),
      orders: [],
    };

    users.push(newUser);
    this.saveUsers(users);

    return {
      success: true,
      message: "Đăng ký thành công! Vui lòng đăng nhập.",
    };
  },

  // Đăng nhập
  login(email, password, remember = false) {
    const users = this.getUsers();
    const user = users.find(
      (u) => u.email === email && u.password === password,
    );

    if (user) {
      // Tạo session user (không lưu mật khẩu)
      const sessionUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        loginTime: new Date().toISOString(),
      };

      if (remember) {
        localStorage.setItem(
          this.CURRENT_USER_KEY,
          JSON.stringify(sessionUser),
        );
      } else {
        sessionStorage.setItem(
          this.CURRENT_USER_KEY,
          JSON.stringify(sessionUser),
        );
      }

      return { success: true, user: sessionUser };
    }

    return { success: false, message: "Email hoặc mật khẩu không chính xác!" };
  },

  // Đăng xuất
  logout() {
    localStorage.removeItem(this.CURRENT_USER_KEY);
    sessionStorage.removeItem(this.CURRENT_USER_KEY);
    return { success: true };
  },

  // Lấy thông tin user hiện tại
  getCurrentUser() {
    // Kiểm tra localStorage trước
    let userStr = localStorage.getItem(this.CURRENT_USER_KEY);
    if (!userStr) {
      // Kiểm tra sessionStorage
      userStr = sessionStorage.getItem(this.CURRENT_USER_KEY);
    }
    return userStr ? JSON.parse(userStr) : null;
  },

  // Kiểm tra đã đăng nhập chưa
  isLoggedIn() {
    return this.getCurrentUser() !== null;
  },

  // Cập nhật thông tin user
  updateUserInfo(userId, updatedData) {
    const users = this.getUsers();
    const userIndex = users.findIndex((u) => u.id === userId);

    if (userIndex !== -1) {
      users[userIndex] = { ...users[userIndex], ...updatedData };
      this.saveUsers(users);

      // Cập nhật session nếu đang đăng nhập
      const currentUser = this.getCurrentUser();
      if (currentUser && currentUser.id === userId) {
        const updatedSession = { ...currentUser, ...updatedData };
        localStorage.setItem(
          this.CURRENT_USER_KEY,
          JSON.stringify(updatedSession),
        );
      }

      return { success: true, message: "Cập nhật thành công!" };
    }

    return { success: false, message: "Không tìm thấy user!" };
  },

  // Đổi mật khẩu
  changePassword(email, oldPassword, newPassword) {
    const users = this.getUsers();
    const userIndex = users.findIndex(
      (u) => u.email === email && u.password === oldPassword,
    );

    if (userIndex === -1) {
      return { success: false, message: "Mật khẩu cũ không chính xác!" };
    }

    if (newPassword.length < 6) {
      return {
        success: false,
        message: "Mật khẩu mới phải có ít nhất 6 ký tự!",
      };
    }

    users[userIndex].password = newPassword;
    this.saveUsers(users);

    return { success: true, message: "Đổi mật khẩu thành công!" };
  },
};

// Auto redirect to login if trying to access protected pages (optional)
// Bạn có thể thêm vào các trang cần bảo vệ
function requireAuth() {
  if (!window.AuthService.isLoggedIn()) {
    window.location.href = "dangnhap.html";
    return false;
  }
  return true;
}

// Hiển thị thông tin user trên header (gọi khi trang load)
function updateHeaderUserInfo() {
  const user = window.AuthService.getCurrentUser();
  const authButtons = document.getElementById("auth-buttons");

  if (authButtons) {
    if (user) {
      authButtons.innerHTML = `
                <div class="flex items-center gap-3">
                    <span class="text-sm text-coffee-gold">
                        <i class="fa-regular fa-circle-user"></i> Xin chào, ${user.name.split(" ").pop() || user.name}
                    </span>
                    <button onclick="window.handleLogout()" class="text-sm font-medium hover:text-coffee-gold transition">
                        <i class="fa-solid fa-sign-out-alt"></i> Thoát
                    </button>
                </div>
            `;
    } else {
      authButtons.innerHTML = `
                <a href="dangnhap.html" class="text-sm font-medium hover:text-coffee-gold transition">
                    <i class="fa-solid fa-right-to-bracket mr-2"></i>Đăng Nhập
                </a>
                <a href="dangky.html" class="bg-coffee-gold text-black px-5 py-2 rounded-full text-sm font-bold hover:bg-white transition">
                    Đăng Ký
                </a>
            `;
    }
  }
}

// Xử lý logout
window.handleLogout = function () {
  window.AuthService.logout();
  window.location.href = "index.html";
};

// Tự động cập nhật header khi trang load
document.addEventListener("DOMContentLoaded", function () {
  updateHeaderUserInfo();

  // Cập nhật số lượng giỏ hàng nếu có
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");
  const cartCount = document.getElementById("cart-count");
  if (cartCount) {
    cartCount.textContent = cart.length;
  }
});
