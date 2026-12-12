# ComfyUI 插件免构建发布

## 决策

ComfyUI 自定义节点的 `web/dist/` 构建产物随仓库提交，并由版本标签触发 GitHub Actions 发布可安装的 Release ZIP。终端用户安装插件时不需要 Node.js、npm 或本地构建。

## 背景

ComfyUI 节点的 Python 后端不需要前端构建，但选项浏览弹窗依赖打包后的 JavaScript、CSS 和六份词库资源。此前安装说明要求用户在插件目录执行 `npm ci` 和 `npm run build:comfyui`，增加了不必要的运行时依赖和安装步骤。

## 影响

- ComfyUI Manager 和直接 Git 安装都能从仓库中的 `web/dist/` 加载前端资源。
- GitHub Release 提供带版本号的 ZIP，便于手动安装、升级和回滚。
- 前端或词库变更仍需由维护者或 CI 执行构建；CI 会在发布时重新构建并检查提交的产物没有漂移。
- `npm run build:comfyui` 保留为开发者和 CI 命令，不再作为用户安装前置条件。
