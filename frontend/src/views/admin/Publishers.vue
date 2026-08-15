<template>
  <div>
    <div class="d-flex align-items-center justify-content-between mb-4">
      <div>
        <h1 class="h3 fw-bold text-white mb-1">🏢 Quản Lý Nhà Xuất Bản</h1>
        <p class="text-muted">Danh sách và các thao tác thêm, sửa, xóa thông tin nhà xuất bản</p>
      </div>
      <button class="btn btn-primary d-flex align-items-center gap-1" @click="openCreateModal">
        <span class="material-symbols-outlined">add</span> Thêm NXB mới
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
    <div v-else-if="publishers.length === 0" class="text-center py-5 bg-dark-subtle border rounded-3">
      <p class="text-muted m-0">Không có nhà xuất bản nào được tạo</p>
    </div>

    <!-- Table -->
    <div v-else class="card bg-dark-subtle border-light-subtle rounded-3 overflow-hidden">
      <div class="table-responsive">
        <table class="table table-dark table-hover table-striped align-middle mb-0">
          <thead>
            <tr>
              <th class="ps-4">Mã NXB</th>
              <th>Tên nhà xuất bản</th>
              <th>Địa chỉ</th>
              <th class="pe-4 text-center" style="width: 180px;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="nxb in publishers" :key="nxb._id">
              <td class="ps-4 fw-bold text-primary-emphasis">{{ nxb._id }}</td>
              <td class="fw-semibold text-white">{{ nxb.TenNXB }}</td>
              <td>{{ nxb.DiaChi || '— (Chưa cập nhật)' }}</td>
              <td class="pe-4 text-center">
                <div class="btn-group btn-group-sm">
                  <button class="btn btn-outline-info" @click="openEditModal(nxb)">✏️ Sửa</button>
                  <button class="btn btn-outline-danger" @click="deletePublisher(nxb._id)">🗑️ Xóa</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Form (Vue Reactive + Bootstrap Modal Structure) -->
    <div v-if="showModal" class="modal show d-block" tabindex="-1" style="background-color: rgba(0,0,0,0.6); backdrop-filter: blur(2px);" role="dialog">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-light-subtle">
          <div class="modal-header">
            <h5 class="modal-title fw-bold text-white">{{ isEdit ? 'Cập nhật Nhà xuất bản' : 'Thêm Nhà xuất bản mới' }}</h5>
            <button type="button" class="btn-close" @click="closeModal" aria-label="Close"></button>
          </div>
          <form @submit.prevent="savePublisher">
            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="modalMaNXB">Mã NXB</label>
                <input 
                  type="text" 
                  id="modalMaNXB" 
                  class="form-control" 
                  v-model="formData._id" 
                  placeholder="Ví dụ: NXB-KD" 
                  :disabled="isEdit"
                  style="text-transform: uppercase;"
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="modalTenNXB">Tên nhà xuất bản</label>
                <input 
                  type="text" 
                  id="modalTenNXB" 
                  class="form-control" 
                  v-model="formData.TenNXB" 
                  placeholder="Ví dụ: Nhà xuất bản Trẻ" 
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="modalDiaChi">Địa chỉ</label>
                <input 
                  type="text" 
                  id="modalDiaChi" 
                  class="form-control" 
                  v-model="formData.DiaChi" 
                  placeholder="Ví dụ: 161B Lý Chính Thắng, TP. HCM" 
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
  name: 'AdminPublishers',
  setup() {
    const publishers = ref([]);
    const loading = ref(false);
    const submitting = ref(false);
    
    // Modal states
    const showModal = ref(false);
    const isEdit = ref(false);
    const alertMsg = ref('');
    const alertType = ref('success');

    const formData = reactive({
      _id: '',
      TenNXB: '',
      DiaChi: ''
    });

    const fetchPublishers = async () => {
      loading.value = true;
      try {
        const response = await api.get('/nxb');
        publishers.value = response.data.data;
      } catch (err) {
        console.error(err);
      } finally {
        loading.value = false;
      }
    };

    const openCreateModal = () => {
      isEdit.value = false;
      formData._id = '';
      formData.TenNXB = '';
      formData.DiaChi = '';
      showModal.value = true;
    };

    const openEditModal = (nxb) => {
      isEdit.value = true;
      formData._id = nxb._id;
      formData.TenNXB = nxb.TenNXB;
      formData.DiaChi = nxb.DiaChi || '';
      showModal.value = true;
    };

    const closeModal = () => {
      showModal.value = false;
    };

    const savePublisher = async () => {
      submitting.value = true;
      alertMsg.value = '';
      try {
        if (isEdit.value) {
          await api.put(`/nxb/${formData._id}`, {
            TenNXB: formData.TenNXB,
            DiaChi: formData.DiaChi
          });
          alertType.value = 'success';
          alertMsg.value = '🎉 Cập nhật nhà xuất bản thành công!';
        } else {
          await api.post('/nxb', {
            MaNXB: formData._id.toUpperCase().trim(),
            TenNXB: formData.TenNXB,
            DiaChi: formData.DiaChi
          });
          alertType.value = 'success';
          alertMsg.value = '🎉 Thêm mới nhà xuất bản thành công!';
        }
        closeModal();
        fetchPublishers();
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || '❌ Lưu nhà xuất bản thất bại.';
      } finally {
        submitting.value = false;
      }
    };

    const deletePublisher = async (id) => {
      if (!confirm(`Bạn có chắc chắn muốn xóa nhà xuất bản ${id}?`)) return;
      alertMsg.value = '';
      try {
        const response = await api.delete(`/nxb/${id}`);
        if (response.data.success) {
          alertType.value = 'success';
          alertMsg.value = '🎉 Đã xóa nhà xuất bản thành công!';
          fetchPublishers();
        }
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || '❌ Xóa nhà xuất bản thất bại.';
      }
    };

    onMounted(() => {
      fetchPublishers();
    });

    return {
      publishers,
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
      savePublisher,
      deletePublisher
    };
  }
};
</script>
