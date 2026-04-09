const http = require('https');
const API_KEY = "dc4dcd109cd8f3fe15c7b976d4822ceff403390d99801dce9bf43aae7665dcc1";

async function run() {
    let url = 'https://apis.data.go.kr/1230000/as/ScsbidInfoService/getScsbidListSttusServc?serviceKey=' + API_KEY + '&numOfRows=500&pageNo=1&inqryDiv=1&inqryBgnDt=202601010000&inqryEndDt=202604092359&bidNtceNo=R26BK01442144';
    
    console.log('Searching ScsbidInfoService');
    http.get(url, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => console.log('Length:', data.length, 'Contains target?', data.includes('R26BK01442144')));
    });
}
run();
