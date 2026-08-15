<template>
  <div class="py-2">
    <div class="mb-4">
      <h1 class="h3 fw-bold text-primary mb-1">⏳ Lịch Sử Mượn Trả Sách</h1>
      <p class="text-muted">Danh sách chi tiết các lượt sách đã đăng ký, đang mượn và đã trả của bạn</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="text-muted mt-2">Đang tải lịch sử...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="records.length === 0" class="text-center py-5 bg-white border rounded-4 soft-shadow">
      <span class="material-symbols-outlined display-3 text-muted mb-3">bookmark</span>
      <h4 class="fw-bold text-muted">Lịch sử trống</h4>
      <p class="text-muted small mb-4">Bạn chưa từng thực hiện đăng ký mượn cuốn sách nào.</p>
      <router-link to="/" class="btn btn-primary rounded-pill px-4">Tìm sách mượn ngay</router-link>
    </div>

    <!-- Table content -->
    <div v-else class="card border-0 soft-shadow rounded-4 overflow-hidden">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th class="ps-4 py-3">Cuốn sách</th>
              <th class="py-3">Tác giả</th>
              <th class="py-3">Ngày đăng ký/mượn</th>
              <th class="py-3">Ngày trả thực tế</th>
              <th class="pe-4 py-3 text-center">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="record in records" :key="record._id">
              <td class="ps-4 fw-semibold text-dark">
                {{ record.MaSach?.TenSach || 'Sách đã bị xóa khỏi hệ thống' }}
              </td>
              <td>{{ record.MaSach?.TacGia || '—' }}</td>
              <td>{{ formatDate(record.NgayMuon) }}</td>
              <td>
                <span v-if="record.NgayTra" class="text-muted small">
                  {{ formatDate(record.NgayTra) }}
                </span>
                <span v-else class="text-secondary-emphasis small font-monospace bg-light px-2 py-1 rounded">
                  Chưa trả
                </span>
              </td>
              <td class="pe-4 text-center">
                <span :class="['badge rounded-pill px-3 py-2 text-uppercase font-monospace', getStatusBadgeClass(record.TrangThai)]" style="font-size: 0.75rem;">
                  {{ record.TrangThai }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import api from '../../services/api';

export default {
  name: 'BorrowHistory',
  setup() {
    const records = ref([]);
    const loading = ref(false);

    const fetchHistory = async () => {
      loading.value = true;
      try {
        const response = await api.get('/muonsach/lichsu-docgia');
        records.value = response.data.data;
      } catch (err) {
        console.error(err);
      } finally {
        loading.value = false;
      }
    };

    const getStatusBadgeClass = (status) => {
      switch (status) {
        case 'Chờ duyệt': return 'bg-warning text-dark';
        case 'Đang mượn': return 'bg-info text-dark';
        case 'Đã trả': return 'bg-success';
        case 'Từ chối': return 'bg-danger';
        default: return 'bg-secondary';
      }
    };

    const formatDate = (dateStr) => {
      if (!dateStr) return '';
      const date = new Date(dateStr);
      return date.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    };

    onMounted(() => {
      fetchHistory();
    });

    return {
      records,
      loading,
      getStatusBadgeClass,
      formatDate
    };
  }
};
</script>
