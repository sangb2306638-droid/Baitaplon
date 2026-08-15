<template>
  <div>
    <div class="d-flex align-items-center justify-content-between mb-4">
      <div>
        <h1 class="h3 fw-bold text-white mb-1">📖 Quản Lý Sách</h1>
        <p class="text-muted">Quản lý thông tin đầu sách, giá cả, số lượng trong kho thư viện</p>
      </div>
      <button class="btn btn-primary d-flex align-items-center gap-1" @click="openCreateModal">
        <span class="material-symbols-outlined">add</span> Thêm sách mới
      </button>
    </div>

    <!-- Alert Banner -->
    <div v-if="alertMsg" :class="['alert alert-dismissible fade show mb-4', alertType === 'success' ? 'alert-success' : 'alert-danger']" role="alert">
      {{ alertMsg }}
      <button type="button" class="btn-close" @click="alertMsg = ''"></button>
    </div>

    <!-- Search and filter -->
    <div class="row g-3 mb-4">
      <div class="col-md-6 col-lg-4">
        <div class="position-relative">
          <span class="material-symbols-outlined position-absolute top-50 start-0 translate-middle-y ms-3 text-muted">search</span>
          <input 
            type="text" 
            class="form-control ps-5" 
            v-model="searchQuery" 
            @input="debounceSearch"
            placeholder="Tìm kiếm sách hoặc tác giả..."
          />
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-light" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <!-- Empty -->
    <div v-else-if="books.length === 0" class="text-center py-5 bg-dark-subtle border rounded-3">
      <p class="text-muted m-0">Không tìm thấy cuốn sách nào trong kho</p>
    </div>

    <!-- Table -->
    <div v-else class="card bg-dark-subtle border-light-subtle rounded-3 overflow-hidden">
      <div class="table-responsive">
        <table class="table table-dark table-hover table-striped align-middle mb-0">
          <thead>
            <tr>
              <th class="ps-4">Mã sách</th>
              <th>Ảnh bìa</th>
              <th>Tên sách</th>
              <th>Tác giả</th>
              <th>Nhà xuất bản</th>
              <th>Đơn giá</th>
              <th class="text-center">Số quyển</th>
              <th>Năm XB</th>
              <th class="pe-4 text-center" style="width: 180px;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="book in books" :key="book._id">
              <td class="ps-4 fw-bold text-primary-emphasis">{{ book._id }}</td>
              <td>
                <img 
                  v-if="book.HinhAnh" 
                  :src="'http://localhost:5000' + book.HinhAnh" 
                  class="rounded border border-secondary" 
                  style="width: 40px; height: 50px; object-fit: cover;" 
                />
                <span v-else class="fs-4">📖</span>
              </td>
              <td class="fw-semibold text-white">{{ book.TenSach }}</td>
              <td>{{ book.TacGia }}</td>
              <td>{{ book.MaNXB?.TenNXB || 'Chưa rõ' }}</td>
              <td>{{ formatPrice(book.DonGia) }} đ</td>
              <td class="text-center">
                <span :class="['badge rounded-pill', book.SoQuyen > 0 ? 'bg-success' : 'bg-danger']">
                  {{ book.SoQuyen }} quyển
                </span>
              </td>
              <td>{{ book.NamXuatBan || '—' }}</td>
              <td class="pe-4 text-center">
                <div class="btn-group btn-group-sm">
                  <button class="btn btn-outline-info" @click="openEditModal(book)">✏️ Sửa</button>
                  <button class="btn btn-outline-danger" @click="deleteBook(book._id)">🗑️ Xóa</button>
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
            <h5 class="modal-title fw-bold text-white">{{ isEdit ? 'Cập nhật đầu sách' : 'Thêm Sách mới' }}</h5>
            <button type="button" class="btn-close" @click="closeModal" aria-label="Close"></button>
          </div>
          <form @submit.prevent="saveBook">
            <div class="modal-body" style="max-height: 60vh; overflow-y: auto;">
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="bookIdInput">Mã sách</label>
                <input 
                  type="text" 
                  id="bookIdInput"
                  class="form-control" 
                  v-model="formData._id" 
                  placeholder="Ví dụ: S-001" 
                  :disabled="isEdit"
                  style="text-transform: uppercase;"
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="bookTitleInput">Tên sách</label>
                <input 
                  type="text" 
                  id="bookTitleInput"
                  class="form-control" 
                  v-model="formData.TenSach" 
                  placeholder="Ví dụ: Nguyên lý kinh tế học" 
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="bookAuthorInput">Tác giả</label>
                <input 
                  type="text" 
                  id="bookAuthorInput"
                  class="form-control" 
                  v-model="formData.TacGia" 
                  placeholder="Ví dụ: N. Gregory Mankiw" 
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="bookNxbSelect">Nhà xuất bản</label>
                <select id="bookNxbSelect" class="form-select" v-model="formData.MaNXB" required>
                  <option value="" disabled>-- Chọn nhà xuất bản --</option>
                  <option v-for="nxb in publishers" :key="nxb._id" :value="nxb._id">
                    {{ nxb.TenNXB }}
                  </option>
                </select>
              </div>
              <div class="row g-3 mb-3">
                <div class="col-6">
                  <label class="form-label small fw-semibold text-secondary-emphasis" for="bookPriceInput">Đơn giá (đ)</label>
                  <input 
                    type="number" 
                    id="bookPriceInput"
                    class="form-control" 
                    v-model.number="formData.DonGia" 
                    min="0"
                    required
                  />
                </div>
                <div class="col-6">
                  <label class="form-label small fw-semibold text-secondary-emphasis" for="bookQtyInput">Số lượng</label>
                  <input 
                    type="number" 
                    id="bookQtyInput"
                    class="form-control" 
                    v-model.number="formData.SoQuyen" 
                    min="0"
                    required
                  />
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="bookYearInput">Năm xuất bản</label>
                <input 
                  type="number" 
                  id="bookYearInput"
                  class="form-control" 
                  v-model.number="formData.NamXuatBan" 
                  placeholder="Ví dụ: 2022" 
                />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary-emphasis" for="bookImageInput">Ảnh bìa sách</label>
                <div class="d-flex gap-2 align-items-center">
                  <img 
                    v-if="formData.HinhAnh" 
                    :src="'http://localhost:5000' + formData.HinhAnh" 
                    class="rounded border border-secondary" 
                    style="width: 50px; height: 60px; object-fit: cover;" 
                  />
                  <div v-else class="bg-dark bg-opacity-25 border border-secondary rounded d-flex align-items-center justify-content-center text-muted" style="width: 50px; height: 60px; font-size: 1.5rem;">
                    📖
                  </div>
                  <input 
                    type="file" 
                    id="bookImageInput"
                    class="form-control" 
                    accept="image/*"
                    @change="uploadImage"
                  />
                </div>
                <span v-if="uploading" class="text-info small mt-1 d-block">
                  ⏳ Đang tải ảnh lên...
                </span>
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
  name: 'AdminBooks',
  setup() {
    const books = ref([]);
    const publishers = ref([]);
    const searchQuery = ref('');
    const loading = ref(false);
    const submitting = ref(false);
    
    // Modal states
    const showModal = ref(false);
    const isEdit = ref(false);
    const alertMsg = ref('');
    const alertType = ref('success');
    let searchTimeout = null;

    const formData = reactive({
      _id: '',
      TenSach: '',
      TacGia: '',
      MaNXB: '',
      DonGia: 0,
      SoQuyen: 0,
      NamXuatBan: new Date().getFullYear(),
      HinhAnh: ''
    });

    const fetchBooks = async () => {
      loading.value = true;
      try {
        let url = '/sach';
        if (searchQuery.value) {
          url += `?search=${encodeURIComponent(searchQuery.value)}`;
        }
        const response = await api.get(url);
        books.value = response.data.data;
      } catch (err) {
        console.error(err);
      } finally {
        loading.value = false;
      }
    };

    const fetchPublishers = async () => {
      try {
        const response = await api.get('/nxb');
        publishers.value = response.data.data;
      } catch (err) {
        console.error(err);
      }
    };

    const debounceSearch = () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        fetchBooks();
      }, 500);
    };

    const uploading = ref(false);
    const uploadImage = async (event) => {
      const file = event.target.files[0];
      if (!file) return;

      const formDataUpload = new FormData();
      formDataUpload.append('image', file);

      uploading.value = true;
      alertMsg.value = '';
      try {
        const response = await api.post('/sach/upload', formDataUpload, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        formData.HinhAnh = response.data.url;
        alertType.value = 'success';
        alertMsg.value = '🎉 Tải ảnh bìa lên thành công!';
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || '❌ Tải ảnh bìa thất bại.';
      } finally {
        uploading.value = false;
      }
    };

    const openCreateModal = () => {
      isEdit.value = false;
      formData._id = '';
      formData.TenSach = '';
      formData.TacGia = '';
      formData.MaNXB = '';
      formData.DonGia = 0;
      formData.SoQuyen = 0;
      formData.NamXuatBan = new Date().getFullYear();
      formData.HinhAnh = '';
      showModal.value = true;
    };

    const openEditModal = (book) => {
      isEdit.value = true;
      formData._id = book._id;
      formData.TenSach = book.TenSach;
      formData.TacGia = book.TacGia;
      formData.MaNXB = book.MaNXB?._id || book.MaNXB || '';
      formData.DonGia = book.DonGia;
      formData.SoQuyen = book.SoQuyen;
      formData.NamXuatBan = book.NamXuatBan;
      formData.HinhAnh = book.HinhAnh || '';
      showModal.value = true;
    };

    const closeModal = () => {
      showModal.value = false;
    };

    const saveBook = async () => {
      submitting.value = true;
      alertMsg.value = '';
      try {
        const payload = {
          TenSach: formData.TenSach,
          TacGia: formData.TacGia,
          MaNXB: formData.MaNXB,
          DonGia: formData.DonGia,
          SoQuyen: formData.SoQuyen,
          NamXuatBan: formData.NamXuatBan,
          HinhAnh: formData.HinhAnh
        };

        if (isEdit.value) {
          await api.put(`/sach/${formData._id}`, payload);
          alertType.value = 'success';
          alertMsg.value = '🎉 Cập nhật thông tin sách thành công!';
        } else {
          payload.MaSach = formData._id.toUpperCase().trim();
          await api.post('/sach', payload);
          alertType.value = 'success';
          alertMsg.value = '🎉 Thêm mới sách thành công!';
        }
        closeModal();
        fetchBooks();
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || '❌ Lưu sách thất bại.';
      } finally {
        submitting.value = false;
      }
    };

    const deleteBook = async (id) => {
      if (!confirm(`Bạn có chắc chắn muốn xóa sách ${id}?`)) return;
      alertMsg.value = '';
      try {
        const response = await api.delete(`/sach/${id}`);
        if (response.data.success) {
          alertType.value = 'success';
          alertMsg.value = '🎉 Đã xóa sách thành công!';
          fetchBooks();
        }
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || '❌ Xóa sách thất bại.';
      }
    };

    const formatPrice = (price) => {
      return new Intl.NumberFormat('vi-VN').format(price);
    };

    onMounted(() => {
      fetchBooks();
      fetchPublishers();
    });

    return {
      books,
      publishers,
      searchQuery,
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
      saveBook,
      deleteBook,
      debounceSearch,
      uploading,
      uploadImage,
      formatPrice
    };
  }
};
</script>
