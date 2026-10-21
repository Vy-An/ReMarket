/**
 * Admin Panel Controller
 * Quản trị toàn diện sàn thương mại điện tử ReMarket
 */
import { AdminService } from '../services/admin.service.js';
export class AdminController {
    static async init() {
        console.log('[AdminController] Khởi tạo Bảng Quản Trị...');
        await this.loadDashboardKpis();
        await this.loadModerationQueue();
        await this.loadWithdrawalsQueue();
        await this.loadUsersTable();
        await this.loadReportsTable();
        this.bindTabNavigation();
    }
    /**
     * Load số liệu thống kê KPI
     */
    static async loadDashboardKpis() {
        const kpis = await AdminService.getKpis();
        const map = {
            'adminKpiTotalUsers': kpis.total_users.toLocaleString('vi-VN'),
            'adminKpiTotalPosts': kpis.total_products.toLocaleString('vi-VN'),
            'adminKpiPendingPosts': kpis.pending_products,
            'adminKpiPendingWithdrawals': kpis.pending_withdrawals,
            'adminKpiCo2Tons': `${kpis.co2_saved_total_tons} tấn`,
            'adminKpiGmv': `${(kpis.total_gmv_vnd / 1000000).toFixed(0)} Triệu đ`
        };
        Object.entries(map).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el)
                el.textContent = String(val);
        });
    }
    /**
     * Load danh sách tin chờ duyệt
     */
    static async loadModerationQueue() {
        const tableBody = document.getElementById('adminPendingPostsTableBody');
        if (!tableBody)
            return;
        const products = await AdminService.getPendingProducts();
        if (products.length === 0) {
            tableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 24px; color: #718096;">
            <i class="fas fa-check-circle" style="color: #008844; font-size: 24px; margin-bottom: 6px; display: block;"></i>
            Tuyệt vời! Hiện không còn tin đăng nào cần kiểm duyệt.
          </td>
        </tr>
      `;
            return;
        }
        tableBody.innerHTML = products.map(p => `
      <tr>
        <td><strong style="font-family: monospace;">#${p.id}</strong></td>
        <td>
          <div style="display: flex; align-items: center; gap: 10px;">
            <img src="${p.image}" alt="${p.name}" style="width: 44px; height: 44px; border-radius: 8px; object-fit: cover;">
            <div>
              <div style="font-weight: 600; color: #2d3748; max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${p.name}</div>
              <span style="font-size: 12px; color: #718096;">${p.category_name || 'Đồ cũ'}</span>
            </div>
          </div>
        </td>
        <td><strong>${new Intl.NumberFormat('vi-VN').format(p.price)} đ</strong></td>
        <td><span>${p.seller_name}</span></td>
        <td><span class="status-pill status-pending">Chờ duyệt</span></td>
        <td>
          <div class="admin-action-btn-group" style="display: flex; gap: 6px;">
            <button class="btn btn-sm btn-success btn-approve-post" data-id="${p.id}" title="Duyệt đăng tin" style="border-radius: 6px; padding: 4px 10px; font-size: 12px; background: #008844; color: #fff; border: none;">
              <i class="fas fa-check"></i> Duyệt
            </button>
            <button class="btn btn-sm btn-danger btn-reject-post" data-id="${p.id}" title="Từ chối tin" style="border-radius: 6px; padding: 4px 10px; font-size: 12px; background: #e53e3e; color: #fff; border: none;">
              <i class="fas fa-times"></i> Từ chối
            </button>
          </div>
        </td>
      </tr>
    `).join('');
        tableBody.querySelectorAll('.btn-approve-post').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                if (!id)
                    return;
                await AdminService.approveProduct(id);
                alert(`✅ Đã duyệt đăng tin #${id}`);
                await this.loadModerationQueue();
            });
        });
        tableBody.querySelectorAll('.btn-reject-post').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                if (!id)
                    return;
                const reason = prompt('Nhập lý do từ chối tin đăng:', 'Hình ảnh mờ hoặc thông tin chưa chính xác');
                if (reason) {
                    await AdminService.rejectProduct(id, reason);
                    alert(`🚫 Đã từ chối tin #${id} với lý do: "${reason}"`);
                    await this.loadModerationQueue();
                }
            });
        });
    }
    /**
     * Load danh sách lệnh rút tiền
     */
    static async loadWithdrawalsQueue() {
        const tableBody = document.getElementById('adminWithdrawalsTableBody');
        if (!tableBody)
            return;
        const txs = await AdminService.getPendingWithdrawals();
        if (txs.length === 0) {
            tableBody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 24px; color: #718096;">
            Không có lệnh rút tiền nào đang chờ xử lý.
          </td>
        </tr>
      `;
            return;
        }
        tableBody.innerHTML = txs.map(t => `
      <tr>
        <td><strong>#${t.id}</strong></td>
        <td>${t.date}</td>
        <td>${t.bank_info ? `${t.bank_info.bank_name} - ${t.bank_info.account_no} (${t.bank_info.account_name})` : 'Ví điện tử'}</td>
        <td style="color: #e53e3e; font-weight: 700;">${new Intl.NumberFormat('vi-VN').format(t.amount)} đ</td>
        <td><span class="status-pill status-pending">Chờ chuyển khoản</span></td>
        <td>
          <button class="btn btn-sm btn-primary btn-approve-withdraw" data-id="${t.id}" style="border-radius: 6px; padding: 4px 10px; font-size: 12px;">
            <i class="fas fa-check-double"></i> Xác nhận đã chuyển
          </button>
        </td>
      </tr>
    `).join('');
        tableBody.querySelectorAll('.btn-approve-withdraw').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                if (!id)
                    return;
                if (confirm(`Xác nhận đã chuyển tiền thành công cho lệnh #${id}?`)) {
                    await AdminService.approveWithdrawal(id);
                    alert('✅ Đã duyệt lệnh rút tiền thành công!');
                    await this.loadWithdrawalsQueue();
                }
            });
        });
    }
    /**
     * Load danh sách người dùng
     */
    static async loadUsersTable() {
        const tableBody = document.getElementById('adminUsersTableBody');
        if (!tableBody)
            return;
        const users = await AdminService.getAllUsers();
        tableBody.innerHTML = users.map(u => `
      <tr>
        <td><strong>#${u.id}</strong></td>
        <td>
          <div style="display: flex; align-items: center; gap: 8px;">
            <img src="${u.avatar_url || 'images/avatar1.jpg'}" style="width: 32px; height: 32px; border-radius: 50%;">
            <div>
              <div style="font-weight: 600;">${u.full_name}</div>
              <div style="font-size: 11px; color: #718096;">${u.email}</div>
            </div>
          </div>
        </td>
        <td>${u.badge || 'Eco Starter'}</td>
        <td><strong>${new Intl.NumberFormat('vi-VN').format(u.wallet_balance || 0)} đ</strong></td>
        <td>
          ${u.is_locked ? '<span class="status-pill status-rejected">Đang bị khóa</span>' : '<span class="status-pill status-active">Hoạt động</span>'}
        </td>
        <td>
          <div style="display: flex; gap: 6px;">
            <button class="btn btn-sm ${u.is_locked ? 'btn-success' : 'btn-warning'} btn-lock-user" data-id="${u.id}" data-locked="${u.is_locked}">
              ${u.is_locked ? '<i class="fas fa-unlock"></i> Mở khóa' : '<i class="fas fa-lock"></i> Khóa'}
            </button>
            <button class="btn btn-sm btn-outline-secondary btn-reset-pass" data-id="${u.id}" title="Reset mật khẩu">
              <i class="fas fa-key"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
        tableBody.querySelectorAll('.btn-lock-user').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                const isLocked = e.currentTarget.getAttribute('data-locked') === 'true';
                if (!id)
                    return;
                await AdminService.toggleUserLock(id, !isLocked);
                alert(`Đã ${!isLocked ? 'khóa' : 'mở khóa'} tài khoản #${id}`);
                await this.loadUsersTable();
            });
        });
        tableBody.querySelectorAll('.btn-reset-pass').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                if (!id)
                    return;
                if (confirm(`Reset mật khẩu cho tài khoản #${id} về 123456?`)) {
                    await AdminService.resetUserPassword(id);
                    alert(`🔑 Mật khẩu tài khoản #${id} đã được reset về: 123456`);
                }
            });
        });
    }
    /**
     * Load danh sách báo cáo
     */
    static async loadReportsTable() {
        const tableBody = document.getElementById('adminReportsTableBody');
        if (!tableBody)
            return;
        const reports = await AdminService.getReports();
        tableBody.innerHTML = reports.map(r => `
      <tr>
        <td><strong>#${r.id}</strong></td>
        <td>${r.product_name}</td>
        <td><span style="color: #e53e3e;">${r.reason}</span></td>
        <td>${r.created_at ? new Date(r.created_at).toLocaleDateString('vi-VN') : 'Mới đây'}</td>
        <td>
          ${r.status === 'pending' ? '<span class="status-pill status-pending">Chờ xử lý</span>' : '<span class="status-pill status-active">Đã xử lý</span>'}
        </td>
        <td>
          <button class="btn btn-sm btn-outline-success btn-resolve-report" data-id="${r.id}" ${r.status !== 'pending' ? 'disabled' : ''}>
            <i class="fas fa-check"></i> Xử lý xong
          </button>
        </td>
      </tr>
    `).join('');
        tableBody.querySelectorAll('.btn-resolve-report').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                if (!id)
                    return;
                await AdminService.resolveReport(id);
                alert(`✅ Đã giải quyết báo cáo #${id}`);
                await this.loadReportsTable();
            });
        });
    }
    /**
     * Xử lý chuyển đổi Tab trong Admin
     */
    static bindTabNavigation() {
        const tabButtons = document.querySelectorAll('.admin-nav-item[data-tab]');
        tabButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const tabId = btn.getAttribute('data-tab');
                if (!tabId)
                    return;
                tabButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                document.querySelectorAll('.admin-tab-content').forEach(content => {
                    content.classList.remove('active');
                    if (content.id === `tab-${tabId}`) {
                        content.classList.add('active');
                    }
                });
            });
        });
    }
}
//# sourceMappingURL=admin.controller.js.map