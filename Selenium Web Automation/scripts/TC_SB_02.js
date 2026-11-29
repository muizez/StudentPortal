
const { Builder, By, until } = require("selenium-webdriver");
const fs = require("fs");
const assert = require("assert");

const BASE_URL = "http://127.0.0.1:5000";

const STUDENT_USERNAME = "selenium_student";
const STUDENT_PASSWORD = "Student123!";

fs.mkdirSync("screenshots", { recursive: true });

async function testStudentSelfService() {
    const driver = await new Builder().forBrowser("chrome").build();

    try {
        console.log("Starting TC-SB-02: Student Self-Service");

        // Login as student
        await driver.get(BASE_URL + "/login");

        await driver.wait(
            until.elementLocated(By.id("username")), 10000
        );

        await driver.findElement(By.id("username"))
            .sendKeys(STUDENT_USERNAME);

        await driver.findElement(By.id("password"))
            .sendKeys(STUDENT_PASSWORD);

        await driver.findElement(
            By.css("button[type='submit']")
        ).click();

        await driver.wait(async () => {
            return !(await driver.getCurrentUrl()).includes("/login");
        }, 10000);

        console.log("Student login successful");

        // Open the student's edit page
        await driver.get(BASE_URL + "/edit/4");

        const ageField = await driver.wait(
            until.elementLocated(By.id("age")), 10000
        );

        await driver.wait(
            until.elementIsVisible(ageField), 10000
        );

        // Verify the original age
        const originalAge = await ageField.getAttribute("value");

        assert.strictEqual(
            originalAge,
            "20",
            "Unexpected original age"
        );

        console.log("Original age verified: 20");

        // Update age from 20 to 21
        await ageField.clear();
        await ageField.sendKeys("21");

        await driver.findElement(
            By.css("button[type='submit']")
        ).click();

        // Wait for the update to finish
        await driver.wait(async () => {
            return !(await driver.getCurrentUrl()).includes("/edit/4");
        }, 10000);

        console.log("Student update submitted");

        // Verify updated student record
        await driver.wait(
            until.elementLocated(By.css("table tbody tr")),
            10000
        );

        const rows = await driver.findElements(
            By.css("table tbody tr")
        );

        assert.strictEqual(
            rows.length,
            1,
            "Student can see more than one record"
        );

        const rowText = await rows[0].getText();

        assert.ok(
            rowText.includes(STUDENT_USERNAME),
            "Student's own record was not found"
        );

        assert.ok(
            rowText.includes("21"),
            "Updated age was not found"
        );

        console.log("PASS: Student can view their own record");
        console.log("PASS: Student age updated from 20 to 21");

        // Verify Delete option is unavailable
        const deleteOptions = await driver.executeScript(`
            return Array.from(document.querySelectorAll("a, button"))
                .filter(element =>
                    element.innerText.trim().toLowerCase() === "delete" ||
                    (element.getAttribute("href") || "").startsWith("/delete/")
                ).length;
        `);

        assert.strictEqual(
            deleteOptions,
            0,
            "Delete option is available to the student"
        );

        console.log("PASS: Delete option is not available");

        // Save screenshot
        const screenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            "screenshots/TC_SB_02.png",
            screenshot,
            "base64"
        );

        console.log("PASS: TC-SB-02 completed successfully");
        console.log("Screenshot saved: screenshots/TC_SB_02.png");

    } catch (error) {
        console.log("FAIL: " + error.message);

        try {
            const screenshot = await driver.takeScreenshot();

            fs.writeFileSync(
                "screenshots/TC_SB_02_FAILED.png",
                screenshot,
                "base64"
            );
        } catch (screenshotError) {
            console.log("Could not save failure screenshot");
        }

        process.exitCode = 1;

    } finally {
        await driver.quit();
    }
}

testStudentSelfService();
