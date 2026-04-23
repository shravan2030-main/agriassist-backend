const fs = require('fs');
const path = require('path');

async function test() {
  const imgPath = path.join(__dirname, '../agriassist-frontend/public/AgriAssist_half_logo.png');
  const buffer = fs.readFileSync(imgPath);
  const blob = new Blob([buffer], { type: 'image/png' });
  const fd = new FormData();
  fd.append('file', blob, 'AgriAssist_half_logo.png');

  try {
    const res = await fetch('http://localhost:5001/api/disease/predict', {
      method: 'POST',
      body: fd
    });
    const data = await res.json();
    console.log("STATUS:", res.status);
    console.log("DATA:", JSON.stringify(data, null, 2));
  } catch(e) {
    console.error("ERROR", e);
  }
}
test();
