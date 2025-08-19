@echo off
echo MeetingAI Environment Setup
echo ==========================

if exist .env (
    echo [WARNING] .env file already exists!
    echo Do you want to overwrite it? (y/N)
    set /p OVERWRITE=
    if /i not "%OVERWRITE%"=="y" (
        echo Setup cancelled.
        pause
        exit /b 0
    )
)

if exist env.config (
    copy env.config .env >nul
    echo [SUCCESS] .env file created from template!
    echo.
    echo Next steps:
    echo 1. Edit .env file and add your API keys
    echo 2. Required keys: OPENAI_API_KEY, ANTHROPIC_API_KEY
    echo 3. Optional keys: AWS credentials, platform integration keys
    echo.
    echo You can now run: start-project.bat dev
) else (
    echo [ERROR] env.config template not found!
    echo Please make sure env.config exists in the project root.
)

pause
