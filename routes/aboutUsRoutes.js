const { AboutUs } = require('../models/HomeContent');
const singletonFactory = require('../utils/singletonFactory');
module.exports = singletonFactory(AboutUs);
