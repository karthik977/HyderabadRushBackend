const isValidCoordinatePair = (latitude, longitude) => (
  Number.isFinite(latitude) &&
  Number.isFinite(longitude) &&
  latitude >= -90 &&
  latitude <= 90 &&
  longitude >= -180 &&
  longitude <= 180
);

const distanceInKm = (firstLatitude, firstLongitude, secondLatitude, secondLongitude) => {
  const radians = degrees => degrees * Math.PI / 180;
  const latitudeDifference = radians(secondLatitude - firstLatitude);
  const longitudeDifference = radians(secondLongitude - firstLongitude);
  const value = Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(radians(firstLatitude)) * Math.cos(radians(secondLatitude)) *
    Math.sin(longitudeDifference / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
};

module.exports = { isValidCoordinatePair, distanceInKm };
