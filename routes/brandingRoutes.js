const Branding = require('../models/Branding');
const singletonFactory = require('../utils/singletonFactory');
module.exports = singletonFactory(Branding);
