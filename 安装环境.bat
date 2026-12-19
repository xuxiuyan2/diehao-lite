@echo off
chcp 65001 >nul
echo 将通过 winget 安装 Node.js LTS、Rust、VS 2022 生成工具（C++ 工作负载）。
echo 体积较大（几个 GB），请保持网络畅通；中途弹出授权窗口请点允许。
pause
winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
winget install -e --id Rustlang.Rustup --accept-source-agreements --accept-package-agreements
winget install -e --id Microsoft.VisualStudio.2022.BuildTools --accept-source-agreements --accept-package-agreements --override "--quiet --wait --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
echo.
echo 安装完成。请关闭此窗口，重新打开后双击「启动.bat」。
pause
