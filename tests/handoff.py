"""Optional real-browser check. Run after bun run build with Python Playwright."""
from pathlib import Path
from argparse import ArgumentParser
from playwright.sync_api import sync_playwright, expect

APP = (Path(__file__).resolve().parents[1] / "dist/index.html").as_uri()


def exercise(browser, width, screenshots):
    context = browser.new_context(has_touch=width == 320, viewport={"width": width, "height": 760})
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
    if screenshots:
        page.screenshot(path=screenshots / f"library-{width}.png")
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

    rows = get(".track")
    assert rows.count() == 14
    get(".step").nth(1).click()
    page.wait_for_function("document.querySelector('.track').scrollLeft > 150")
    assert rows.nth(1).evaluate("e => e.scrollLeft") == 0
    get(".step").first.click()
    page.wait_for_function("document.querySelector('.track').scrollLeft === 0")
    if width == 320:
        for kind, x in [("touchStart", 215), ("touchMove", 140),
                        ("touchMove", 45), ("touchEnd", None)]:
            cdp.send("Input.dispatchTouchEvent", {
                "type": kind, "touchPoints": [] if x is None else [{"x": x, "y": 410}]
            })
            page.wait_for_timeout(60)
        page.wait_for_function("document.querySelector('.track').scrollLeft > 100")
        assert not get("dialog").is_visible()
        rows.first.evaluate("e => e.scrollTo({left: 0, behavior: 'instant'})")
    get(".open").first.focus()
    for i in range(1, 11):
        page.keyboard.press("ArrowRight")
        expect(get(".open").nth(i)).to_be_focused()
    page.wait_for_function("""() => {
        const last = document.querySelector('.track').lastElementChild;
        return last.getBoundingClientRect().right <=
               last.parentElement.getBoundingClientRect().right + 1;
    }""")
    page.keyboard.press("ArrowDown")
    expect(rows.nth(1).locator(":focus")).to_have_count(1)
    # The appended shelves must be reachable without filtering.
    rows.nth(10).locator(".open").first.focus()
    for row in range(11, 14):
        page.keyboard.press("ArrowDown")
        expect(rows.nth(row).locator(":focus")).to_have_count(1)
    rows.last.locator(".open").last.focus()
    expect(rows.last.locator(".open").last).to_be_in_viewport()
    fits()
    get("#filter").fill("zzzzzz")
    expect(rows).to_have_count(0)
    get("#filter").fill("Thinking methods")
    expect(get("[data-method]")).to_have_count(9)
    capture("methods")
    get('[data-method="05"] .open').click()
    single = get("#follow").input_value()
    assert "Rank five" in single
    get("#take").click()
    manual(single)
    get("#filter").fill("subtract")
    expect(rows).to_have_count(1)
    expect(get(".step").first).to_be_hidden()
    get("[data-operation=subtract] .open").click()
    get("#goal").select_option("aesthetic")
    get("#check").select_option("control")
    revision = get("#follow").input_value()
    assert "aesthetic quality" in revision and "control" in revision
    capture("revision")
    get("#take").click()
    manual(revision)
    get("#filter").fill("")
    expect(rows).to_have_count(14)
    get(".open").first.click()
    sample = "  e\u0301 · 中文 · 🌞\n\n **edited**  \n"
    get("#follow").fill(sample)
    get("#take").click()
    manual(sample)
    expect(get(".open").first).to_be_focused()
    get("#deep").focus()
    page.keyboard.press("Enter")
    expect(get("#example")).to_have_count(0)
    expect(get("#brief")).to_be_empty()
    expect(get("#browse")).to_be_hidden()
    get("#burden").click()
    assert "Who pays" in get("#preview").input_value()
    if width == 320:
        get("#jump").click()
        expect(get("#preview")).to_be_focused()
    get("#copy").click()
    manual(get("#preview").input_value())
    get("#risk").click()
    get("#brief").fill("Should we run a workshop online or in person this month?")
    preview = get("#preview")
    brief = get("#brief").input_value()
    assert "Council" in preview.input_value()
    get("#choices").click()
    capture("builder")
    get("#custom > summary").focus()
    page.keyboard.press("Enter")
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
