class ParkingCalculatorService {
  constructor() {
    this.rates = {
      motorbike: { firstHour: 5000, perHour: 3000, daily: 20000 },
      car:        { firstHour: 15000, perHour: 10000, daily: 80000 },
      truck:      { firstHour: 30000, perHour: 20000, daily: 150000 },
    };

    this.MAX_CAPACITY = {
      motorbike: 100,
      car: 50,
      truck: 20,
    };
  }

  calculateFee(vehicleType, hours) {
    if (!vehicleType || hours == null) {
      throw new Error('Vehicle type and parking duration are required');
    }

    if (!this.rates[vehicleType]) {
      throw new Error(`Invalid vehicle type: ${vehicleType}`);
    }

    if (hours < 0) {
      throw new Error('Parking duration cannot be negative');
    }

    if (hours === 0) {
      return 0;
    }

    const rate = this.rates[vehicleType];

    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;

    let fee = days * rate.daily;

    if (remainingHours > 0) {
      fee += rate.firstHour;

      if (remainingHours > 1) {
        fee += Math.ceil(remainingHours - 1) * rate.perHour;
      }
    }

    return fee;
  }

  hasAvailableSpace(vehicleType, currentVehicleCount) {
    if (!this.MAX_CAPACITY[vehicleType]) {
      return false;
    }

    return currentVehicleCount < this.MAX_CAPACITY[vehicleType];
  }

  calculateOccupancyRate(vehicleType, currentVehicleCount) {
    if (!this.MAX_CAPACITY[vehicleType]) {
      return 0;
    }

    return Math.min(
      Math.round((currentVehicleCount / this.MAX_CAPACITY[vehicleType]) * 100),100);
  }

  calculateTotalRevenue(ticketList) {
    if (!Array.isArray(ticketList)) {
      return 0;
    }

    return ticketList.reduce((total, ticket) => total + this.calculateFee(ticket.vehicleType, ticket.hours), 0);
  }

  formatCurrency(amount) {
    return amount.toLocaleString('vi-VN') + ' VNĐ';
  }
}

if (typeof module !== 'undefined') {
  module.exports = { ParkingCalculatorService };
}