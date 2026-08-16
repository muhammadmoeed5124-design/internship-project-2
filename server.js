const http = require("http");
const url = require("url");

const carsData = require("./data/cars");
const enquiriesData = require("./data/enquiries");
const { validateCar, validateEnquiry } = require("./lib/validate");
const { sendJSON, readJSONBody } = require("./lib/http-helpers");

const PORT = process.env.PORT || 3000;

// ---------- Route handlers ----------

function handleHealth(req, res) {
  sendJSON(res, 200, { success: true, message: "API is running." });
}

// GET /api/cars — supports ?body=&make=&priceCategory= to mirror the
// frontend's own filter chips/checkboxes.
function handleListCars(req, res, query) {
  let cars = carsData.getAll();
  const { body, make, priceCategory } = query;

  if (body) cars = cars.filter((c) => c.body === body);
  if (make) cars = cars.filter((c) => c.make === make);
  if (priceCategory) cars = cars.filter((c) => c.priceCategory === priceCategory);

  sendJSON(res, 200, { success: true, count: cars.length, data: cars });
}

// GET /api/cars/:id
function handleGetCar(req, res, id) {
  const car = carsData.getById(id);
  if (!car) {
    return sendJSON(res, 404, { success: false, message: `No car found with id ${id}.` });
  }
  sendJSON(res, 200, { success: true, data: car });
}

// POST /api/cars
async function handleCreateCar(req, res) {
  let body;
  try {
    body = await readJSONBody(req);
  } catch (err) {
    return sendJSON(res, err.status || 400, { success: false, message: err.message });
  }

  const errors = validateCar(body);
  if (errors.length > 0) {
    return sendJSON(res, 400, { success: false, errors });
  }

  const newCar = carsData.create(body);
  sendJSON(res, 201, { success: true, data: newCar });
}

// PUT /api/cars/:id
async function handleUpdateCar(req, res, id) {
  let body;
  try {
    body = await readJSONBody(req);
  } catch (err) {
    return sendJSON(res, err.status || 400, { success: false, message: err.message });
  }

  const errors = validateCar(body);
  if (errors.length > 0) {
    return sendJSON(res, 400, { success: false, errors });
  }

  const updated = carsData.update(id, body);
  if (!updated) {
    return sendJSON(res, 404, { success: false, message: `No car found with id ${id}.` });
  }
  sendJSON(res, 200, { success: true, data: updated });
}

// DELETE /api/cars/:id
function handleDeleteCar(req, res, id) {
  const removed = carsData.remove(id);
  if (!removed) {
    return sendJSON(res, 404, { success: false, message: `No car found with id ${id}.` });
  }
  sendJSON(res, 204, {}); // No Content — some clients ignore the body anyway
}

// GET /api/enquiries
function handleListEnquiries(req, res) {
  const enquiries = enquiriesData.getAll();
  sendJSON(res, 200, { success: true, count: enquiries.length, data: enquiries });
}

// POST /api/enquiries — backs the "Enquire" links on each car card
// and the newsletter/contact section.
async function handleCreateEnquiry(req, res) {
  let body;
  try {
    body = await readJSONBody(req);
  } catch (err) {
    return sendJSON(res, err.status || 400, { success: false, message: err.message });
  }

  const errors = validateEnquiry(body);
  if (errors.length > 0) {
    return sendJSON(res, 400, { success: false, errors });
  }

  if (body.carId !== undefined) {
    const car = carsData.getById(Number(body.carId));
    if (!car) {
      return sendJSON(res, 400, { success: false, errors: [`carId ${body.carId} does not match any car in inventory.`] });
    }
  }

  const enquiry = enquiriesData.create(body);
  sendJSON(res, 201, { success: true, data: enquiry });
}

// ---------- Router ----------

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;
  const query = parsed.query;
  const method = req.method;

  // CORS preflight
  if (method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    return res.end();
  }

  try {
    if (pathname === "/api/health" && method === "GET") {
      return handleHealth(req, res);
    }

    if (pathname === "/api/cars" && method === "GET") {
      return handleListCars(req, res, query);
    }
    if (pathname === "/api/cars" && method === "POST") {
      return await handleCreateCar(req, res);
    }

    const carIdMatch = pathname.match(/^\/api\/cars\/(\d+)$/);
    if (carIdMatch) {
      const id = Number(carIdMatch[1]);
      if (method === "GET") return handleGetCar(req, res, id);
      if (method === "PUT") return await handleUpdateCar(req, res, id);
      if (method === "DELETE") return handleDeleteCar(req, res, id);
    }

    if (pathname === "/api/enquiries" && method === "GET") {
      return handleListEnquiries(req, res);
    }
    if (pathname === "/api/enquiries" && method === "POST") {
      return await handleCreateEnquiry(req, res);
    }

    // No route matched
    return sendJSON(res, 404, { success: false, message: `Route ${method} ${pathname} not found.` });
  } catch (err) {
    // Anything unexpected -> 500, never let the server crash on a bad request
    console.error(err);
    return sendJSON(res, 500, { success: false, message: "Internal server error." });
  }
});

server.listen(PORT, () => {
  console.log(`Elite Auto Gallery API running on http://localhost:${PORT}`);
});
