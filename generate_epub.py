import zipfile
import re
import os

epub_name = "Propuesta_Maia.epub"

# Leer el texto de la carta desde el index.html
try:
    with open("index.html", "r", encoding="utf-8") as f:
        html = f.read()
    match = re.search(r'<div id="source-text"[^>]*>(.*?)</div>', html, re.DOTALL)
    text_content = match.group(1).strip() if match else "Querida Maia..."
except:
    text_content = "Querida Maia..."

# Formatear el texto a párrafos HTML
paragraphs = [f"<p>{p.strip()}</p>" for p in text_content.split('\n\n') if p.strip()]
html_paragraphs = "\n".join(paragraphs)

# Archivos mínimos del EPUB
mimetype = b"application/epub+zip"

container_xml = """<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
   <rootfiles>
      <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
   </rootfiles>
</container>"""

content_opf = """<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookID" version="2.0">
    <metadata xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf">
        <dc:title>Para Maia</dc:title>
        <dc:language>es</dc:language>
        <dc:creator>Tu Amor</dc:creator>
    </metadata>
    <manifest>
        <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
        <item id="cover" href="cover.html" media-type="application/xhtml+xml"/>
        <item id="content" href="content.html" media-type="application/xhtml+xml"/>
    </manifest>
    <spine toc="ncx">
        <itemref idref="cover"/>
        <itemref idref="content"/>
    </spine>
</package>"""

toc_ncx = """<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
    <head>
        <meta name="dtb:uid" content="BookID"/>
        <meta name="dtb:depth" content="1"/>
        <meta name="dtb:totalPageCount" content="0"/>
        <meta name="dtb:maxPageNumber" content="0"/>
    </head>
    <docTitle><text>Para Maia</text></docTitle>
    <navMap>
        <navPoint id="navPoint-1" playOrder="1">
            <navLabel><text>Portada</text></navLabel>
            <content src="cover.html"/>
        </navPoint>
        <navPoint id="navPoint-2" playOrder="2">
            <navLabel><text>Nuestra Historia</text></navLabel>
            <content src="content.html"/>
        </navPoint>
    </navMap>
</ncx>"""

cover_html = """<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head><title>Portada</title>
<style>
body { text-align: center; margin-top: 30%; font-family: serif; background-color: #2c0b47; color: #ad8c3b; }
h1 { font-size: 3em; font-style: italic; margin-bottom: 5px; }
.dec { font-size: 2em; margin-top: 20px; }
</style>
</head>
<body>
    <h1>Para Maia</h1>
    <div class="dec">&#10086;</div>
</body>
</html>"""

content_html = f"""<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head><title>Para Maia</title>
<style>
body {{ font-family: serif; text-align: justify; line-height: 1.6; margin: 10%; color: #333; }}
p {{ margin-bottom: 1em; text-indent: 1em; }}
p:first-child {{ text-indent: 0; }}
p:first-child::first-letter {{ font-size: 2em; float: left; margin-right: 5px; color: #4c1a73; }}
.question {{ text-align: center; color: #4c1a73; font-size: 1.8em; margin-top: 2em; font-style: italic; }}
.ornament {{ text-align: center; color: #ad8c3b; font-size: 2em; margin-top: 10px; }}
</style>
</head>
<body>
{html_paragraphs}
<h2 class="question">¿Quieres ser mi novia?</h2>
<div class="ornament">&#10086;</div>
</body>
</html>"""

with zipfile.ZipFile(epub_name, 'w') as epub:
    epub.writestr("mimetype", mimetype, compress_type=zipfile.ZIP_STORED)
    epub.writestr("META-INF/container.xml", container_xml, compress_type=zipfile.ZIP_DEFLATED)
    epub.writestr("OEBPS/content.opf", content_opf, compress_type=zipfile.ZIP_DEFLATED)
    epub.writestr("OEBPS/toc.ncx", toc_ncx, compress_type=zipfile.ZIP_DEFLATED)
    epub.writestr("OEBPS/cover.html", cover_html, compress_type=zipfile.ZIP_DEFLATED)
    epub.writestr("OEBPS/content.html", content_html, compress_type=zipfile.ZIP_DEFLATED)

print(f"Generated {epub_name} successfully.")
