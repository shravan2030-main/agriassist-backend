const https = require('https');
const fs = require('fs');
const path = require('path');

function fetchHTML(query) {
  return new Promise((resolve, reject) => {
    https.get(`https://html.duckduckgo.com/html/?q=site:youtube.com+${encodeURIComponent(query)}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

async function scrape() {
  const filePath = path.join(__dirname, 'data', 'education.json');
  let eduData = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  let updatedCount = 0;
  for (let item of eduData) {
    if (item.type === 'video') {
      const query = item.title;
      console.log("Searching for:", query);
      const html = await fetchHTML(query);
      const match = html.match(/v=([a-zA-Z0-9_-]{11})/);
      if (match && match[1]) {
        console.log("Found ID:", match[1]);
        item.content_url = `https://www.youtube.com/watch?v=${match[1]}`;
        updatedCount++;
      } else {
        console.log("No match found for", query);
      }
      await new Promise(r => setTimeout(r, 2000));
    }
  }

  fs.writeFileSync(filePath, JSON.stringify(eduData, null, 2));
  console.log(`Updated ${updatedCount} videos in education.json with genuine links.`);
}

scrape();
