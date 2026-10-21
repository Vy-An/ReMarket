/**
 * Application Configuration & Data Source Switcher
 *
 * Cho phép chuyển đổi linh hoạt 2 chế độ:
 * 1. 'JSON_SERVER': Dùng cho môn học TypeScript (kết nối trực tiếp file db.json qua json-server port 4000)
 * 2. 'NODE_MONGO': Dùng cho môn học Node.js (kết nối backend Express + MongoDB qua port 3000)
 */
const savedMode = (typeof localStorage !== 'undefined' && localStorage.getItem('REMARKET_DATA_MODE')) || 'JSON_SERVER';
export const APP_CONFIG = {
    MODE: savedMode,
    JSON_SERVER_URL: 'http://localhost:4000',
    NODE_API_URL: 'http://localhost:3000/api',
    CURRENT_USER_ID: 'user-1',
    DEFAULT_PAGE_SIZE: 12
};
/**
 * Đổi nguồn dữ liệu runtime và lưu vào LocalStorage
 */
export function setDataSourceMode(mode) {
    APP_CONFIG.MODE = mode;
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem('REMARKET_DATA_MODE', mode);
    }
    console.log(`%c[ReMarket Config] Đã chuyển đổi Data Source sang: ${mode}`, 'color: #008844; font-weight: bold; font-size: 13px;');
}
/**
 * Lấy Base URL hiện tại dựa trên chế độ đang chọn
 */
export function getBaseApiUrl() {
    return APP_CONFIG.MODE === 'JSON_SERVER' ? APP_CONFIG.JSON_SERVER_URL : APP_CONFIG.NODE_API_URL;
}
//# sourceMappingURL=app.config.js.map