@echo off
@REM ----------------------------------------------------------------------------
@REM Apache Maven Wrapper (only-script distribution) for Windows
@REM ----------------------------------------------------------------------------
setlocal enabledelayedexpansion

set "BASE_DIR=%~dp0"
set "WRAPPER_PROPS=%BASE_DIR%.mvn\wrapper\maven-wrapper.properties"

where java >nul 2>nul
if errorlevel 1 (
    if not defined JAVA_HOME (
        echo Error: JAVA_HOME is not set and java was not found on PATH. Please install JDK 17+.
        exit /b 1
    )
)

for /f "usebackq tokens=1,* delims==" %%a in ("%WRAPPER_PROPS%") do (
    if "%%a"=="distributionUrl" set "DIST_URL=%%b"
)

if not defined DIST_URL (
    echo Error: distributionUrl not found in %WRAPPER_PROPS%
    exit /b 1
)

for %%f in ("%DIST_URL%") do set "ZIP_NAME=%%~nxf"
set "DIST_NAME=%ZIP_NAME:.zip=%"
set "MVN_DIR=%DIST_NAME:-bin=%"
if not defined MAVEN_USER_HOME set "MAVEN_USER_HOME=%USERPROFILE%\.m2"
set "DIST_DIR=%MAVEN_USER_HOME%\wrapper\dists\%DIST_NAME%"
set "MVN_HOME=%DIST_DIR%\%MVN_DIR%"
set "ZIP_FILE=%DIST_DIR%\%ZIP_NAME%"

if not exist "%MVN_HOME%\bin\mvn.cmd" (
    if not exist "%DIST_DIR%" mkdir "%DIST_DIR%"
    echo Downloading Apache Maven from %DIST_URL% ...
    powershell -NoProfile -ExecutionPolicy Bypass -Command "Invoke-WebRequest -Uri '%DIST_URL%' -OutFile '%ZIP_FILE%' -UseBasicParsing; Expand-Archive -Path '%ZIP_FILE%' -DestinationPath '%DIST_DIR%' -Force; Remove-Item '%ZIP_FILE%' -Force"
    if errorlevel 1 (
        echo Error: Failed to download or extract Maven.
        exit /b 1
    )
)

call "%MVN_HOME%\bin\mvn.cmd" -f "%BASE_DIR%pom.xml" %*
exit /b %ERRORLEVEL%
