// In-memory "database" of cars.
// Field names mirror the data-* attributes used in index.html / script.js
// so the frontend's own filters (body, make, price) map directly onto this data.

let cars = [
  {
    id: 1,
    title: "Suzuki Alto VXL AGS",
    year: 2023,
    color: "Pure White",
    make: "suzuki",
    body: "hatchback",
    priceCategory: "under70",
    price: 3120000, // Rs 31.2 Lac
    specs: { cc: 660, transmission: "Auto", km: 6000 },
    status: "In Stock"
  },
  {
    id: 2,
    title: "KIA Sportage FWD",
    year: 2022,
    color: "Snow White Pearl",
    make: "kia",
    body: "suv",
    priceCategory: "over70",
    price: 11800000, // Rs 118 Lac
    specs: { cc: 2000, transmission: "Auto", km: 21000 },
    status: "In Stock"
  }
];

let nextId = cars.length + 1;

function getAll() {
  return cars;
}

function getById(id) {
  return cars.find((car) => car.id === id);
}

function create(carData) {
  const newCar = { id: nextId++, status: "In Stock", ...carData };
  cars.push(newCar);
  return newCar;
}

function update(id, updates) {
  const car = getById(id);
  if (!car) return null;
  Object.assign(car, updates);
  return car;
}

function remove(id) {
  const index = cars.findIndex((car) => car.id === id);
  if (index === -1) return false;
  cars.splice(index, 1);
  return true;
}

module.exports = { getAll, getById, create, update, remove };
