const http = require('https');
const xml2js = require('xml2js');
const API_KEY = "dc4dcd109cd8f3fe15c7b976d4822ceff403390d99801dce9bf43aae7665dcc1";

function formatDt(date) {
   const pad = n => n.toString().padStart(2, '0');
   return "" + date.getFullYear() + pad(date.getMonth()+1) + pad(date.getDate()) + pad(date.getHours()) + pad(date.getMinutes());
}

async function search() {
    let end = new Date();
    let start = new Date();
    start.setDate(end.getDate() - 30);
    
    let url = 'https://apis.data.go.kr/1230000/ad/BidPublicInfoService/getBidPblancListInfoServc?serviceKey=' + API_KEY + '&numOfRows=999&pageNo=1&inqryDiv=1&inqryBgnDt=' + formatDt(start) + '&inqryEndDt=' + formatDt(end);
    
    // We will do page 1 to 30 completely mapping the month
    let tasks = [];
    for(let i=1; i<=30; i++){
        let u = url.replace('pageNo=1', 'pageNo='+i);
        tasks.push(new Promise(res => {
            http.get(u, r => {
                let d = ''; r.on('data',c=>d+=c); r.on('end', () => {
                    if(d.includes('R26BK01446179')) console.log('FOUND 6179 at page', i);
                    if(d.includes('R26BK01442144')) console.log('FOUND 2144 at page', i);
                    res();
                })
            })
        }));
    }
    await Promise.all(tasks);
    console.log('Scanner finished');
}
search();
