<template>
  <div class="py-2">


    <!-- Alert banner -->
    <div v-if="alertMsg" :class="['alert alert-dismissible fade show mb-4', alertType === 'success' ? 'alert-success' : 'alert-danger']" role="alert" style="border-radius: 12px; z-index: 10;">
      {{ alertMsg }}
      <button type="button" class="btn-close" @click="alertMsg = ''"></button>
    </div>

    <!-- Main Profile Layout Grid -->
    <div class="row g-4" v-if="user">
      
      <!-- Sidebar Navigation (Left Column) -->
      <aside class="col-md-4 col-lg-3">
        <div class="card border border-light-subtle shadow-sm rounded-4 p-2 bg-white sticky-top" style="top: 85px; z-index: 5;">
          <nav aria-label="Profile Settings" class="nav flex-column gap-1">
            <a class="nav-link active d-flex align-items-center gap-3 px-4 py-3 rounded-3 fw-semibold text-white bg-primary" href="#" @click.prevent>
              <span class="material-symbols-outlined fs-5" style="font-variation-settings: 'FILL' 1;">person</span>
              Thông tin cá nhân
            </a>
            <router-link to="/lich-su" class="nav-link d-flex align-items-center gap-3 px-4 py-3 rounded-3 text-secondary hover-bg-light">
              <span class="material-symbols-outlined fs-5">history</span>
              Lịch sử mượn trả
            </router-link>
          </nav>
        </div>
      </aside>

      <!-- Profile Content (Right Column) -->
      <main class="col-md-8 col-lg-9 d-flex flex-column gap-4">
        
        <!-- Top Section: Avatar & Basic Info -->
        <section class="card p-4 rounded-4 border-light-subtle shadow-sm bg-white">
          <div class="d-flex flex-column flex-sm-row align-items-center gap-4">
            <!-- Avatar container -->
            <div class="position-relative">
              <div class="rounded-circle overflow-hidden border border-4" style="width: 120px; height: 120px; border-color: #d9e3f4 !important;">
                <img 
                  alt="Avatar" 
                  class="w-100 h-100 object-fit-cover" 
                  :src="formData.Phai === 'Nữ' ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120' : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=120'"
                />
              </div>
              <button aria-label="Edit Avatar" class="position-absolute bottom-0 end-0 bg-white border border-light-subtle rounded-circle p-2 shadow-sm text-secondary hover-text-primary transition-colors d-flex align-items-center justify-content-center" style="width: 36px; height: 36px;">
                <span class="material-symbols-outlined fs-5">photo_camera</span>
              </button>
            </div>

            <!-- Basic info details -->
            <div class="text-center text-sm-start">
              <h2 class="h3 fw-bold text-dark mb-1">{{ user.HoLot }} {{ user.Ten }}</h2>
              <p class="text-muted mb-0">Mã độc giả: <strong class="text-dark">{{ user.MaDocGia }}</strong></p>
              

            </div>
          </div>
        </section>

        <!-- Information Grid Section -->
        <section class="card p-4 rounded-4 border-light-subtle shadow-sm bg-white">
          <div class="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
            <h3 class="h5 fw-bold text-dark mb-0">Chi tiết tài khoản</h3>
            <span class="badge" :class="isEditMode ? 'bg-warning text-dark' : 'bg-primary'" style="font-size: 0.8rem;">
              {{ isEditMode ? 'Chế độ chỉnh sửa' : 'Chế độ xem' }}
            </span>
          </div>

          <form @submit.prevent="updateProfile">
            <div class="row g-4">
              <!-- Họ và Tên / Họ lót & Tên -->
              <div class="col-md-6">
                <div class="d-flex flex-column gap-1">
                  <label class="form-label text-uppercase text-muted fw-bold mb-1" style="font-size: 0.72rem; letter-spacing: 0.05em;">Họ lót</label>
                  <input 
                    v-if="isEditMode" 
                    type="text" 
                    class="form-control rounded-3" 
                    v-model="formData.HoLot" 
                    required 
                  />
                  <div v-else class="fw-semibold text-dark bg-light px-4 py-2.5 rounded-3 border border-light-subtle">
                    {{ user.HoLot }}
                  </div>
                </div>
              </div>

              <div class="col-md-6">
                <div class="d-flex flex-column gap-1">
                  <label class="form-label text-uppercase text-muted fw-bold mb-1" style="font-size: 0.72rem; letter-spacing: 0.05em;">Tên</label>
                  <input 
                    v-if="isEditMode" 
                    type="text" 
                    class="form-control rounded-3" 
                    v-model="formData.Ten" 
                    required 
                  />
                  <div v-else class="fw-semibold text-dark bg-light px-4 py-2.5 rounded-3 border border-light-subtle">
                    {{ user.Ten }}
                  </div>
                </div>
              </div>

              <!-- Số điện thoại -->
              <div class="col-md-6">
                <div class="d-flex flex-column gap-1">
                  <label class="form-label text-uppercase text-muted fw-bold mb-1" style="font-size: 0.72rem; letter-spacing: 0.05em;">Số điện thoại</label>
                  <input 
                    v-if="isEditMode" 
                    type="tel" 
                    class="form-control rounded-3" 
                    v-model="formData.DienThoai" 
                    required 
                  />
                  <div v-else class="fw-semibold text-dark bg-light px-4 py-2.5 rounded-3 border border-light-subtle">
                    {{ user.DienThoai }}
                  </div>
                </div>
              </div>

              <!-- Giới tính -->
              <div class="col-md-6">
                <div class="d-flex flex-column gap-1">
                  <label class="form-label text-uppercase text-muted fw-bold mb-1" style="font-size: 0.72rem; letter-spacing: 0.05em;">Giới tính</label>
                  <select 
                    v-if="isEditMode" 
                    class="form-select rounded-3" 
                    v-model="formData.Phai"
                  >
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                  </select>
                  <div v-else class="fw-semibold text-dark bg-light px-4 py-2.5 rounded-3 border border-light-subtle">
                    {{ user.Phai }}
                  </div>
                </div>
              </div>

              <!-- Ngày sinh -->
              <div class="col-md-6">
                <div class="d-flex flex-column gap-1">
                  <label class="form-label text-uppercase text-muted fw-bold mb-1" style="font-size: 0.72rem; letter-spacing: 0.05em;">Ngày sinh</label>
                  <input 
                    v-if="isEditMode" 
                    type="date" 
                    class="form-control rounded-3" 
                    v-model="formData.NgaySinh" 
                    required 
                  />
                  <div v-else class="fw-semibold text-dark bg-light px-4 py-2.5 rounded-3 border border-light-subtle d-flex align-items-center gap-2">
                    <span class="material-symbols-outlined fs-6 text-muted">calendar_today</span>
                    {{ formatDate(user.NgaySinh) }}
                  </div>
                </div>
              </div>

              <!-- Địa chỉ -->
              <div class="col-md-6">
                <div class="d-flex flex-column gap-1">
                  <label class="form-label text-uppercase text-muted fw-bold mb-1" style="font-size: 0.72rem; letter-spacing: 0.05em;">Địa chỉ thường trú</label>
                  <input 
                    v-if="isEditMode" 
                    type="text" 
                    class="form-control rounded-3" 
                    v-model="formData.DiaChi" 
                    required 
                  />
                  <div v-else class="fw-semibold text-dark bg-light px-4 py-2.5 rounded-3 border border-light-subtle">
                    {{ user.DiaChi }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Actions (View Mode vs. Edit Mode) -->
            <div class="mt-5 pt-4 border-top border-light-subtle d-flex flex-wrap gap-3">
              <!-- View Mode Buttons -->
              <template v-if="!isEditMode">
                <button 
                  type="button" 
                  class="btn btn-primary px-4 py-2.5 rounded-3 fw-semibold d-flex align-items-center gap-2 shadow-sm"
                  @click="isEditMode = true"
                >
                  <span class="material-symbols-outlined fs-5">edit</span>
                  Chỉnh sửa thông tin
                </button>
                <button 
                  type="button" 
                  class="btn btn-outline-primary px-4 py-2.5 rounded-3 fw-semibold d-flex align-items-center gap-2"
                  @click="showPasswordModal = true"
                >
                  <span class="material-symbols-outlined fs-5">key</span>
                  Đổi mật khẩu
                </button>
              </template>

              <!-- Edit Mode Buttons -->
              <template v-else>
                <button 
                  type="submit" 
                  class="btn btn-success px-4 py-2.5 rounded-3 fw-semibold d-flex align-items-center gap-2 shadow-sm text-white"
                  :disabled="submitting"
                >
                  <span class="material-symbols-outlined fs-5">save</span>
                  {{ submitting ? 'Đang lưu...' : 'Lưu thay đổi' }}
                </button>
                <button 
                  type="button" 
                  class="btn btn-light border px-4 py-2.5 rounded-3 fw-semibold d-flex align-items-center gap-2 text-muted"
                  @click="cancelEdit"
                  :disabled="submitting"
                >
                  <span class="material-symbols-outlined fs-5">close</span>
                  Hủy bỏ
                </button>
              </template>
            </div>
          </form>
        </section>
      </main>
    </div>

    <!-- Password Change Modal -->
    <div 
      v-if="showPasswordModal" 
      class="modal show d-block" 
      tabindex="-1" 
      style="background-color: rgba(0,0,0,0.5); backdrop-filter: blur(2px); z-index: 1050;"
    >
      <div class="modal-dialog modal-dialog-centered" style="max-width: 450px;">
        <div class="modal-content border-0 shadow-lg rounded-4 overflow-hidden bg-white">
          <div class="modal-header bg-primary text-white border-0 py-3">
            <h5 class="modal-title fw-bold fs-6 d-flex align-items-center gap-2">
              <span class="material-symbols-outlined fs-5">key</span>
              Đổi mật khẩu tài khoản
            </h5>
            <button type="button" class="btn-close btn-close-white" @click="closePasswordModal" aria-label="Close"></button>
          </div>
          
          <form @submit.prevent="updatePassword">
            <div class="modal-body p-4 bg-white">
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="newPassword">Mật khẩu mới</label>
                <input 
                  type="password" 
                  id="newPassword" 
                  class="form-control rounded-3" 
                  v-model="passwordForm.newPassword" 
                  placeholder="Tối thiểu 6 ký tự" 
                  required 
                  minlength="6"
                />
              </div>
              <div>
                <label class="form-label small fw-semibold text-secondary-emphasis" for="confirmPassword">Xác nhận mật khẩu</label>
                <input 
                  type="password" 
                  id="confirmPassword" 
                  class="form-control rounded-3" 
                  v-model="passwordForm.confirmPassword" 
                  placeholder="Nhập lại mật khẩu mới" 
                  required 
                  minlength="6"
                />
              </div>
            </div>
            
            <div class="modal-footer border-top-0 p-3 bg-light d-flex justify-content-end gap-2">
              <button type="button" class="btn btn-light border rounded-3 fw-semibold px-3 py-2 text-muted" @click="closePasswordModal">
                Hủy
              </button>
              <button type="submit" class="btn btn-primary rounded-3 fw-semibold px-4 py-2" :disabled="submittingPassword">
                {{ submittingPassword ? 'Đang cập nhật...' : 'Cập nhật mật khẩu' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue';
import { authState, authActions } from '../../store/auth';
import api from '../../services/api';

export default {
  name: 'Profile',
  setup() {
    const user = computed(() => authState.user);
    const submitting = ref(false);
    const submittingPassword = ref(false);
    const alertMsg = ref('');
    const alertType = ref('success');

    // Modes & Toggles
    const isEditMode = ref(false);
    const showPasswordModal = ref(false);

    const formData = reactive({
      HoLot: '',
      Ten: '',
      NgaySinh: '',
      Phai: 'Nam',
      DienThoai: '',
      DiaChi: ''
    });

    const passwordForm = reactive({
      newPassword: '',
      confirmPassword: ''
    });

    const initForm = () => {
      if (user.value) {
        formData.HoLot = user.value.HoLot || '';
        formData.Ten = user.value.Ten || '';
        formData.Phai = user.value.Phai || 'Nam';
        formData.DienThoai = user.value.DienThoai || '';
        formData.DiaChi = user.value.DiaChi || '';
        
        if (user.value.NgaySinh) {
          const date = new Date(user.value.NgaySinh);
          formData.NgaySinh = date.toISOString().split('T')[0];
        }
      }
    };

    const updateProfile = async () => {
      submitting.value = true;
      alertMsg.value = '';
      try {
        const updateData = { ...formData };
        const response = await api.put(`/docgia/${user.value.MaDocGia}`, updateData);
        if (response.data.success) {
          alertType.value = 'success';
          alertMsg.value = 'Cập nhật hồ sơ thông tin độc giả thành công!';
          await authActions.checkMe();
          isEditMode.value = false;
        }
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || 'Cập nhật thông tin thất bại.';
      } finally {
        submitting.value = false;
      }
    };

    const updatePassword = async () => {
      if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        alertType.value = 'danger';
        alertMsg.value = 'Mật khẩu xác nhận không khớp!';
        return;
      }
      submittingPassword.value = true;
      alertMsg.value = '';
      try {
        // Gửi toàn bộ formData kèm mật khẩu mới
        const response = await api.put(`/docgia/${user.value.MaDocGia}`, {
          ...formData,
          Password: passwordForm.newPassword
        });
        if (response.data.success) {
          alertType.value = 'success';
          alertMsg.value = 'Đổi mật khẩu tài khoản thành công!';
          await authActions.checkMe();
          closePasswordModal();
        }
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || 'Đổi mật khẩu thất bại.';
      } finally {
        submittingPassword.value = false;
      }
    };

    const cancelEdit = () => {
      initForm();
      isEditMode.value = false;
    };

    const closePasswordModal = () => {
      passwordForm.newPassword = '';
      passwordForm.confirmPassword = '';
      showPasswordModal.value = false;
    };

    const formatDate = (dateStr) => {
      if (!dateStr) return 'Chưa rõ';
      const date = new Date(dateStr);
      return date.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
    };

    onMounted(() => {
      initForm();
    });

    return {
      user,
      formData,
      passwordForm,
      submitting,
      submittingPassword,
      alertMsg,
      alertType,
      isEditMode,
      showPasswordModal,
      updateProfile,
      updatePassword,
      cancelEdit,
      closePasswordModal,
      formatDate
    };
  }
};
</script>

<style scoped>
.soft-shadow {
  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.03);
}
.hover-bg-light:hover {
  background-color: var(--bs-light) !important;
  color: var(--bs-primary) !important;
}
</style>
