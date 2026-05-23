class ParkingCalculatorServiceBuggy {

  constructor() {
    this.rates = {
      xe_may: { firstHour: 5000, perHour: 3000, daily: 20000 },
      oto:    { firstHour: 15000, perHour: 10000, daily: 80000 },
      xe_tai: { firstHour: 30000, perHour: 20000, daily: 150000 },
    };
    this.MAX_CAPACITY = { xe_may: 100, oto: 50, xe_tai: 20 };
  }

  tinhPhi(loaiXe, soGio) {
    if (!loaiXe || soGio == null) throw new Error('Thiếu thông tin loại xe hoặc số giờ');
    if (!this.rates[loaiXe]) throw new Error(`Loại xe không hợp lệ: ${loaiXe}`);
    if (soGio < 0) throw new Error('Số giờ không được âm');
    if (soGio === 0) return 0;

    const rate = this.rates[loaiXe];
    const soNgay = Math.floor(soGio / 24);
    const gioLe  = soGio % 24;

    let phi = soNgay * rate.daily;

    if (gioLe > 0) {
      phi += rate.firstHour;
      if (gioLe > 1) {

        phi += Math.floor(gioLe - 1) * rate.perHour;
      }
    }
    return phi;
  }

  conChoTrong(loaiXe, soXeHienTai) {
    if (!this.MAX_CAPACITY[loaiXe]) return false;
    // BUG 2: dùng <= thay vì < → bãi đầy vẫn báo còn chỗ
    return soXeHienTai <= this.MAX_CAPACITY[loaiXe];
  }

  tinhTyLeLapDay(loaiXe, soXeHienTai) {
    if (!this.MAX_CAPACITY[loaiXe]) return 0;
    const phanTram = (soXeHienTai / this.MAX_CAPACITY[loaiXe]) * 100;
    // BUG 3: thiếu Math.min → có thể trả về > 100%
    return Math.round(phanTram);
  }

  tinhTongDoanhThu(danhSachVe) {
    // BUG 4: không kiểm tra null → crash khi nhận null
    return danhSachVe.reduce((tong, ve) => {
      return tong + this.tinhPhi(ve.loaiXe, ve.soGio);
    }, 0);
  }

  formatTien(soTien) {
    return soTien.toLocaleString('vi-VN') + ' VNĐ';
  }
}

if (typeof module !== 'undefined') {
  module.exports = { ParkingCalculatorServiceBuggy };
}