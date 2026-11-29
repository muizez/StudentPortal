
const { Builder, By, until } = require("selenium-webdriver");
const fs = require("fs");
const assert = require("assert");

const BASE_URL = "http://127.0.0.1:5000";

const STUDENT_USERNAME = "selenium_student";
const STUDENT_PASSWORD = "Student123!";

fs.mkdirSync("screenshots", { recursive: true });

async function testStudentAccess() {
    const driver = await new Builder().forBrowser("chrome").build();

    try {
        console.log("Starting TC-DT-02: Student Access Restrictions");

        // Step 1: Open login page
        await driver.get(BASE_URL + "/login");

        console.log("Login page opened");

        // Step 2: Wait for login fields
        const usernameField = await driver.wait(
            until.elementLocated(By.id("username")),
            10000
        );

        await driver.wait(
            until.elementIsVisible(usernameField),
            10000
        );

        // Step 3: Enter Student credentials
        await usernameField.sendKeys(STUDENT_USERNAME);

        await driver.findElement(By.id("password"))
            .sendKeys(STUDENT_PASSWORD);

        await driver.findElement(
            By.css("button[type='submit']")
        ).click();

        console.log("Student login submitted");

        // Step 4: Wait for Student dashboard table
        try {
            await driver.wait(
                until.elementLocated(By.css("table tbody")),
                10000
            );

            console.log("Student login successful");

        } catch (error) {
            console.log("LOGIN DIAGNOSTICS");
            console.log("Current URL:", await driver.getCurrentUrl());

            const pageText = await driver
                .findElement(By.css("body"))
                .getText();

            console.log("Page content:", pageText);

            throw new Error("Student dashboard did not load");
        }

        // Step 5: Get visible student records
        const rows = await driver.findElements(
            By.css("table tbody tr")
        );

        const rowTexts = [];

        for (const row of rows) {
            rowTexts.push(await row.getText());
        }

        // Step 6: Verify only own record is visible
        assert.strictEqual(
            rows.length,
            1,
            "Student can see records other than their own"
        );

        assert.ok(
            rowTexts[0].includes(STUDENT_USERNAME),
            "Student's own record is not visible"
        );

        assert.ok(
            !rowTexts[0].includes("Milan") &&
            !rowTexts[0].includes("Petar"),
            "Other students' records are visible"
        );

        console.log("PASS: Student can only see their own record");

        // Step 7: Verify Delete button is unavailable
        const deleteButtons = await driver.executeScript(`
            return [...document.querySelectorAll("table tbody tr")]
                .flatMap(row => [...row.querySelectorAll("a, button")])
                .filter(element =>
                    /delete/i.test(element.innerText) ||
                    /delete/i.test(element.getAttribute("href") || "")
                ).length;
        `);

        assert.strictEqual(
            deleteButtons,
            0,
            "Delete button is visible to Student"
        );

        console.log("PASS: Delete button is not available");

        // Step 8: Save dashboard screenshot
        let screenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            "screenshots/TC_DT_02_Dashboard.png",
            screenshot,
            "base64"
        );

        // Step 9: Attempt unauthorized deletion
        const response = await driver.executeAsyncScript(
            function (callback) {
                fetch("/delete/1")
                    .then(response => callback(response.status))
                    .catch(error => callback("ERROR: " + error.message));
            }
        );

        console.log("Unauthorized deletion response:", response);

        assert.strictEqual(
            response,
            403,
            "Expected HTTP 403 Forbidden for unauthorized deletion"
        );

        console.log("PASS: Unauthorized deletion rejected with HTTP 403");

        // Step 10: Save final screenshot
        screenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            "screenshots/TC_DT_02.png",
            screenshot,
            "base64"
        );

        console.log("PASS: TC-DT-02 completed successfully");

    } catch (error) {
        console.log("FAIL:", error.message);

        try {
            const screenshot = await driver.takeScreenshot();

            fs.writeFileSync(
                "screenshots/TC_DT_02_FAILED.png",
                screenshot,
                "base64"
            );

            console.log("Failure screenshot saved");
        } catch (screenshotError) {
            console.log("Could not save failure screenshot");
        }

        process.exitCode = 1;

    } finally {
        await driver.quit();
    }
}

testStudentAccess();
