describe('ParkingCalculatorServiceBuggy — Demo lỗi', () => {

  let service;

  beforeEach(() => {
    service = new ParkingCalculatorServiceBuggy();
  });

    describe('tinhPhi() - Tính phí gửi xe', () => {

    it('CASE 1: xe máy gửi 1 giờ → 5.000đ', () => {
      expect(service.tinhPhi('xe_may', 1)).toBe(5000);
    });

    it('CASE 2: xe máy gửi 2.5 giờ → 11.000đ', () => {
      expect(service.tinhPhi('xe_may', 2.5)).toBe(11000);
    });

    it('CASE 3: ô tô gửi 2 giờ → 25.000đ', () => {
      expect(service.tinhPhi('oto', 2)).toBe(25000);
    });

    it('CASE 4: ô tô gửi 24h → 80.000đ', () => {
      expect(service.tinhPhi('oto', 24)).toBe(80000);
    });

    it('CASE 5: ô tô gửi 25h → 95.000đ', () => {
      expect(service.tinhPhi('oto', 25)).toBe(95000);
    });

    it('CASE 6: gửi 0 giờ → 0đ', () => {
      expect(service.tinhPhi('xe_tai', 0)).toBe(0);
    });

    it('CASE 7: xe máy 48h → 40.000đ', () => {
      expect(service.tinhPhi('xe_may', 48)).toBe(40000);
    });

    it('CASE 8: loại xe không hợp lệ → throw Error', () => {
      expect(() => service.tinhPhi('xe_dap', 2))
        .toThrowError('Loại xe không hợp lệ: xe_dap');
    });

    it('CASE 9: số giờ âm → throw Error', () => {
      expect(() => service.tinhPhi('xe_may', -1))
        .toThrowError('Số giờ không được âm');
    });

    it('CASE 10: thiếu loại xe → throw Error', () => {
      expect(() => service.tinhPhi(null, 2))
        .toThrowError('Thiếu thông tin loại xe hoặc số giờ');
    });
  });

  describe('conChoTrong() - Kiểm tra chỗ trống', () => {

    it('Bãi xe máy còn trống (50/100)', () => {
      expect(service.conChoTrong('xe_may', 50)).toBe(true);
    });

    it('Bãi ô tô đã đầy (50/50)', () => {
      expect(service.conChoTrong('oto', 50)).toBe(false);
    });

    it('Bãi xe máy 99/100 → còn 1 chỗ', () => {
      expect(service.conChoTrong('xe_may', 99)).toBe(true);
    });

    it('Bãi xe máy 100/100 → đầy', () => {
      expect(service.conChoTrong('xe_may', 100)).toBe(false);
    });
  });

  describe('tinhTyLeLapDay() - Tỉ lệ lấp đầy', () => {

    it('50/100 → 50%', () => {
      expect(service.tinhTyLeLapDay('xe_may', 50)).toBe(50);
    });

    it('25/50 → 50%', () => {
      expect(service.tinhTyLeLapDay('oto', 25)).toBe(50);
    });

    it('Không vượt quá 100%', () => {
      expect(service.tinhTyLeLapDay('xe_may', 200)).toBe(100);
    });
  });

  describe('tinhTongDoanhThu() - Tổng doanh thu', () => {

    it('Tính đúng tổng từ nhiều vé', () => {
      const ds = [
        { loaiXe: 'xe_may', soGio: 1 },
        { loaiXe: 'oto',    soGio: 2 },
        { loaiXe: 'xe_may', soGio: 3 },
      ];
      expect(service.tinhTongDoanhThu(ds)).toBe(41000);
    });

    it('Danh sách rỗng → 0', () => {
      expect(service.tinhTongDoanhThu([])).toBe(0);
    });

    it('Input null → 0', () => {
      expect(service.tinhTongDoanhThu(null)).toBe(0);
    });
  });

  describe('formatTien()', () => {

    it('Format có chữ VNĐ', () => {
      expect(service.formatTien(25000)).toContain('VNĐ');
    });
  });
});