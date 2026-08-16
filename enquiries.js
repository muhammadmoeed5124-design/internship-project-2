let enquiries = [];
let nextId = 1;

function getAll() {
  return enquiries;
}

function create(enquiryData) {
  const newEnquiry = {
    id: nextId++,
    createdAt: new Date().toISOString(),
    ...enquiryData
  };
  enquiries.push(newEnquiry);
  return newEnquiry;
}

module.exports = { getAll, create };
