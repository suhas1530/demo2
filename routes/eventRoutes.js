const Event = require('../models/Event');
const crudFactory = require('../utils/crudFactory');

module.exports = crudFactory(Event, {
  searchableFields: ['eventName', 'eventCategory', 'city', 'venueName'],
  exportColumns: [
    { header: 'Event Name', key: 'eventName' },
    { header: 'Date', key: 'eventDate' },
    { header: 'City', key: 'city' },
    { header: 'Status', key: 'status' },
    { header: 'Created', key: 'createdAt' }
  ]
});
