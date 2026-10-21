/**
 * Wallet Controller (Trang Ví & Lịch sử Giao dịch)
 */
import { WalletService } from '../services/wallet.service.js';
import { UserService } from '../services/user.service.js';
export class WalletController {
    static async init() {
        console.log('[WalletController] Khởi tạo module Ví ReMarket...');
        await this.loadBalance();
        await this.loadTransactionHistory();
        this.bindEvents();
    }
    /**
     * Load số dư thực tế từ backend/db.json
     */
    static async loadBalance() {
        const user = await UserService.getCurrentUser();
        if (!user)
            return;
        const balanceEl = document.getElementById('walletBalanceDisplay');
        const ecoPointsEl = document.getElementById('walletEcoPointsDisplay');
        if (balanceEl) {
            balanceEl.textContent = new Intl.NumberFormat('vi-VN').format(user.wallet_balance || 0) + ' đ';
        }
        if (ecoPointsEl) {
            ecoPointsEl.textContent = String(user.eco_points || 0);
        }
    }
    /**
     * Load bảng lịch sử nạp/rút/giao dịch
     */
    static async loadTransactionHistory() {
        const tableBody = document.getElementById('walletHistoryTableBody');
        if (!tableBody)
            return;
        const txs = await WalletService.getTransactions();
        if (txs.length === 0) {
            tableBody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 32px; color: #718096;">
            <i class="fas fa-receipt" style="font-size: 28px; margin-bottom: 8px; display: block; opacity: 0.5;"></i>
            Chưa có giao dịch nào được ghi nhận.
          </td>
        </tr>
      `;
            return;
        }
        tableBody.innerHTML = txs.map(tx => {
            const isPositive = tx.amount > 0 && tx.type !== 'withdraw' && tx.type !== 'vip_purchase';
            const sign = isPositive ? '+' : '-';
            const colorClass = isPositive ? 'text-success' : 'text-danger';
            const absAmount = Math.abs(tx.amount);
            let badgeHtml = '';
            if (tx.status === 'success') {
                badgeHtml = '<span class="status-pill status-active"><i class="fas fa-check-circle"></i> Thành công</span>';
            }
            else if (tx.status === 'pending') {
                badgeHtml = '<span class="status-pill status-pending"><i class="fas fa-clock"></i> Chờ xử lý</span>';
            }
            else {
                badgeHtml = '<span class="status-pill status-rejected"><i class="fas fa-times-circle"></i> Thất bại</span>';
            }
            return `
        <tr>
          <td><strong style="color: #2d3748; font-family: monospace;">#${tx.id}</strong></td>
          <td><span style="font-size: 13px; color: #4a5568;">${tx.date}</span></td>
          <td>
            <span style="font-weight: 600; color: #2d3748;">${tx.note}</span>
            ${tx.bank_info ? `<div style="font-size: 12px; color: #718096;">${tx.bank_info.bank_name} - ${tx.bank_info.account_no}</div>` : ''}
          </td>
          <td><span style="font-weight: 500; font-size: 13px; text-transform: uppercase;">${tx.type}</span></td>
          <td style="text-align: right;">
            <strong class="${colorClass}" style="font-size: 15px;">
              ${sign}${new Intl.NumberFormat('vi-VN').format(absAmount)} đ
            </strong>
          </td>
          <td style="text-align: center;">${badgeHtml}</td>
        </tr>
      `;
        }).join('');
    }
    /**
     * Đăng ký các sự kiện nạp / rút tiền
     */
    static bindEvents() {
        const depositForm = document.getElementById('depositSubmitBtn');
        if (depositForm) {
            depositForm.addEventListener('click', async () => {
                const amountInput = document.getElementById('depositAmountInput');
                const amount = Number(amountInput?.value || 0);
                if (amount < 20000) {
                    alert('Số tiền nạp tối thiểu là 20.000 đ!');
                    return;
                }
                try {
                    await WalletService.deposit(amount, 'Nạp tiền vào ví qua cổng thanh toán');
                    alert(`🎉 Nạp thành công ${new Intl.NumberFormat('vi-VN').format(amount)} đ vào ví!`);
                    await this.loadBalance();
                    await this.loadTransactionHistory();
                }
                catch (err) {
                    alert('Lỗi nạp tiền: ' + err.message);
                }
            });
        }
        const withdrawForm = document.getElementById('withdrawSubmitBtn');
        if (withdrawForm) {
            withdrawForm.addEventListener('click', async () => {
                const amountInput = document.getElementById('withdrawAmountInput');
                const bankNameInput = document.getElementById('withdrawBankName');
                const accNoInput = document.getElementById('withdrawAccountNo');
                const accNameInput = document.getElementById('withdrawAccountName');
                const amount = Number(amountInput?.value || 0);
                if (amount < 50000) {
                    alert('Số tiền rút tối thiểu là 50.000 đ!');
                    return;
                }
                try {
                    await WalletService.withdraw({
                        amount,
                        bank_name: bankNameInput?.value || 'Vietcombank',
                        account_no: accNoInput?.value || '0071001234567',
                        account_name: accNameInput?.value || 'NGUYEN VAN XANH'
                    });
                    alert(`✅ Đã gửi yêu cầu rút ${new Intl.NumberFormat('vi-VN').format(amount)} đ. Ban quản trị sẽ duyệt trong 24h!`);
                    await this.loadBalance();
                    await this.loadTransactionHistory();
                }
                catch (err) {
                    alert('Lỗi: ' + err.message);
                }
            });
        }
    }
}
//# sourceMappingURL=wallet.controller.js.map