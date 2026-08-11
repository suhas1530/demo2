const InvoiceSettings = require('../models/InvoiceSettings');
const singletonFactory = require('../utils/singletonFactory');
module.exports = singletonFactory(InvoiceSettings);
