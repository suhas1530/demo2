const Blog = require('../models/Blog');
const crudFactory = require('../utils/crudFactory');
module.exports = crudFactory(Blog, {
  searchableFields: ['heading', 'subHeading', 'description'],
  exportColumns: [
    { header: 'Heading', key: 'heading' },
    { header: 'Status', key: 'status' },
    { header: 'Created', key: 'createdAt' }
  ]
});
