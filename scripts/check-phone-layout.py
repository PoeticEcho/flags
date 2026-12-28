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
        if name != "home":
            assert page.locator(".phone-nav [data-activity]").count() == 5
            assert page.locator(".phone-nav [aria-current=page]").count() == 1
            assert page.locator(".phone-nav button").evaluate_all("""items => items.every(el => {
              const r = el.getBoundingClientRect();
              return r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth;
            })"""), (name, width, "phone navigation")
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
      const nativeAudio = window.Audio;
      window.Audio = function(url) {
        const audio = new nativeAudio(url);
        audio.addEventListener("playing", () => { window.voice = audio });
        return audio;
      };
      window.speechSynthesis.speak = utterance => { window.spoken = utterance.text };
      window.YT = {Player: class { destroy() {} }};
    """)
    page.route("https://**/*", lambda request: request.abort())
    page.goto(url, wait_until="domcontentloaded")
    check(page, "home", [".welcome-song", ".install-tip button"])

    def enter(mode):
        if page.locator(".welcome").count():
            page.locator(".welcome-" + mode).tap()
        else:
            page.locator(f'[data-activity="{mode}"]').tap()
        page.locator(f'[data-activity="{mode}"][aria-current=page]').wait_for()

    enter("explore")
    check(page, "map", [".map-shell", ".phone-actions button"])
    page.locator(".compact-search-trigger").tap()
    page.locator("#country-search").fill("서울")
    page.locator("#country-search-results [role=option]").first.wait_for()
    page.keyboard.press("Escape")
    page.locator(".phone-more").tap()
    page.locator(".explorer-menu [lang=en]").tap()
    page.locator("html[lang=en]").wait_for()
    page.locator(".explorer-menu [lang=ko]").tap()
    page.locator(".sheet-body header button").tap()
    page.locator(".phone-actions button").first.tap()
    page.locator(".sheet-body header button").tap()
    enter("quiz")
    for mode in ["mixed", "word", "flag", "true-flag"]:
        page.locator(".learning-controls select").last.select_option(mode)
        choice = ".flag-quiz-choice" if mode == "true-flag" else ".capital-option"
        check(page, mode, [choice, ".quiz-card .primary-action"])
        if mode == "flag":
            page.locator(".card-sound").tap()
            page.wait_for_function("window.voice?.currentTime > 0")
            assert "/voices/ko/quiz/" in page.evaluate("window.voice.currentSrc")
            assert not page.evaluate("window.spoken")
            page.locator('.card-sound[data-reading="true"]').tap()
            assert page.evaluate("window.voice.paused")
            page.route("**/voices/ko/quiz/*.mp3", lambda route: route.abort())
            page.locator(".card-sound").tap()
            page.wait_for_function("!!window.spoken")
            assert page.evaluate("window.spoken") == page.locator(".quiz-question-wrap h2").text_content()
            page.locator(".capital-option").filter(has_not_text="대한민국").first.tap()
            page.locator(".retry-prompt").wait_for()
            assert page.locator(".capital-option:enabled").count() == 4

    for mode in ["colour", "custom"]:
        enter(mode)
        check(page, mode, [".art-tool", ".flag-paper", ".finish-country"])
        if mode == "colour":
            page.locator(".sample-trigger").tap()
            page.locator(".full-sample").wait_for()
            page.locator(".sheet-body header button").tap()
            page.locator(".art-tool").first.tap()
        else:
            page.locator(".ink-shortcut").tap()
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
    # Tablets keep the five activities and utility controls on one line.
    for language in ("ko", "en"):
        page.locator(".language-toggle button").nth(int(language == "en")).tap()
        page.locator(f"html[lang={language}]").wait_for()
        for width, height in [(601, 900), (768, 1024), (820, 1180), (1024, 768),
                              (1180, 820), (1366, 1024)]:
            page.set_viewport_size({"width": width, "height": height})
            page.locator(".tablet-nav").wait_for()
            page.evaluate("document.fonts.ready")
            assert page.locator(".tablet-nav [data-activity]").count() == 5
            assert page.locator(".topbar").evaluate("""bar => {
              const controls = bar.querySelectorAll(
                '.tablet-nav button, .global-search, .stamps-pill, .language-toggle button');
              return controls.length === 10 && bar.scrollWidth <= bar.clientWidth &&
                bar.scrollHeight <= bar.clientHeight && Array.from(controls).every(el => {
                  const r = el.getBoundingClientRect();
                  return r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth &&
                    el.contains(document.elementFromPoint(r.x+r.width/2, r.y+r.height/2));
                });
            }"""), ("tablet toolbar", language, width)
    page.set_viewport_size({"width": 768, "height": 1024})
    page.locator(".stamps-pill").tap()
    page.locator(".country-collection .close-collection").tap()
    enter("explore")
    page.locator("#country-search").fill("Seoul")
    page.locator("#country-search-results [role=option]").first.wait_for()
    page.keyboard.press("Escape")
    print("tablet toolbar OK", flush=True)


if __name__ == "__main__":
    with sync_playwright() as driver:
        chromium = driver.chromium.launch(executable_path=shutil.which("chromium"))
        run(chromium, sys.argv[1])
        chromium.close()
