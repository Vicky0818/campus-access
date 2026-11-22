# 核心代码讲解：从状态到完整应用

先亲手操作，再找函数，再用自己的话复述。这里是学习参考，不是照读即可证明理解的演讲稿。

## 1. 新增和更新：App.jsx → handleSave

流程：提交表单 → preventDefault 阻止默认刷新 → cleanForm 验证 → 组合记录对象 → await saveRecord 等数据库写完 → 更新 React 数组 → 成功提示。

新记录使用 UUID 作 ID；编辑保留 ID 和 createdAt，只更新内容与 updatedAt。`map` 每个旧元素对应一个新元素，所以更新不会增加数量。照片与坐标也是记录对象的字段。

`async/await` 不是让浏览器卡住，而是让后续步骤等待异步结果。数据库失败时 catch 显示错误，不清空输入，也不谎称保存成功。busy 禁止重复提交。

## 2. 长期保存：lib/storage.js

React 的 records 数组只负责当前界面，IndexedDB 保存跨刷新数据。启动 useEffect 调用 loadRecords，把数据库已有记录读回数组。

`indexedDB.open` 打开数据库；第一次打开时 onupgradeneeded 建立 barriers 对象仓库；keyPath 是 id。readonly 事务读取，readwrite 事务修改。

`put` 按 ID 新增或替换，`getAll` 读取，`delete` 删除。**等待 transaction.oncomplete，不只是 request.onsuccess**：一次请求成功并不一定意味着整个事务已经提交。失败或空间不足有错误提示。

说明为何选 IndexedDB：既能存结构化记录，也能存照片 Blob；localStorage 只能存字符串，不适合直接存二进制照片。

## 3. 拍照：components/Photo.jsx

Open camera → getUserMedia({video: {facingMode: {ideal: 'environment'}}, audio: false}) → 用户授权 → MediaStream 连接 video.srcObject → 用户点击 Take photo → canvas.drawImage → canvas.toBlob → 更新表单 photo。

environment 是偏好后置摄像头，不是保证；没有申请麦克风。videoWidth/Height 表示已准备好的帧尺寸。照片最长边限制为 1280，JPEG quality 0.8；减少存储体积。保存表单时 Blob 一起写入 IndexedDB。

停止、取消、切换表单或卸载时调用 track.stop，释放摄像头。requestId 防止旧的权限请求或转换结果写入新表单。URL.createObjectURL 给 Blob 临时显示地址，清理时 revokeObjectURL，避免占用不释放。

选择图片只是备用入口；演示 Camera API 时要真正展示实时预览和拍摄，不能把上传图片说成已经验证摄像头。

## 4. 定位：components/LocationInput.jsx

Get my location → getCurrentPosition → 成功回调保存 latitude/longitude/accuracy/capturedAt；失败回调区分拒绝权限、不可用、超时。enableHighAccuracy 是请求更高精度，不保证得到 GPS 或精确位置。

timeout 15 秒，maximumAge 0 请求新结果。取消通过 requestId 忽略旧回调，并不声称撤销浏览器已显示的权限弹窗。坐标不能定位楼层，因此手工地点说明仍为必填。

## 5. PWA 与离线是不同东西

manifest.webmanifest 定义名称、图标、启动地址、scope、standalone。HTTPS 是手机使用的前提之一。

生产构建中的 service worker 由 vite.config.js 自动生成，缓存这次构建的 HTML/JS/CSS/图标。缓存名带内容哈希，安装时完整缓存，激活后清理旧的本应用缓存。更新需用户点击 Reload to update，避免编辑时突然刷新。

**Cache Storage 存程序文件，IndexedDB 存用户记录。** 两者一起支持离线打开和离线管理记录。首次从未在线访问过的设备无法凭空离线加载网页。开发模式不注册 worker；用生产 preview 或 HTTPS 部署测试。

## 6. 搜索、导出与边界

filterRecords 根据关键字和状态筛选显示，不删除数据库记录。reportText 导出文本含坐标（如果有）；照片独立导出。应用没有自动给学校发送数据，所以只说 saved/exported，不说 submitted。

## 操作验收与理解问题

1. 新建两条，刷新，仍存在：解释 state 和数据库的区别。
2. 编辑一条为 Cleared：解释 ID、map、put 与创建时间保留。
3. 删除后刷新仍没有：解释 filter 与 delete 各自负责什么。
4. 真机拍照、保存、重开看照片：解释 video → canvas → Blob → IndexedDB。
5. 真机定位与拒绝权限各一次：解释成功、失败和手工地点回退。
6. 首次在线缓存后断网重开：指出 worker 管页面，数据库管数据。
7. 安装到 iPhone 主屏幕后启动：说明 PWA 不等于原生 App。

看不懂时从一个按钮追到一个函数，不要一次背整个文件。你应能回答：如果删除 saveRecord 那一行，界面与刷新后的结果会怎样？如果不停止 camera tracks，会有什么问题？如果只做 manifest 不做 worker，为什么不保证离线打开？
