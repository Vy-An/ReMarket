import { store } from '../app/store';
import { navigate } from '../app/router';
import { showToast } from '../components/Toast';

export function requireAuthGuard(): boolean {
  if (!store.getState().user) {
    showToast('Vui lòng đăng nhập để sử dụng tính năng này.', 'warning');
    navigate('/auth');
    return false;
  }
  return true;
}

export function requireAdminGuard(): boolean {
  const user = store.getState().user;
  if (!user) {
    showToast('Vui lòng đăng nhập bằng tài khoản Quản trị.', 'warning');
    navigate('/auth');
    return false;
  }
  if (user.role !== 'admin') {
    showToast('Khu vực này chỉ dành cho Quản trị viên.', 'error');
    navigate('/');
    return false;
  }
  return true;
}
