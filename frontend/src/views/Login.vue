<template>
  <div class="auth-wrapper d-flex align-items-center justify-content-center min-vh-100 px-3" style="background: radial-gradient(circle at 10% 20%, rgba(0, 35, 111, 0.1) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(254, 166, 25, 0.08) 0%, transparent 40%), var(--bg-app);">
    <div class="card glass-card border rounded-4 p-4 soft-shadow" style="width: 100%; max-width: 480px;">
      
      <!-- Logo / Header -->
      <div class="text-center mb-4">
        <h1 class="h3 fw-bold text-primary mb-1">📚 Thư Viện BookLib</h1>
        <p class="text-muted small">Hệ thống quản lý mượn trả sách</p>
      </div>

      <!-- Tab Buttons -->
      <div class="nav nav-pills nav-fill bg-light p-1 rounded-3 mb-4">
        <button 
          class="nav-link py-2 fw-semibold" 
          :class="{ active: activeTab === 'reader-login', 'text-muted': activeTab !== 'reader-login' }" 
          @click="activeTab = 'reader-login'"
        >
          Độc giả
        </button>
        <button 
          class="nav-link py-2 fw-semibold" 
          :class="{ active: activeTab === 'staff-login', 'text-muted': activeTab !== 'staff-login' }" 
          @click="activeTab = 'staff-login'"
        >
          Nhân viên
        </button>
        <button 
          class="nav-link py-2 fw-semibold" 
          :class="{ active: activeTab === 'register', 'text-muted': activeTab !== 'register' }" 
          @click="activeTab = 'register'"
        >
          Đăng ký
        </button>
      </div>

      <!-- Error Alert -->
      <div v-if="errorMsg" class="alert alert-danger py-2 px-3 small d-flex align-items-center gap-2 mb-3" role="alert" style="border-radius: var(--radius-sm);">
        <span class="material-symbols-outlined fs-5">warning</span>
        <span>{{ errorMsg }}</span>
      </div>

      <!-- Độc giả đăng nhập -->
      <form v-if="activeTab === 'reader-login'" @submit.prevent="handleReaderLogin">
        <div class="mb-3">
          <label class="form-label small fw-semibold text-secondary-emphasis" for="maDocGia">Mã độc giả</label>
          <input 
            type="text" 
            id="maDocGia" 
            class="form-control" 
            v-model="readerLogin.MaDocGia" 
            placeholder="Ví dụ: DG-001" 
            required
          />
        </div>
        <div class="mb-4">
          <label class="form-label small fw-semibold text-secondary-emphasis" for="readerPassword">Mật khẩu</label>
          <input 
            type="password" 
            id="readerPassword" 
            class="form-control" 
            v-model="readerLogin.Password" 
            placeholder="••••••" 
            required
          />
        </div>
        <button type="submit" class="btn btn-primary w-100 fw-bold py-2 rounded-3" :disabled="loading">
          {{ loading ? 'Đang xử lý...' : 'Đăng nhập Độc giả' }}
        </button>
      </form>

      <!-- Nhân viên đăng nhập -->
      <form v-if="activeTab === 'staff-login'" @submit.prevent="handleStaffLogin">
        <div class="mb-3">
          <label class="form-label small fw-semibold text-secondary-emphasis" for="msnv">Mã số nhân viên (MSNV)</label>
          <input 
            type="text" 
            id="msnv" 
            class="form-control" 
            v-model="staffLogin.MSNV" 
            placeholder="Ví dụ: NV-001" 
            required
          />
        </div>
        <div class="mb-4">
          <label class="form-label small fw-semibold text-secondary-emphasis" for="staffPassword">Mật khẩu</label>
          <input 
            type="password" 
            id="staffPassword" 
            class="form-control" 
            v-model="staffLogin.Password" 
            placeholder="••••••" 
            required
          />
        </div>
        <button type="submit" class="btn btn-primary w-100 fw-bold py-2 rounded-3" :disabled="loading">
          {{ loading ? 'Đang xử lý...' : 'Đăng nhập Hệ thống' }}
        </button>
      </form>

      <!-- Đăng ký Độc giả -->
      <form v-if="activeTab === 'register'" @submit.prevent="handleRegister">
        <div style="max-height: 380px; overflow-y: auto;" class="pe-1">
          <div class="mb-3">
            <label class="form-label small fw-semibold text-secondary-emphasis" for="regMaDG">Mã độc giả tự chọn</label>
            <input 
              type="text" 
              id="regMaDG" 
              class="form-control" 
              v-model="registerData.MaDocGia" 
              placeholder="Ví dụ: DG-NAM" 
              required
            />
          </div>
          <div class="row g-2 mb-3">
            <div class="col-8">
              <label class="form-label small fw-semibold text-secondary-emphasis" for="regHoLot">Họ lót</label>
              <input 
                type="text" 
                id="regHoLot" 
                class="form-control" 
                v-model="registerData.HoLot" 
                placeholder="Nguyễn Văn" 
                required
              />
            </div>
            <div class="col-4">
              <label class="form-label small fw-semibold text-secondary-emphasis" for="regTen">Tên</label>
              <input 
                type="text" 
                id="regTen" 
                class="form-control" 
                v-model="registerData.Ten" 
                placeholder="Nam" 
                required
              />
            </div>
          </div>
          <div class="row g-2 mb-3">
            <div class="col-7">
              <label class="form-label small fw-semibold text-secondary-emphasis" for="regNgaySinh">Ngày sinh</label>
              <input 
                type="date" 
                id="regNgaySinh" 
                class="form-control" 
                v-model="registerData.NgaySinh" 
                required
              />
            </div>
            <div class="col-5">
              <label class="form-label small fw-semibold text-secondary-emphasis" for="regPhai">Phái</label>
              <select id="regPhai" class="form-select" v-model="registerData.Phai">
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
              </select>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label small fw-semibold text-secondary-emphasis" for="regSDT">Số điện thoại</label>
            <input 
              type="tel" 
              id="regSDT" 
              class="form-control" 
              v-model="registerData.DienThoai" 
              placeholder="0987654321" 
              required
            />
          </div>
          <div class="mb-3">
            <label class="form-label small fw-semibold text-secondary-emphasis" for="regDiaChi">Địa chỉ</label>
            <input 
              type="text" 
              id="regDiaChi" 
              class="form-control" 
              v-model="registerData.DiaChi" 
              placeholder="Ví dụ: Quận Bình Thạnh, TP. HCM" 
              required
            />
          </div>
          <div class="mb-3">
            <label class="form-label small fw-semibold text-secondary-emphasis" for="regPassword">Mật khẩu tài khoản</label>
            <input 
              type="password" 
              id="regPassword" 
              class="form-control" 
              v-model="registerData.Password" 
              placeholder="Tối thiểu 6 ký tự" 
              minlength="6"
              required
            />
          </div>
        </div>
        <button type="submit" class="btn btn-primary w-100 fw-bold py-2 rounded-3 mt-3" :disabled="loading">
          {{ loading ? 'Đang đăng ký...' : 'Đăng ký tài khoản' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { authState, authActions } from '../store/auth';

export default {
  name: 'Login',
  setup() {
    const router = useRouter();
    const activeTab = ref('reader-login');
    const errorMsg = ref('');

    const readerLogin = reactive({ MaDocGia: '', Password: '' });
    const staffLogin = reactive({ MSNV: '', Password: '' });
    const registerData = reactive({
      MaDocGia: '',
      HoLot: '',
      Ten: '',
      NgaySinh: '',
      Phai: 'Nam',
      DiaChi: '',
      DienThoai: '',
      Password: ''
    });

    const loading = computed(() => authState.loading);

    const handleReaderLogin = async () => {
      errorMsg.value = '';
      const result = await authActions.loginDocGia(readerLogin.MaDocGia, readerLogin.Password);
      if (result.success) {
        router.push('/');
      } else {
        errorMsg.value = result.message;
      }
    };

    const handleStaffLogin = async () => {
      errorMsg.value = '';
      const result = await authActions.loginNhanVien(staffLogin.MSNV, staffLogin.Password);
      if (result.success) {
        router.push('/admin');
      } else {
        errorMsg.value = result.message;
      }
    };

    const handleRegister = async () => {
      errorMsg.value = '';
      const result = await authActions.registerDocGia({ ...registerData });
      if (result.success) {
        router.push('/');
      } else {
        errorMsg.value = result.message;
      }
    };

    return {
      activeTab,
      errorMsg,
      readerLogin,
      staffLogin,
      registerData,
      loading,
      handleReaderLogin,
      handleStaffLogin,
      handleRegister
    };
  }
};
</script>

<style scoped>
.auth-wrapper {
  min-height: 100vh;
}
.pe-1::-webkit-scrollbar {
  width: 4px;
}
.pe-1::-webkit-scrollbar-thumb {
  background-color: var(--border-color);
  border-radius: 4px;
}
</style>
