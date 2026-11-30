from pathlib import Path
from xml.etree import ElementTree
from zipfile import ZipFile


document = Path(r"C:\Users\36318\Desktop\1.docx")
output_dir = Path("art-source/reference-media")
output_dir.mkdir(parents=True, exist_ok=True)

with ZipFile(document) as archive:
    document_xml = archive.read("word/document.xml")
    root = ElementTree.fromstring(document_xml)
    namespace = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
    for paragraph in root.findall(".//w:p", namespace):
        text = "".join(node.text or "" for node in paragraph.findall(".//w:t", namespace))
        if text.strip():
            print(text)

    for entry in archive.infolist():
        if entry.filename.startswith("word/media/"):
            target = output_dir / Path(entry.filename).name
            target.write_bytes(archive.read(entry))
            print(f"[MEDIA] {target} ({entry.file_size} bytes)")
