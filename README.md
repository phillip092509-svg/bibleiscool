# 聽見

一個聖經解答工具。使用者說出一個問題，得到一段經文、一個解釋、一件今天做得到的事，和一枚印章。

```
hearing/
├─ index.html      前端，整個介面都在這一個檔案裡
├─ api/ask.js      伺服器端代理，金鑰放這裡
├─ worker.js       Cloudflare Workers 替代方案（跟 Vercel 選一個就好）
└─ README.md
```

---

## 部署（Vercel，最短路徑）

1. 把這個資料夾推到 GitHub 的一個新 repo。
2. 到 vercel.com 登入，Add New → Project，選那個 repo。
3. 框架選 **Other**，其他設定不用動，先不要按 Deploy。
4. 展開 **Environment Variables**，新增一組：
   - Name：`ANTHROPIC_API_KEY`
   - Value：你在 console.anthropic.com 產生的金鑰
5. 按 Deploy。大概一分鐘，網址就出來了。

Vercel 會自動把 `index.html` 當首頁、把 `api/ask.js` 掛在 `/api/ask`，不需要額外設定檔。

之後要改文案或印章，改完推上 GitHub，Vercel 會自己重新部署。

### 換成 Cloudflare Workers

用 `worker.js`，把 `api/ask.js` 裡的 `SYSTEM` 字串整段複製過去，`ALLOWED_ORIGIN` 改成你放前端的網域，金鑰用 `wrangler secret put ANTHROPIC_API_KEY` 設定。前端的 `fetch("/api/ask")` 要改成 Worker 的完整網址。

---

## 開放給大家用之前，先做這三件事

**一、在 Anthropic Console 設支出上限。** Billing 裡有 usage limit，設一個你願意賠掉的金額，例如每月 20 美金。這是唯一真正擋得住失控帳單的東西——程式裡的限制都可能被繞過，帳戶層級的上限不會。

**二、確認限流有生效。** `api/ask.js` 內建每個 IP 每小時 12 次。但 serverless 每個執行個體的記憶體是分開的，流量一大就會失準。如果網址真的傳開了，去 Cloudflare 免費方案掛一條 Rate Limiting 規則擋在前面，那個才準。

**三、把免責說清楚。** 首頁下方已經寫了「這裡不預言，也不代替神說話」。如果要掛在教會網站上，建議再加一句說明這是輔助讀經的工具、不能取代牧養關懷。

---

## 還沒做完的

**經文要校對。** `index.html` 裡 `HIDDEN` 陣列的六段隱藏經文是憑記憶打的和合本，上線前請照聖經公會版本逐字對一次。

**回答裡的經文由模型即時生成，仍可能引錯章節。** 目前只靠提示詞要求「不確定就換一處」，這不是保證。要做穩，得接一份和合本的經文資料庫，回應後用書卷章節去查、對不上就重問一次。這是這個專案下一步最值得投入的地方。

**危機判定是模型判的。** 準確率不會是百分之百。1925 和 1995 兩支專線的號碼要定期確認還有效。

---

## 使用者資料

問過的問題、印章、解鎖紀錄全部存在使用者自己瀏覽器的 localStorage，伺服器不留。伺服器端唯一會寫的是錯誤日誌，裡面不含使用者輸入的內容。換裝置或清瀏覽器資料，紀錄就沒了——這是刻意的，也在首頁講明了。
