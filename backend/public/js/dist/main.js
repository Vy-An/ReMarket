/**
 * Main Application Entry Point (TypeScript Frontend Engine)
 * ReMarket - Nền tảng rao vặt & trao đổi đồ cũ Eco-lifestyle C2C
 */
import { APP_CONFIG, setDataSourceMode } from './config/app.config.js';
import { WalletController } from './controllers/wallet.controller.js';
import { EcoRewardsController } from './controllers/eco-rewards.controller.js';
import { FavoritesController } from './controllers/favorites.controller.js';
import { SecurityController } from './controllers/security.controller.js';
import { AdminController } from './controllers/admin.controller.js';
import { MarketController } from './controllers/market.controller.js';
import { HomeController } from './controllers/home.controller.js';
class App {
    static async bootstrap() {
        console.log(`%c[ReMarket App] Khởi động với chế độ: ${APP_CONFIG.MODE}`, 'color: #008844; font-weight: bold; font-size: 14px;');
        // 1. Render Dev Switcher Toolbar
        this.renderDevSwitcher();
        // 2. Định tuyến theo trang hiện tại (Router)
        const pathname = window.location.pathname;
        if (pathname.includes('wallet')) {
            await WalletController.init();
        }
        else if (pathname.includes('eco-rewards') || pathname.includes('eco')) {
            await EcoRewardsController.init();
        }
        else if (pathname.includes('favorites')) {
            await FavoritesController.init();
        }
        else if (pathname.includes('security')) {
            SecurityController.init();
        }
        else if (pathname.includes('admin')) {
            await AdminController.init();
        }
        else if (pathname.includes('market') || pathname.includes('products')) {
            await MarketController.init();
        }
        else if (pathname === '/' || pathname.includes('index')) {
            await HomeController.init();
        }
    }
    /**
     * Thanh công cụ chuyển đổi nhanh môn học (TypeScript db.json <-> Node.js MongoDB)
     */
    static renderDevSwitcher() {
        const existing = document.getElementById('remarketDevSwitcher');
        if (existing)
            existing.remove();
        const isTsMode = APP_CONFIG.MODE === 'JSON_SERVER';
        const switcher = document.createElement('div');
        switcher.id = 'remarketDevSwitcher';
        switcher.innerHTML = `
      <div style="position: fixed; bottom: 20px; right: 20px; z-index: 99999; background: #1a202c; color: #fff; padding: 8px 16px; border-radius: 30px; box-shadow: 0 10px 25px rgba(0,0,0,0.3); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; align-items: center; gap: 8px; font-size: 13px; border: 1.5px solid #008844;">
        <span style="display: flex; align-items: center; gap: 6px; font-weight: 600; color: #e2e8f0;">
          <i class="fas fa-database" style="color: #48bb78;"></i> Nguồn Dữ Liệu:
        </span>
        <button id="btnSwitchTsJson" style="background: ${isTsMode ? '#008844' : '#2d3748'}; color: #fff; border: 1px solid ${isTsMode ? '#48bb78' : '#4a5568'}; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s;">
          📘 TypeScript (db.json)
        </button>
        <button id="btnSwitchNodeMongo" style="background: ${!isTsMode ? '#008844' : '#2d3748'}; color: #fff; border: 1px solid ${!isTsMode ? '#48bb78' : '#4a5568'}; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s;">
          🟢 Node.js (MongoDB)
        </button>
      </div>
    `;
        document.body.appendChild(switcher);
        document.getElementById('btnSwitchTsJson')?.addEventListener('click', () => {
            setDataSourceMode('JSON_SERVER');
            window.location.reload();
        });
        document.getElementById('btnSwitchNodeMongo')?.addEventListener('click', () => {
            setDataSourceMode('NODE_MONGO');
            window.location.reload();
        });
    }
}
// Khởi chạy ứng dụng khi DOM đã sẵn sàng
document.addEventListener('DOMContentLoaded', () => {
    App.bootstrap();
});
//# sourceMappingURL=main.js.map