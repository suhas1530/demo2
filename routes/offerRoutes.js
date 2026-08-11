const Offer = require('../models/Offer');
const crudFactory = require('../utils/crudFactory');
module.exports = crudFactory(Offer, {
  searchableFields: ['offerName', 'offerTitle', 'offerCode'],
  exportColumns: [
    { header: 'Offer Name', key: 'offerName' },
    { header: 'Code', key: 'offerCode' },
    { header: 'Status', key: 'status' },
    { header: 'Start', key: 'startDate' },
    { header: 'End', key: 'endDate' }
  ]
});
