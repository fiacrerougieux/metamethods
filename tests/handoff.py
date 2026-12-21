"""Optional real-browser check. Run after bun run build with Python Playwright."""
from pathlib import Path
from argparse import ArgumentParser
from playwright.sync_api import sync_playwright, expect

APP = (Path(__file__).resolve().parents[1] / "dist/index.html").as_uri()


def exercise(browser, width, screenshots):
    context = browser.new_context(viewport={"width": width, "height": 760})
    page = context.new_page()
    page.set_default_timeout(4000)
    errors, requests = [], []
    page.on("pageerror", lambda e: errors.append(e))
    page.on("request", lambda r: requests.append(r.resource_type))
    page.goto(APP)
    get = page.locator

    def fits():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    def capture(stage):
        if screenshots:
            page.screenshot(path=screenshots / f"{stage}-{width}.png", full_page=True)

    fits()
    capture("actions")
    page.keyboard.press("Tab")
    expect(get("#help")).to_be_focused()
    page.keyboard.press("Enter")
    expect(get("#close")).to_be_focused()
    page.keyboard.press("Escape")
    expect(get("#help")).to_be_focused()

    # Deny writes through Chromium itself, including writes with a user gesture.
    cdp = context.new_cdp_session(page)
    cdp.send("Browser.setPermission", {
        "permission": {"name": "clipboard-write", "allowWithoutGesture": False},
        "setting": "denied",
        "browserContextId": cdp.send("Target.getTargetInfo")["targetInfo"]["browserContextId"],
    })

    def manual(text):
        expect(get("#manual")).to_have_value(text)
        expect(get("#manual")).to_be_focused()
        assert get("#manual").evaluate(
            "e => e.selectionStart === 0 && e.selectionEnd === e.value.length")
        fits()
        page.keyboard.press("Escape")

    get(".open").first.click()
    sample = "  e\u0301 · 中文 · 🌞\n\n **edited**  \n"
    get("#follow").fill(sample)
    get("#take").click()
    manual(sample)
    expect(get(".open").first).to_be_focused()
    get("#deep").focus()
    page.keyboard.press("Enter")
    get("#example").click()
    preview = get("#preview")
    brief = get("#brief").input_value()
    assert "Council" in preview.input_value()
    get("#choices").click()
    get("#keys").check()
    combined = preview.input_value()
    assert "Dialectic" in combined and combined.count(brief) == 1
    assert "Wait for a reply key" in combined
    fits()
    capture("session")
    get("#brief").fill("x" * 20000 + sample)
    draft = sample + preview.input_value() + sample
    preview.fill(draft)
    get("#risk").click()
    expect(get("#warning")).to_be_visible()
    for button in ["#copy", "#download"]:
        expect(get(button)).to_be_disabled()
    fits()
    get("#keep").click()
    assert preview.input_value() == draft
    get("#copy").click()
    manual(draft)
    expect(get("#copy")).to_be_focused()
    with page.expect_download() as event:
        get("#download").click()
    assert event.value.suggested_filename == "metamethods.md"
    assert event.value.path().read_bytes() == draft.encode()
    assert page.url == APP and requests == ["document"] and not errors, (requests, len(errors))
    context.close()
    print(width, "passed")


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--screenshots", type=Path)
    screenshots = parser.parse_args().screenshots
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        print("Chromium", browser.version)
        for width in (320, 1440):
            exercise(browser, width, screenshots)
        browser.close()
