# EasyBilling App

A simple touch-friendly billing screen for small food shops.

- Tap a dish picture to add one plate or bowl.
- Tap again to add one more. Each tap gets its own row on the bill.
- The bill total uses the saved price for each dish.
- Press the big red **PRINT BILL** button to open the print window.
- After printing, press **NEW BILL** for the next customer.
- **Owner Prices** lets the owner change the price of every dish.

## What you need on your desktop

- A computer with Windows, macOS, or Linux.
- **Node.js 22 LTS or newer** (Node.js 20.19 or newer also works).
  Download it from <https://nodejs.org/> and install it with the default options.

## Run the app on your desktop

1. Download and unzip `EasyBilling-App.zip` into a folder, for example `Desktop/EasyBilling-App`.
2. Open a terminal in that folder:
   - **Windows:** open the folder in File Explorer, right-click inside it, and choose **Open in Terminal** (or **Open Git Bash here** if you installed Git).
   - **macOS:** open the **Terminal** app, type `cd `, drag the folder into the window, and press Enter.
3. Install the app packages. You only need to do this once:

   ```bash
   npm install
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open <http://localhost:3000> in your web browser.
6. To stop the app, return to the terminal and press `Ctrl + C`.

The app remembers owner prices in the browser on that computer. If you clear the browser data, prices go back to the starting values.

## Check that everything works

```bash
npm test
npm run build
```

Both commands should finish without errors.

## Change the menu and pictures

- Dish names, starting prices, and picture file names are in `src/data/dishes.ts`.
- Dish pictures are in `public/dishes/`. Replace a picture with your own file using the same file name, or update the path in `src/data/dishes.ts`.

## Put the app on GitHub

### Option A: GitHub Desktop (no commands)

1. Create a free account at <https://github.com>.
2. Install GitHub Desktop from <https://desktop.github.com/> and sign in.
3. In GitHub Desktop, choose **File > Add Local Repository**.
4. Choose your unzipped `EasyBilling-App` folder.
5. If GitHub Desktop says it is not a Git repository, click **create a repository**, set the name to `EasyBilling-App`, and choose **Create repository**.
6. In the bottom-left box, type a summary such as `First version of EasyBilling App`. Click **Commit to main**.
7. Click **Publish repository** at the top.
8. Choose the repository name. Leave **Keep this code private** checked if you do not want other people to see it. Click **Publish repository**.

### Option B: Git commands

1. Install Git from <https://git-scm.com/downloads>.
2. Open a terminal in the `EasyBilling-App` folder.
3. Run these commands one by one. Replace the name and email with your own details:

   ```bash
   git init -b main
   git config --global user.name "Your Name"
   git config --global user.email "you@example.com"
   git add .
   git commit -m "First version of EasyBilling App"
   ```

4. Go to <https://github.com/new>. Create a repository named `EasyBilling-App`. Do not add a README, `.gitignore`, or license on that page. Click **Create repository**.
5. Copy the commands from the "push an existing repository" section, or run these two commands with your GitHub user name:

   ```bash
   git remote add origin https://github.com/YOUR-USERNAME/EasyBilling-App.git
   git push -u origin main
   ```

6. If Git asks you to sign in, follow the browser sign-in window. GitHub does not accept your account password in the terminal.

## Screenshots

![Bill screen](screenshots/easybilling-bill.png)

![Printed receipt](screenshots/easybilling-receipt.png)

![Phone layout](screenshots/easybilling-mobile-bill.png)
