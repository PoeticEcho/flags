"""Run with Python Playwright against a local Vite preview, e.g. http://localhost:4173/flags/."""

import shutil
import sys
from playwright.sync_api import sync_playwright


def check(page, name, controls):
    """Check document size and control bounds so overflow:hidden cannot mask clipping."""
    for width, height in [(320, 568), (360, 640), (390, 800), (430, 932)]:
        page.set_viewport_size({"width": width, "height": height})
        page.evaluate("() => document.fonts.ready")
        page.wait_for_function("() => window.innerWidth === document.documentElement.clientWidth")
        for selector in controls:
            element = page.locator(selector).last
            element.wait_for(state="visible")
            box = element.bounding_box()
            assert box and box["x"] >= -1 and box["y"] >= -1, (name, selector, box)
            assert box["y"] + box["height"] <= height + 1, (name, selector, height, box)
            assert box["x"] + box["width"] <= width + 1, (name, selector, width, box)
        assert page.evaluate("""() => {
          const root = document.documentElement;
          return root.scrollHeight <= innerHeight && root.scrollWidth <= innerWidth;
        }"""), (name, width, height)
    print(name, "OK", flush=True)


def run(browser, url):
    page = browser.new_page(is_mobile=True, has_touch=True, viewport={"width": 390, "height": 800})
    page.add_init_script("""
      localStorage.setItem('world-explorer-settings-v1', JSON.stringify({
        language: 'ko', selectedCode: 'KR', mode: 'colour', difficulty: 'mixed'
      }));
      window.YT = {Player: class { destroy() {} }};
    """)
    page.route("https://**/*", lambda request: request.abort())
    page.goto(url, wait_until="domcontentloaded")
    check(page, "home", [".welcome-song", ".install-tip button"])

    def enter(mode):
        if page.locator(".brand-block").count():
            page.locator(".brand-block").tap()
        page.locator(".welcome-" + mode).tap()

    enter("explore")
    check(page, "map", [".map-shell", ".phone-actions button"])
    page.locator(".phone-actions button").first.tap()
    page.locator(".sheet-body header button").tap()
    enter("quiz")
    for mode in ["mixed", "word", "flag", "true-flag"]:
        page.locator(".learning-controls select").last.select_option(mode)
        choice = ".flag-quiz-choice" if mode == "true-flag" else ".capital-option"
        check(page, mode, [choice, ".quiz-card .primary-action"])

    for mode in ["colour", "custom"]:
        enter(mode)
        check(page, mode, [".art-tool", ".flag-paper", ".finish-country"])
        page.locator(".tray-switch button").nth(1).tap()
        check(page, mode + " palette", [".color-well", ".flag-paper", ".finish-country"])
    page.locator(".tray-switch button").nth(2).tap()
    page.locator(".symbol-toggle").tap()
    page.locator(".flag-symbol-list button").first.tap()
    check(page, "shape editing", [".selected-shape-controls button", ".flag-paper", ".finish-country"])
    enter("song")
    check(page, "songs", [".song-video-frame", "#curated-song-select", ".phone-library"])
    page.set_viewport_size({"width": 768, "height": 1024})
    page.locator(".song-grid").wait_for(state="visible")
    assert not page.locator(".phone-library").count()


if __name__ == "__main__":
    with sync_playwright() as driver:
        chromium = driver.chromium.launch(executable_path=shutil.which("chromium"))
        run(chromium, sys.argv[1])
        chromium.close()
