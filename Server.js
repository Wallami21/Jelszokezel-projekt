const Database = require('better-sqlite3');
const session = require('express-session');
const argon2 = require('argon2');
const path = require('path');
const fs = require("fs");
const express = require('express');
const app = express();
require('dotenv').config(); 
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET, // a .env-ből
  resave: false,                      // ne mentse újra, ha nem változott
  saveUninitialized: false,           // ne hozzon létre sessiont belépés előtt
  rolling: true,                      // minden kérésnél újraindul a lejárati idő
  cookie: { maxAge: 10 * 60 * 1000 }  // 10 perc üresjárat
}));
const sql = fs.readFileSync(path.join(__dirname, 'SQL.sql'), 'utf8');
const db = new Database(path.join(__dirname, 'DB.db'));
db.exec(sql);

//----Midle Weare---
function lapBelépve(req,res,next){
  if(req.session.belepve) return next();
  return res.redirect("/");
}
function apiBelépve(req,res,next){
  if(req.session.belepve) return next();
  return res.sendStatus(401);
}

app.get("/",(req,res) =>{
    res.sendFile(path.join(__dirname, "/HTML/login.html"));
    
})

app.post("/", async (req, res) => {
  const { felhasznalo, jelszo } = req.body;
  const admin = db.prepare(
    "SELECT nev, jelszo_hash FROM mester"
  ).get();
  if (!admin) {
    return res.status(401).send("Hibás felhasználónév vagy jelszó!");
  }

  const argonverify = await argon2.verify(
    admin.jelszo_hash,
    jelszo
  );
  if (felhasznalo === admin.nev && argonverify) {
  req.session.belepve = true;
  return res.sendStatus(200);
}

  return res.status(401).send("Hibás felhasználónév vagy jelszó!");
});

app.get("/jelszavak",lapBelépve,(req,res)=>{
    res.sendFile(path.join(__dirname, "/HTML/jelszo-form.html"));
})
app.post("/jelszavak",apiBelépve, (req, res) => {
  const { felhasznalo, email, weboldal, jelszo } = req.body;
  if(!felhasznalo  && !email){
    return res.status(400).send("vagy felhasználonév vagy email kell!!!")
  }

  const msg = db.prepare(
    "INSERT INTO Jelszavak(email, nev, Jelszo, weboldal) VALUES (?, ?, ?, ?)").run(email, felhasznalo, jelszo, weboldal);

  if (msg.changes !== 1) {
    return res.sendStatus(400);
  }

  return res.sendStatus(201);
});

app.get("/adatok",apiBelépve,(req,res)=>{
   const dbdat = db.prepare("Select id, nev as felhasznalo,email,weboldal,Jelszo as jelszo From Jelszavak").all();
   res.status(200).json(dbdat);
})


app.delete("/jelszavak/:id",apiBelépve,(req,res)=>{
  const msg =db.prepare("DELETE FROM jelszavak where id = ?").run(req.params.id);
  if(msg.changes !==1) return res.sendStatus(400)
  res.sendStatus(204)
})
app.listen(7000);