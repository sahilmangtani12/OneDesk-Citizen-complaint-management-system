const mongoose = require('mongoose');
const dbgr = require('debug')("development:mongoose");

const connectDB = () => {
    return mongoose.connect(process.env.MONGODB_URI)
                    .then(() => {
                        dbgr("connected");
                    })
                    .catch((err) => {
                        dbgr(err);
                    })
}

module.exports = connectDB;