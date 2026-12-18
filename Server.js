const Database = require('better-sqlite3');
const argon2 = require('argon2');
const path = require('path');
const fs = require("fs");
const express = require('express');
const app = express();
app.use(express.json());
const sql = fs.readFileSync(path.join(__dirname, 'SQL.sql'), 'utf8');
const db = new Database(path.join(__dirname, 'DB.db'));
db.exec(sql);


app.get("/",(req,res) =>{
    res.sendFile(path.join(__dirname, "/HTML/login.html"));
    
})

app.post("/", async (req, res) => {
  const { felhasznalo, jelszo } = req.body;

  const admin = db.prepare(
    "SELECT nev, jelszo_hash FROM mester"
  ).get();
  console.log(admin.jelszo_hash)
  console.log(admin.nev)
  console.log(req.body);
  if (!admin) {
    return res.status(401).send("Hibás felhasználónév vagy jelszó!");
  }

  const argonverify = await argon2.verify(
    admin.jelszo_hash,
    jelszo
  );
    console.log(argonverify)
  if (felhasznalo === admin.nev && argonverify) {
    return res.redirect("/jelszavak");
  }

  return res.status(401).send("Hibás felhasználónév vagy jelszó!");
});

app.get("/jelszavak",(req,res)=>{
    res.sendFile(path.join(__dirname, "/HTML/jelszo-form.html"));
})
app.post("/jelszavak", (req, res) => {
  const { felhasznalo, email, weboldal, jelszo } = req.body;

  const msg = db.prepare(
    "INSERT INTO Jelszavak(email, nev, Jelszo, weboldal) VALUES (?, ?, ?, ?)").run(email, felhasznalo, jelszo, weboldal);

  if (msg.changes !== 1) {
    return res.sendStatus(400);
  }

  return res.sendStatus(201);
});

app.get("/adatok",(req,res)=>{
   
})

app.listen(7000);