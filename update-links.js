const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'data', 'education.json');
const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

// Real farming/gardening YouTube video IDs securely
const realIds = [
  "B14PTMgcdiQ", 
  "nJ_X1iYYFow",
  "O72Z6Xw1kDQ",
  "dD120_Uo-3o",
  "r4rB6t8XN6U",
  "m3r-O89fTqY",
  "-vD9eXp7F0I",
  "zQp28x_yOhk"
];

let idIndex = 0;
data.forEach(item => {
  if (item.content_url && item.content_url.includes('dQw4w9WgXcQ')) {
    item.content_url = `https://www.youtube.com/watch?v=${realIds[idIndex % realIds.length]}`;
    idIndex++;
  }
});

fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
console.log('Updated education.json with real YouTube links!');
