/**
 * =============================================================================
 * REMARKET - MODULE XỬ LÝ THÊM, SỬA, XÓA, ẨN / HIỆN (CRUD & TOGGLE VISIBILITY)
 * Tách riêng chuyên biệt cho Frontend để quản lý dễ dàng, trực quan và sạch sẽ.
 * Hỗ trợ đồng bộ tự động 2 chiều: REST API Backend (MongoDB) & Fallback LocalStorage
 * =============================================================================
 */

(function (window) {
  'use strict';

  // ===========================================================================
  // HÀM TIỆN ÍCH DÙNG CHUNG (HELPERS)
  // ===========================================================================

  function getToast(message, icon = 'fa-circle-check', type = 'success') {
    if (typeof window.showToast === 'function') {
      window.showToast(message, icon, type);
    } else {
      console.log(`[Toast ${type}]: ${message}`);
    }
  }

  function getActiveUser() {
    if (typeof window.getCurrentUser === 'function') {
      return window.getCurrentUser();
    }
    try {
      const raw = localStorage.getItem('remarket_current_user_v2');
      return (raw && raw !== 'guest') ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  // ===========================================================================
  // 1. CHỨC NĂNG THÊM MỚI (CREATE / ADD)
  // ===========================================================================

  /**
   * [THÊM] Đăng tin bài viết mới
   * Gọi API POST /api/posts, cập nhật LocalStorage và chuyển trang
   */
  async function createPost(postData) {
    const currentUser = getActiveUser();
    if (!currentUser) {
      getToast('Vui lòng đăng nhập để đăng tin!', 'fa-triangle-exclamation', 'warning');
      window.location.href = 'auth.html';
      return null;
    }

    const payload = {
      seller_id: currentUser.id || 'usr-101',
      seller_name: currentUser.full_name || 'Thành viên ReMarket',
      seller_phone: currentUser.phone || '',
      seller_avatar: currentUser.avatar || 'images/avatar1.jpg',
      seller_address: currentUser.address || 'TP. Hồ Chí Minh',
      title: postData.title,
      category: postData.category || 'do-dien-tu',
      price: Number(postData.price) || 0,
      description: postData.description || '',
      trade_type: (Number(postData.price) === 0) ? 'trade' : 'sell',
      location: currentUser.address || 'TP. Hồ Chí Minh',
      image: postData.image || 'images/iphone.jpg'
    };

    let createdPost = null;

    // 1. Gửi qua Backend REST API
    if (window.ApiClient && typeof window.ApiClient.post === 'function') {
      try {
        const res = await window.ApiClient.post('/posts', payload);
        if (res && res.success && res.data) {
          createdPost = res.data;
        }
      } catch (err) {
        console.warn('[CRUD] Lỗi gọi API POST /posts, fallback sang local:', err);
      }
    }

    // 2. Fallback lưu vào LocalStorage
    if (!createdPost) {
      createdPost = {
        id: 'post-' + Date.now(),
        ...payload,
        slug: payload.title.toLowerCase().replace(/\s+/g, '-'),
        category_name: postData.category_name || 'Đồ dùng',
        original_price: payload.price ? payload.price * 1.5 : 0,
        trade_wish: '',
        condition: '95% Đẹp',
        package_name: 'Gói 7 Ngày Tiêu Chuẩn',
        duration: 7,
        startDate: new Date().toISOString(),
        expiredDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        days_left: 7,
        status: 'active',
        views: 1,
        likes: 0,
        created_at: new Date().toLocaleDateString('vi-VN')
      };
    }

    if (typeof window.getStoredPosts === 'function' && typeof window.saveStoredPosts === 'function') {
      const posts = window.getStoredPosts();
      posts.unshift(createdPost);
      window.saveStoredPosts(posts);
    }

    getToast('🎉 Đăng tin thành công! Tin của bạn đã hiển thị trên Chợ Đồ Cũ.', 'fa-circle-check');
    return createdPost;
  }

  /**
   * [THÊM] Admin: Thêm danh mục mới vào hệ thống
   */
  async function adminAddCategory(catData) {
    if (!catData.name || !catData.slug || isNaN(catData.co2_quota)) {
      getToast('Vui lòng nhập tên danh mục, slug và định mức CO₂ hợp lệ!', 'fa-triangle-exclamation', 'warning');
      return null;
    }

    const payload = {
      name: catData.name.trim(),
      slug: catData.slug.trim(),
      co2_quota: parseFloat(catData.co2_quota) || 1.0,
      order: parseInt(catData.order, 10) || 1,
      icon: (catData.icon || 'fa-tag').trim(),
      status: 'active'
    };

    let newCat = null;
    if (window.ApiClient && typeof window.ApiClient.post === 'function') {
      try {
        const res = await window.ApiClient.post('/categories', payload);
        if (res && res.success && res.data) {
          newCat = res.data;
        }
      } catch (err) {
        console.warn('[CRUD] Lỗi gọi API POST /categories, fallback sang local:', err);
      }
    }

    if (!newCat) {
      newCat = {
        id: 'cat-' + Date.now(),
        ...payload
      };
    }

    if (typeof window.getStoredCategories === 'function' && typeof window.saveStoredCategories === 'function') {
      const cats = window.getStoredCategories();
      cats.push(newCat);
      window.saveStoredCategories(cats);
    }

    if (typeof window.renderAdminCategories === 'function') {
      window.renderAdminCategories();
    }
    if (typeof window.closeAdminModal === 'function') {
      window.closeAdminModal('modalAdminCategory');
    }

    getToast(`Đã thêm danh mục "${newCat.name}" thành công!`, 'fa-circle-plus');
    return newCat;
  }

  /**
   * [THÊM] Admin: Thêm Quà tặng Eco mới vào kho
   */
  async function adminAddRewardGift(giftData) {
    if (!giftData.title || isNaN(giftData.cost) || isNaN(giftData.stock)) {
      getToast('Vui lòng điền đầy đủ thông tin quà tặng bắt buộc!', 'fa-triangle-exclamation', 'warning');
      return null;
    }

    const newGift = {
      id: 'gift-' + Date.now(),
      title: giftData.title.trim(),
      cost: parseInt(giftData.cost, 10),
      stock: parseInt(giftData.stock, 10),
      icon: (giftData.icon || 'fa-gift').trim(),
      desc: (giftData.desc || '').trim(),
      status: 'active'
    };

    if (typeof window.getStoredEcoGifts === 'function' && typeof window.saveStoredEcoGifts === 'function') {
      const gifts = window.getStoredEcoGifts();
      gifts.push(newGift);
      window.saveStoredEcoGifts(gifts);
    }

    if (typeof window.renderAdminRewards === 'function') {
      window.renderAdminRewards();
    }
    if (typeof window.closeAdminModal === 'function') {
      window.closeAdminModal('modalAdminRewardGift');
    }

    getToast(`Đã thêm quà tặng "${newGift.title}" thành công!`, 'fa-gift');
    return newGift;
  }


  // ===========================================================================
  // 2. CHỨC NĂNG CHỈNH SỬA (UPDATE / EDIT)
  // ===========================================================================

  /**
   * [SỬA] Chỉnh sửa nội dung tin đăng đã có
   */
  async function updatePost(postId, updateData) {
    if (!postId) return null;

    if (window.ApiClient && typeof window.ApiClient.put === 'function') {
      try {
        await window.ApiClient.put(`/posts/${postId}`, updateData);
      } catch (err) {
        console.warn(`[CRUD] Lỗi gọi API PUT /posts/${postId}:`, err);
      }
    }

    if (typeof window.getStoredPosts === 'function' && typeof window.saveStoredPosts === 'function') {
      const posts = window.getStoredPosts();
      const idx = posts.findIndex(p => p.id === postId);
      if (idx > -1) {
        posts[idx] = { ...posts[idx], ...updateData };
        window.saveStoredPosts(posts);
      }
    }

    getToast('Đã lưu thay đổi bài đăng thành công!', 'fa-circle-check');
    return true;
  }

  /**
   * [SỬA] Cập nhật thông tin cá nhân (Profile)
   */
  async function updateProfile(profileData) {
    const currentUser = getActiveUser();
    if (!currentUser) return null;

    const full_name = (profileData.full_name || '').trim();
    const phone = (profileData.phone || '').trim();
    const address = (profileData.address || '').trim();

    if (!full_name) {
      getToast('Họ và tên không được để trống.', 'fa-triangle-exclamation', 'error');
      return null;
    }

    if (window.ApiClient && typeof window.ApiClient.put === 'function') {
      try {
        const res = await window.ApiClient.put(`/users/${currentUser.id}`, { full_name, phone, address });
        if (res && res.success && res.data) {
          currentUser.full_name = res.data.full_name;
          currentUser.phone = res.data.phone;
          currentUser.address = res.data.address;
        }
      } catch (err) {
        console.warn('[CRUD] Lỗi API cập nhật hồ sơ, fallback local:', err);
      }
    }

    currentUser.full_name = full_name;
    currentUser.phone = phone;
    currentUser.address = address;

    if (typeof window.setCurrentUser === 'function') {
      window.setCurrentUser(currentUser);
    } else {
      localStorage.setItem('remarket_current_user_v2', JSON.stringify(currentUser));
    }

    const nameEl = document.getElementById('sidebarUserName');
    if (nameEl) nameEl.textContent = currentUser.full_name;

    getToast('Đã lưu thay đổi thông tin cá nhân thành công!', 'fa-circle-check');
    return currentUser;
  }

  /**
   * [SỬA] Admin: Chỉnh sửa thông tin danh mục
   */
  async function adminUpdateCategory(catId, updateData) {
    if (!catId) return null;

    if (window.ApiClient && typeof window.ApiClient.put === 'function') {
      try {
        await window.ApiClient.put(`/categories/${catId}`, updateData);
      } catch (err) {
        console.warn(`[CRUD] Lỗi API PUT /categories/${catId}:`, err);
      }
    }

    if (typeof window.getStoredCategories === 'function' && typeof window.saveStoredCategories === 'function') {
      const cats = window.getStoredCategories();
      const found = cats.find(c => c.id === catId);
      if (found) {
        Object.assign(found, updateData);
        window.saveStoredCategories(cats);
      }
    }

    if (typeof window.renderAdminCategories === 'function') {
      window.renderAdminCategories();
    }
    if (typeof window.closeAdminModal === 'function') {
      window.closeAdminModal('modalAdminCategory');
    }

    getToast('Đã cập nhật danh mục thành công!', 'fa-floppy-disk');
    return true;
  }

  /**
   * [SỬA] Admin: Chỉnh sửa Quà tặng Eco
   */
  async function adminUpdateRewardGift(giftId, updateData) {
    if (!giftId) return null;

    if (typeof window.getStoredEcoGifts === 'function' && typeof window.saveStoredEcoGifts === 'function') {
      const gifts = window.getStoredEcoGifts();
      const found = gifts.find(g => g.id === giftId);
      if (found) {
        Object.assign(found, updateData);
        window.saveStoredEcoGifts(gifts);
      }
    }

    if (typeof window.renderAdminRewards === 'function') {
      window.renderAdminRewards();
    }
    if (typeof window.closeAdminModal === 'function') {
      window.closeAdminModal('modalAdminRewardGift');
    }

    getToast('Đã cập nhật thông tin quà tặng thành công!', 'fa-floppy-disk');
    return true;
  }


  // ===========================================================================
  // 3. CHỨC NĂNG XÓA / GỠ BỎ (DELETE / REMOVE)
  // ===========================================================================

  /**
   * [XÓA] Gỡ / Xóa bài đăng khỏi sàn giao dịch
   */
  async function deleteMyPost(postId) {
    if (!confirm('Bạn có chắc chắn muốn gỡ bài đăng này khỏi sàn giao dịch?')) return false;

    // 1. Gọi REST API xóa ở Backend
    if (window.ApiClient && typeof window.ApiClient.delete === 'function') {
      try {
        await window.ApiClient.delete(`/posts/${postId}`);
      } catch (err) {
        console.warn(`[CRUD] Lỗi gọi API DELETE /posts/${postId}:`, err);
      }
    }

    // 2. Cập nhật trạng thái bài đăng ở LocalStorage thành 'hidden'
    if (typeof window.getStoredPosts === 'function' && typeof window.saveStoredPosts === 'function') {
      const posts = window.getStoredPosts();
      const idx = posts.findIndex(p => p.id === postId);
      if (idx > -1) {
        posts[idx].status = 'hidden';
        window.saveStoredPosts(posts);
      }
    }

    // 3. Cập nhật giao diện danh sách tin của tôi
    if (typeof window.renderMyPostsList === 'function') {
      window.renderMyPostsList();
    }

    getToast('Đã gỡ bài đăng khỏi sàn giao dịch!', 'fa-circle-check');
    return true;
  }

  /**
   * [XÓA] Xóa món đồ khỏi danh sách yêu thích
   */
  async function removeFavoriteItem(postId, title = 'Món đồ') {
    if (typeof window.toggleFavorite === 'function') {
      await window.toggleFavorite(postId);
    }
    getToast(`Đã xóa "${title}" khỏi danh sách yêu thích`, 'fa-heart-crack', 'info');
    if (typeof window.renderFavoritesPage === 'function') {
      window.renderFavoritesPage();
    }
  }

  /**
   * [XÓA] Xóa cuộc trò chuyện chat
   */
  function deleteCurrentConversation() {
    if (!confirm('Bạn có chắc chắn muốn xóa cuộc trò chuyện này?')) return false;

    const activeId = localStorage.getItem('remarket_active_chat_conv_id');
    if (!activeId) return false;

    if (typeof window.getStoredConversations === 'function' && typeof window.saveStoredConversations === 'function') {
      let convs = window.getStoredConversations();
      convs = convs.filter(c => c.id !== activeId);
      window.saveStoredConversations(convs);
    }

    localStorage.removeItem('remarket_active_chat_conv_id');
    if (typeof window.initMessagesPage === 'function') {
      window.initMessagesPage();
    }

    getToast('Đã xóa cuộc trò chuyện.', 'fa-trash-can');
    return true;
  }

  /**
   * [XÓA] Admin: Bác bỏ / Gỡ báo cáo vi phạm
   */
  async function adminDismissReport(repId) {
    if (window.ApiClient && typeof window.ApiClient.delete === 'function') {
      try {
        await window.ApiClient.delete(`/reports/${repId}`);
      } catch (err) {
        console.warn(`[CRUD] Lỗi API gỡ báo cáo ${repId}:`, err);
      }
    }

    if (typeof window.getStoredAdminReports === 'function' && typeof window.saveStoredAdminReports === 'function') {
      const reps = window.getStoredAdminReports();
      const idx = reps.findIndex(r => r.id === repId);
      if (idx > -1) {
        reps[idx].status = 'resolved';
        window.saveStoredAdminReports(reps);
      }
    }

    if (typeof window.renderAdminReports === 'function') {
      window.renderAdminReports();
    }

    getToast('Đã xử lý và đóng báo cáo vi phạm!', 'fa-circle-check');
    return true;
  }


  // ===========================================================================
  // 4. CHỨC NĂNG ẨN / HIỆN & BẬT TẮT TRẠNG THÁI (SHOW / HIDE / TOGGLE STATUS)
  // ===========================================================================

  /**
   * [ẨN/HIỆN] Admin: Tạm ẩn hoặc Hiển thị lại bài đăng
   */
  async function adminToggleHidePost(postId) {
    if (typeof window.getStoredPosts !== 'function') return false;

    const posts = window.getStoredPosts();
    const found = posts.find(p => p.id === postId);
    if (!found) return false;

    // Đảo ngược trạng thái: nếu đang hidden thì active, ngược lại active thì hidden
    const nextStatus = (found.status === 'hidden') ? 'active' : 'hidden';

    // 1. Đồng bộ qua Backend REST API
    if (window.ApiClient && typeof window.ApiClient.patch === 'function') {
      try {
        await window.ApiClient.patch(`/posts/${postId}/status`, { status: nextStatus });
      } catch (err) {
        console.warn(`[CRUD] Lỗi gọi API PATCH /posts/${postId}/status:`, err);
      }
    }

    // 2. Cập nhật bộ nhớ cục bộ
    found.status = nextStatus;
    if (typeof window.saveStoredPosts === 'function') {
      window.saveStoredPosts(posts);
    }

    // 3. Thông báo và cập nhật giao diện
    if (found.status === 'hidden') {
      getToast(`Đã tạm ẩn tin "${found.title}" khỏi sàn.`, 'fa-eye-slash', 'warning');
    } else {
      getToast(`Đã bỏ ẩn, tin "${found.title}" đã hiển thị lại.`, 'fa-eye', 'success');
    }

    if (typeof window.renderAdminModeration === 'function') window.renderAdminModeration();
    if (typeof window.renderAdminDashboard === 'function') window.renderAdminDashboard();

    return true;
  }

  /**
   * [ẨN/HIỆN] Admin: Tạm ẩn hoặc Kích hoạt lại danh mục
   */
  async function adminToggleCategoryStatus(catId) {
    if (typeof window.getStoredCategories !== 'function') return false;

    const cats = window.getStoredCategories();
    const found = cats.find(c => c.id === catId);
    if (!found) return false;

    const nextStatus = (found.status === 'hidden') ? 'active' : 'hidden';

    // 1. Đồng bộ qua Backend REST API
    if (window.ApiClient && typeof window.ApiClient.patch === 'function') {
      try {
        await window.ApiClient.patch(`/categories/${catId}/toggle`);
      } catch (err) {
        console.warn(`[CRUD] Lỗi gọi API PATCH /categories/${catId}/toggle:`, err);
      }
    }

    // 2. Cập nhật bộ nhớ cục bộ
    found.status = nextStatus;
    if (typeof window.saveStoredCategories === 'function') {
      window.saveStoredCategories(cats);
    }

    // 3. Thông báo và làm mới bảng danh mục
    const isNowHidden = (found.status === 'hidden');
    getToast(
      `Đã ${isNowHidden ? 'tạm ẩn' : 'kích hoạt lại'} danh mục "${found.name}".`,
      isNowHidden ? 'fa-eye-slash' : 'fa-circle-check',
      isNowHidden ? 'warning' : 'success'
    );

    if (typeof window.renderAdminCategories === 'function') {
      window.renderAdminCategories();
    }

    return true;
  }

  /**
   * [ẨN/HIỆN] Admin: Tạm ngưng hoặc Mở lại Quà tặng Eco trong kho
   */
  function adminToggleRewardGiftStatus(giftId) {
    if (typeof window.getStoredEcoGifts !== 'function') return false;

    const gifts = window.getStoredEcoGifts();
    const found = gifts.find(g => g.id === giftId);
    if (!found) return false;

    found.status = (found.status === 'hidden') ? 'active' : 'hidden';
    if (typeof window.saveStoredEcoGifts === 'function') {
      window.saveStoredEcoGifts(gifts);
    }

    const isNowHidden = (found.status === 'hidden');
    getToast(
      `Đã ${isNowHidden ? 'tạm ngưng' : 'kích hoạt lại'} quà tặng "${found.title}".`,
      isNowHidden ? 'fa-eye-slash' : 'fa-circle-check',
      isNowHidden ? 'warning' : 'success'
    );

    if (typeof window.renderAdminRewards === 'function') {
      window.renderAdminRewards();
    }

    return true;
  }

  /**
   * [ẨN/HIỆN] Admin: Khóa tài khoản hoặc Mở khóa người dùng
   */
  async function adminToggleLockUser(userId) {
    if (typeof window.getStoredUsers !== 'function') return false;

    const users = window.getStoredUsers();
    const user = users.find(u => u.id === userId);
    if (!user) return false;

    if (user.role === 'admin' || user.id === 'usr-admin') {
      alert('⛔ BẢO VỆ AN TOÀN: Không thể khóa tài khoản Quản Trị Viên (Root Admin)!');
      return false;
    }

    const willLock = !user.is_locked;
    if (willLock) {
      if (!confirm(`Bạn có chắc muốn KHÓA tài khoản "${user.full_name}" (${user.email})? Thành viên này sẽ không thể đăng nhập.`)) {
        return false;
      }
    }

    // 1. Đồng bộ qua Backend REST API
    if (window.ApiClient && typeof window.ApiClient.patch === 'function') {
      try {
        await window.ApiClient.patch(`/users/${userId}/toggle-lock`);
      } catch (err) {
        console.warn(`[CRUD] Lỗi gọi API PATCH /users/${userId}/toggle-lock:`, err);
      }
    }

    // 2. Cập nhật bộ nhớ cục bộ
    user.is_locked = willLock;
    if (typeof window.saveStoredUsers === 'function') {
      window.saveStoredUsers(users);
    }

    // 3. Thông báo
    if (willLock) {
      getToast(`Đã khóa tài khoản "${user.full_name}".`, 'fa-lock', 'error');
    } else {
      getToast(`Đã mở khóa tài khoản cho "${user.full_name}".`, 'fa-lock-open', 'success');
    }

    if (typeof window.renderAdminUsers === 'function') {
      window.renderAdminUsers();
    }

    return true;
  }

  /**
   * [ẨN/HIỆN] Bật / Tắt hiển thị mật khẩu ở các ô nhập Password
   */
  function togglePasswordVisibility(fieldId, btnEl) {
    const input = document.getElementById(fieldId);
    if (!input) return;

    const isPass = input.type === 'password';
    input.type = isPass ? 'text' : 'password';

    const icon = btnEl ? btnEl.querySelector('i') : null;
    if (icon) {
      if (isPass) {
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
        if (btnEl) btnEl.setAttribute('aria-label', 'Ẩn mật khẩu');
      } else {
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
        if (btnEl) btnEl.setAttribute('aria-label', 'Xem mật khẩu');
      }
    }
  }


  // ===========================================================================
  // XUẤT CÁC HÀM RA PHẠM VI TOÀN CỤC (WINDOW EXPORTS)
  // Đảm bảo tương thích hoàn toàn với tất cả onclick="..." và file main.js
  // ===========================================================================

  window.CrudEngine = {
    // 1. Thêm
    createPost,
    adminAddCategory,
    adminAddRewardGift,

    // 2. Sửa
    updatePost,
    updateProfile,
    adminUpdateCategory,
    adminUpdateRewardGift,

    // 3. Xóa
    deleteMyPost,
    removeFavoriteItem,
    deleteCurrentConversation,
    adminDismissReport,

    // 4. Ẩn / Hiện
    adminToggleHidePost,
    adminToggleCategoryStatus,
    adminToggleRewardGiftStatus,
    adminToggleLockUser,
    togglePasswordVisibility
  };

  // Đăng ký trực tiếp vào window để hỗ trợ inline HTML onclick="deleteMyPost('...')"
  window.deleteMyPost = deleteMyPost;
  window.removeFavoriteItem = removeFavoriteItem;
  window.deleteCurrentConversation = deleteCurrentConversation;
  window.adminDismissReport = adminDismissReport;

  window.adminToggleHidePost = adminToggleHidePost;
  window.adminToggleCategoryStatus = adminToggleCategoryStatus;
  window.adminToggleRewardGiftStatus = adminToggleRewardGiftStatus;
  window.adminToggleLockUser = adminToggleLockUser;
  window.togglePasswordVisibility = togglePasswordVisibility;

})(window);
