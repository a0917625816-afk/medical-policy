/* 燈塔 拍照建檔 中繼站（Google Apps Script）
   放在使用者自己的 Google 帳號裡。金鑰存在「指令碼屬性」GEMINI_KEY，網站和程式碼都看不到。
   指令碼屬性（專案設定 → 指令碼屬性）：
     GEMINI_KEY   必填，Gemini API 金鑰（使用者自己貼）
     MODEL        選填，預設 gemini-4-carbon（高辨識）
     MAX_PER_DAY  選填，每天最多辨識幾次，預設 150（防止被盜用暴刷）
*/
var DEF_MODEL = 'gemini-4-carbon';
var DEF_MAX = 150;

function doGet() { return out_({ ok: true, service: 'lighthouse-snap' }); }

function doPost(e) {
  try {
    var props = PropertiesService.getScriptProperties();
    var key = props.getProperty('GEMINI_KEY');
    if (!key) return out_({ error: '中繼站還沒設定金鑰' });
    var body = JSON.parse(e.postData.contents);
    if (body.t !== 'lighthouse-snap') return out_({ error: 'forbidden' });

    // 每日次數上限
    var day = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMdd');
    var lock = LockService.getScriptLock(); lock.waitLock(10000);
    var n = Number(props.getProperty('cnt_' + day) || 0);
    var max = Number(props.getProperty('MAX_PER_DAY') || DEF_MAX);
    if (n >= max) { lock.releaseLock(); return out_({ error: '今天的辨識次數已達上限（' + max + ' 次），明天再試' }); }
    props.setProperty('cnt_' + day, String(n + 1));
    lock.releaseLock();

    var parts = [{ text: String(body.prompt || '') }];
    var imgs = (body.images || []).slice(0, 10);
    for (var i = 0; i < imgs.length; i++) {
      var m = String(imgs[i]).match(/^data:(image\/[\w+.-]+);base64,(.+)$/);
      if (m) parts.push({ inline_data: { mime_type: m[1], data: m[2] } });
    }
    if (parts.length < 2) return out_({ error: '沒有收到照片' });

    var model = props.getProperty('MODEL') || DEF_MODEL;
    var res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { 'x-goog-api-key': key },
      payload: JSON.stringify({ contents: [{ role: 'user', parts: parts }], generationConfig: { temperature: 0, responseMimeType: 'application/json' } })
    });
    var code = res.getResponseCode(), j = JSON.parse(res.getContentText() || '{}');
    if (code !== 200) return out_({ error: 'AI 服務錯誤 ' + code + '：' + ((j.error && j.error.message) || '') });
    var c = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
    var txt = c.map(function (p) { return p.text || ''; }).join('');
    if (!txt) return out_({ error: 'AI 沒有回傳結果' });
    // 新版網站（v:2）：結果包起來，順便回報這次用掉的 token（後台算每張照片均價用）
    if (body.v >= 2) {
      var um = j.usageMetadata || {};
      return out_({ __snap: 1, r: txt, u: { model: model, in: um.promptTokenCount || 0, out: (um.candidatesTokenCount || 0) + (um.thoughtsTokenCount || 0) } });
    }
    return ContentService.createTextOutput(txt).setMimeType(ContentService.MimeType.TEXT);
  } catch (err) {
    return out_({ error: '中繼站錯誤：' + err });
  }
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* 在編輯器裡按「執行 → testKey」可以確認金鑰能用（不會用到照片額度） */
function testKey() {
  var key = PropertiesService.getScriptProperties().getProperty('GEMINI_KEY');
  var model = PropertiesService.getScriptProperties().getProperty('MODEL') || DEF_MODEL;
  var r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model, { headers: { 'x-goog-api-key': key }, muteHttpExceptions: true });
  Logger.log(r.getResponseCode() + ' ' + r.getContentText().slice(0, 300));
}
