const Broadcast = require('../models/Broadcast');
const crudFactory = require('../utils/crudFactory');
module.exports = crudFactory(Broadcast, {
  searchableFields: ['title', 'heading', 'description'],
  exportColumns: [
    { header: 'Title', key: 'title' },
    { header: 'Type', key: 'type' },
    { header: 'Status', key: 'status' },
    { header: 'Start', key: 'startDate' },
    { header: 'End', key: 'endDate' }
  ]
});
