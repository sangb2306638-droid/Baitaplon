<template>
  <div>
    <div class="mb-4">
      <h1 class="h3 fw-bold text-white mb-1">📊 Bảng Thống Kê</h1>
      <p class="text-muted">Tổng quan số liệu vận hành và lượt mượn trả của hệ thống thư viện</p>
    </div>

    <!-- Stats Grid -->
    <div class="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-3 mb-5">
      <div class="col">
        <div class="card h-100 border-light-subtle p-3 d-flex flex-row align-items-center justify-content-between bg-dark-subtle">
          <div>
            <h3 class="text-muted small fw-semibold text-uppercase tracking-wider mb-2">Tổng đầu sách</h3>
            <p class="h2 fw-bold text-white m-0">{{ stats.totalBooks || 0 }}</p>
          </div>
          <span class="material-symbols-outlined display-6 text-primary p-2 bg-primary-subtle bg-opacity-25 rounded-3">menu_book</span>
        </div>
      </div>
      <div class="col">
        <div class="card h-100 border-light-subtle p-3 d-flex flex-row align-items-center justify-content-between bg-dark-subtle">
          <div>
            <h3 class="text-muted small fw-semibold text-uppercase tracking-wider mb-2">Độc giả</h3>
            <p class="h2 fw-bold text-white m-0">{{ stats.totalReaders || 0 }}</p>
          </div>
          <span class="material-symbols-outlined display-6 text-info p-2 bg-info-subtle bg-opacity-25 rounded-3">groups</span>
        </div>
      </div>
      <div class="col">
        <div class="card h-100 border-warning p-3 d-flex flex-row align-items-center justify-content-between bg-dark-subtle" style="border-left-width: 4px !important;">
          <div>
            <h3 class="text-warning small fw-semibold text-uppercase tracking-wider mb-2">Chờ duyệt mượn</h3>
            <p class="h2 fw-bold text-warning m-0">{{ stats.pendingBorrow || 0 }}</p>
          </div>
          <span class="material-symbols-outlined display-6 text-warning p-2 bg-warning-subtle bg-opacity-25 rounded-3">pending_actions</span>
        </div>
      </div>
      <div class="col">
        <div class="card h-100 border-info p-3 d-flex flex-row align-items-center justify-content-between bg-dark-subtle" style="border-left-width: 4px !important;">
          <div>
            <h3 class="text-info small fw-semibold text-uppercase tracking-wider mb-2">Đang mượn</h3>
            <p class="h2 fw-bold text-info m-0">{{ stats.activeBorrow || 0 }}</p>
          </div>
          <span class="material-symbols-outlined display-6 text-info p-2 bg-info-subtle bg-opacity-25 rounded-3">published_with_changes</span>
        </div>
      </div>
    </div>

    <!-- Top Books Table -->
    <section>
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h2 class="h5 fw-bold text-white m-0">🔥 Sách được mượn nhiều nhất</h2>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="text-center py-4">
        <div class="spinner-border text-light" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
      </div>

      <!-- Empty state -->
      <div v-else-if="!stats.topBooks || stats.topBooks.length === 0" class="text-center py-5 bg-dark-subtle border rounded-3">
        <p class="text-muted m-0">Chưa có lượt mượn trả nào được hoàn tất để xếp hạng</p>
      </div>

      <!-- List -->
      <div v-else class="card bg-dark-subtle border-light-subtle rounded-3 overflow-hidden">
        <div class="table-responsive">
          <table class="table table-dark table-striped table-hover align-middle mb-0">
            <thead>
              <tr>
                <th class="ps-4">Hạng</th>
                <th>Mã sách</th>
                <th>Tên cuốn sách</th>
                <th>Tác giả</th>
                <th class="pe-4 text-end">Lượt mượn</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in stats.topBooks" :key="item._id">
                <td class="ps-4 fw-bold text-warning">#{{ index + 1 }}</td>
                <td class="font-monospace text-muted small">{{ item.bookDetail?._id }}</td>
                <td class="fw-semibold text-white">{{ item.bookDetail?.TenSach }}</td>
                <td>{{ item.bookDetail?.TacGia }}</td>
                <td class="pe-4 text-end fw-bold text-success">{{ item.count }} lượt</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import api from '../../services/api';

export default {
  name: 'AdminDashboard',
  setup() {
    const stats = ref({});
    const loading = ref(false);

    const fetchStats = async () => {
      loading.value = true;
      try {
        const response = await api.get('/muonsach/thongke');
        stats.value = response.data.data;
      } catch (err) {
        console.error(err);
      } finally {
        loading.value = false;
      }
    };

    onMounted(() => {
      fetchStats();
    });

    return {
      stats,
      loading
    };
  }
};
</script>
