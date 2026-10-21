/**
 * Wallet & Financial Transactions Service
 */
import { ApiService } from './api.service.js';
import { APP_CONFIG } from '../config/app.config.js';
export class WalletService {
    /**
     * Lấy lịch sử giao dịch ví của user
     */
    static async getTransactions(userId = APP_CONFIG.CURRENT_USER_ID) {
        try {
            const txs = await ApiService.get('/transactions', { user_id: userId });
            return txs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        }
        catch (error) {
            return [];
        }
    }
    /**
     * Tạo giao dịch nạp tiền vào ví
     */
    static async deposit(amount, note = 'Nạp tiền vào ví ReMarket') {
        const newTx = {
            id: `tx-${Date.now()}`,
            user_id: APP_CONFIG.CURRENT_USER_ID,
            type: 'deposit',
            amount: amount,
            status: 'success',
            date: new Date().toLocaleString('vi-VN'),
            note: note,
            bank_info: null
        };
        try {
            const savedTx = await ApiService.post('/transactions', newTx);
            const user = await ApiService.get(`/users/${APP_CONFIG.CURRENT_USER_ID}`);
            await ApiService.patch(`/users/${APP_CONFIG.CURRENT_USER_ID}`, {
                wallet_balance: (user.wallet_balance || 0) + amount
            });
            return savedTx;
        }
        catch (error) {
            return newTx;
        }
    }
    /**
     * Tạo lệnh yêu cầu rút tiền về ngân hàng
     */
    static async withdraw(payload) {
        const user = await ApiService.get(`/users/${APP_CONFIG.CURRENT_USER_ID}`);
        if ((user.wallet_balance || 0) < payload.amount) {
            throw new Error('Số dư khả dụng trong ví không đủ để thực hiện lệnh rút!');
        }
        const newTx = {
            id: `tx-${Date.now()}`,
            user_id: APP_CONFIG.CURRENT_USER_ID,
            type: 'withdraw',
            amount: payload.amount,
            status: 'pending',
            date: new Date().toLocaleString('vi-VN'),
            note: `Rút tiền về ${payload.bank_name} (${payload.account_no})`,
            bank_info: {
                bank_name: payload.bank_name,
                account_no: payload.account_no,
                account_name: payload.account_name
            }
        };
        try {
            const savedTx = await ApiService.post('/transactions', newTx);
            await ApiService.patch(`/users/${APP_CONFIG.CURRENT_USER_ID}`, {
                wallet_balance: (user.wallet_balance || 0) - payload.amount
            });
            return savedTx;
        }
        catch (error) {
            return newTx;
        }
    }
}
//# sourceMappingURL=wallet.service.js.map