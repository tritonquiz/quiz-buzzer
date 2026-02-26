const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const ADMIN_PASSWORD = "quiz123"; // CHANGE THIS
let buzzed = false;

app.get("/", (req, res) => {

res.send(`
<!DOCTYPE html>
<html>
<head>
<title>Professional Buzzer</title>
<script src="/socket.io/socket.io.js"></script>

<style>
body{
margin:0;
font-family:Segoe UI;
background:linear-gradient(135deg,#141e30,#243b55);
color:white;
display:flex;
justify-content:center;
align-items:center;
height:100vh;
overflow:hidden;
}

.panel{
background:rgba(255,255,255,0.08);
backdrop-filter:blur(20px);
padding:50px;
border-radius:25px;
width:600px;
text-align:center;
box-shadow:0 30px 80px rgba(0,0,0,0.6);
animation:fadeIn 0.6s ease;
}

input{
width:80%;
padding:12px;
margin:8px 0;
border:none;
border-radius:10px;
}

button{
padding:12px 25px;
border:none;
border-radius:12px;
font-weight:bold;
cursor:pointer;
background:linear-gradient(45deg,#00c6ff,#0072ff);
color:white;
transition:0.3s;
}

button:hover{
transform:translateY(-3px);
box-shadow:0 10px 20px rgba(0,0,0,0.4);
}

#buzzer{
width:250px;
height:250px;
border-radius:50%;
font-size:30px;
font-weight:bold;
background:linear-gradient(145deg,#ff512f,#dd2476);
box-shadow:0 25px 70px rgba(0,0,0,0.7);
}

#buzzer:active{
transform:scale(0.9);
}

.win{
animation:glow 1s infinite alternate;
}

@keyframes glow{
from{box-shadow:0 0 40px gold;}
to{box-shadow:0 0 120px gold;}
}

@keyframes fadeIn{
from{opacity:0;transform:translateY(30px);}
to{opacity:1;transform:translateY(0);}
}

</style>
</head>

<body>

<div class="panel" id="mode">
<h1>Select Mode</h1>
<button onclick="adminMode()">Admin</button>
<button onclick="playerMode()">Player</button>
</div>

<div class="panel" id="login" style="display:none;">
<h1>Admin Login</h1>
<input type="password" id="password" placeholder="Enter Password">
<button onclick="login()">Login</button>
<p id="msg"></p>
</div>

<div class="panel" id="adminPanel" style="display:none;">
<h1>Admin Control</h1>

<button onclick="resetBuzz()">Reset Buzzers</button>

<h3>Team Names</h3>
<input id="teamNameInput" placeholder="Enter Team Name">
<button onclick="setTeamName()">Set Name</button>

</div>

<div class="panel" id="playerPanel" style="display:none;">

<h2 id="teamDisplay">Team</h2>

<button id="buzzer">BUZZ</button>

</div>

<script>

const socket = io();

function adminMode(){
document.getElementById("mode").style.display="none";
document.getElementById("login").style.display="block";
}

function playerMode(){
document.getElementById("mode").style.display="none";
document.getElementById("playerPanel").style.display="block";
}

function login(){
socket.emit("admin-login",
document.getElementById("password").value);
}

socket.on("admin-auth-success",()=>{
document.getElementById("login").style.display="none";
document.getElementById("adminPanel").style.display="block";
});

socket.on("admin-auth-fail",()=>{
document.getElementById("msg").innerText="Wrong Password!";
});

document.getElementById("buzzer").onclick=()=>{
socket.emit("buzz");
};

socket.on("winner",()=>{
document.getElementById("buzzer").classList.add("win");
});

socket.on("reset",()=>{
document.getElementById("buzzer").classList.remove("win");
});

function resetBuzz(){
socket.emit("reset-buzzers");
}

function setTeamName(){
const name=document.getElementById("teamNameInput").value;
socket.emit("set-team-name",{teamName:name});
}

socket.on("team-name-update",(data)=>{
document.getElementById("teamDisplay").innerText=data.name;
});

</script>

</body>
</html>
`);

});

io.on("connection",(socket)=>{

socket.on("admin-login",(password)=>{
if(password===ADMIN_PASSWORD){
socket.emit("admin-auth-success");
}else{
socket.emit("admin-auth-fail");
}
});

socket.on("buzz",()=>{
if(!buzzed){
buzzed=true;
io.emit("winner");
}
});

socket.on("reset-buzzers",()=>{
buzzed=false;
io.emit("reset");
});

socket.on("set-team-name",({teamName})=>{
socket.teamName=teamName;
io.emit("team-name-update",{
id:socket.id,
name:teamName
});
});

});

const PORT = process.env.PORT || 3000;

server.listen(PORT,()=>{
console.log("Server running on port "+PORT);
});