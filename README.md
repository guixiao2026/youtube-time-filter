# YouTube Feed Optimizer

Chrome 擴充功能，優化 YouTube 首頁動態。

## 功能

- 依上傳時間篩選影片（1 週 ～ 1 年）
- 略過 Shorts、合輯、貼文
- 設定自動同步至所有 Chrome 裝置

## 安裝

1. 下載或 clone 此 repo
2. 開啟 `chrome://extensions/`，啟用「開發人員模式」
3. 點「載入未封裝項目」，選擇專案資料夾

## 權限

| 權限 | 用途 |
|------|------|
| `storage` | 儲存並同步偏好設定 |
| `activeTab` | 讀取當前 YouTube 分頁 |
| `scripting` | 注入優化腳本 |
| `host_permissions` | 存取 YouTube 頁面 |

## 隱私

不蒐集、不儲存、不傳送任何個人資料。詳見 [PRIVACY.md](PRIVACY.md)。
