import { createRouter, createWebHistory } from 'vue-router';
import { authState, authActions } from '../store/auth';

// Lazy loading views
import Login from '../views/Login.vue';
import Home from '../views/user/Home.vue';
import BorrowHistory from '../views/user/BorrowHistory.vue';
import Profile from '../views/user/Profile.vue';
import BookDetail from '../views/user/BookDetail.vue';

import AdminDashboard from '../views/admin/Dashboard.vue';
import AdminBooks from '../views/admin/Books.vue';
import AdminPublishers from '../views/admin/Publishers.vue';
import AdminReaders from '../views/admin/Readers.vue';
import AdminBorrowing from '../views/admin/Borrowing.vue';
import AdminStaff from '../views/admin/Staff.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { guest: true }
  },
  // Phân hệ Độc giả (User)
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { requiresAuth: true, roles: ['user'] }
  },
  {
    path: '/lich-su',
    name: 'BorrowHistory',
    component: BorrowHistory,
    meta: { requiresAuth: true, roles: ['user'] }
  },
  {
    path: '/ho-so',
    name: 'Profile',
    component: Profile,
    meta: { requiresAuth: true, roles: ['user'] }
  },
  {
    path: '/sach/:id',
    name: 'BookDetail',
    component: BookDetail,
    meta: { requiresAuth: true, roles: ['user'] }
  },
  // Phân hệ Admin / Nhân viên
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: AdminDashboard,
    meta: { requiresAuth: true, roles: ['staff', 'manager'], isAdmin: true }
  },
  {
    path: '/admin/sach',
    name: 'AdminBooks',
    component: AdminBooks,
    meta: { requiresAuth: true, roles: ['staff', 'manager'], isAdmin: true }
  },
  {
    path: '/admin/nxb',
    name: 'AdminPublishers',
    component: AdminPublishers,
    meta: { requiresAuth: true, roles: ['staff', 'manager'], isAdmin: true }
  },
  {
    path: '/admin/docgia',
    name: 'AdminReaders',
    component: AdminReaders,
    meta: { requiresAuth: true, roles: ['staff', 'manager'], isAdmin: true }
  },
  {
    path: '/admin/muontra',
    name: 'AdminBorrowing',
    component: AdminBorrowing,
    meta: { requiresAuth: true, roles: ['staff', 'manager'], isAdmin: true }
  },
  {
    path: '/admin/nhanvien',
    name: 'AdminStaff',
    component: AdminStaff,
    meta: { requiresAuth: true, roles: ['manager'], isAdmin: true }
  },
  // Catch-all route
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Guard bảo vệ route và thay đổi theme động
router.beforeEach(async (to, from, next) => {
  // Đồng bộ thông tin user nếu có token mà chưa load user profile
  if (authState.token && !authState.user) {
    await authActions.checkMe();
  }

  const isLoggedIn = !!authState.token;
  const userRole = authState.role;

  // Xử lý chuyển đổi theme giữa Độc giả (sáng) và Admin (tối)
  if (to.meta.isAdmin) {
    document.body.classList.add('admin-theme');
  } else {
    document.body.classList.remove('admin-theme');
  }

  // Nếu route yêu cầu đăng nhập
  if (to.meta.requiresAuth) {
    if (!isLoggedIn) {
      return next('/login');
    }
    
    // Kiểm tra quyền truy cập (roles)
    if (to.meta.roles && !to.meta.roles.includes(userRole)) {
      // Bị chặn quyền -> redirect về trang thích hợp
      if (userRole === 'user') {
        return next('/');
      } else {
        return next('/admin');
      }
    }
  }

  // Nếu đã đăng nhập mà cố vào trang login
  if (to.meta.guest && isLoggedIn) {
    if (userRole === 'user') {
      return next('/');
    } else {
      return next('/admin');
    }
  }

  next();
});

export default router;
