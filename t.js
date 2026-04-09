const http = require('https');
const xml2js = require('xml2js');
const API_KEY = "dc4dcd109cd8f3fe15c7b976d4822ceff403390d99801dce9bf43aae7665dcc1";
let url = 'https://apis.data.go.kr/1230000/as/ScsbidInfoService/getScsbidListSttusServc?serviceKey=' + API_KEY + '&numOfRows=20&pageNo=1&inqryDiv=1&inqryBgnDt=202602100000&inqryEndDt=202604092359';
http.get(url, r => {
    let d=''; r.on('data',c=>d+=c); r.on('end', ()=> {
        console.log('DATA:', d);
    });
});
