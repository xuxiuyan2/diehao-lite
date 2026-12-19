@echo off
chcp 65001 >nul
cd /d %~dp0
where node >nul 2>nul || (echo [错误] 没装 Node.js，先运行「安装环境.bat」& pause & exit /b 1)
where cargo >nul 2>nul || (echo [错误] 没装 Rust，先运行「安装环境.bat」& pause & exit /b 1)
if not exist node_modules (
  echo 首次运行，正在安装前端依赖...
  call npm ci || (echo npm ci 失败 & pause & exit /b 1)
)
if not exist src-tauri\binaries\sing-box-x86_64-pc-windows-msvc.exe (
  echo 首次运行，正在下载 sing-box 代理核心...
  powershell -NoProfile -Command "Invoke-WebRequest https://github.com/SagerNet/sing-box/releases/download/v1.12.24/sing-box-1.12.24-windows-amd64.zip -OutFile sing-box.zip; Expand-Archive sing-box.zip -DestinationPath sing-box-extracted -Force; New-Item -ItemType Directory -Force src-tauri\binaries | Out-Null; Copy-Item (Get-ChildItem -Recurse sing-box-extracted -Filter sing-box.exe | Select-Object -First 1).FullName src-tauri\binaries\sing-box-x86_64-pc-windows-msvc.exe"
)
echo 正在启动叠号Lite（首次启动要编译 Rust 依赖，可能要十几分钟，之后就快了）...
call npm run tauri -- dev
pause
