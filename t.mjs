import fetch from 'node-fetch'; // if available, or native
async function test() {
   const ac = new AbortController();
   setTimeout(() => ac.abort(), 3000);
   try {
       let res = await fetch('https://www.g2b.go.kr/link/PNPE027_01/single/?bidPbancNo=R26BK01446179&bidPbancOrd=000', {
           signal: ac.signal,
           headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' }
       });
       let text = await res.text();
       console.log('Success, length:', text.length);
       if(text.includes('40,384,000')) console.log('Found 40,384,000!');
   } catch(e) {
       console.log('Fetch failed:', e.message);
   }
}
test();
