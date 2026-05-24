class ParkingLotService {
  constructor(databaseService, notificationService, calculatorService) {
    this.db           = databaseService;
    this.notification = notificationService;
    this.calculator   = calculatorService;
  }

  checkIn(licensePlate, vehicleType) {
    if (!licensePlate || !vehicleType) throw new Error('License plate and vehicle type are required');

    const existingVehicle = this.db.findByLicensePlate(licensePlate);
    // BUG 1: missing check for existing vehicle in lot → allows duplicate license plates to enter
    // if (existingVehicle) throw new Error(`Vehicle ${licensePlate} is already in the parking lot`);

    const currentVehicleCount = this.db.countByType(vehicleType);
    const hasSpace = this.calculator.hasAvailableSpace(vehicleType, currentVehicleCount);
    if (!hasSpace) {
      this.notification.sendWarning(`Parking lot for ${vehicleType} is full!`);
      // BUG 2: missing throw Error → lot is full but still allows vehicle to enter
      // throw new Error('Parking lot is full');
    }

    const ticket = {
      id: `ticket${Date.now()}`,
      licensePlate, 
      vehicleType,
      entryTime: new Date(),
      status: 'parked',
    };
    // BUG 3: missing this.db.save(ticket) → vehicle enters lot but is never saved to DB
    // this.db.save(ticket);
    this.notification.sendNotification(`Vehicle ${licensePlate} entered the lot at ${ticket.entryTime.toLocaleTimeString('vi-VN')}`);
    return ticket;
  }

  checkOut(licensePlate) {
    const ticket = this.db.findByLicensePlate(licensePlate);
    if (!ticket) throw new Error(`Vehicle ${licensePlate} not found in the parking lot`);

    const exitTime = new Date();
    const durationMillis = exitTime - new Date(ticket.entryTime);
    const roundedHours = Math.max(1, Math.ceil(durationMillis / (1000 * 60 * 60)));
    const fee = this.calculator.calculateFee(ticket.vehicleType, roundedHours);

    const result = {
      ticket, 
      exitTime,
      hours: roundedHours,
      fee,
      formattedFee: this.calculator.formatCurrency(fee),
    };

    this.db.update(licensePlate, { status: 'checked_out', exitTime, fee });
    this.notification.sendNotification(`Vehicle ${licensePlate} exited the lot. Fee: ${result.formattedFee}`);
    return result;
  }

  getParkedVehicles() {
    return this.db.findAll({ status: 'parked' });
  }

  getDailyRevenue() {
    const checkedOutToday = this.db.findAll({ status: 'checked_out', today: true });
    return checkedOutToday.reduce((total, ticket) => total + (ticket.fee || 0), 0);
  }
}

if (typeof module !== 'undefined') {
  module.exports = { ParkingLotService };
}