import { reactive } from 'vue';
import api from '../services/api';

export const authState = reactive({
  user: null,
  token: localStorage.getItem('token') || '',
  role: localStorage.getItem('role') || '', // 'user', 'staff', 'manager'
  loading: false,
  error: null
});

export const authActions = {
  async loginDocGia(MaDocGia, Password) {
    authState.loading = true;
    authState.error = null;
    try {
      const response = await api.post('/auth/login-docgia', { MaDocGia, Password });
      const { token, data } = response.data;
      
      authState.token = token;
      authState.role = data.role;
      localStorage.setItem('token', token);
      localStorage.setItem('role', data.role);
      
      await this.checkMe();
      return { success: true };
    } catch (err) {
      authState.error = err.response?.data?.message || 'Đăng nhập độc giả thất bại';
      return { success: false, message: authState.error };
    } finally {
      authState.loading = false;
    }
  },

  async loginNhanVien(MSNV, Password) {
    authState.loading = true;
    authState.error = null;
    try {
      const response = await api.post('/auth/login-nhanvien', { MSNV, Password });
      const { token, data } = response.data;
      
      authState.token = token;
      authState.role = data.role;
      localStorage.setItem('token', token);
      localStorage.setItem('role', data.role);
      
      await this.checkMe();
      return { success: true };
    } catch (err) {
      authState.error = err.response?.data?.message || 'Đăng nhập nhân viên thất bại';
      return { success: false, message: authState.error };
    } finally {
      authState.loading = false;
    }
  },

  async registerDocGia(userData) {
    authState.loading = true;
    authState.error = null;
    try {
      const response = await api.post('/auth/register-docgia', userData);
      const { token, data } = response.data;
      
      authState.token = token;
      authState.role = data.role;
      localStorage.setItem('token', token);
      localStorage.setItem('role', data.role);
      
      await this.checkMe();
      return { success: true };
    } catch (err) {
      authState.error = err.response?.data?.message || 'Đăng ký tài khoản thất bại';
      return { success: false, message: authState.error };
    } finally {
      authState.loading = false;
    }
  },

  async checkMe() {
    if (!authState.token) return;
    try {
      const response = await api.get('/auth/me');
      authState.user = response.data.data;
      authState.role = response.data.role;
      localStorage.setItem('role', response.data.role);
    } catch (err) {
      this.logout();
    }
  },

  logout() {
    authState.user = null;
    authState.token = '';
    authState.role = '';
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    // Cập nhật lại theme về mặc định
    document.body.classList.remove('admin-theme');
  }
};
