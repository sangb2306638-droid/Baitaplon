<template>
  <div>
    <!-- Hero Section với ảnh nền banner2.png và Lớp phủ làm nổi bật chữ -->
    <section 
      class="position-relative rounded-4 overflow-hidden text-center mb-5 soft-shadow d-flex flex-column align-items-center justify-content-center text-white" 
      style="
        height: 300px; 
        background-image: linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url('/images/banner2.png'); 
        background-size: cover; 
        background-position: center;
      "
    >
      <div class="position-relative px-4" style="z-index: 2; max-width: 800px;">
        <h1 class="display-4 fw-bold mb-3" style="text-shadow: 2px 2px 10px rgba(0,0,0,0.8);">
          Khám phá tri thức
        </h1>
        <p class="lead mb-0 text-white fw-medium" style="text-shadow: 1px 1px 8px rgba(0,0,0,0.8); font-size: 1.1rem; line-height: 1.6;">
          Tìm kiếm hàng ngàn tài liệu học thuật, giáo trình và sách tham khảo phục vụ cho việc học tập và nghiên cứu của bạn.
        </p>
      </div>

      <!-- Alert Banner -->
      <div v-if="alertMsg" class="position-absolute bottom-0 start-50 translate-middle-x mb-3 alert alert-dismissible fade show w-100 max-w-md m-0" :class="alertType === 'success' ? 'alert-success' : 'alert-danger'" role="alert" style="z-index: 3;">
        {{ alertMsg }}
        <button type="button" class="btn-close" @click="alertMsg = ''"></button>
      </div>
    </section>



    <!-- Book Grid Section -->
    <section class="mb-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2 class="h3 fw-bold text-primary m-0">Sách Mới Cập Nhật</h2>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="text-muted mt-2">Đang tải danh sách sách...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="books.length === 0" class="text-center py-5 bg-white border rounded-4 soft-shadow">
        <span class="material-symbols-outlined display-3 text-muted mb-3">inbox</span>
        <h4 class="fw-bold text-muted">Không tìm thấy cuốn sách nào</h4>
        <p class="text-muted small">Hãy thử tìm với từ khóa khác hoặc thay đổi nhà xuất bản.</p>
      </div>

      <!-- Grid list -->
      <div v-else class="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
        <div v-for="book in books" :key="book._id" class="col">
          <div 
            class="card h-100 book-card bg-white border-light-subtle soft-shadow p-3 rounded-4 d-flex flex-column"
            @click="$router.push(`/sach/${book._id}`)"
            style="cursor: pointer;"
          >
            <!-- Book Cover image/placeholder -->
            <div class="position-relative bg-light rounded-3 overflow-hidden d-flex align-items-center justify-content-center mb-3" style="height: 180px;">
              <img 
                v-if="book.HinhAnh" 
                :src="'http://localhost:5000' + book.HinhAnh" 
                class="w-100 h-100" 
                style="object-fit: cover;" 
                :alt="book.TenSach"
              />
              <span v-else class="material-symbols-outlined display-4 text-primary opacity-50">book</span>
            </div>

            <!-- Book Info -->
            <div class="d-flex flex-column flex-grow-1">
              <h3 class="fs-6 fw-bold text-dark text-truncate-2 mb-1" style="min-height: 44px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                {{ book.TenSach }}
              </h3>
              <p class="small text-muted fw-bold mb-2">{{ book.TacGia }}</p>
              <p class="text-muted fw-bold mb-3" style="font-size: 0.8rem;">
                NXB: {{ book.MaNXB?.TenNXB || 'Chưa rõ' }}
              </p>

              <!-- Footer info (Price / Stock) -->
              <div class="mt-auto pt-3 border-top d-flex align-items-center justify-content-between">
                <span class="fw-bold" style="color: #0d6efd;">{{ formatPrice(book.DonGia) }} đ</span>
                
                <!-- Stock status -->
                <div v-if="book.SoQuyen > 0" class="d-flex align-items-center gap-1 bg-success-subtle px-2 py-1 rounded text-success" style="font-size: 0.75rem;">
                  <span class="d-inline-block rounded-circle bg-success" style="width: 6px; height: 6px;"></span>
                  <span class="fw-semibold">Còn: {{ book.SoQuyen }} quyển</span>
                </div>
                <div v-else class="d-flex align-items-center gap-1 bg-danger-subtle px-2 py-1 rounded text-danger" style="font-size: 0.75rem;">
                  <span class="d-inline-block rounded-circle bg-danger" style="width: 6px; height: 6px;"></span>
                  <span class="fw-semibold">Đã hết sách</span>
                </div>
              </div>

              <!-- Action button -->
              <button 
                v-if="book.SoQuyen > 0"
                class="btn btn-warning w-100 mt-3 d-flex align-items-center justify-content-center gap-2 fw-semibold text-dark rounded-3"
                @click.stop="borrowBook(book._id)"
              >
                <span class="material-symbols-outlined fs-5">bookmark_add</span> Mượn sách
              </button>
              <button 
                v-else
                class="btn btn-danger w-100 mt-3 d-flex align-items-center justify-content-center fw-semibold rounded-3 cursor-not-allowed"
                disabled
              >
                Tạm hết
              </button>
            </div>
          </div>
      </div>
    </div>

    <!-- Phân trang (Pagination) -->
      <div v-if="totalPages > 1" class="d-flex justify-content-center align-items-center gap-2 mt-5">
        <!-- Nút Trang trước -->
        <button 
          class="page-btn d-flex align-items-center justify-content-center" 
          :disabled="currentPage === 1" 
          @click="changePage(currentPage - 1)"
        >
          <span class="material-symbols-outlined fs-5">chevron_left</span>
        </button>

        <!-- Danh sách số trang -->
        <button 
          v-for="page in totalPages" 
          :key="page" 
          class="page-btn d-flex align-items-center justify-content-center fw-semibold"
          :class="{ active: currentPage === page }"
          @click="changePage(page)"
        >
          {{ page }}
        </button>

        <!-- Nút Trang sau -->
        <button 
          class="page-btn d-flex align-items-center justify-content-center" 
          :disabled="currentPage === totalPages" 
          @click="changePage(currentPage + 1)"
        >
          <span class="material-symbols-outlined fs-5">chevron_right</span>
        </button>
      </div>
    </section>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import api from '../../services/api';
import { searchQuery } from '../../store/search';

export default {
  name: 'Home',
  setup() {
    const books = ref([]);
    const publishers = ref([]);
    const selectedNXB = ref('');
    const loading = ref(false);
    const alertMsg = ref('');
    const alertType = ref('success');
    let searchTimeout = null;

    // Các biến phục vụ phân trang
    const currentPage = ref(1);
    const totalPages = ref(1);
    const limit = ref(8);

    const fetchBooks = async () => {
      loading.value = true;
      try {
        let url = '/sach';
        const params = [];
        if (searchQuery.value) params.push(`search=${encodeURIComponent(searchQuery.value)}`);
        if (selectedNXB.value) params.push(`nxb=${encodeURIComponent(selectedNXB.value)}`);
        
        // Gửi thông tin phân trang
        params.push(`page=${currentPage.value}`);
        params.push(`limit=${limit.value}`);

        if (params.length > 0) url += `?${params.join('&')}`;

        const response = await api.get(url);
        books.value = response.data.data;

        // Lưu thông tin phân trang từ API
        if (response.data.pagination) {
          totalPages.value = response.data.pagination.totalPages;
          currentPage.value = response.data.pagination.currentPage;
        } else {
          totalPages.value = 1;
          currentPage.value = 1;
        }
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

    const selectNXB = (nxbId) => {
      selectedNXB.value = nxbId;
      currentPage.value = 1; // Reset về trang 1
      fetchBooks();
    };

    const debounceSearch = () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        fetchBooks();
      }, 500);
    };

    const changePage = (page) => {
      if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page;
        fetchBooks();
        // Cuộn mượt lên trên lưới sách để người dùng dễ nhìn
        window.scrollTo({ top: 300, behavior: 'smooth' });
      }
    };

    const borrowBook = async (bookId) => {
      alertMsg.value = '';
      try {
        const response = await api.post('/muonsach/yeucau', { MaSach: bookId });
        if (response.data.success) {
          alertType.value = 'success';
          alertMsg.value = '🎉 Đăng ký mượn sách thành công! Hãy đến quầy gặp thủ thư để duyệt nhận sách.';
          fetchBooks();
        }
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || '❌ Gửi yêu cầu mượn thất bại.';
      }
      setTimeout(() => {
        alertMsg.value = '';
      }, 5000);
    };

    const formatPrice = (price) => {
      return new Intl.NumberFormat('vi-VN').format(price);
    };

    watch(searchQuery, () => {
      currentPage.value = 1; // Reset về trang 1 khi gõ tìm kiếm mới
      debounceSearch();
    });

    onMounted(() => {
      fetchBooks();
      fetchPublishers();
    });

    return {
      books,
      publishers,
      selectedNXB,
      loading,
      alertMsg,
      alertType,
      currentPage,
      totalPages,
      fetchBooks,
      selectNXB,
      debounceSearch,
      changePage,
      borrowBook,
      formatPrice
    };
  }
};
</script>

<style scoped>
.text-truncate-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Định dạng nút chuyển trang hình tròn */
.page-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid var(--bs-border-color);
  background-color: #ffffff;
  color: var(--bs-body-color);
  transition: all 0.2s ease;
  cursor: pointer;
}
.page-btn:hover:not(:disabled) {
  background-color: var(--bs-light);
  border-color: var(--bs-secondary-color);
}
.page-btn.active {
  background-color: #00236f; /* trùng màu primary trong giao diện mẫu */
  border-color: #00236f;
  color: #ffffff;
}
.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
