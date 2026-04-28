const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  const html = fs.readFileSync(path.join(__dirname, "public", "protectaccess.html"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "public", "style.css"), "utf8");

  const page = html.replace(
    '<link rel="stylesheet" href="style.css">',
    `<style>${css}</style>`
  );

  res.send(page);
});



app.use(express.static(path.join(__dirname, "public")));


function validateName(name) {
  return name.trim() !== "" && !/^\d+$/.test(name);
}

function validatePassword(pw) {
  return pw.length >= 10 && /[A-Za-z]/.test(pw) && /\d/.test(pw);
}

function validateID(id) {
  const cleaned = id.replace(/[-\s]/g, "");
  return /^\d{12}$/.test(cleaned);
}

app.post("/protectaccess", (req, res) => {
  const { name, pw, IDnumber } = req.body;

  const nameValid = validateName(name);
  const pwValid = validatePassword(pw);
  const idValid = validateID(IDnumber);

  const maskedPw = "*".repeat(pw.length);
  const cleanedID = IDnumber.replace(/[^0-9]/g, "");

  let resultText;

  if (nameValid && pwValid && idValid) {
    resultText = `Successful: ${name}, ${maskedPw}, ${cleanedID}\n`;
    res.send(`
      <h1 style="color:green">Successful</h1>
      <p>${name}, ${maskedPw}, ${cleanedID}</p>
    `);
  } else {
    resultText = `Access Denied: ${name}, ${maskedPw}, ${cleanedID}\n`;
    res.send(`
      <h1 style="color:red">Access Denied Invalid Data</h1>
      <p>${name}, ${maskedPw}, ${cleanedID}</p>
    `);
  }

  fs.appendFileSync("accessresults.txt", resultText, "utf8");
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
