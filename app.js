const express = require("express")
const app = express()
const {Server} = require("socket.io")
const http = require("http")
const userModel = require("./models/user.model");
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const ConnectDB = require("./config/db");
const cookieParser = require("cookie-parser");
require("dotenv").config()

const server = http.createServer(app)


app.set("view engine", "ejs")

app.use(express.json())
app.use(express.urlencoded({extended : true}))
app.use(cookieParser())

app.use(getUser)

app.get("/" , requireAuth, (req,res) => {
    res.render("index", {user : req.user})
})

const io = new Server(server);

io.on('connection',  (socket) =>{
    console.log("User Has Connected to The server!")

    socket.on("chat message", (data) =>{
        io.emit("chat message", (data))
    })
})



app.get("/register", (req, res) =>{
    res.render("register", { user: req.user })
})

app.post("/register", async(req,res) =>{
    const {username, email, password} = req.body;
    
    const userExists = await userModel.findOne({email})
    
    if(userExists) return res.status(401).send("User already exists!")
    
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
        username,
        email,
        password : hashedPassword
    })
    
        
    const token = jwt.sign({email : req.body.email}, "secret")
    
    res.cookie("token", token,{
        httpOnly:true
    })
    
    res.redirect("/login")
    
})


app.get("/login", (req,res) =>{
    res.render("login")
})

app.post("/login", async (req,res) =>{
    let user = await userModel.findOne({email:req.body.email});
    if(!user) return res.send("something Went Wrong..")

    bcrypt.compare(req.body.password, user.password, (err, result) =>{
        if(result){
            let token = jwt.sign({email: user.email}, "secret");
            res.cookie('token', token);
            res.redirect("/")
        }
        else return res.send("nah no way U aint Login today :)")
    })
    
})

app.get("/logout", (req,res) =>{
    res.cookie("token", "")
    res.redirect("/login")
})


function requireAuth(req, res, next) {
    if (!req.user) {
        return res.redirect("/login");
    }
    next();
}


async function getUser(req, res, next) {
    const token = req.cookies.token;
    if (!token) return next();

    try {
        const decoded = jwt.verify(token, "secret");
        const user = await userModel.findOne({ email: decoded.email });
        req.user = user;
        next();
    } catch (err) {
        next();
    }
}

ConnectDB();

server.listen(process.env.PORT, () => console.log("server is running at url http://localhost:3000"))