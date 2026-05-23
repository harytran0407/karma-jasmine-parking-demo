class ParkingCalculatorService {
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
      if (gioLe > 1) phi += Math.ceil(gioLe - 1) * rate.perHour;
    }
    return phi;
  }

  conChoTrong(loaiXe, soXeHienTai) {
    if (!this.MAX_CAPACITY[loaiXe]) return false;
    return soXeHienTai < this.MAX_CAPACITY[loaiXe];
  }

  tinhTyLeLapDay(loaiXe, soXeHienTai) {
    if (!this.MAX_CAPACITY[loaiXe]) return 0;
    return Math.min(Math.round((soXeHienTai / this.MAX_CAPACITY[loaiXe]) * 100), 100);
  }

  tinhTongDoanhThu(danhSachVe) {
    if (!Array.isArray(danhSachVe)) return 0;
    return danhSachVe.reduce((tong, ve) => tong + this.tinhPhi(ve.loaiXe, ve.soGio), 0);
  }

  formatTien(soTien) {
    return soTien.toLocaleString('vi-VN') + ' VNĐ';
  }
}

// Fix 1: bọc module.exports để tương thích cả browser lẫn Node
if (typeof module !== 'undefined') {
  module.exports = { ParkingCalculatorService };
}
