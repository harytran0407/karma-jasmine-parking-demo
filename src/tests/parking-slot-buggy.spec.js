describe('ParkingLotService (with Mock Dependencies)', () => {

  let service;
  let mockDb;
  let mockNotification;
  let mockCalculator;

  beforeEach(() => {
    mockDb = jasmine.createSpyObj('DatabaseService', [
      'findByLicensePlate', 'save', 'update', 'countByType', 'findAll'
    ]);
    mockNotification = jasmine.createSpyObj('NotificationService', [
      'sendNotification', 'sendWarning'
    ]);
    mockCalculator = jasmine.createSpyObj('ParkingCalculatorService', [
      'calculateFee', 'hasAvailableSpace', 'formatCurrency'
    ]);

    service = new ParkingLotService(mockDb, mockNotification, mockCalculator);
  });

  describe('checkIn() - Vehicle Entering', () => {

    it('CASE 1: New vehicle successfully enters the parking lot', () => {
      mockDb.findByLicensePlate.and.returnValue(null);
      mockDb.countByType.and.returnValue(10);
      mockCalculator.hasAvailableSpace.and.returnValue(true);

      const ticket = service.checkIn('51A-12345', 'motorbike');

      expect(ticket).toBeDefined();
      expect(ticket.licensePlate).toBe('51A-12345');
      expect(ticket.vehicleType).toBe('motorbike');
      expect(ticket.status).toBe('parked');
    });

    it('CASE 2: DB.save() must be called exactly once', () => {
      mockDb.findByLicensePlate.and.returnValue(null);
      mockDb.countByType.and.returnValue(5);
      mockCalculator.hasAvailableSpace.and.returnValue(true);

      service.checkIn('51B-99999', 'car');

      expect(mockDb.save).toHaveBeenCalledTimes(1);
      expect(mockDb.save).toHaveBeenCalledWith(
        jasmine.objectContaining({ licensePlate: '51B-99999', vehicleType: 'car' })
      );
    });

    it('CASE 3: NotificationService.sendNotification() must be called', () => {
      mockDb.findByLicensePlate.and.returnValue(null);
      mockDb.countByType.and.returnValue(0);
      mockCalculator.hasAvailableSpace.and.returnValue(true);

      service.checkIn('51C-11111', 'motorbike');

      expect(mockNotification.sendNotification).toHaveBeenCalledTimes(1);
    });

    it('CASE 4: Vehicle already in the lot → throw Error, DO NOT call DB.save()', () => {
      mockDb.findByLicensePlate.and.returnValue({ licensePlate: '51A-12345', status: 'parked' });

      expect(() => service.checkIn('51A-12345', 'motorbike'))
        .toThrowError('Vehicle 51A-12345 is already in the parking lot');

      expect(mockDb.save).not.toHaveBeenCalled();
      expect(mockNotification.sendNotification).not.toHaveBeenCalled();
    });

    it('CASE 5: Parking lot is full → throw Error and send warning notification', () => {
      mockDb.findByLicensePlate.and.returnValue(null);
      mockDb.countByType.and.returnValue(50);
      mockCalculator.hasAvailableSpace.and.returnValue(false);

      expect(() => service.checkIn('51D-77777', 'car'))
        .toThrowError('Parking lot is full');

      expect(mockNotification.sendWarning).toHaveBeenCalledWith('Parking lot for car is full!');
      expect(mockDb.save).not.toHaveBeenCalled();
    });

    it('CASE 6: Missing license plate → throw Error, does not touch DB', () => {
      expect(() => service.checkIn('', 'motorbike'))
        .toThrowError('License plate and vehicle type are required');

      expect(mockDb.findByLicensePlate).not.toHaveBeenCalled();
    });
  });

  describe('checkOut() - Vehicle Exiting', () => {

    it('CASE 7: Vehicle successfully exits → returns payment details', () => {
      const mockTicket = {
        licensePlate: '51A-12345', vehicleType: 'motorbike',
        entryTime: new Date(Date.now() - 2 * 60 * 60 * 1000),
        status: 'parked',
      };
      mockDb.findByLicensePlate.and.returnValue(mockTicket);
      mockCalculator.calculateFee.and.returnValue(11000);
      mockCalculator.formatCurrency.and.returnValue('11,000 VND');
      mockDb.update.and.returnValue(true);

      const result = service.checkOut('51A-12345');

      expect(result.fee).toBe(11000);
      expect(result.formattedFee).toBe('11,000 VND');
      expect(result.hours).toBe(2);
    });

    it('CASE 8: DB.update() must be called with status "checked_out"', () => {
      mockDb.findByLicensePlate.and.returnValue({
        licensePlate: '51B-00001', vehicleType: 'car',
        entryTime: new Date(Date.now() - 60 * 60 * 1000),
      });
      mockCalculator.calculateFee.and.returnValue(15000);
      mockCalculator.formatCurrency.and.returnValue('15,000 VND');

      service.checkOut('51B-00001');

      expect(mockDb.update).toHaveBeenCalledWith(
        '51B-00001',
        jasmine.objectContaining({ status: 'checked_out' })
      );
    });

    it('CASE 9: Notification must be triggered with the calculated fee', () => {
      mockDb.findByLicensePlate.and.returnValue({
        licensePlate: '51C-55555', vehicleType: 'motorbike',
        entryTime: new Date(Date.now() - 60 * 60 * 1000),
      });
      mockCalculator.calculateFee.and.returnValue(5000);
      mockCalculator.formatCurrency.and.returnValue('5,000 VND');

      service.checkOut('51C-55555');

      expect(mockNotification.sendNotification).toHaveBeenCalledWith(
        jasmine.stringContaining('5,000 VND')
      );
    });

    it('CASE 10: Vehicle does not exist → throw Error', () => {
      mockDb.findByLicensePlate.and.returnValue(null);

      expect(() => service.checkOut('51X-00000'))
        .toThrowError('Vehicle 51X-00000 not found in the parking lot');

      expect(mockDb.update).not.toHaveBeenCalled();
    });
  });

  describe('Dependency Interaction Verification', () => {

    it('CASE 11: checkIn() calls db.findByLicensePlate() exactly once', () => {
      mockDb.findByLicensePlate.and.returnValue(null);
      mockDb.countByType.and.returnValue(0);
      mockCalculator.hasAvailableSpace.and.returnValue(true);

      service.checkIn('51A-11111', 'motorbike');

      expect(mockDb.findByLicensePlate).toHaveBeenCalledTimes(1);
      expect(mockDb.findByLicensePlate).toHaveBeenCalledWith('51A-11111');
    });

    it('CASE 12: checkIn() calls calculator.hasAvailableSpace() to verify remaining capacity', () => {
      mockDb.findByLicensePlate.and.returnValue(null);
      mockDb.countByType.and.returnValue(30);
      mockCalculator.hasAvailableSpace.and.returnValue(true);

      service.checkIn('51B-22222', 'car');

      expect(mockCalculator.hasAvailableSpace).toHaveBeenCalledTimes(1);
      expect(mockCalculator.hasAvailableSpace).toHaveBeenCalledWith('car', 30);
    });
  });

  describe('getDailyRevenue() - Revenue Analysis', () => {

    it('CASE 13: Correctly sums up revenue from checked-out tickets today', () => {
      mockDb.findAll.and.returnValue([
        { licensePlate: '51A-001', fee: 5000 },
        { licensePlate: '51B-002', fee: 25000 },
        { licensePlate: '51C-003', fee: 11000 },
      ]);

      expect(service.getDailyRevenue()).toBe(41000);
    });

    it('CASE 14: No vehicles checked out → returns 0 revenue', () => {
      mockDb.findAll.and.returnValue([]);
      expect(service.getDailyRevenue()).toBe(0);
    });
  });
});