describe('ParkingCalculatorServiceBuggy — Bug Demo', () => {

  let service;

  beforeEach(() => {
    service = new ParkingCalculatorServiceBuggy();
  });

  describe('calculateFee() - Fee Calculation', () => {

    it('CASE 1: motorbike parked for 1 hour → 5,000 VND', () => {
      expect(service.calculateFee('motorbike', 1)).toBe(5000);
    });

    it('CASE 2: motorbike parked for 2.5 hours → 11,000 VND', () => {
      expect(service.calculateFee('motorbike', 2.5)).toBe(11000);
    });

    it('CASE 3: car parked for 2 hours → 25,000 VND', () => {
      expect(service.calculateFee('car', 2)).toBe(25000);
    });

    it('CASE 4: car parked for 24 hours → 80,000 VND', () => {
      expect(service.calculateFee('car', 24)).toBe(80000);
    });

    it('CASE 5: car parked for 25 hours → 95,000 VND', () => {
      expect(service.calculateFee('car', 25)).toBe(95000);
    });

    it('CASE 6: parked for 0 hours → 0 VND', () => {
      expect(service.calculateFee('truck', 0)).toBe(0);
    });

    it('CASE 7: motorbike parked for 48 hours → 40,000 VND', () => {
      expect(service.calculateFee('motorbike', 48)).toBe(40000);
    });

    it('CASE 8: invalid vehicle type → throw Error', () => {
      expect(() => service.calculateFee('bicycle', 2))
        .toThrowError('Invalid vehicle type: bicycle');
    });

    it('CASE 9: negative hours → throw Error', () => {
      expect(() => service.calculateFee('motorbike', -1))
        .toThrowError('Hours cannot be negative');
    });

    it('CASE 10: missing vehicle type → throw Error', () => {
      expect(() => service.calculateFee(null, 2))
        .toThrowError('Missing vehicle type or hours information');
    });
  });

  describe('hasAvailableSpace() - Checking Available Space', () => {

    it('Motorbike parking has space (50/100)', () => {
      expect(service.hasAvailableSpace('motorbike', 50)).toBe(true);
    });

    it('Car parking is full (50/50)', () => {
      expect(service.hasAvailableSpace('car', 50)).toBe(false);
    });

    it('Motorbike parking 99/100 → 1 space remaining', () => {
      expect(service.hasAvailableSpace('motorbike', 99)).toBe(true);
    });

    it('Motorbike parking 100/100 → full', () => {
      expect(service.hasAvailableSpace('motorbike', 100)).toBe(false);
    });
  });

  describe('calculateOccupancyRate() - Occupancy Rate', () => {

    it('50/100 → 50%', () => {
      expect(service.calculateOccupancyRate('motorbike', 50)).toBe(50);
    });

    it('25/50 → 50%', () => {
      expect(service.calculateOccupancyRate('car', 25)).toBe(50);
    });

    it('Should not exceed 100%', () => {
      expect(service.calculateOccupancyRate('motorbike', 200)).toBe(100);
    });
  });

  describe('calculateTotalRevenue() - Total Revenue', () => {

    it('Correctly calculates total from multiple tickets', () => {
      const tickets = [
        { vehicleType: 'motorbike', hours: 1 },
        { vehicleType: 'car',       hours: 2 },
        { vehicleType: 'motorbike', hours: 3 },
      ];
      expect(service.calculateTotalRevenue(tickets)).toBe(41000);
    });

    it('Empty list → 0', () => {
      expect(service.calculateTotalRevenue([])).toBe(0);
    });

    it('Null input → 0', () => {
      expect(service.calculateTotalRevenue(null)).toBe(0);
    });
  });

  describe('formatCurrency()', () => {

    it('Formats with VND text extension', () => {
      expect(service.formatCurrency(25000)).toContain('VND');
    });
  });
});