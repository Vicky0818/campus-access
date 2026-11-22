# 第 4 步：React 状态中的完整 CRUD

这是教学阶段版本，不是最终提交版。记录只保存在 React 状态里，刷新即清空；未上传校园工作人员。相机、定位、数据库和 PWA 尚未接入。课程 AI 使用范围仍需向老师核实，不能把生成代码不加说明地当作独立完成的作品提交。

## 从模板到本次实现

- 保留 React、Vite 和入口 main.jsx。
- App.jsx 从模板计数器换成记录表单、记录列表和详情。
- App.css 和 index.css 负责布局、颜色、手机显示与焦点样式，不保存记录。
- 此阶段将新增/编辑、列表、详情做成同一页的三个区域，便于理解；不使用额外路由库。

## 阅读顺序

1. `createEmptyForm()`：返回一份空表单。对象用字段名称组织数据。
2. `useState`：`records` 保存记录数组；`form` 保存输入；`editingId` 表示正在修改哪条；`selectedId` 表示查看哪条；`message` 与 `error` 负责反馈。
3. `handleFieldChange`：输入框的 name 指出要修改哪个字段。`...previous` 复制旧表单，`[name]: value` 只替换对应字段。value 与 onChange 组成受控输入。
4. `handleSave`：`preventDefault()` 阻止表单提交引起页面刷新；`trim()` 去掉首尾空格；验证通过后判断是新增还是编辑。
5. 新增：`crypto.randomUUID()` 生成 ID，时间保存为 ISO 字符串；`[newRecord, ...previous]` 产生新数组，把新记录放最前。
6. 读取：`records.map` 把数组里的每条记录渲染为卡片；`find` 按 selectedId 找详情；`key={record.id}` 帮 React 区分列表项。
7. `handleEdit`：将已有记录复制进表单，并记录 editingId；此时还没改动原记录。
8. 更新：`map` 遍历数组，只替换 ID 相同的那条。保留 ID 和创建时间，替换用户填写的字段。取消编辑只重置表单。
9. `pendingDeleteId` 决定哪张卡片显示删除确认。点击 Keep record 取消，点击 Confirm deletion 执行 `handleDelete`：用 `filter` 保留其他 ID 的记录，同时清理可能失效的详情或编辑状态。
10. 状态更新后 React 重新渲染。不直接修改数组，不通过手动修改网页 HTML 来维护列表。

## 验收操作

1. 新增 A：Library ramp blocked / Library east entrance / Blocked route / Bicycles block the ramp. / Still present。
2. 新增 B：Uneven paving / Main gate / Damaged surface / Raised paving near the gate. / Still present。
3. 点击 A 的 View details，确认描述、地点和类别正确。
4. 编辑 A 为 Cleared，保存：总数仍为 2，B 不变，A 的创建时间不变。
5. 编辑 B 的标题，然后 Cancel editing：B 仍保留原标题。
6. 删除 A 时先取消：两条都在。再确认删除 A：只剩 B。
7. 空表单保存应被浏览器阻止；标题只填空格时应出现应用错误提示。
8. 刷新页面：记录消失。这是本阶段的限制，数据库阶段才会解决。
9. 缩窄浏览器：表单和列表应上下排列，按钮可点击。

## 自己回答，不背稿

- 为什么记录用数组，一条记录用对象？
- 为什么用 ID 找记录，而不是标题？
- 编辑时为何先填表单，点击 Save changes 才更新列表？
- map 与 filter 在这里分别做什么？
- 为什么 preventDefault 与数据持久化不是一回事？
- 为什么刷新后记录消失，下一阶段需要保存在哪里？

## 进度

本批目标：完成并测试界面中的 CRUD。
下一批：持久化存储及错误处理；之后相机、定位、PWA、真机测试、GitHub、PPT 与本人配音演示。
