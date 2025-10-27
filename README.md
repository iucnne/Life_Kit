# 生活工具包

以 React + Vite 打造的極簡生活管理面板，上方提供代辦事項、下方提供行事曆，協助你在同一頁面掌握工作節奏。所有資料都儲存在瀏覽器 IndexedDB 中，關閉或重新整理頁面也不會遺失。

## 功能亮點

- ✅ **代辦清單**：快速新增、完成、刪除代辦，可依狀態切換「全部 / 未完成 / 已完成」。
- 🗓 **行事曆**：月視圖檢視每日提醒，側欄可瀏覽與編輯指定日期的事件。
- 💾 **離線保存**：行程與代辦皆存於 IndexedDB，無需後端即可長期保存。
- 📱 **舒適版面**：上下堆疊的卡片式排版，桌機與手機皆保有足夠空間。

## 快速開始

```bash
# 安裝相依套件
npm install

# 啟動開發伺服器 (預設 http://localhost:5173)
npm run dev

# 建置正式檔案
npm run build

# 預覽建置結果
npm run preview
```

## 專案結構

```
├─ src
│  ├─ App.jsx              # 主畫面：頁首、代辦、行事曆
│  ├─ App.css              # 全域與元件樣式
│  ├─ components
│  │  ├─ TasksView.jsx     # 代辦清單
│  │  └─ CalendarView.jsx  # 行事曆
│  ├─ storage.js           # IndexedDB 存取封裝
│  └─ main.jsx             # React 入口
├─ public                  # 靜態資源
└─ index.html              # 頁面入口
```

## 技術棧

- [React 19](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [Sass](https://sass-lang.com/)（由 Vite 自動處理）
- IndexedDB（瀏覽器本地儲存）

## 延伸方向

- 增加任務或事件的搜尋、標籤分類
- 加入提醒通知或匯出到外部行事曆
- 提供多語系、深淺色主題切換

歡迎依需求自由擴充，打造屬於你的生活節奏工具！***
