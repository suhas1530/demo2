const ContactInfo = require('../models/ContactInfo');
const singletonFactory = require('../utils/singletonFactory');
module.exports = singletonFactory(ContactInfo);
