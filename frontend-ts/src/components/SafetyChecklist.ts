export function renderSafetyChecklist(): string {
  return `
    <div class="detail-card" style="background: var(--primary-subtle); border-color: var(--primary-light); margin: 0;">
      <h4 style="font-weight: 700; color: var(--primary); margin-bottom: 8px; display: flex; align-items: center; gap: 8px; font-size: 0.94rem;">
        <i class="fa-solid fa-shield-halved"></i> Lời khuyên gặp trực tiếp an toàn trên ReMarket
      </h4>
      <ul style="font-size: 0.85rem; color: var(--text-body); list-style: disc; margin-left: 18px; display: flex; flex-direction: column; gap: 4px;">
        <li>Không chuyển tiền cọc trước qua mạng — ReMarket không giữ tiền hộ và không thu phí trung gian.</li>
        <li>Nên hẹn gặp trực tiếp tại điểm công cộng đông người (quán cà phê, sảnh chung cư, nhà văn hóa) vào ban ngày.</li>
        <li>Kiểm tra kỹ độ mới và đầy đủ chức năng món đồ trước khi bàn giao hoặc thanh toán trực tiếp.</li>
      </ul>
    </div>
  `;
}
