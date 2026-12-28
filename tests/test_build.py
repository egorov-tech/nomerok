"""Проверка собранного сайта: python3 build.py && python3 -m unittest discover tests"""
import pathlib
import re
import unittest

DIST = pathlib.Path(__file__).parent.parent / "dist"
BASE = "/wardex-frontend/"
# Внешними могут быть только ссылки на GitHub автора, ресурсы только свои
OUTSIDE = re.compile(r"^https://github\.com/egorov-tech(/wardex-frontend)?$")


class Build(unittest.TestCase):
    def setUp(self):
        self.pages = {p: p.read_text(encoding="utf-8") for p in DIST.rglob("*.html")}
        self.assertEqual(len(self.pages), 3)

    def test_links(self):
        for path, text in self.pages.items():
            for url in re.findall(r'(?:href|src|srcset)="([^"]+)"', text):
                url = url.split("?")[0]
                if url.startswith("https://"):
                    self.assertRegex(url, OUTSIDE)
                    continue
                file, _, anchor = url.partition("#")
                target = path if not file else DIST / file.removeprefix(BASE)
                self.assertTrue(not file or file.startswith(BASE), url)
                target = target / "index.html" if target.is_dir() else target
                self.assertTrue(target.is_file(), url)
                if anchor:
                    self.assertTrue(f'id="{anchor}"' in target.read_text(encoding="utf-8"), url)

    def test_no_outside_requests(self):
        for file in DIST.rglob("*"):
            if file.suffix in {".html", ".js"}:
                urls = set(re.findall(r"https?://[^\s\"'<>)]+", file.read_text(encoding="utf-8")))
                urls.discard("http://www.w3.org/2000/svg")
                for url in urls:
                    self.assertRegex(url, OUTSIDE, file.name)

    def test_demo_mark(self):
        for name in ("index.html", "podpiska/index.html"):
            text = (DIST / name).read_text(encoding="utf-8").replace("\u00a0", " ")
            self.assertTrue("Демо · без оплаты" in text, name)


if __name__ == "__main__":
    unittest.main()
