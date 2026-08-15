<template>
  <div>
    <!-- Phân hệ Login (không hiển thị menu) -->
    <div v-if="isLoginPage" class="min-vh-100">
      <router-view />
    </div>

    <!-- Phân hệ Admin (Sidebar + Content) -->
    <div v-else-if="isAdminRoute" class="d-flex min-vh-100" data-bs-theme="dark">
      <aside class="sidebar d-flex flex-column text-white p-3 flex-shrink-0">
        <div class="fs-4 fw-bold pb-3 mb-3 border-bottom text-center">
          <span class="text-primary-emphasis">📚 BookLib</span> Admin
        </div>
        <ul class="nav nav-pills flex-column mb-auto gap-1">
          <li class="nav-item">
            <router-link to="/admin" class="sidebar-link">
              <span class="material-symbols-outlined">analytics</span> Thống kê
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/admin/sach" class="sidebar-link">
              <span class="material-symbols-outlined">menu_book</span> Quản lý Sách
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/admin/nxb" class="sidebar-link">
              <span class="material-symbols-outlined">corporate_fare</span> Quản lý NXB
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/admin/docgia" class="sidebar-link">
              <span class="material-symbols-outlined">groups</span> Quản lý Độc giả
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/admin/muontra" class="sidebar-link">
              <span class="material-symbols-outlined">published_with_changes</span> Mượn Trả Sách
            </router-link>
          </li>
          <li v-if="isManager" class="nav-item">
            <router-link to="/admin/nhanvien" class="sidebar-link">
              <span class="material-symbols-outlined">badge</span> Quản lý Nhân viên
            </router-link>
          </li>
        </ul>
        <hr />
        <div class="user-info mb-3" v-if="user">
          <div class="fw-semibold small">{{ user.HoTenNV }}</div>
          <div class="text-muted text-xs small">{{ user.ChucVu }}</div>
        </div>
        <button @click="logout" class="btn btn-outline-danger w-full btn-sm">
          <span class="material-symbols-outlined fs-6">logout</span> Đăng xuất
        </button>
      </aside>
      <main class="flex-grow-1 p-4 bg-dark text-white overflow-auto" style="min-height: 100vh;">
        <div class="container-fluid">
          <router-view />
        </div>
      </main>
    </div>

    <!-- Phân hệ Độc giả (Top Navbar + Content + Footer) -->
    <div v-else class="d-flex flex-column min-vh-100">
      <nav class="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm sticky-top">
        <div class="container">
          <router-link class="navbar-brand fw-bold text-primary fs-4 m-0" to="/">
            QuanLyMuonSach
          </router-link>
          
          <!-- Thanh tìm kiếm đặt trên Navbar (Hiện từ màn hình tablet trở lên) -->
          <div class="d-none d-md-block mx-auto" style="width: 100%; max-width: 350px;">
            <div class="position-relative">
              <span class="material-symbols-outlined position-absolute top-50 start-0 translate-middle-y ms-3 text-muted">search</span>
              <input 
                type="text" 
                class="form-control rounded-pill ps-5 pe-5 py-2 border-secondary-subtle" 
                v-model="globalSearchQuery"
                @input="handleSearch"
                placeholder="Tìm kiếm sách, tác giả..."
              />
              <button 
                v-if="globalSearchQuery" 
                @click="clearSearch" 
                class="btn border-0 position-absolute top-50 end-0 translate-middle-y me-2 p-1 text-muted hover-text-dark d-flex align-items-center justify-content-center" 
                style="background: transparent; outline: none; box-shadow: none;"
                type="button"
              >
                <span class="material-symbols-outlined fs-5">close</span>
              </button>
            </div>
          </div>
          
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#readerNavbar">
            <span class="navbar-toggler-icon"></span>
          </button>
          
          <div class="collapse navbar-collapse flex-grow-0" id="readerNavbar">
            <ul class="navbar-nav gap-lg-3 me-3">
              <li class="nav-item">
                <router-link to="/" class="nav-link fw-medium">Trang chủ</router-link>
              </li>
              <li class="nav-item">
                <router-link to="/lich-su" class="nav-link fw-medium">Lịch sử mượn</router-link>
              </li>
              <li class="nav-item">
                <router-link to="/ho-so" class="nav-link fw-medium">Thông tin cá nhân</router-link>
              </li>
            </ul>
            <div class="d-flex align-items-center gap-3">
              <span v-if="user" class="text-muted small fw-medium">
                Chào, {{ user.Ten }}
              </span>
              <button @click="logout" class="btn btn-outline-primary btn-sm rounded-pill px-3">
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main class="flex-grow-1 py-4">
        <div class="container" style="max-width: 1200px;">
          <router-view />
        </div>
      </main>

      <!-- Shared Footer từ mẫu giao diện -->
      <footer class="mt-auto">
        <!-- Đăng ký tư vấn -->
        <div class="position-relative overflow-hidden d-flex align-items-center justify-content-center" style="height: 300px;">
          <img src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&q=80&w=2000" class="position-absolute w-100 h-100 object-fit-cover brightness-50" style="z-index: 1; filter: brightness(40%);" alt="Library background">
          <div class="position-relative w-100 px-4" style="z-index: 2; max-width: 1200px;">
            <div class="row align-items-center justify-content-between g-4">
              <div class="col-md-6 text-center text-md-start">
                <h2 class="text-warning fw-bold fs-2 text-uppercase tracking-wider m-0">ĐĂNG KÝ TƯ VẤN 24/7</h2>
              </div>
              <div class="col-md-6">
                <div class="input-group input-group-lg shadow-lg">
                  <input type="email" placeholder="Email của bạn" class="form-control border-0" />
                  <button class="btn btn-warning fw-bold px-4 d-flex align-items-center gap-2">
                    <span class="material-symbols-outlined">send</span> Gửi ngay
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Main Footer -->
        <div class="bg-primary text-white py-5">
          <div class="container" style="max-width: 1200px;">
            <div class="row g-4">
              <!-- Cột 1 -->
              <div class="col-lg-3 col-md-6">
                <h4 class="text-warning fw-bold fs-5 mb-4">THƯ VIỆN THÔNG MINH</h4>
                <p class="text-white-50 small lh-lg">
                  Cung cấp giải pháp quản lý và tiếp cận tri thức hiện đại. Chúng tôi cam kết mang đến trải nghiệm học tập và nghiên cứu tối ưu cho cộng đồng học thuật.
                </p>
              </div>

              <!-- Cột 2 -->
              <div class="col-lg-3 col-md-6">
                <h4 class="text-white fw-bold fs-5 mb-4">DỊCH VỤ NỔI BẬT</h4>
                <ul class="list-unstyled text-white-50 small d-flex flex-column gap-2">
                  <li class="hover-text-warning cursor-pointer"><span class="material-symbols-outlined fs-6 me-1">sparkles</span> Mượn sách trực tuyến</li>
                  <li class="hover-text-warning cursor-pointer"><span class="material-symbols-outlined fs-6 me-1">sparkles</span> Tra cứu tài liệu</li>
                  <li class="hover-text-warning cursor-pointer"><span class="material-symbols-outlined fs-6 me-1">sparkles</span> Phòng học nhóm</li>
                  <li class="hover-text-warning cursor-pointer"><span class="material-symbols-outlined fs-6 me-1">sparkles</span> Sự kiện văn hóa</li>
                </ul>
              </div>

              <!-- Cột 3 -->
              <div class="col-lg-3 col-md-6">
                <h4 class="text-white fw-bold fs-5 mb-4">CHÍNH SÁCH</h4>
                <ul class="list-unstyled text-white-50 small d-flex flex-column gap-2">
                  <li class="hover-text-warning cursor-pointer"><span class="material-symbols-outlined fs-6 me-1">sparkles</span> Chính sách bảo mật</li>
                  <li class="hover-text-warning cursor-pointer"><span class="material-symbols-outlined fs-6 me-1">sparkles</span> Quy định mượn trả</li>
                  <li class="hover-text-warning cursor-pointer"><span class="material-symbols-outlined fs-6 me-1">sparkles</span> Điều khoản dịch vụ</li>
                  <li class="hover-text-warning cursor-pointer"><span class="material-symbols-outlined fs-6 me-1">sparkles</span> Nội quy thư viện</li>
                </ul>
              </div>

              <!-- Cột 4 -->
              <div class="col-lg-3 col-md-6">
                <h4 class="text-white fw-bold fs-5 mb-4">THÔNG TIN LIÊN HỆ</h4>
                <ul class="list-unstyled text-white-50 small d-flex flex-column gap-3">
                  <li class="d-flex align-items-start gap-2">
                    <span class="material-symbols-outlined text-warning">location_on</span>
                    <span>213 Chu Văn An, Phường 26, Quận Bình Thạnh, TPHCM</span>
                  </li>
                  <li class="d-flex align-items-center gap-2">
                    <span class="material-symbols-outlined text-warning">call</span>
                    <span>0912 817 117, 0915 10 10 17</span>
                  </li>
                  <li class="d-flex align-items-center gap-2">
                    <span class="material-symbols-outlined text-warning">mail</span>
                    <span>info@thuvienthongminh.vn</span>
                  </li>
                  <li class="d-flex align-items-center gap-2">
                    <span class="material-symbols-outlined text-warning">language</span>
                    <span>www.thuvienthongminh.vn</span>
                  </li>
                </ul>
              </div>
            </div>

            <!-- Bottom Bar -->
            <div class="mt-5 pt-4 border-top border-secondary-subtle d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
              <p class="text-white-50 small m-0">Copyright 2024. Thư Viện Thông Minh</p>
              <div class="d-flex gap-3">
                <a href="#" class="text-white-50 hover-text-warning"><i class="bi bi-facebook fs-5"></i></a>
                <a href="#" class="text-white-50 hover-text-warning"><i class="bi bi-instagram fs-5"></i></a>
                <a href="#" class="text-white-50 hover-text-warning"><i class="bi bi-twitter-x fs-5"></i></a>
                <a href="#" class="text-white-50 hover-text-warning"><i class="bi bi-youtube fs-5"></i></a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { authState, authActions } from './store/auth';
import { searchQuery } from './store/search';

export default {
  name: 'App',
  setup() {
    const route = useRoute();
    const router = useRouter();

    const user = computed(() => authState.user);
    const isLoginPage = computed(() => route.name === 'Login');
    const isAdminRoute = computed(() => route.meta.isAdmin);
    const isManager = computed(() => authState.role === 'manager');

    const globalSearchQuery = searchQuery;

    const handleSearch = () => {
      // Nếu không phải đang ở trang chủ, tự động chuyển về trang chủ để xem kết quả tìm kiếm
      if (route.path !== '/') {
        router.push('/');
      }
    };

    const clearSearch = () => {
      globalSearchQuery.value = '';
      handleSearch();
    };

    const logout = () => {
      authActions.logout();
      router.push('/login');
    };

    return {
      user,
      isLoginPage,
      isAdminRoute,
      isManager,
      globalSearchQuery,
      handleSearch,
      clearSearch,
      logout
    };
  }
};
</script>

<style scoped>
.hover-text-warning:hover {
  color: var(--bs-warning) !important;
  cursor: pointer;
}
.hover-text-warning span {
  transition: color 0.2s;
}
.sidebar {
  transition: all 0.3s;
}
@media (max-width: 768px) {
  .sidebar {
    width: 80px;
    padding: 0.5rem !important;
  }
  .sidebar span {
    margin: 0 !important;
  }
  .sidebar .sidebar-link {
    justify-content: center;
    padding: 10px !important;
  }
  .sidebar .sidebar-link text {
    display: none;
  }
  /* Chỉ hiển thị icon trên màn hình nhỏ */
  .sidebar-link {
    font-size: 0;
  }
  .sidebar-link span {
    font-size: 1.5rem;
  }
  .sidebar-header, .user-info, .sidebar hr {
    display: none !important;
  }
}
</style>
