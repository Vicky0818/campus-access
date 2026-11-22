# 部署与 iPhone 实测：按顺序做

当前项目：E:\Projects\campus-access。先保留同一个站点地址，以免换域名后看不到旧地址下的本地数据。

## 1. 本机查看

在 VS Code 打开 campus-access，新建终端。若用 PowerShell：

```powershell
Set-Location E:\Projects\campus-access
npm.cmd run dev
```

打开终端显示的 Local 地址；已有 dev 服务时无需再开一个。开发模式适合改代码，不用于证明 PWA 离线。

## 2. 生成手机部署文件

```powershell
Set-Location E:\Projects\campus-access
npm.cmd run build
```

成功后 dist 文件夹是部署产物。里面应直接有 index.html、sw.js、manifest.webmanifest 和 assets 文件夹。src 是源代码，node_modules 是开发依赖，都不必拖到静态托管网站。

## 3. Netlify 手动部署路线

这是便于初次验证的路线；GitHub 源码仓库仍需另行完成。

1. 打开 https://app.netlify.com/，本人完成登录/注册和条款确认。已有 GitHub 账号可选择其登录方式；按页面显示核对授权范围。
2. 在当前控制台找手动部署入口，或打开 https://app.netlify.com/drop。
3. 拖入构建好的 dist 文件夹；手动部署不会替你运行 npm run build。
4. 等到部署成功，复制页面实际提供的 HTTPS 地址。先在电脑打开验证，再用 iPhone Safari 打开。
5. 后续更新向同一个站点上传新 dist，保持网址不变。不要每次都新建站点。

本指南不表示已创建账号或部署成功。平台若提示收费或付费套餐，先查看是否有满足小型静态项目的免费选项，不为本次作业主动购买。

## 4. iPhone 安装和验证

1. Safari 打开最终 HTTPS 地址，等待 App cached for offline use。
2. 分享 → 添加到主屏幕；若出现“作为网页 App 打开”，启用它。点添加。
3. 从新图标启动，再在线等待缓存就绪。测试数据直接在这个安装后的应用里新建，不假设 Safari 标签页的数据会自动转移。
4. 新建一条测试障碍；Open camera → 同意相机 → 拍照；Get my location → 同意定位；填写说明并保存。
5. 关闭重开，确认文字、照片、坐标仍在；改为 Cleared，保存后再重开确认。
6. 开飞行模式并确认 Wi-Fi 也已关闭；关闭重开应用，测试读取、新增、修改、删除。定位在断网或室内可能失败，不把定位失败等同于离线数据库失败。
7. 恢复网络，按 docs/TEST-RESULTS.md 填真实结果。权限拒绝测试只针对本应用，不必关闭全手机权限。

重要区别：电脑的 localhost 地址不能在手机上直接访问；手机 HTTP 局域网访问不等于已具备 HTTPS 设备权限和 PWA 条件。线上站点只提供程序文件，记录仍保存在各自设备上，没有自动上报学校。

## 官方参考

- Netlify 手动部署：https://docs.netlify.com/deploy/create-deploys/
- Apple 主屏幕网页应用：https://support.apple.com/guide/iphone/bookmark-a-website-iph42ab2f3a7/ios
