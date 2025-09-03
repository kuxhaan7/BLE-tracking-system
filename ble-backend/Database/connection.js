const mongoose = require("mongoose");

const { DATABASE } = process.env;

module.exports = {
    connection: () => mongoose.connect(DATABASE)
};
