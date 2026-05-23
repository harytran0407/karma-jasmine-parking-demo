class ParkingLotService {
  constructor(databaseService, notificationService, calculatorService) {
    this.db           = databaseService;
    this.notification = notificationService;
    this.calculator   = calculatorService;
  }

  xeVao(bienSo, loaiXe) {
    if (!bienSo || !loaiXe) throw new Error('Biển số và loại xe là bắt buộc');

    const xaDungTon = this.db.findByBienSo(bienSo);
    if (xaDungTon) throw new Error(`Xe ${bienSo} đã có trong bãi`);

    const soXeHienTai = this.db.countByLoai(loaiXe);
    const conCho = this.calculator.conChoTrong(loaiXe, soXeHienTai);
    if (!conCho) {
      this.notification.guiCanhBao(`Bãi xe ${loaiXe} đã đầy!`);
      throw new Error('Bãi xe đã đầy');
    }

    const ve = {
      id: `VE${Date.now()}`,
      bienSo, loaiXe,
      thoiGianVao: new Date(),
      trangThai: 'dang_gui',
    };

    this.db.save(ve);
    this.notification.guiThongBao(`Xe ${bienSo} đã vào bãi lúc ${ve.thoiGianVao.toLocaleTimeString('vi-VN')}`);
    return ve;
  }

  xeRa(bienSo) {
    const ve = this.db.findByBienSo(bienSo);
    if (!ve) throw new Error(`Không tìm thấy xe ${bienSo} trong bãi`);

    const thoiGianRa   = new Date();
    const soMillis     = thoiGianRa - new Date(ve.thoiGianVao);
    const soGioLamTron = Math.max(1, Math.ceil(soMillis / (1000 * 60 * 60)));
    const phi          = this.calculator.tinhPhi(ve.loaiXe, soGioLamTron);

    const ketQua = {
      ve, thoiGianRa,
      soGio: soGioLamTron,
      phi,
      phiHienThi: this.calculator.formatTien(phi),
    };

    this.db.update(bienSo, { trangThai: 'da_ra', thoiGianRa, phi });
    this.notification.guiThongBao(`Xe ${bienSo} ra bãi. Phí: ${ketQua.phiHienThi}`);
    return ketQua;
  }

  danhSachXeTrongBai() {
    return this.db.findAll({ trangThai: 'dang_gui' });
  }

  doanhThuHomNay() {
    const veRaHomNay = this.db.findAll({ trangThai: 'da_ra', homNay: true });
    return veRaHomNay.reduce((tong, ve) => tong + (ve.phi || 0), 0);
  }
}

if (typeof module !== 'undefined') {
  module.exports = { ParkingLotService };
}
