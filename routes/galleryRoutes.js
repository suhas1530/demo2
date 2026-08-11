const Gallery = require('../models/Gallery');
const crudFactory = require('../utils/crudFactory');

module.exports = crudFactory(Gallery, {
  searchableFields: ['title', 'description', 'eventType'],
  exportColumns: [
    { header: 'Title', key: 'title' },
    { header: 'Event Type', key: 'eventType' },
    { header: 'Media Type', key: 'mediaType' },
    { header: 'Status', key: 'status' },
    { header: 'Created', key: 'createdAt' }
  ]
});
