// "Never trust the client" — every incoming write is validated here,
// even though the frontend already filters/validates on its own.

const VALID_BODIES = ["hatchback", "sedan", "suv", "crossover"];
const VALID_PRICE_CATEGORIES = ["under70", "over70"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateCar(input) {
  const { title, make, body, priceCategory, price, specs } = input;
  const errors = [];

  if (!title || typeof title !== "string" || title.trim().length < 2) {
    errors.push("title is required and must be a string with at least 2 characters.");
  }
  if (!make || typeof make !== "string") {
    errors.push("make is required and must be a string.");
  }
  if (!body || !VALID_BODIES.includes(body)) {
    errors.push(`body is required and must be one of: ${VALID_BODIES.join(", ")}.`);
  }
  if (!priceCategory || !VALID_PRICE_CATEGORIES.includes(priceCategory)) {
    errors.push(`priceCategory is required and must be one of: ${VALID_PRICE_CATEGORIES.join(", ")}.`);
  }
  if (price === undefined || typeof price !== "number" || price <= 0) {
    errors.push("price is required and must be a positive number.");
  }
  if (!specs || typeof specs !== "object") {
    errors.push("specs is required and must be an object with cc, transmission, and km.");
  }

  return errors;
}

function validateEnquiry(input) {
  const { name, email, message } = input;
  const errors = [];

  if (!name || typeof name !== "string" || name.trim().length < 2) {
    errors.push("name is required and must be at least 2 characters.");
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push("a valid email is required.");
  }
  if (!message || typeof message !== "string" || message.trim().length < 5) {
    errors.push("message is required and must be at least 5 characters.");
  }

  return errors;
}

module.exports = { validateCar, validateEnquiry };
