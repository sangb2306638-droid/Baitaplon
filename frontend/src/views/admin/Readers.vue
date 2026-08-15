<template>
  <div>
    <div class="d-flex align-items-center justify-content-between mb-4">
      <div>
        <h1 class="h3 fw-bold text-white mb-1">👥 Quản Lý Độc Giả</h1>
        <p class="text-muted">Quản lý hồ sơ độc giả, cấp tài khoản và thông tin liên lạc</p>
      </div>
      <button class="btn btn-primary d-flex align-items-center gap-1" @click="openCreateModal">
        <span class="material-symbols-outlined">add</span> Thêm độc giả mới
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
    <div v-else-if="readers.length === 0" class="text-center py-5 bg-dark-subtle border rounded-3">
      <p class="text-muted m-0">Không có độc giả nào đăng ký</p>
    </div>

    <!-- Table -->
    <div v-else class="card bg-dark-subtle border-light-subtle rounded-3 overflow-hidden">
      <div class="table-responsive">
        <table class="table table-dark table-hover table-striped align-middle mb-0">
          <thead>
            <tr>
              <th class="ps-4">Mã ĐG</th>
              <th>Họ và tên</th>
              <th>Ngày sinh</th>
              <th>Giới tính</th>
              <th>Số điện thoại</th>
              <th>Địa chỉ</th>
              <th class="pe-4 text-center" style="width: 180px;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="dg in readers" :key="dg._id">
              <td class="ps-4 fw-bold text-primary-emphasis">{{ dg._id }}</td>
              <td class="fw-semibold text-white">{{ dg.HoLot }} {{ dg.Ten }}</td>
              <td>{{ formatDate(dg.NgaySinh) }}</td>
              <td>
                <span :class="['badge rounded-pill', dg.Phai === 'Nam' ? 'bg-info text-dark' : 'bg-warning text-dark']">
                  {{ dg.Phai }}
                </span>
              </td>
              <td>{{ dg.DienThoai }}</td>
              <td>{{ dg.DiaChi || '—' }}</td>
              <td class="pe-4 text-center">
                <div class="btn-group btn-group-sm">
                  <button class="btn btn-outline-info" @click="openEditModal(dg)">✏️ Sửa</button>
                  <button class="btn btn-outline-danger" @click="deleteReader(dg._id)">🗑️ Xóa</button>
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
            <h5 class="modal-title fw-bold text-white">{{ isEdit ? 'Cập nhật thông tin độc giả' : 'Thêm Độc giả mới' }}</h5>
            <button type="button" class="btn-close" @click="closeModal" aria-label="Close"></button>
          </div>
          <form @submit.prevent="saveReader">
            <div class="modal-body" style="max-height: 60vh; overflow-y: auto;">
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="dgIdInput">Mã độc giả</label>
                <input 
                  type="text" 
                  id="dgIdInput"
                  class="form-control" 
                  v-model="formData._id" 
                  placeholder="Ví dụ: DG-003" 
                  :disabled="isEdit"
                  style="text-transform: uppercase;"
                  required
                />
              </div>
              <div class="row g-3 mb-3">
                <div class="col-8">
                  <label class="form-label small fw-semibold text-secondary-emphasis" for="dgHoLotInput">Họ lót</label>
                  <input 
                    type="text" 
                    id="dgHoLotInput"
                    class="form-control" 
                    v-model="formData.HoLot" 
                    placeholder="Ví dụ: Trần Thị" 
                    required
                  />
                </div>
                <div class="col-4">
                  <label class="form-label small fw-semibold text-secondary-emphasis" for="dgTenInput">Tên</label>
                  <input 
                    type="text" 
                    id="dgTenInput"
                    class="form-control" 
                    v-model="formData.Ten" 
                    placeholder="Ví dụ: Hoa" 
                    required
                  />
                </div>
              </div>
              <div class="row g-3 mb-3">
                <div class="col-7">
                  <label class="form-label small fw-semibold text-secondary-emphasis" for="dgDobInput">Ngày sinh</label>
                  <input 
                    type="date" 
                    id="dgDobInput"
                    class="form-control" 
                    v-model="formData.NgaySinh" 
                    required
                  />
                </div>
                <div class="col-5">
                  <label class="form-label small fw-semibold text-secondary-emphasis" for="dgGenderSelect">Giới tính</label>
                  <select id="dgGenderSelect" class="form-select" v-model="formData.Phai">
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                  </select>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="dgPhoneInput">Số điện thoại</label>
                <input 
                  type="tel" 
                  id="dgPhoneInput"
                  class="form-control" 
                  v-model="formData.DienThoai" 
                  placeholder="Ví dụ: 0912345678" 
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="dgAddressInput">Địa chỉ thường trú</label>
                <input 
                  type="text" 
                  id="dgAddressInput"
                  class="form-control" 
                  v-model="formData.DiaChi" 
                  placeholder="Ví dụ: Quận 1, TP. HCM" 
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="dgPassInput">
                  {{ isEdit ? 'Mật khẩu mới (bỏ trống nếu không đổi)' : 'Mật khẩu đăng nhập' }}
                </label>
                <input 
                  type="password" 
                  id="dgPassInput"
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
import { ref, reactive, onMounted } from 'vue';
import api from '../../services/api';

export default {
  name: 'AdminReaders',
  setup() {
    const readers = ref([]);
    const loading = ref(false);
    const submitting = ref(false);
    
    // Modal states
    const showModal = ref(false);
    const isEdit = ref(false);
    const alertMsg = ref('');
    const alertType = ref('success');

    const formData = reactive({
      _id: '',
      HoLot: '',
      Ten: '',
      NgaySinh: '',
      Phai: 'Nam',
      DienThoai: '',
      DiaChi: '',
      Password: ''
    });

    const fetchReaders = async () => {
      loading.value = true;
      try {
        const response = await api.get('/docgia');
        readers.value = response.data.data;
      } catch (err) {
        console.error(err);
      } finally {
        loading.value = false;
      }
    };

    const openCreateModal = () => {
      isEdit.value = false;
      formData._id = '';
      formData.HoLot = '';
      formData.Ten = '';
      formData.NgaySinh = '';
      formData.Phai = 'Nam';
      formData.DienThoai = '';
      formData.DiaChi = '';
      formData.Password = '';
      showModal.value = true;
    };

    const openEditModal = (dg) => {
      isEdit.value = true;
      formData._id = dg._id;
      formData.HoLot = dg.HoLot;
      formData.Ten = dg.Ten;
      formData.Phai = dg.Phai;
      formData.DienThoai = dg.DienThoai;
      formData.DiaChi = dg.DiaChi || '';
      formData.Password = '';

      if (dg.NgaySinh) {
        const date = new Date(dg.NgaySinh);
        formData.NgaySinh = date.toISOString().split('T')[0];
      }
      showModal.value = true;
    };

    const closeModal = () => {
      showModal.value = false;
    };

    const saveReader = async () => {
      submitting.value = true;
      alertMsg.value = '';
      try {
        const payload = {
          HoLot: formData.HoLot,
          Ten: formData.Ten,
          NgaySinh: formData.NgaySinh,
          Phai: formData.Phai,
          DienThoai: formData.DienThoai,
          DiaChi: formData.DiaChi
        };

        if (formData.Password) {
          payload.Password = formData.Password;
        }

        if (isEdit.value) {
          await api.put(`/docgia/${formData._id}`, payload);
          alertType.value = 'success';
          alertMsg.value = '🎉 Cập nhật thông tin độc giả thành công!';
        } else {
          payload.MaDocGia = formData._id.toUpperCase().trim();
          payload.Password = formData.Password || '123456';
          await api.post('/docgia', payload);
          alertType.value = 'success';
          alertMsg.value = '🎉 Thêm mới độc giả thành công!';
        }
        closeModal();
        fetchReaders();
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || '❌ Lưu thông tin độc giả thất bại.';
      } finally {
        submitting.value = false;
      }
    };

    const deleteReader = async (id) => {
      if (!confirm(`Bạn có chắc chắn muốn xóa độc giả ${id}?`)) return;
      alertMsg.value = '';
      try {
        const response = await api.delete(`/docgia/${id}`);
        if (response.data.success) {
          alertType.value = 'success';
          alertMsg.value = '🎉 Đã xóa độc giả khỏi hệ thống!';
          fetchReaders();
        }
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || '❌ Xóa độc giả thất bại.';
      }
    };

    const formatDate = (dateStr) => {
      if (!dateStr) return '';
      const date = new Date(dateStr);
      return date.toLocaleDateString('vi-VN');
    };

    onMounted(() => {
      fetchReaders();
    });

    return {
      readers,
      loading,
      submitting,
      showModal,
      isEdit,
      formData,
      alertMsg,
      alertType,
      openCreateModal,
      openEditModal,
      closeModal,
      saveReader,
      deleteReader,
      formatDate
    };
  }
};
</script>
