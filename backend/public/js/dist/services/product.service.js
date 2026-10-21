/**
 * Product & Category Service
 */
import { ApiService } from './api.service.js';
export class ProductService {
    /**
     * Lấy danh sách sản phẩm theo bộ lọc (tìm kiếm, danh mục, giá, sắp xếp)
     */
    static async getProducts(filter) {
        try {
            const params = {};
            if (filter?.keyword)
                params['q'] = filter.keyword;
            if (filter?.category_id)
                params['category_id'] = filter.category_id;
            if (filter?.min_price)
                params['price_gte'] = filter.min_price;
            if (filter?.max_price)
                params['price_lte'] = filter.max_price;
            const products = await ApiService.get('/products', params);
            let result = [...products];
            // Sắp xếp client-side fallback
            if (filter?.sort_by) {
                if (filter.sort_by === 'price_asc') {
                    result.sort((a, b) => a.price - b.price);
                }
                else if (filter.sort_by === 'price_desc') {
                    result.sort((a, b) => b.price - a.price);
                }
                else if (filter.sort_by === 'co2_desc') {
                    result.sort((a, b) => (b.co2_saved_kg || 0) - (a.co2_saved_kg || 0));
                }
                else {
                    result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
                }
            }
            return result;
        }
        catch (error) {
            console.warn('[ProductService] Lỗi kết nối API products:', error);
            return [];
        }
    }
    /**
     * Lấy danh sách tin VIP nổi bật
     */
    static async getVipProducts() {
        try {
            const products = await ApiService.get('/products', { is_vip: true });
            return products;
        }
        catch (error) {
            return [];
        }
    }
    /**
     * Lấy chi tiết 1 sản phẩm theo ID
     */
    static async getProductById(id) {
        try {
            return await ApiService.get(`/products/${id}`);
        }
        catch (error) {
            return null;
        }
    }
    /**
     * Lấy danh sách danh mục ngành hàng & định mức CO2
     */
    static async getCategories() {
        try {
            return await ApiService.get('/categories');
        }
        catch (error) {
            return [];
        }
    }
    /**
     * Đăng tin bán sản phẩm mới
     */
    static async createProduct(productData) {
        const newProduct = {
            ...productData,
            id: `prod-${Date.now()}`,
            status: 'pending',
            views: 0,
            likes: 0,
            created_at: new Date().toISOString()
        };
        return await ApiService.post('/products', newProduct);
    }
    /**
     * Cập nhật thông tin sản phẩm
     */
    static async updateProduct(id, productData) {
        return await ApiService.patch(`/products/${id}`, productData);
    }
    /**
     * Xóa sản phẩm
     */
    static async deleteProduct(id) {
        await ApiService.delete(`/products/${id}`);
    }
    /**
     * Tính toán lượng CO2 giảm phát thải ước lượng
     */
    static calculateCO2Reduction(categorySlug, weightKg = 1) {
        const rateMap = {
            'dien-tu': 18.5,
            'thoi-trang': 6.2,
            'gia-dung': 12.0,
            'sach-truyen': 2.5,
            'cay-xanh': 8.0,
            'xe-co': 35.0
        };
        return Number(((rateMap[categorySlug] || 5.0) * weightKg).toFixed(1));
    }
}
//# sourceMappingURL=product.service.js.map