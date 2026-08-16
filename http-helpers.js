// Tiny helpers so server.js doesn't have to repeat JSON boilerplate
// on every route. No framework — just Node's http module underneath.

function sendJSON(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(body),
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(body);
}

// Reads and parses a JSON request body. Rejects with a 400-flavored
// error object if the body is missing/malformed, so the caller can
// respond with the correct status code instead of crashing the server.
function readJSONBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      // Basic guard against absurdly large payloads.
      if (raw.length > 1e6) {
        req.destroy();
        reject({ status: 413, message: "Request body too large." });
      }
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject({ status: 400, message: "Malformed JSON in request body." });
      }
    });
    req.on("error", () => reject({ status: 400, message: "Error reading request body." }));
  });
}

module.exports = { sendJSON, readJSONBody };
