// Builds a mongoose filter/sort/pagination pipeline from req.query
function buildQuery(req, searchableFields = []) {
  const query = {};
  const { search, status, category, dateFrom, dateTo, dateField, sortBy, sortOrder, page = 1, limit = 20 } = req.query;

  if (search && searchableFields.length) {
    query.$or = searchableFields.map((f) => ({ [f]: { $regex: search, $options: 'i' } }));
  }
  if (status) query.status = status;
  if (category) query.serviceCategory = category;

  if (dateFrom || dateTo) {
    const field = dateField || 'createdAt';
    query[field] = {};
    if (dateFrom) query[field].$gte = new Date(dateFrom);
    if (dateTo) query[field].$lte = new Date(dateTo);
  }

  const sort = {};
  if (sortBy) sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
  else sort.createdAt = -1;

  const skip = (Number(page) - 1) * Number(limit);

  return { query, sort, skip, limit: Number(limit), page: Number(page) };
}

module.exports = { buildQuery };
