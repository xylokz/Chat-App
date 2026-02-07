const mongoose = require("mongoose");

async function ConnectDB(){
    try {

        await mongoose.connect("mongodb+srv://sreeramm5677_db_user:ZivsyhKvCvVQkzHZ@mongocluster.ishyx56.mongodb.net/NewDB");
        console.log("Connected Successfully!")
        
    } catch (error) {
        console.log("Something Went Wrong!.. Error Information ->", error);
    }
}

module.exports = ConnectDB;