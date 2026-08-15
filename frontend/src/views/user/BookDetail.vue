<template>
  <div class="py-4">


    <!-- Alert Banner -->
    <div v-if="alertMsg" :class="['alert alert-dismissible fade show mb-4', alertType === 'success' ? 'alert-success' : 'alert-danger']" role="alert">
      {{ alertMsg }}
      <button type="button" class="btn-close" @click="alertMsg = ''"></button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <!-- Book Detail Card -->
    <div v-else-if="book" class="card bg-white border-light-subtle soft-shadow rounded-4 overflow-hidden position-relative">
      <!-- Close button (top right) -->
      <button class="btn-close position-absolute top-0 end-0 m-3 z-3 d-none d-md-block" @click="cancel" aria-label="Close"></button>

      <div class="row g-0">
        <!-- Cột trái: Ảnh bìa -->
        <div class="col-md-4 position-relative d-flex align-items-center justify-content-center p-3" style="background-color: #e8edf5; min-height: 380px;">
          <img 
            v-if="book.HinhAnh"
            :src="'http://localhost:5000' + book.HinhAnh" 
            class="rounded-3 shadow" 
            style="width: 85%; max-width: 280px; aspect-ratio: 2/3; object-fit: cover;"
            :alt="book.TenSach"
          />
          <div v-else class="d-flex align-items-center justify-content-center text-muted rounded-3 shadow" style="width: 85%; max-width: 280px; aspect-ratio: 2/3; background-color: #cbd5e1;">
            <span class="material-symbols-outlined display-3">book</span>
          </div>

          <!-- Badge thông báo nổi lên trên ảnh -->
          <div 
            class="position-absolute top-0 start-0 m-3 bg-white px-3 py-1 rounded-pill border shadow-sm font-label-md text-label-md"
            :class="book.SoQuyen > 0 ? 'text-success border-success-subtle' : 'text-danger border-danger-subtle'"
            style="font-size: 0.85rem; z-index: 2;"
          >
            <span class="fw-semibold">{{ book.SoQuyen > 0 ? 'Còn sách' : 'Hết sách' }}</span>
          </div>
        </div>

        <!-- Cột phải: Thông tin -->
        <div class="col-md-8 p-4 p-md-5 d-flex flex-column">
          <h1 class="h2 fw-bold text-dark mb-2 pe-md-5">{{ book.TenSach }}</h1>
          
          <div class="d-flex align-items-center gap-2 text-muted mb-4">
            <span class="material-symbols-outlined fs-5">person</span>
            <span>Tác giả: <strong class="text-dark">{{ book.TacGia }}</strong></span>
          </div>

          <!-- Grid thông tin -->
          <div class="row g-3 mb-4 flex-grow-1">
            <!-- Tên sách -->
            <div class="col-sm-6">
              <div class="p-3 bg-light border border-light-subtle rounded-3 h-100 d-flex flex-column justify-content-center">
                <span class="text-uppercase text-muted fw-semibold mb-1" style="font-size: 0.72rem; letter-spacing: 0.05em;">Tên sách</span>
                <span class="fw-semibold text-dark text-truncate">{{ book.TenSach }}</span>
              </div>
            </div>
            <!-- Tác giả -->
            <div class="col-sm-6">
              <div class="p-3 bg-light border border-light-subtle rounded-3 h-100 d-flex flex-column justify-content-center">
                <span class="text-uppercase text-muted fw-semibold mb-1" style="font-size: 0.72rem; letter-spacing: 0.05em;">Nguồn gốc / Tác giả</span>
                <span class="fw-semibold text-dark text-truncate">{{ book.TacGia }}</span>
              </div>
            </div>
            <!-- Đơn giá -->
            <div class="col-sm-6">
              <div class="p-3 bg-light border border-light-subtle rounded-3 h-100 d-flex flex-column justify-content-center position-relative overflow-hidden">
                <span class="text-uppercase text-muted fw-semibold mb-1" style="font-size: 0.72rem; letter-spacing: 0.05em;">Đơn giá</span>
                <span class="fw-bold text-primary fs-5">{{ formatPrice(book.DonGia) }} đ</span>
              </div>
            </div>
            <!-- Số quyển -->
            <div class="col-sm-6">
              <div class="p-3 bg-light border border-light-subtle rounded-3 h-100 d-flex flex-column justify-content-center position-relative overflow-hidden">
                <span class="text-uppercase text-muted fw-semibold mb-1" style="font-size: 0.72rem; letter-spacing: 0.05em;">Số quyển hiện có</span>
                <span class="fw-bold text-dark fs-5">{{ book.SoQuyen }} quyển</span>
              </div>
            </div>
            <!-- Năm xuất bản -->
            <div class="col-sm-6">
              <div class="p-3 bg-light border border-light-subtle rounded-3 h-100 d-flex flex-column justify-content-center">
                <span class="text-uppercase text-muted fw-semibold mb-1" style="font-size: 0.72rem; letter-spacing: 0.05em;">Năm xuất bản</span>
                <span class="fw-semibold text-dark">{{ book.NamXuatBan || 'Chưa rõ' }}</span>
              </div>
            </div>
            <!-- Nhà xuất bản -->
            <div class="col-sm-6">
              <div class="p-3 bg-light border border-light-subtle rounded-3 h-100 d-flex flex-column justify-content-center">
                <span class="text-uppercase text-muted fw-semibold mb-1" style="font-size: 0.72rem; letter-spacing: 0.05em;">Nhà xuất bản</span>
                <span class="fw-semibold text-dark text-truncate">{{ book.MaNXB?.TenNXB || 'Chưa rõ' }}</span>
              </div>
            </div>
          </div>

          <hr class="border-light-subtle w-100 mb-4" />

          <!-- Các nút hành động -->
          <div class="d-flex flex-wrap align-items-center gap-3">
            <!-- Mượn sách -->
            <button 
              v-if="book.SoQuyen > 0" 
              class="btn btn-warning px-4 py-2.5 fw-semibold text-white d-flex align-items-center gap-2 border-0 rounded-3 shadow-sm"
              style="background-color: #f59e0b;"
              @click="borrowBook"
              :disabled="borrowing"
            >
              <span class="material-symbols-outlined">menu_book</span> Mượn sách
            </button>
            <button 
              v-else 
              class="btn btn-danger px-4 py-2.5 rounded-3 fw-semibold" 
              disabled
            >
              Hết sách
            </button>



            <!-- Hủy (Quay lại) -->
            <button 
              class="btn btn-light border text-muted px-4 py-2.5 rounded-3 hover-text-dark ms-auto ms-md-0"
              @click="cancel"
            >
              Hủy
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../../services/api';

export default {
  name: 'BookDetail',
  setup() {
    const route = useRoute();
    const router = useRouter();
    const book = ref(null);
    const loading = ref(true);
    const borrowing = ref(false);
    
    // Alerts
    const alertMsg = ref('');
    const alertType = ref('success');

    const fetchBookDetail = async () => {
      loading.value = true;
      try {
        const response = await api.get(`/sach/${route.params.id}`);
        book.value = response.data.data;
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || 'Không thể tải thông tin cuốn sách.';
      } finally {
        loading.value = false;
      }
    };

    const borrowBook = async () => {
      borrowing.value = true;
      alertMsg.value = '';
      try {
        const response = await api.post('/muonsach/yeucau', { MaSach: book.value._id });
        if (response.data.success) {
          alertType.value = 'success';
          alertMsg.value = 'Đăng ký mượn sách thành công! Hãy đến quầy gặp thủ thư để duyệt nhận sách.';
          // Cập nhật lại số lượng sách hiển thị
          fetchBookDetail();
        }
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || 'Gửi yêu cầu mượn thất bại.';
      } finally {
        borrowing.value = false;
      }
    };



    const cancel = () => {
      router.push('/');
    };

    const formatPrice = (price) => {
      return new Intl.NumberFormat('vi-VN').format(price);
    };

    onMounted(() => {
      fetchBookDetail();
    });

    return {
      book,
      loading,
      borrowing,
      alertMsg,
      alertType,
      borrowBook,
      cancel,
      formatPrice
    };
  }
};
</script>

<style scoped>
.soft-shadow {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}
.hover-text-dark:hover {
  color: var(--bs-dark) !important;
}
</style>
