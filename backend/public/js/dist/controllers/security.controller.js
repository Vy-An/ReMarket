/**
 * Security Controller (Trang Đổi Mật Khẩu & Bảo Mật Tài Khoản)
 */
import { UserService } from '../services/user.service.js';
import { APP_CONFIG } from '../config/app.config.js';
export class SecurityController {
    static init() {
        console.log('[SecurityController] Khởi tạo module Bảo Mật...');
        this.bindEvents();
    }
    static bindEvents() {
        const changePassForm = document.getElementById('changePasswordForm');
        const submitBtn = document.getElementById('btnSubmitChangePass');
        if (submitBtn) {
            submitBtn.addEventListener('click', async (e) => {
                e.preventDefault();
                const currentPassInput = document.getElementById('currentPassword');
                const newPassInput = document.getElementById('newPassword');
                const confirmPassInput = document.getElementById('confirmPassword');
                const current_password = currentPassInput?.value || '';
                const new_password = newPassInput?.value || '';
                const confirm_password = confirmPassInput?.value || '';
                if (!current_password || !new_password || !confirm_password) {
                    alert('Vui lòng điền đầy đủ tất cả các trường mật khẩu!');
                    return;
                }
                if (new_password.length < 6) {
                    alert('Mật khẩu mới phải có ít nhất 6 ký tự!');
                    return;
                }
                if (new_password !== confirm_password) {
                    alert('Mật khẩu mới và mật khẩu nhập lại không trùng khớp!');
                    return;
                }
                try {
                    const res = await UserService.changePassword(APP_CONFIG.CURRENT_USER_ID, {
                        current_password,
                        new_password,
                        confirm_password
                    });
                    alert('🔒 ' + res.message);
                    if (changePassForm && 'reset' in changePassForm) {
                        changePassForm.reset();
                    }
                }
                catch (error) {
                    alert('Lỗi: ' + error.message);
                }
            });
        }
    }
}
//# sourceMappingURL=security.controller.js.map