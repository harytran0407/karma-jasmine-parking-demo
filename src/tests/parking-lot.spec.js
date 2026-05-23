// Fix 3: KHÔNG dùng require(), KHÔNG dùng jest.fn()
// Dùng jasmine.createSpyObj() — API gốc của Karma/Jasmine

describe('ParkingLotService (có Mock Dependencies)', () => {

  let service;
  let mockDb;
  let mockNotification;
  let mockCalculator;

  beforeEach(() => {
    // Fix 3: jasmine.createSpyObj thay cho jest.fn()
    mockDb = jasmine.createSpyObj('DatabaseService', [
      'findByBienSo', 'save', 'update', 'countByLoai', 'findAll'
    ]);
    mockNotification = jasmine.createSpyObj('NotificationService', [
      'guiThongBao', 'guiCanhBao'
    ]);
    mockCalculator = jasmine.createSpyObj('ParkingCalculatorService', [
      'tinhPhi', 'conChoTrong', 'formatTien'
    ]);

    service = new ParkingLotService(mockDb, mockNotification, mockCalculator);
  });

  describe('xeVao() - Xe vào bãi', () => {

    it('CASE 1: Xe mới vào bãi thành công', () => {
      mockDb.findByBienSo.and.returnValue(null);
      mockDb.countByLoai.and.returnValue(10);
      mockCalculator.conChoTrong.and.returnValue(true);
      mockDb.save.and.returnValue(true);

      const ve = service.xeVao('51A-12345', 'xe_may');

      expect(ve).toBeDefined();
      expect(ve.bienSo).toBe('51A-12345');
      expect(ve.loaiXe).toBe('xe_may');
      expect(ve.trangThai).toBe('dang_gui');
    });

    it('CASE 2: DB.save() phải được gọi đúng 1 lần', () => {
      mockDb.findByBienSo.and.returnValue(null);
      mockDb.countByLoai.and.returnValue(5);
      mockCalculator.conChoTrong.and.returnValue(true);

      service.xeVao('51B-99999', 'oto');

      expect(mockDb.save).toHaveBeenCalledTimes(1);
      expect(mockDb.save).toHaveBeenCalledWith(
        jasmine.objectContaining({ bienSo: '51B-99999', loaiXe: 'oto' })
      );
    });

    it('CASE 3: NotificationService.guiThongBao() phải được gọi', () => {
      mockDb.findByBienSo.and.returnValue(null);
      mockDb.countByLoai.and.returnValue(0);
      mockCalculator.conChoTrong.and.returnValue(true);

      service.xeVao('51C-11111', 'xe_may');

      expect(mockNotification.guiThongBao).toHaveBeenCalledTimes(1);
    });

    it('CASE 4: Xe đã có trong bãi → throw Error, KHÔNG gọi DB.save()', () => {
      mockDb.findByBienSo.and.returnValue({ bienSo: '51A-12345', trangThai: 'dang_gui' });

      expect(() => service.xeVao('51A-12345', 'xe_may'))
        .toThrowError('Xe 51A-12345 đã có trong bãi');

      expect(mockDb.save).not.toHaveBeenCalled();
      expect(mockNotification.guiThongBao).not.toHaveBeenCalled();
    });

    it('CASE 5: Bãi xe đầy → throw Error và gửi cảnh báo', () => {
      mockDb.findByBienSo.and.returnValue(null);
      mockDb.countByLoai.and.returnValue(50);
      mockCalculator.conChoTrong.and.returnValue(false);

      expect(() => service.xeVao('51D-77777', 'oto'))
        .toThrowError('Bãi xe đã đầy');

      expect(mockNotification.guiCanhBao).toHaveBeenCalledWith('Bãi xe oto đã đầy!');
      expect(mockDb.save).not.toHaveBeenCalled();
    });

    it('CASE 6: Thiếu biển số → throw Error, không chạm DB', () => {
      expect(() => service.xeVao('', 'xe_may'))
        .toThrowError('Biển số và loại xe là bắt buộc');

      expect(mockDb.findByBienSo).not.toHaveBeenCalled();
    });
  });

  describe('xeRa() - Xe ra bãi', () => {

    it('CASE 7: Xe ra thành công → trả về thông tin thanh toán', () => {
      const veGiaMoc = {
        bienSo: '51A-12345', loaiXe: 'xe_may',
        thoiGianVao: new Date(Date.now() - 2 * 60 * 60 * 1000),
        trangThai: 'dang_gui',
      };
      mockDb.findByBienSo.and.returnValue(veGiaMoc);
      mockCalculator.tinhPhi.and.returnValue(11000);
      mockCalculator.formatTien.and.returnValue('11.000 VNĐ');
      mockDb.update.and.returnValue(true);

      const ketQua = service.xeRa('51A-12345');

      expect(ketQua.phi).toBe(11000);
      expect(ketQua.phiHienThi).toBe('11.000 VNĐ');
      expect(ketQua.soGio).toBe(2);
    });

    it('CASE 8: DB.update() phải được gọi với trạng thái "da_ra"', () => {
      mockDb.findByBienSo.and.returnValue({
        bienSo: '51B-00001', loaiXe: 'oto',
        thoiGianVao: new Date(Date.now() - 60 * 60 * 1000),
      });
      mockCalculator.tinhPhi.and.returnValue(15000);
      mockCalculator.formatTien.and.returnValue('15.000 VNĐ');

      service.xeRa('51B-00001');

      expect(mockDb.update).toHaveBeenCalledWith(
        '51B-00001',
        jasmine.objectContaining({ trangThai: 'da_ra' })
      );
    });

    it('CASE 9: Notification phải được gọi với phí', () => {
      mockDb.findByBienSo.and.returnValue({
        bienSo: '51C-55555', loaiXe: 'xe_may',
        thoiGianVao: new Date(Date.now() - 60 * 60 * 1000),
      });
      mockCalculator.tinhPhi.and.returnValue(5000);
      mockCalculator.formatTien.and.returnValue('5.000 VNĐ');

      service.xeRa('51C-55555');

      expect(mockNotification.guiThongBao).toHaveBeenCalledWith(
        jasmine.stringContaining('5.000 VNĐ')
      );
    });

    it('CASE 10: Xe không tồn tại → throw Error', () => {
      mockDb.findByBienSo.and.returnValue(null);

      expect(() => service.xeRa('51X-00000'))
        .toThrowError('Không tìm thấy xe 51X-00000 trong bãi');

      expect(mockDb.update).not.toHaveBeenCalled();
    });
  });

  describe('Kiểm tra tương tác với Dependencies', () => {

    it('CASE 11: xeVao() gọi db.findByBienSo() đúng 1 lần', () => {
      mockDb.findByBienSo.and.returnValue(null);
      mockDb.countByLoai.and.returnValue(0);
      mockCalculator.conChoTrong.and.returnValue(true);

      service.xeVao('51A-11111', 'xe_may');

      expect(mockDb.findByBienSo).toHaveBeenCalledTimes(1);
      expect(mockDb.findByBienSo).toHaveBeenCalledWith('51A-11111');
    });

    it('CASE 12: xeVao() gọi calculator.conChoTrong() để kiểm tra sức chứa', () => {
      mockDb.findByBienSo.and.returnValue(null);
      mockDb.countByLoai.and.returnValue(30);
      mockCalculator.conChoTrong.and.returnValue(true);

      service.xeVao('51B-22222', 'oto');

      expect(mockCalculator.conChoTrong).toHaveBeenCalledTimes(1);
      expect(mockCalculator.conChoTrong).toHaveBeenCalledWith('oto', 30);
    });
  });

  describe('doanhThuHomNay() - Doanh thu', () => {

    it('CASE 13: Tính đúng doanh thu từ vé đã ra hôm nay', () => {
      mockDb.findAll.and.returnValue([
        { bienSo: '51A-001', phi: 5000 },
        { bienSo: '51B-002', phi: 25000 },
        { bienSo: '51C-003', phi: 11000 },
      ]);

      expect(service.doanhThuHomNay()).toBe(41000);
    });

    it('CASE 14: Không có xe ra → doanh thu = 0', () => {
      mockDb.findAll.and.returnValue([]);
      expect(service.doanhThuHomNay()).toBe(0);
    });
  });
});
