# Installation Guide for MusicMaster

## You need to install Python and Node.js first!

### Step 1: Install Python (5 minutes)

1. **Download Python:**
   - Open your browser
   - Go to: https://www.python.org/downloads/
   - Click the yellow button "Download Python 3.12.x" (or latest version)

2. **Install Python:**
   - Run the downloaded installer
   - ⚠️ **IMPORTANT**: Check the box "Add Python to PATH" (at the bottom)
   - Click "Install Now"
   - Wait for installation to complete
   - Click "Close"

3. **Verify:**
   ```powershell
   python --version
   ```
   Should show: `Python 3.12.x` (or similar)

---

### Step 2: Install Node.js (5 minutes)

1. **Download Node.js:**
   - Go to: https://nodejs.org/
   - Click the **LTS** version button (left side, recommended)
   - Download will start automatically

2. **Install Node.js:**
   - Run the downloaded installer
   - Click "Next" through all steps (defaults are fine)
   - Accept the license agreement
   - Keep clicking "Next"
   - Click "Install"
   - Click "Finish"

3. **Verify:**
   ```powershell
   node --version
   npm --version
   ```
   Should show version numbers

---

### Step 3: Restart PowerShell

**IMPORTANT**: Close ALL PowerShell windows and open a new one!

This ensures the PATH is updated.

---

### Step 4: Return to GitHub Copilot

Once both are installed and verified, come back to the chat and type:
- "ready" or
- "installed" or
- "done"

I'll automatically set up everything for you! 🚀

---

## Troubleshooting

**Python not found after install?**
- Make sure you checked "Add Python to PATH"
- Restart PowerShell
- Try `py --version` instead

**Node not found after install?**
- Restart PowerShell
- Check Windows Settings > Apps to verify Node.js is installed

**Need help?**
Just ask in the chat!
