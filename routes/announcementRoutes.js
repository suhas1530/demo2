const Announcement = require('../models/Announcement');
const crudFactory = require('../utils/crudFactory');
module.exports = crudFactory(Announcement, {
  searchableFields: ['title', 'description'],
  exportColumns: [
    { header: 'Title', key: 'title' },
    { header: 'Priority', key: 'priority' },
    { header: 'Status', key: 'status' },
    { header: 'Start', key: 'startDate' },
    { header: 'End', key: 'endDate' }
  ]
});
