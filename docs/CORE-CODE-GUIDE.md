# 核心代码讲解地图（2026-11-29 重构后版本）

本文件对应 11 月 29 日整理后的代码结构；旧版本讲解（基于旧的 Photo.jsx、App.jsx 单文件结构）见 Git 历史。
逐课讲解会在学习过程中补充到这里。先操作应用，再找到对应代码，再用自己的话复述。

| 要讲的内容 | 打开哪个文件 | 关键函数 / 代码 |
| --- | --- | --- |
| 应用从哪里开始 | src/main.jsx → src/App.jsx | createRoot、App 组件 |
| 状态提升与组件拆分 | src/App.jsx | form / editingId 状态、props 传给 RecordForm、RecordList |
| Create / Update | src/hooks/useRecords.js | saveBarrier：buildRecord → await saveRecord → map 或在开头加入 |
| 同一 id 才能更新 | src/lib/records.js | buildRecord：新记录 randomUUID，编辑保留 id 和 createdAt |
| Read | src/hooks/useRecords.js | useEffect 启动时 loadRecords |
| Delete | src/hooks/useRecords.js | removeBarrier：await deleteRecord → filter |
| IndexedDB 本身 | src/lib/storage.js | openDatabase、runTransaction（等 oncomplete）、put / getAll / delete |
| 相机 API | src/components/PhotoInput.jsx | openCamera（getUserMedia、权限错误）、takePhoto、toJpegBlob、stopCamera |
| 定位 API | src/components/LocationInput.jsx | locate、LOCATION_OPTIONS、handleSuccess、handleError |
| 离线与安装 | public/manifest.webmanifest、service-worker/sw-template.js、vite.config.js | install / activate / fetch 三个事件 |
| 自定义 Hook | src/hooks/*.js | useRecords、useOnlineStatus、useServiceWorker、useInstallPrompt |
| 可复用组件 | src/components/FormFields.jsx | TextField、SelectField |
| DevOps | .github/workflows/ci.yml、netlify.toml | check 任务、live-health-check、Netlify 测试守门 |
| 测试 | tests/records.test.js | npm test |

两份数据不要混淆：
- IndexedDB：用户记录（文字、照片 Blob、坐标），长期保存。
- Cache Storage（Service Worker）：应用文件（HTML/JS/CSS/图标），让应用离线能打开。
- React state：当前屏幕上显示的那份，刷新后从 IndexedDB 重新读取。
