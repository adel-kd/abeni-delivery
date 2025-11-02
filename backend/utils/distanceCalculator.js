// Haversine formula to calculate distance between two points
const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in kilometers
  return distance;
};

// Delivery fee calculation based on distance and category
const calculateDeliveryFee = (distance, category, weight = 1) => {
  const baseRates = {
    food: {
      base: 5, // 5 birr base fee
      perKm: 2, // 2 birr per km
      weightMultiplier: 0.5 // 0.5 birr per kg
    },
    clothing: {
      base: 8,
      perKm: 3,
      weightMultiplier: 0.8
    },
    electronics: {
      base: 12,
      perKm: 4,
      weightMultiplier: 1.0
    }
  };

  const rates = baseRates[category] || baseRates.food;
  
  let fee = rates.base + (distance * rates.perKm) + (weight * rates.weightMultiplier);
  
  // Minimum fee
  fee = Math.max(fee, rates.base);
  
  // Round to nearest birr
  return Math.round(fee);
};

// Calculate driver and company shares
const calculateShares = (deliveryFee) => {
  const driverShare = Math.round(deliveryFee * 0.4); // 40% for driver
  const companyShare = deliveryFee - driverShare; // 60% for company
  
  return { driverShare, companyShare };
};

module.exports = {
  calculateDistance,
  calculateDeliveryFee,
  calculateShares
};
