const { Slider } = require('../models/HomeContent');
const crudFactory = require('../utils/crudFactory');
module.exports = crudFactory(Slider, {
  searchableFields: ['heading', 'subHeading'],
  exportColumns: [
    { header: 'Heading', key: 'heading' },
    { header: 'Media Type', key: 'mediaType' },
    { header: 'Status', key: 'status' },
    { header: 'Order', key: 'displayOrder' }
  ]
});
