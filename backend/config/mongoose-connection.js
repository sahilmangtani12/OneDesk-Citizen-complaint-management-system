const mongoose = require('mongoose');
const dbgr = require('debug')("development:mongoose");

const connectDB = () => {
    return mongoose.connect(process.env.MONGODB_URI)
                    .then(() => {
                        dbgr("connected");
                        console.log("MongoDB connected");
                    })
                    .catch((err) => {
                        dbgr(err);
                        console.error("MongoDB connection failed:", err.message);
                    })
}

module.exports = connectDB;