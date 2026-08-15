<template>
  <div>
    <div class="d-flex align-items-center justify-content-between mb-4">
      <div>
        <h1 class="h3 fw-bold text-white mb-1">💼 Quản Lý Nhân Viên Thư Viện</h1>
        <p class="text-muted small m-0">
          <span class="text-danger fw-bold">[Quyền Trưởng Thư Viện]</span> Quản lý tài khoản đăng nhập của thủ thư và phân quyền hệ thống.
        </p>
      </div>
      <button class="btn btn-primary d-flex align-items-center gap-1" @click="openCreateModal">
        <span class="material-symbols-outlined">add</span> Thêm nhân viên mới
      </button>
    </div>

    <!-- Alert Banner -->
    <div v-if="alertMsg" :class="['alert alert-dismissible fade show mb-4', alertType === 'success' ? 'alert-success' : 'alert-danger']" role="alert">
      {{ alertMsg }}
      <button type="button" class="btn-close" @click="alertMsg = ''"></button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-light" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <!-- Empty -->
    <div v-else-if="staffList.length === 0" class="text-center py-5 bg-dark-subtle border rounded-3">
      <p class="text-muted m-0">Không có nhân viên nào</p>
    </div>

    <!-- Table -->
    <div v-else class="card bg-dark-subtle border-light-subtle rounded-3 overflow-hidden">
      <div class="table-responsive">
        <table class="table table-dark table-hover table-striped align-middle mb-0">
          <thead>
            <tr>
              <th class="ps-4">MSNV</th>
              <th>Họ và tên</th>
              <th>Chức vụ</th>
              <th>Số điện thoại</th>
              <th>Địa chỉ</th>
              <th class="pe-4 text-center" style="width: 180px;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="nv in staffList" :key="nv._id">
              <td class="ps-4 fw-bold text-primary-emphasis">{{ nv._id }}</td>
              <td class="fw-semibold text-white">
                {{ nv.HoTenNV }}
                <span v-if="nv._id === currentUserId" class="badge bg-success ms-1 text-lowercase" style="font-size: 0.65rem;">
                  bạn
                </span>
              </td>
              <td>
                <span :class="['badge rounded-pill', nv.ChucVu === 'Trưởng thư viện' ? 'bg-danger' : 'bg-info text-dark']">
                  {{ nv.ChucVu }}
                </span>
              </td>
              <td>{{ nv.SoDienThoai || '—' }}</td>
              <td>{{ nv.DiaChi || '—' }}</td>
              <td class="pe-4 text-center">
                <div class="btn-group btn-group-sm">
                  <button class="btn btn-outline-info" @click="openEditModal(nv)">✏️ Sửa</button>
                  <button 
                    class="btn btn-outline-danger" 
                    :disabled="nv._id === currentUserId"
                    @click="deleteStaff(nv._id)"
                  >
                    🗑️ Xóa
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Form (Thêm/Sửa) -->
    <div v-if="showModal" class="modal show d-block" tabindex="-1" style="background-color: rgba(0,0,0,0.6); backdrop-filter: blur(2px);" role="dialog">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-light-subtle">
          <div class="modal-header">
            <h5 class="modal-title fw-bold text-white">{{ isEdit ? 'Cập nhật Nhân viên' : 'Thêm Nhân viên mới' }}</h5>
            <button type="button" class="btn-close" @click="closeModal" aria-label="Close"></button>
          </div>
          <form @submit.prevent="saveStaff">
            <div class="modal-body" style="max-height: 60vh; overflow-y: auto;">
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="nvIdInput">Mã số nhân viên (MSNV)</label>
                <input 
                  type="text" 
                  id="nvIdInput"
                  class="form-control" 
                  v-model="formData._id" 
                  placeholder="Ví dụ: NV-003" 
                  :disabled="isEdit"
                  style="text-transform: uppercase;"
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="nvNameInput">Họ tên nhân viên</label>
                <input 
                  type="text" 
                  id="nvNameInput"
                  class="form-control" 
                  v-model="formData.HoTenNV" 
                  placeholder="Ví dụ: Lê Văn B" 
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="nvRoleSelect">Chức vụ</label>
                <select 
                  id="nvRoleSelect" 
                  class="form-select" 
                  v-model="formData.ChucVu"
                  :disabled="formData._id === currentUserId"
                >
                  <option value="Thủ thư">Thủ thư</option>
                  <option value="Trưởng thư viện">Trưởng thư viện</option>
                </select>
                <span v-if="formData._id === currentUserId" class="text-muted small fst-italic d-block mt-1" style="font-size: 0.75rem;">
                  Không thể tự đổi chức vụ của chính mình
                </span>
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="nvPhoneInput">Số điện thoại</label>
                <input 
                  type="tel" 
                  id="nvPhoneInput"
                  class="form-control" 
                  v-model="formData.SoDienThoai" 
                  placeholder="Ví dụ: 0901234567" 
                />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="nvAddressInput">Địa chỉ thường trú</label>
                <input 
                  type="text" 
                  id="nvAddressInput"
                  class="form-control" 
                  v-model="formData.DiaChi" 
                  placeholder="Ví dụ: Quận 5, TP. HCM" 
                />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="nvPassInput">
                  {{ isEdit ? 'Mật khẩu mới (bỏ trống nếu không đổi)' : 'Mật khẩu' }}
                </label>
                <input 
                  type="password" 
                  id="nvPassInput"
                  class="form-control" 
                  v-model="formData.Password" 
                  placeholder="Mật khẩu tối thiểu 6 ký tự" 
                  :required="!isEdit"
                  minlength="6"
                />
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary btn-sm" @click="closeModal">Hủy</button>
              <button type="submit" class="btn btn-primary btn-sm" :disabled="submitting">
                {{ submitting ? 'Đang lưu...' : 'Lưu lại' }}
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
import { authState } from '../../store/auth';
import api from '../../services/api';

export default {
  name: 'AdminStaff',
  setup() {
    const staffList = ref([]);
    const loading = ref(false);
    const submitting = ref(false);
    
    // Modal states
    const showModal = ref(false);
    const isEdit = ref(false);
    const alertMsg = ref('');
    const alertType = ref('success');

    const currentUserId = computed(() => authState.user?._id || authState.user?.MSNV);

    const formData = reactive({
      _id: '',
      HoTenNV: '',
      ChucVu: 'Thủ thư',
      SoDienThoai: '',
      DiaChi: '',
      Password: ''
    });

    const fetchStaff = async () => {
      loading.value = true;
      try {
        const response = await api.get('/nhanvien');
        staffList.value = response.data.data;
      } catch (err) {
        console.error(err);
      } finally {
        loading.value = false;
      }
    };

    const openCreateModal = () => {
      isEdit.value = false;
      formData._id = '';
      formData.HoTenNV = '';
      formData.ChucVu = 'Thủ thư';
      formData.SoDienThoai = '';
      formData.DiaChi = '';
      formData.Password = '';
      showModal.value = true;
    };

    const openEditModal = (nv) => {
      isEdit.value = true;
      formData._id = nv._id;
      formData.HoTenNV = nv.HoTenNV;
      formData.ChucVu = nv.ChucVu;
      formData.SoDienThoai = nv.SoDienThoai || '';
      formData.DiaChi = nv.DiaChi || '';
      formData.Password = '';
      showModal.value = true;
    };

    const closeModal = () => {
      showModal.value = false;
    };

    const saveStaff = async () => {
      submitting.value = true;
      alertMsg.value = '';
      try {
        const payload = {
          HoTenNV: formData.HoTenNV,
          ChucVu: formData.ChucVu,
          SoDienThoai: formData.SoDienThoai,
          DiaChi: formData.DiaChi
        };

        if (formData.Password) {
          payload.Password = formData.Password;
        }

        if (isEdit.value) {
          await api.put(`/nhanvien/${formData._id}`, payload);
          alertType.value = 'success';
          alertMsg.value = '🎉 Cập nhật thông tin nhân viên thành công!';
        } else {
          payload.MSNV = formData._id.toUpperCase().trim();
          payload.Password = formData.Password;
          await api.post('/nhanvien', payload);
          alertType.value = 'success';
          alertMsg.value = '🎉 Thêm mới nhân viên thành công!';
        }
        closeModal();
        fetchStaff();
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || '❌ Lưu thông tin nhân viên thất bại.';
      } finally {
        submitting.value = false;
      }
    };

    const deleteStaff = async (id) => {
      if (id === currentUserId.value) {
        alertType.value = 'danger';
        alertMsg.value = '❌ Bạn không được phép tự xóa tài khoản của mình!';
        return;
      }
      if (!confirm(`Bạn có chắc chắn muốn xóa nhân viên ${id}?`)) return;
      alertMsg.value = '';
      try {
        const response = await api.delete(`/nhanvien/${id}`);
        if (response.data.success) {
          alertType.value = 'success';
          alertMsg.value = '🎉 Đã xóa nhân viên khỏi hệ thống!';
          fetchStaff();
        }
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || '❌ Xóa nhân viên thất bại.';
      }
    };

    onMounted(() => {
      fetchStaff();
    });

    return {
      staffList,
      loading,
      submitting,
      showModal,
      isEdit,
      formData,
      alertMsg,
      alertType,
      currentUserId,
      openCreateModal,
      openEditModal,
      closeModal,
      saveStaff,
      deleteStaff
    };
  }
};
</script>
