
const { Builder, By, until } = require("selenium-webdriver");
const fs = require("fs");
const assert = require("assert");

const BASE_URL = "http://127.0.0.1:5000";

const ADMIN_USERNAME = "selenium_admin";
const ADMIN_PASSWORD = "Admin123!";

fs.mkdirSync("screenshots", { recursive: true });

async function testAddStudent() {
    const driver = await new Builder().forBrowser("chrome").build();

    const studentName = "Selenium Test " + Date.now();

    try {
        console.log("Starting TC-EP-01: Admin Add Student");

        // Step 1: Open login page
        await driver.get(BASE_URL + "/login");

        // Step 2: Enter Admin credentials
        await driver.wait(
            until.elementLocated(By.id("username")), 10000
        );

        await driver.findElement(By.id("username"))
            .sendKeys(ADMIN_USERNAME);

        await driver.findElement(By.id("password"))
            .sendKeys(ADMIN_PASSWORD);

        await driver.findElement(
            By.css("button[type='submit']")
        ).click();

        // Step 3: Wait for Admin dashboard
        await driver.wait(async () => {
            return !(await driver.getCurrentUrl()).includes("/login");
        }, 10000);

        console.log("Admin login successful");

        // Step 4: Navigate to Add Student
        await driver.get(BASE_URL + "/add");

        const nameField = await driver.wait(
            until.elementLocated(By.id("name")), 10000
        );

        await driver.wait(
            until.elementIsVisible(nameField), 10000
        );

        console.log("Add Student page opened successfully");

        // Step 5: Fill student form
        await nameField.sendKeys(studentName);

        await driver.findElement(By.id("age"))
            .sendKeys("20");

        await driver.findElement(By.id("major"))
            .sendKeys("Computer Science");

        // Step 6: Submit form
        await driver.findElement(
            By.css("button[type='submit']")
        ).click();

        // Step 7: Verify student appears
        await driver.wait(async () => {
            const pageText = await driver
                .findElement(By.css("body"))
                .getText();

            return pageText.includes(studentName);
        }, 10000);

        const pageText = await driver
            .findElement(By.css("body"))
            .getText();

        assert.ok(
            pageText.includes(studentName),
            "Student record was not found"
        );

        // Step 8: Save screenshot
        const screenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            "screenshots/TC_EP_01.png",
            screenshot,
            "base64"
        );

        console.log("PASS: Student added successfully");
        console.log("Screenshot saved: screenshots/TC_EP_01.png");

    } catch (error) {
        console.log("FAIL: " + error.message);

        try {
            const screenshot = await driver.takeScreenshot();

            fs.writeFileSync(
                "screenshots/TC_EP_01_FAILED.png",
                screenshot,
                "base64"
            );

            console.log("Failure screenshot saved.");
        } catch (screenshotError) {
            console.log("Could not save failure screenshot.");
        }

        process.exitCode = 1;

    } finally {
        await driver.quit();
    }
}

testAddStudent();
