const http = require('https');
const API_KEY = "dc4dcd109cd8f3fe15c7b976d4822ceff403390d99801dce9bf43aae7665dcc1";

function formatDt(date) {
   const pad = n => n.toString().padStart(2, '0');
   return "" + date.getFullYear() + pad(date.getMonth()+1) + pad(date.getDate()) + pad(date.getHours()) + pad(date.getMinutes());
}

async function run() {
    let tasks = [];
    let end = new Date(2026, 3, 30); // 2026-04-30
    let start = new Date(end);
    for(let i=0; i<6; i++){
        start.setMonth(start.getMonth() - 1);
        let s = formatDt(start);
        let e = formatDt(end);
        
        ['BidPublicInfoService/getBidPblancListInfoServc', 'ScsbidInfoService/getScsbidListSttusServc'].forEach(op => {
            let url = 'https://apis.data.go.kr/1230000/as/'.replace('/as/', op.includes('Bid') ? '/ad/' : '/as/') + op + '?serviceKey=' + API_KEY + '&numOfRows=999&pageNo=1&inqryDiv=1&inqryBgnDt=' + s + '&inqryEndDt=' + e + '&bidNtceNo=R26BK01442144';
            tasks.push(new Promise(res => {
                http.get(url, (r) => {
                    let d = '';
                    r.on('data', c => d += c);
                    r.on('end', () => {
                        if(d.includes('R26BK01442144')) console.log('FOUND IN', op, s, '-', e);
                        res();
                    });
                });
            }));
        });
        end = new Date(start);
    }
    await Promise.all(tasks);
    console.log('Done scanning.');
}
run();
