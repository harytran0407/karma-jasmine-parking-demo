class ParkingCalculatorServiceBuggy {

  constructor() {
    this.rates = {
      motorbike: { firstHour: 5000, perHour: 3000, daily: 20000 },
      car:       { firstHour: 15000, perHour: 10000, daily: 80000 },
      truck:     { firstHour: 30000, perHour: 20000, daily: 150000 },
    };
    this.MAX_CAPACITY = { motorbike: 100, car: 50, truck: 20 };
  }

  calculateFee(vehicleType, hours) {
    if (!vehicleType || hours == null) throw new Error('Missing vehicle type or hours information');
    if (!this.rates[vehicleType]) throw new Error(`Invalid vehicle type: ${vehicleType}`);
    if (hours < 0) throw new Error('Hours cannot be negative');
    if (hours === 0) return 0;

    const rate = this.rates[vehicleType];
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;

    let fee = days * rate.daily;

    if (remainingHours > 0) {
      fee += rate.firstHour;
      if (remainingHours > 1) {
        // BUG 1: should use Math.ceil instead of Math.floor
        fee += Math.floor(remainingHours - 1) * rate.perHour;
      }
    }
    return fee;
  }

  hasAvailableSpace(vehicleType, currentVehicleCount) {
    if (!this.MAX_CAPACITY[vehicleType]) return false;
    // BUG 2: using <= instead of < → shows space available even when full
    return currentVehicleCount <= this.MAX_CAPACITY[vehicleType];
  }

  calculateOccupancyRate(vehicleType, currentVehicleCount) {
    if (!this.MAX_CAPACITY[vehicleType]) return 0;
    const percentage = (currentVehicleCount / this.MAX_CAPACITY[vehicleType]) * 100;
    // BUG 3: missing Math.min → can return > 100%
    return Math.round(percentage);
  }

  calculateTotalRevenue(ticketList) {
    // BUG 4: missing null check → crashes when receiving null
    return ticketList.reduce((total, ticket) => {
      return total + this.calculateFee(ticket.vehicleType, ticket.hours);
    }, 0);
  }

  formatCurrency(amount) {
    return amount.toLocaleString('vi-VN') + ' VND';
  }
}

if (typeof module !== 'undefined') {
  module.exports = { ParkingCalculatorServiceBuggy };
}