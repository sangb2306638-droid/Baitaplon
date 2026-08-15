<template>
  <div>
    <div class="mb-4">
      <h1 class="h3 fw-bold text-white mb-1">🔄 Quản Lý Mượn Trả Sách</h1>
      <p class="text-muted">Phê duyệt yêu cầu mượn sách từ độc giả và ghi nhận trả sách</p>
    </div>

    <!-- Alert Banner -->
    <div v-if="alertMsg" :class="['alert alert-dismissible fade show mb-4', alertType === 'success' ? 'alert-success' : 'alert-danger']" role="alert">
      {{ alertMsg }}
      <button type="button" class="btn-close" @click="alertMsg = ''"></button>
    </div>

    <!-- Trạng thái lọc (Pills) -->
    <div class="nav nav-pills bg-dark bg-opacity-50 p-1 rounded-3 mb-4 d-inline-flex gap-1" style="border: 1px solid var(--border-color);">
      <button class="nav-link py-1 px-3 fw-semibold small" :class="{ active: filterStatus === '', 'text-white-50': filterStatus !== '' }" @click="setFilter('')">Tất cả</button>
      <button class="nav-link py-1 px-3 fw-semibold small" :class="{ active: filterStatus === 'Chờ duyệt', 'text-white-50': filterStatus !== 'Chờ duyệt' }" @click="setFilter('Chờ duyệt')">Chờ duyệt</button>
      <button class="nav-link py-1 px-3 fw-semibold small" :class="{ active: filterStatus === 'Đang mượn', 'text-white-50': filterStatus !== 'Đang mượn' }" @click="setFilter('Đang mượn')">Đang mượn</button>
      <button class="nav-link py-1 px-3 fw-semibold small" :class="{ active: filterStatus === 'Đã trả', 'text-white-50': filterStatus !== 'Đã trả' }" @click="setFilter('Đã trả')">Đã trả</button>
      <button class="nav-link py-1 px-3 fw-semibold small" :class="{ active: filterStatus === 'Từ chối', 'text-white-50': filterStatus !== 'Từ chối' }" @click="setFilter('Từ chối')">Từ chối</button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-light" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <!-- Empty -->
    <div v-else-if="records.length === 0" class="text-center py-5 bg-dark-subtle border rounded-3">
      <p class="text-muted m-0">Không có bản ghi mượn trả nào</p>
    </div>

    <!-- Table list -->
    <div v-else class="card bg-dark-subtle border-light-subtle rounded-3 overflow-hidden">
      <div class="table-responsive">
        <table class="table table-dark table-hover table-striped align-middle mb-0">
          <thead>
            <tr>
              <th class="ps-4">Độc giả</th>
              <th>Cuốn sách</th>
              <th>Ngày mượn</th>
              <th>Ngày trả thực tế</th>
              <th>Trạng thái</th>
              <th class="pe-4 text-center" style="width: 220px;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="record in records" :key="record._id">
              <td class="ps-4">
                <div v-if="record.MaDocGia" class="d-flex flex-column">
                  <span class="fw-semibold text-white">
                    {{ record.MaDocGia.HoLot }} {{ record.MaDocGia.Ten }}
                  </span>
                  <span class="text-muted small">
                    ID: {{ record.MaDocGia._id }} | ĐT: {{ record.MaDocGia.DienThoai }}
                  </span>
                </div>
                <span v-else class="text-danger small">Độc giả đã bị xóa</span>
              </td>
              <td>
                <div v-if="record.MaSach" class="d-flex flex-column">
                  <span class="fw-semibold text-white">{{ record.MaSach.TenSach }}</span>
                  <span class="text-muted small">Mã: {{ record.MaSach._id }}</span>
                </div>
                <span v-else class="text-danger small">Sách đã bị xóa</span>
              </td>
              <td>{{ formatDate(record.NgayMuon) }}</td>
              <td>{{ record.NgayTra ? formatDate(record.NgayTra) : '—' }}</td>
              <td>
                <span :class="['badge rounded-pill', getStatusBadgeClass(record.TrangThai)]">
                  {{ record.TrangThai }}
                </span>
              </td>
              <td class="pe-4 text-center">
                <!-- Chờ duyệt -->
                <div v-if="record.TrangThai === 'Chờ duyệt'" class="btn-group btn-group-sm">
                  <button class="btn btn-success d-flex align-items-center gap-1" @click="approveRequest(record._id)">
                    ✔️ Duyệt
                  </button>
                  <button class="btn btn-outline-danger d-flex align-items-center gap-1" @click="rejectRequest(record._id)">
                    ❌ Từ chối
                  </button>
                </div>

                <!-- Đang mượn -->
                <button v-else-if="record.TrangThai === 'Đang mượn'" class="btn btn-primary btn-sm d-flex align-items-center gap-1 mx-auto" @click="returnBook(record._id)">
                  ↩️ Ghi nhận trả
                </button>

                <!-- Đã trả / Từ chối -->
                <span v-else class="text-muted small font-monospace">
                  Đã hoàn thành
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
  name: 'AdminBorrowing',
  setup() {
    const records = ref([]);
    const loading = ref(false);
    const filterStatus = ref('');
    const alertMsg = ref('');
    const alertType = ref('success');

    const fetchRecords = async () => {
      loading.value = true;
      try {
        let url = '/muonsach/danhsach';
        if (filterStatus.value) {
          url += `?status=${encodeURIComponent(filterStatus.value)}`;
        }
        const response = await api.get(url);
        records.value = response.data.data;
      } catch (err) {
        console.error(err);
      } finally {
        loading.value = false;
      }
    };

    const setFilter = (status) => {
      filterStatus.value = status;
      fetchRecords();
    };

    const approveRequest = async (id) => {
      alertMsg.value = '';
      try {
        const response = await api.put(`/muonsach/duyet/${id}`);
        if (response.data.success) {
          alertType.value = 'success';
          alertMsg.value = '🎉 Duyệt yêu cầu mượn sách thành công!';
          fetchRecords();
        }
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || '❌ Duyệt yêu cầu thất bại.';
      }
    };

    const rejectRequest = async (id) => {
      if (!confirm('Bạn có chắc chắn muốn TỪ CHỐI yêu cầu mượn sách này?')) return;
      alertMsg.value = '';
      try {
        const response = await api.put(`/muonsach/tuchoi/${id}`);
        if (response.data.success) {
          alertType.value = 'success';
          alertMsg.value = '🎉 Đã từ chối yêu cầu mượn sách!';
          fetchRecords();
        }
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || '❌ Thao tác thất bại.';
      }
    };

    const returnBook = async (id) => {
      alertMsg.value = '';
      try {
        const response = await api.put(`/muonsach/tra/${id}`);
        if (response.data.success) {
          alertType.value = 'success';
          alertMsg.value = '🎉 Ghi nhận trả sách thành công, sách đã quay lại kho!';
          fetchRecords();
        }
      } catch (err) {
        alertType.value = 'danger';
        alertMsg.value = err.response?.data?.message || '❌ Ghi nhận trả sách thất bại.';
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
      fetchRecords();
    });

    return {
      records,
      loading,
      filterStatus,
      alertMsg,
      alertType,
      setFilter,
      approveRequest,
      rejectRequest,
      returnBook,
      getStatusBadgeClass,
      formatDate
    };
  }
};
</script>
